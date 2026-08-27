// Keterbacaan teks terhadap apa yang benar-benar ada DI BELAKANGNYA — dari piksel.
//
// Menambal lubang F113. `render-defects.js` memeriksa oklusi dengan
// `elementFromPoint`, jadi ia hanya melihat elemen yang dicat DI ATAS teks. Dua
// cacat yang mata temukan di DETAIL-02 dicat di BELAKANG:
//
//   RD3 — kurva dekoratif SVG melintasi teks deskripsi dan tombol sekunder.
//   RD4 — label mikro duduk di atas tekstur titik; glifnya masih "terlihat" bagi
//         DOM tetapi latarnya berkerut sehingga terbacanya turun.
//
// Keduanya lolos karena pertanyaannya salah. Yang benar bukan "apakah ada
// elemen di atas teks ini" melainkan "seperti apa piksel di sekeliling glifnya".
//
// Dua besaran per elemen teks, dilaporkan berdampingan (F43):
//
//   contrast   rasio kontras WCAG antara median glif dan median latar, dihitung
//              dari piksel render — BUKAN dari `color` vs `background-color`.
//              Itu bedanya: nilai CSS tidak tahu ada kurva atau tekstur di
//              belakang.
//   bgStd      simpangan baku L* piksel LATAR di dalam kotak teks. Latar rata
//              mendekati 0; kurva yang melintas atau tekstur titik menaikkannya.
//              Inilah yang menangkap RD3 dan RD4, dan yang tak bisa ditangkap
//              rasio kontras sendirian: teks hitam di atas latar belang bisa
//              punya kontras median bagus dan tetap sulit dibaca.
//
// Glif dipisahkan dari latar lewat jarak RGB ke `color` yang dideklarasikan.
// Piksel antara (antialias) dibuang, bukan dipaksa masuk salah satu kelas.
//
// Ambang WCAG dipakai apa adanya (4,5:1 teks normal; 3:1 teks besar/tebal) —
// itu standar luar, bukan angka yang kami pilih. Ambang `bgStd` dipilih
// PASCA-DATA dari kalibrasi; sebarannya ikut dilaporkan supaya bisa diaudit.
//
// Pemakaian: node text-legibility.js <out.json> <label>=<url-atau-path> [...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const outPath = process.argv[2];
const targets = process.argv.slice(3).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
if (!outPath || !targets.length) {
  console.error('Usage: node text-legibility.js <out.json> <label>=<url-or-path> [...]');
  process.exit(1);
}
const VW = 1440, VH = 900;
const BG_STD_MAX = 6.0;        // pasca-data; kontrol RT 0,43-1,64 bersih, RD4 13,3 menyala
// PROVISIONAL — n=1 di sisi positif. Satu-satunya instans "goresan tipis melintasi
// teks" di korpus adalah RD3 (0,5922); artefak yang mata nilai bersih tertinggi
// RD1 (0,2203), jadi jaraknya 2,7x. Ambang ini dipasang di tengah jarak itu dan
// harus dikalibrasi ulang begitu instans kedua muncul. Sampai itu terjadi, ia
// menandai satu titik yang sudah diketahui — bukan bukti generalisasi.
const BG_INTRUSION_MAX = 0.40;
const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

