// Simpan HTML terender sebuah halaman setelah digulir sampai muatan malasnya
// keluar. Dipakai untuk memanen BINGKAI SAMPEL dari halaman daftar.
//
// Kenapa bukan provenance.js: alat itu menunggu `networkidle`, dan halaman
// pasar/daftar tak pernah diam — ia habis waktu tanpa hasil. Kenapa bukan
// mengumpulkan <a href> saja: sebagian pasar tidak memakai anchor sama sekali,
// jadi tautan yang dicari hanya ada di dalam muatan halaman. Menyimpan HTML
// mentah membuat bingkainya bisa diperiksa ulang kapan pun tanpa menembak
// situsnya lagi — syarat yang sama dengan `provenance.js --dari-berkas`.
//
// Pemakaian: node page-html.js <url> <out.html> [gulir=6] [jedaMs=1200]
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const [, , url, out, gulirArg, jedaArg] = process.argv;
  if (!url || !out) {
    console.error('Pemakaian: node page-html.js <url> <out.html> [gulir] [jedaMs]');
    process.exit(1);
  }
  const GULIR = +(gulirArg || 6);
  const JEDA = +(jedaArg || 1200);

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForTimeout(5000);

  // yang tak pernah tergulir tak pernah masuk bingkai — itu bias pengambilan
  // sampel yang diam-diam, jadi jumlah gulirnya dicatat bersama hasilnya
  for (let i = 0; i < GULIR; i++) {
    await p.evaluate(() => window.scrollBy(0, window.innerHeight));
    await p.waitForTimeout(JEDA);
  }

  fs.writeFileSync(out, await p.content());
  console.log(`${out} · ${fs.statSync(out).size} bita · gulir ${GULIR} · jeda ${JEDA}ms`);
  await b.close();
})();
