// KANDIDAT gerbang kelima: komposisi. Belum G5 — belum terkalibrasi.
//
// F52 menunjukkan G4 memberi skor identik (4/4·4/4) pada v1 yang separuh kanan
// halamannya kosong dan v2 yang komposisinya selesai. Alat ini mencoba mengukur
// selisih itu.
//
// Gagasannya BUKAN "makin penuh makin baik" — ruang kosong adalah desain yang
// benar, dan metrik yang menghukumnya akan mengulangi kegagalan kalibrasi F43
// (mengukur keseragaman, menyangka mengukur keahlian). Yang diukur: apakah
// halaman KONSISTEN soal seberapa lebar dirinya.
//
//   fill      — rata-rata rentang pita / lebar yang HALAMAN ITU SENDIRI tunjukkan
//               (persentil-90 rentang pita). Halaman sempit yang konsisten = 1,0.
//   sidedness — rata-rata |celah kiri − celah kanan| / lebar dalam. Layout
//               terpusat = ~0 walau sempit; layout yang voidnya menumpuk di satu
//               sisi = tinggi.
//
// Cacat yang dikejar = fill rendah DAN sidedness tinggi: halaman membuktikan
// dirinya selebar X di satu pita, lalu memakai jauh kurang dari X di pita lain,
// dan sisanya menumpuk di satu sisi.
//
// PREDIKSI, DITULIS SEBELUM DIJALANKAN:
//   1. v1 fill < v2 fill, selisih jelas (>0,15). Kalau tidak, metrik ini mati.
//   2. HERO-01 referensi dan kontrol generik (keduanya terpusat) sidedness ~0
//      walau fill mungkin rendah — kalau sidedness mereka tinggi, metriknya
//      menghukum pemusatan dan salah.
//   3. v2 sidedness ~0.
// Kalau prediksi 1 gagal, alat ini dibuang, bukan disetel sampai menang.
//
// ---- HASIL PERCOBAAN 1: PREDIKSI 1 GAGAL ----------------------------------
// v1 fill 0,745 · v2 0,774 · hero-ref 0,764 · B3-struct 0,752 — keempatnya
// berimpit dalam 0,03. `fill` tidak mengukur cacat ini dan dinyatakan mati.
// Prediksi 2 bertahan (terpusat -> sidedness 0,000, pemusatan tidak dihukum).
// Prediksi 3 gagal: v2 sidedness 0,226, bukan ~0.
//
// Sebabnya: baris metrik v1 MEMBENTANG PENUH, jadi geometri batas v1 dan v2
// nyaris sama. Yang berbeda massa di dalam kotak itu, bukan rentangnya.
//
// ---- PERCOBAAN 2: occupancy (luas, bukan rentang) -------------------------
// Rasterkan kotak-batas isi, hitung pangsa sel yang tertutupi elemen isi.
//
// PREDIKSI PERCOBAAN 2, DITULIS SEBELUM DIJALANKAN:
//   4. occupancy v2 − v1 > 0,15 (kasar: v1 ~0,42 vs v2 ~0,62).
//   5. Kontrol terpusat (hero-ref, B3-struct) TIDAK boleh lebih rendah dari v1.
//      Kalau lebih rendah, metriknya menghukum halaman kurus yang baik-baik saja
//      dan salah — dibuang seperti `fill`.
//
// PERINGATAN KEJUJURAN: sesudah percobaan 1, pasangan v1/v2 BUKAN LAGI data
// holdout — saya sudah melihatnya. Metrik yang memisahkannya sekarang adalah
// bukti yang LEBIH LEMAH daripada kalau ia berhasil pada percobaan pertama.
// Ia tidak boleh dinaikkan jadi gerbang sebelum diuji pada pasangan baru.
//
// Pemakaian: node composition.js <out.json> <label>=<path> [...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outPath = process.argv[2];
const targets = process.argv.slice(3).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });

const probe = () => {
  const cont = document.querySelector('[data-el="container"]');
  if (!cont) return { error: 'tidak ada [data-el="container"]' };
  const cs = getComputedStyle(cont);
  const cr = cont.getBoundingClientRect();
  const innerLeft = cr.left + parseFloat(cs.paddingLeft);
  const innerRight = cr.right - parseFloat(cs.paddingRight);
  const innerWidth = innerRight - innerLeft;

  // elemen "isi": punya teks langsung, atau latar/border terlihat, atau media
  const boxes = [];
  for (const el of cont.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length);
    const hasFill = !/rgba?\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor);
    const isMedia = /^(img|svg|canvas|video|picture)$/i.test(el.tagName);
    if (!hasText && !hasFill && !isMedia) continue;
    boxes.push({ top: r.top, bottom: r.bottom, left: r.left, right: r.right });
  }
  if (!boxes.length) return { error: 'tidak ada elemen isi' };

  const top = Math.min(...boxes.map((b) => b.top));
  const bottom = Math.max(...boxes.map((b) => b.bottom));

  const STEP = 4;
  const bands = [];
  for (let y = top; y < bottom; y += STEP) {
    const hit = boxes.filter((b) => b.top < y + STEP && b.bottom > y);
    if (!hit.length) continue; // celah vertikal antar blok = ruang kosong sengaja
    const minX = Math.min(...hit.map((b) => b.left));
    const maxX = Math.max(...hit.map((b) => b.right));
    bands.push({
      y: Math.round(y),
      span: (maxX - minX) / innerWidth,
      leftGap: (minX - innerLeft) / innerWidth,
      rightGap: (innerRight - maxX) / innerWidth,
    });
  }
  if (!bands.length) return { error: 'tidak ada pita berisi' };

  // --- percobaan 2: occupancy 2D pada kotak-batas isi ---
  const GRID_X = 96, GRID_Y = 64;
  const cellW = (Math.max(...boxes.map((b) => b.right)) - Math.min(...boxes.map((b) => b.left))) / GRID_X;
  const bbL = Math.min(...boxes.map((b) => b.left));
  const cellH = (bottom - top) / GRID_Y;
  let filled = 0;
  for (let gx = 0; gx < GRID_X; gx++) {
    for (let gy = 0; gy < GRID_Y; gy++) {
      const cx = bbL + (gx + 0.5) * cellW, cy = top + (gy + 0.5) * cellH;
      if (boxes.some((b) => b.left <= cx && b.right >= cx && b.top <= cy && b.bottom >= cy)) filled++;
    }
  }
  const occupancy = filled / (GRID_X * GRID_Y);

  const spans = bands.map((b) => b.span).sort((a, b) => a - b);
  const declared = spans[Math.min(spans.length - 1, Math.floor(spans.length * 0.9))];
  const fill = bands.reduce((a, b) => a + Math.min(1, b.span / declared), 0) / bands.length;
  const sidedness = bands.reduce((a, b) => a + Math.abs(b.leftGap - b.rightGap), 0) / bands.length;

  return {
    innerWidth: Math.round(innerWidth),
    contentHeight: Math.round(bottom - top),
    bands: bands.length,
    declaredSpan: +declared.toFixed(4),
    fill: +fill.toFixed(4),
    sidedness: +sidedness.toFixed(4),
    occupancy: +occupancy.toFixed(4),
  };
};

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const results = {};
  for (const [label, file] of targets) {
    const url = /^https?:/.test(file) ? file : 'file://' + path.resolve(file);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(600);
    const r = await page.evaluate(probe);
    await page.close();
    results[label] = r;
    console.log(r.error
      ? `${label.padEnd(28)} ERROR: ${r.error}`
      : `${label.padEnd(28)} occupancy=${r.occupancy.toFixed(3)}   fill=${r.fill.toFixed(3)}  sidedness=${r.sidedness.toFixed(3)}`);
  }
  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log('ditulis:', outPath);
})();