const SRGB = new Float64Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; SRGB[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const lum = (r, g, b) => 0.2126 * SRGB[r] + 0.7152 * SRGB[g] + 0.0722 * SRGB[b];
const LSTAR = (y) => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);
const wcag = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return (hi + 0.05) / (lo + 0.05); };
const median = (v) => { if (!v.length) return null; const a = [...v].sort((p, q) => p - q); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const results = {};

  for (const [label, target] of targets) {
    const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
    const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(1200);

    // Elemen DAUN berteks saja. Membawa leluhur ikut membuat kotaknya menelan
    // seluruh section dan "latar"-nya jadi seluruh halaman.
    const boxes = await page.evaluate(({ VW, VH }) => {
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.5) continue;
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
        if (!own) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 8 || r.height < 6) continue;
        if (r.bottom <= 0 || r.top >= VH || r.right <= 0 || r.left >= VW) continue;
        const m = (s.color || '').match(/-?\d+(\.\d+)?/g);
        if (!m || m.length < 3) continue;
        out.push({
          tag: el.tagName.toLowerCase(), dataEl: el.getAttribute('data-el') || null,
          text: (el.textContent || '').trim().slice(0, 44),
          fontSize: parseFloat(s.fontSize), fontWeight: parseInt(s.fontWeight, 10) || 400,
          color: m.slice(0, 3).map(Number),
          x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)),
          w: Math.min(VW, Math.ceil(r.right)) - Math.max(0, Math.floor(r.left)),
          h: Math.min(VH, Math.ceil(r.bottom)) - Math.max(0, Math.floor(r.top)),
        });
      }
      return out;
    }, { VW, VH });

    const shot = await page.screenshot({ type: 'png' });
    await page.close();
    const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });

    const items = [];
    for (const b of boxes) {
      if (b.w < 8 || b.h < 6) continue;
      const [tr, tg, tb] = b.color;
      // CACAT VERSI 1: kelas latar didefinisikan sebagai "jarak RGB > 70 dari warna
      // teks". Untuk teks gelap di atas latar terang, piksel ANTIALIAS membentang
      // dari 0 sampai ~360 pada skala itu, jadi sebagian besar cincin antialias
      // masuk kelas latar dan bgStd tinggi bahkan pada latar rata sempurna —
      // RT yang mata nilai bersih mendapat 7-13 temuan. Kalibrasi kontrolnya yang
      // membongkar, persis seperti yang diminta aturan keterlacakan 6.
      //
      // v2: glif ditandai relatif terhadap jarak latar-ke-teks halaman itu
      // sendiri, lalu masknya DILATASI 3px sehingga cincin antialias ikut
      // terbuang. Yang tersisa benar-benar latar.
      const W = b.w, Hh = b.h;
      const L = new Float64Array(W * Hh);
      const mask = new Uint8Array(W * Hh);
      const hist = new Map();
      for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
        const p = ((b.y + j) * VW + (b.x + i)) * 3;
        const l = LSTAR(lum(data[p], data[p + 1], data[p + 2]));
        L[j * W + i] = l;
        const k = Math.round(l);
        hist.set(k, (hist.get(k) || 0) + 1);
      }
      // modus L* = latar halaman di kotak ini
      let modeL = 0, modeN = -1;
      for (const [k, n] of hist) if (n > modeN) { modeN = n; modeL = k; }
      const groundRGB = (() => { // wakil piksel latar untuk kontras
        for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
          if (Math.abs(L[j * W + i] - modeL) <= 1) { const p = ((b.y + j) * VW + (b.x + i)) * 3; return [data[p], data[p + 1], data[p + 2]]; }
        }
        return null;
      })();
      if (!groundRGB) continue;
      const span = Math.hypot(groundRGB[0] - tr, groundRGB[1] - tg, groundRGB[2] - tb);
      if (span < 40) continue;                       // teks nyaris sewarna latar: kontras yang menangkapnya
      const glyphCut = 0.45 * span;
      for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
        const p = ((b.y + j) * VW + (b.x + i)) * 3;
        if (Math.hypot(data[p] - tr, data[p + 1] - tg, data[p + 2] - tb) < glyphCut) mask[j * W + i] = 1;
      }
      const dil = new Uint8Array(W * Hh); const R = 3;
      for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
        if (!mask[j * W + i]) continue;
        for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) {
          const jj = j + dj, ii = i + di;
          if (jj < 0 || ii < 0 || jj >= Hh || ii >= W) continue;
          dil[jj * W + ii] = 1;
        }
      }
      const glyph = [], bg = [];
      for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
        const p = ((b.y + j) * VW + (b.x + i)) * 3;
        const px = [data[p], data[p + 1], data[p + 2]];
        if (mask[j * W + i]) glyph.push(px);
        else if (!dil[j * W + i]) bg.push(px);
      }
      // Butuh cukup piksel di kedua kelas; kalau tidak, kotak itu tak bisa dinilai
      if (glyph.length < 20 || bg.length < 60) continue;
      const gl = median(glyph.map(([r, g, bl]) => lum(r, g, bl)));
      const bgl = bg.map(([r, g, bl]) => lum(r, g, bl));
      const bl_ = median(bgl);
      const ls = bgl.map(LSTAR);
      const mean = ls.reduce((a, c) => a + c, 0) / ls.length;
      const bgStd = Math.sqrt(ls.reduce((a, c) => a + (c - mean) ** 2, 0) / ls.length);
      // Simpangan baku ENCER untuk goresan tipis: sebuah kurva 1-2px yang melintasi
      // kotak teks hanya menyentuh sebagian kecil piksel latar, jadi std-nya nyaris
      // tak bergerak. `bgIntrusion` menghitung PANGSA piksel latar yang menyimpang
      // dari modus — ia tidak peduli seberapa besar simpangannya, hanya seberapa
      // banyak latar yang bukan latar.
      const bgIntrusion = ls.filter((c) => Math.abs(c - modeL) > 2).length / ls.length;
      const large = b.fontSize >= 24 || (b.fontWeight >= 700 && b.fontSize >= 18.66);
      const contrast = wcag(gl, bl_);
      items.push({
        dataEl: b.dataEl, tag: b.tag, text: b.text, fontSize: b.fontSize,
        contrast: round(contrast, 2), min: large ? 3 : 4.5,
        bgStd: round(bgStd, 2), bgIntrusion: round(bgIntrusion, 4),
        belowAA: contrast < (large ? 3 : 4.5),       // informasi: standar WCAG AA
        hardToRead: contrast < 3,                     // cacat: sulit dibaca siapa pun
        busyBackdrop: bgStd > BG_STD_MAX,
        strokeAcross: bgIntrusion > BG_INTRUSION_MAX,
      });
    }
    results[label] = {
      n: items.length,
      hardToRead: items.filter((i) => i.hardToRead),
      belowAA: items.filter((i) => i.belowAA).length,
      busyBackdrop: items.filter((i) => i.busyBackdrop),
      strokeAcross: items.filter((i) => i.strokeAcross),
      bgStdMax: items.length ? Math.max(...items.map((i) => i.bgStd)) : null,
      bgIntrusionMax: items.length ? Math.max(...items.map((i) => i.bgIntrusion)) : null,
      contrastMin: items.length ? Math.min(...items.map((i) => i.contrast)) : null,
      items,
    };
  }
  await browser.close();

  fs.writeFileSync(outPath, JSON.stringify({ tool: 'text-legibility.js', bgStdMax: BG_STD_MAX, bgIntrusionMax: BG_INTRUSION_MAX, viewport: `${VW}x${VH}`, results }, null, 2));

  const pad = (s, n) => String(s).padEnd(n);
  console.log('\nKETERBACAAN TEKS — piksel di belakang glif\n');
  for (const [label, r] of Object.entries(results)) {
    const bad = r.hardToRead.length + r.busyBackdrop.length + r.strokeAcross.length;
    console.log(`${pad(label, 14)} ${bad === 0 ? 'BERSIH' : `${bad} temuan`}  (sulit dibaca ${r.hardToRead.length} · latar berkerut ${r.busyBackdrop.length} · goresan melintas ${r.strokeAcross.length})  n=${r.n}  di bawah AA ${r.belowAA}  bgStd maks ${r.bgStdMax} · intrusi maks ${r.bgIntrusionMax}  kontras min ${r.contrastMin}`);
    for (const i of r.hardToRead.slice(0, 3)) console.log(`   kontras  ${pad(i.dataEl || i.tag, 12)} ${i.contrast}:1 < ${i.min}  ${i.fontSize}px  "${i.text}"`);
    for (const i of r.busyBackdrop.slice(0, 3)) console.log(`   latar    ${pad(i.dataEl || i.tag, 12)} bgStd ${i.bgStd} > ${BG_STD_MAX}  ${i.fontSize}px  "${i.text}"`);
    for (const i of r.strokeAcross.slice(0, 3)) console.log(`   goresan  ${pad(i.dataEl || i.tag, 12)} intrusi ${i.bgIntrusion} > ${BG_INTRUSION_MAX}  ${i.fontSize}px  "${i.text}"`);
  }
  console.log('\nditulis:', outPath);
})();
