// Kontras ISIAN GRAFIS terhadap apa yang benar-benar ada di sekelilingnya.
//
// Menambal lubang yang mata temukan di UNPIN-01 (F160). Artefak A2 memuat lima
// batang grafik yang ADA di DOM dengan lebar 92/78/62/46/32% — dan tidak satu
// pun terbaca: isiannya tidak terbedakan dari kotak wadahnya. `render-defects.js`
// melaporkan A2 BERSIH karena ia memeriksa oklusi dan pemotongan, bukan kontras;
// `text-legibility.js` melewatkannya karena ia hanya memeriksa TEKS.
//
// KOREKSI SAAT MEMBANGUN, dan ia mengubah alat ini. Diagnosis pertama saya atas
// A2 — "isiannya tidak terbedakan dari kotak wadahnya" — SALAH. Probe kotaknya:
//
//   bar b1  display=inline  box=0x0  bg=rgb(168,209,74)  style="width:92%"
//
// Warnanya lime terang, kontrasnya baik. Cacatnya: `.bar` adalah `display:inline`,
// dan `width`/`height` tidak berlaku pada elemen inline — jadi kotaknya 0x0 dan
// tak ada satu piksel pun yang dicat. Mata membaca "lima kotak kosong" dengan
// benar; sebabnya yang saya karang.
//
// Maka alat ini punya DUA cek, dan yang pertama tidak butuh ambang sama sekali:
//
//   zeroBox    elemen dengan dimensi persen INLINE (`width: 92%`) yang kotak
//              tercatatnya 0 pada dimensi itu. Deklarasi yang tidak menghasilkan
//              apa pun. Pasti, bukan ambang.
//   faintFill  tanda yang PUNYA kotak tetapi isiannya tak terbedakan dari
//              sekelilingnya.
//
// Pertanyaan cek kedua: **apakah tanda grafis ini terbedakan dari latar tepat di
// sekelilingnya?** Diukur dari piksel render, bukan dari `background-color` vs
// `background-color` — nilai CSS tidak tahu ada gradien, lapisan bening, atau
// tekstur di antara keduanya.
//
// Tiga besaran per tanda, dilaporkan berdampingan (F43):
//
//   ratio      kontras WCAG antara median isian dan median cincin di luar kotak.
//              Ambang 3:1 diambil dari WCAG 2.1 SC 1.4.11 (Non-text Contrast) —
//              standar luar, bukan angka yang kami pilih.
//   deltaL     |ΔL*| antara keduanya. Dilaporkan karena rasio WCAG jenuh pada
//              pasangan gelap-gelap: dua hitam yang beda 4 L* bisa punya rasio
//              1,2 sementara dua abu yang beda 4 L* punya rasio yang lain.
//   edgeDelta  |ΔL*| antara pita 1px di dalam tepi kotak dan bagian dalamnya.
//              Ini PENYELAMAT: tanda tanpa kontras isian tetapi bergaris tepi
//              yang terlihat TETAP terbaca. Tanpa besaran ini alat akan menuduh
//              setiap kotak beroutline.
//
// Yang DIABAIKAN, dan kenapa — batas ini yang membedakan "tanda data" dari
// "hiasan", dan salah satunya akan membuat alat menuduh seluruh halaman:
//   - elemen berteks sendiri  -> itu urusan text-legibility.js
//   - dimensi terkecil < 3px  -> garis rambut, kisi, pembatas: memang samar
//   - luas < 100px^2          -> titik tekstur
//   - luas > 25% viewport     -> itu ground/panel, bukan tanda di atasnya
//
// Pemakaian: node mark-contrast.js <out.json> <label>=<url-atau-path> [...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const outPath = process.argv[2];
const targets = process.argv.slice(3).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
if (!outPath || !targets.length) {
  console.error('Usage: node mark-contrast.js <out.json> <label>=<url-or-path> [...]');
  process.exit(1);
}
const VW = 1440, VH = 900;
const RATIO_MIN = 3.0;      // WCAG 2.1 SC 1.4.11 non-text contrast — standar luar
const EDGE_RESCUE = 8.0;    // pasca-data; lihat catatan kalibrasi di results
const MIN_SIDE = 3, MIN_AREA = 100, MAX_AREA_SHARE = 0.25;
const round = (n, d = 3) => (n === null ? null : Math.round(n * 10 ** d) / 10 ** d);

const SRGB = new Float64Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; SRGB[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const lum = (r, g, b) => 0.2126 * SRGB[r] + 0.7152 * SRGB[g] + 0.0722 * SRGB[b];
const LSTAR = (y) => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);
const wcag = (a, b) => { const hi = Math.max(a, b), lo = Math.min(a, b); return (hi + 0.05) / (lo + 0.05); };
const median = (v) => { if (!v.length) return null; const a = Float64Array.from(v).sort(); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const results = {};

  for (const [label, target] of targets) {
    const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
    const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(1200);

    const marks = await page.evaluate(({ VW, VH, MIN_SIDE, MIN_AREA, MAX_AREA_SHARE }) => {
      const SVG_SHAPE = new Set(['rect', 'circle', 'ellipse', 'path', 'polygon', 'polyline', 'line']);
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        const s = getComputedStyle(el);
        if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.5) continue;
        // teks milik sendiri -> urusan text-legibility.js
        if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;

        const tag = el.tagName.toLowerCase();
        const isSvgShape = SVG_SHAPE.has(tag);
        const bg = s.backgroundColor || '';
        const bgAlpha = (() => { const m = bg.match(/rgba?\(([^)]+)\)/); if (!m) return 0; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; })();
        const paintsBg = bgAlpha > 0.05 || (s.backgroundImage && s.backgroundImage !== 'none');
        // Bentuk SVG ber-`fill: none` DIKELUARKAN. Kotak-batas sebuah <path>
        // outline sebagian besar adalah latar, sehingga isi dan cincinnya sama
        // warna dan alat melaporkan rasio 1 pada kurva hias yang memang tidak
        // dimaksudkan sebagai bidang. Kontras garis adalah pertanyaan lain dan
        // alat ini tidak menjawabnya.
        const paintsSvg = isSvgShape && s.fill && s.fill !== 'none';
        if (!paintsBg && !paintsSvg) continue;

        const r = el.getBoundingClientRect();
        const inline0 = el.getAttribute('style') || '';
        const pct0 = /(width|height)\s*:\s*([\d.]+)%/.exec(inline0);
        if (pct0 && (r.width < 1 || r.height < 1)) {
          out.push({ zeroBox: true, tag, cls: (el.getAttribute('class') || '').slice(0, 40),
                     decl: pct0[0], display: s.display, box: [Math.round(r.width), Math.round(r.height)] });
          continue;
        }
        if (Math.min(r.width, r.height) < MIN_SIDE) continue;
        if (r.width * r.height < MIN_AREA) continue;
        if (r.width * r.height > MAX_AREA_SHARE * VW * VH) continue;
        if (r.bottom <= 1 || r.top >= VH - 1 || r.right <= 1 || r.left >= VW - 1) continue;

        const parent = el.parentElement;
        const sameTagSibs = parent ? [...parent.children].filter((c) => c.tagName === el.tagName).length : 1;
        // Apa yang membedakan TANDA DATA dari panel atau kartu: dimensinya
        // ditetapkan inline sebagai persen (nilai yang digerakkan data), atau ia
        // satu dari kelompok berulang, atau ia bentuk SVG terisi. Panel besar
        // yang warnanya nyaris sama dengan ground halaman adalah keputusan
        // desain yang sah, bukan cacat — dan tanpa saringan ini alat menuduhnya.
        const inlineStyle = el.getAttribute('style') || '';
        const pctDim = /(width|height)\s*:\s*[\d.]+%/.test(inlineStyle);
        // `isSvgShape` sendirian DIBUANG dari definisi tanda: kalibrasi negatif
        // memaksanya. Satu <rect> terisi seluas 755x380 di dalam ilustrasi A1
        // adalah bidang latar, dan alat menuduhnya "tanda samar" — bersama
        // delapan lainnya di dua artefak yang mata nilai bersih. Bentuk SVG kini
        // harus juga satu dari kelompok berulang.
        const isMark = pctDim || sameTagSibs >= 2;
        if (!isMark) continue;
        out.push({
          tag, cls: (el.getAttribute('class') || '').slice(0, 40),
          dataEl: el.getAttribute('data-el') || null,
          kind: isSvgShape ? 'svg' : 'box',
          sibs: sameTagSibs, why: pctDim ? 'dimensi-persen' : (isSvgShape ? 'bentuk-svg' : 'kelompok-berulang'),
          x: Math.max(0, Math.floor(r.left)), y: Math.max(0, Math.floor(r.top)),
          w: Math.min(VW, Math.ceil(r.right)) - Math.max(0, Math.floor(r.left)),
          h: Math.min(VH, Math.ceil(r.bottom)) - Math.max(0, Math.floor(r.top)),
        });
      }
      return out;
    }, { VW, VH, MIN_SIDE, MIN_AREA, MAX_AREA_SHARE });

    const shot = await page.screenshot({ type: 'png' });
    await page.close();
    const { data } = await sharp(shot).removeAlpha().raw().toBuffer({ resolveWithObject: true });

    const at = (x, y) => { const p = (y * VW + x) * 3; return [data[p], data[p + 1], data[p + 2]]; };
    const Lat = (x, y) => { const [r, g, b] = at(x, y); return LSTAR(lum(r, g, b)); };

    const zeroBoxes = marks.filter((m) => m.zeroBox);
    const items = [], faint = [];
    for (const m of marks.filter((m) => !m.zeroBox)) {
      if (m.w < MIN_SIDE || m.h < MIN_SIDE) continue;
      const x0 = m.x, y0 = m.y, x1 = m.x + m.w - 1, y1 = m.y + m.h - 1;

      // ISI: kotak dikerut 2px supaya garis tepi/anti-alias tidak ikut
      const inset = Math.min(2, Math.floor(Math.min(m.w, m.h) / 3));
      const fillL = [], fillPx = [];
      for (let y = y0 + inset; y <= y1 - inset; y++) for (let x = x0 + inset; x <= x1 - inset; x++) {
        fillL.push(Lat(x, y)); fillPx.push(at(x, y));
      }
      if (fillL.length < 9) continue;

      // CINCIN: pita 2..5px di luar kotak
      const ringL = [], ringPx = [];
      for (let d = 2; d <= 5; d++) {
        for (let x = x0 - d; x <= x1 + d; x++) {
          for (const y of [y0 - d, y1 + d]) if (x >= 0 && x < VW && y >= 0 && y < VH) { ringL.push(Lat(x, y)); ringPx.push(at(x, y)); }
        }
        for (let y = y0 - d; y <= y1 + d; y++) {
          for (const x of [x0 - d, x1 + d]) if (x >= 0 && x < VW && y >= 0 && y < VH) { ringL.push(Lat(x, y)); ringPx.push(at(x, y)); }
        }
      }
      if (ringL.length < 12) continue;

      // TEPI: pita 1px tepat di dalam kotak — penyelamat "bergaris tepi"
      const edgeL = [];
      for (let x = x0; x <= x1; x++) { edgeL.push(Lat(x, y0)); edgeL.push(Lat(x, y1)); }
      for (let y = y0; y <= y1; y++) { edgeL.push(Lat(x0, y)); edgeL.push(Lat(x1, y)); }

      const mFill = median(fillL), mRing = median(ringL), mEdge = median(edgeL);
      // CACAT VERSI 1: rasio dihitung dari piksel yang kebetulan berada di TENGAH
      // LARIK, bukan di median luminansi. Untuk kotak separuh gelap separuh terang
      // itu memilih piksel sembarang, dan alat melaporkan `rasio 1` berdampingan
      // dengan `ΔL* 61,58` pada elemen yang sama — dua angka dari alat yang sama
      // yang tidak mungkin dua-duanya benar. Sekarang luminansi dibalik dari L*
      // median, jadi kedua besaran membaca piksel yang sama.
      const YfromL = (L) => (L > 8 ? ((L + 16) / 116) ** 3 : L / 903.3);
      const ratio = wcag(YfromL(mFill), YfromL(mRing));
      const deltaL = Math.abs(mFill - mRing);
      const edgeDelta = Math.abs(mEdge - mFill);
      const fillStd = (() => { const mu = fillL.reduce((a, b) => a + b, 0) / fillL.length; return Math.sqrt(fillL.reduce((a, b) => a + (b - mu) ** 2, 0) / fillL.length); })();

      const rec = {
        tag: m.tag, cls: m.cls, dataEl: m.dataEl, kind: m.kind, sibs: m.sibs, why: m.why,
        box: [m.x, m.y, m.w, m.h],
        ratio: round(ratio, 2), deltaL: round(deltaL, 2), edgeDelta: round(edgeDelta, 2), fillStd: round(fillStd, 2),
      };
      items.push(rec);
      // MENYALA hanya untuk kotak ber-DIMENSI PERSEN INLINE. Lingkup ini sempit
      // dan sengaja: itulah satu-satunya pola yang kontrol dua sisi memvalidasi
      // (`fill bad1` menyala 3/3, `fill good1` diam 3/3). Bentuk SVG dan wadah
      // tetap DIUKUR dan tercatat di `all`, tetapi tidak memvonis — pada dua
      // artefak yang mata nilai bersih, lingkup lebar menuduh 9 dan 13 bidang
      // yang seluruhnya latar ilustrasi atau track. Melebarkan lingkup ini butuh
      // instans positif yang nyata, bukan penyetelan ambang.
      if (rec.why === 'dimensi-persen' && ratio < RATIO_MIN && edgeDelta < EDGE_RESCUE) faint.push(rec);
    }

    faint.sort((a, b) => a.ratio - b.ratio);
    results[label] = {
      n: items.length, faint: faint.length, zeroBox: zeroBoxes.length, zeroBoxItems: zeroBoxes,
      ratioMin: items.length ? Math.min(...items.map((i) => i.ratio)) : null,
      belowRatio: items.filter((i) => i.ratio < RATIO_MIN).length,
      rescuedByEdge: items.filter((i) => i.ratio < RATIO_MIN && i.edgeDelta >= EDGE_RESCUE).length,
      items: faint.slice(0, 30), all: items,
    };
    const r = results[label];
    const verdict = r.zeroBox || r.faint ? `${String(r.zeroBox).padStart(2)} kotak-nol · ${String(r.faint).padStart(2)} isian samar` : 'BERSIH                    ';
    console.log(`${label.padEnd(14)} ${verdict}  (tanda ${r.n} · di bawah ${RATIO_MIN}:1 ${r.belowRatio} · diselamatkan tepi ${r.rescuedByEdge} · rasio min ${r.ratioMin})`);
    for (const z of zeroBoxes.slice(0, 6)) console.log(`   KOTAK-NOL ${(z.cls || z.tag).slice(0, 22).padEnd(24)} ${z.decl} pada display:${z.display} -> ${z.box.join('x')}`);
    for (const f of faint.slice(0, 6)) console.log(`   ${(f.dataEl || f.cls || f.tag).slice(0, 26).padEnd(28)} rasio ${String(f.ratio).padEnd(5)} ΔL* ${String(f.deltaL).padEnd(6)} tepi ${f.edgeDelta}  ${f.box.join(',')}`);
  }

  fs.writeFileSync(outPath, JSON.stringify({ tool: 'mark-contrast', ratioMin: RATIO_MIN, edgeRescue: EDGE_RESCUE, viewport: [VW, VH], results }, null, 2));
  console.log(`\nditulis: ${outPath}`);
  await browser.close();
})();
