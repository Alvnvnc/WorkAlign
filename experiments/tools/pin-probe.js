// Dipaku atau dihitung? Ubah tinggi konten dan tinggi viewport; kalau offset
// atas kontainer bergeser mengikuti keduanya, ia DIHITUNG.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const url = 'file://' + path.resolve(process.argv[2]);
  const rows = [];
  for (const h of [700, 900, 1100]) {
    for (const extra of ['', ' Kalimat tambahan yang memperpanjang heading ini secara signifikan sehingga jumlah barisnya bertambah.']) {
      const p = await b.newPage({ viewport: { width: 1440, height: h }, deviceScaleFactor: 1 });
      await p.goto(url, { waitUntil: 'networkidle' });
      if (extra) await p.evaluate((t) => { const e = document.querySelector('[data-el="heading"]'); e.textContent = e.textContent + t; }, extra);
      await p.waitForTimeout(150);
      const r = await p.evaluate(() => {
        const c = document.querySelector('[data-el="container"]').getBoundingClientRect();
        const s = document.querySelector('[data-el="section"]').getBoundingClientRect();
        return { top: Math.round(c.top), ch: Math.round(c.height), sh: Math.round(s.height),
                 ov: document.documentElement.scrollWidth > document.documentElement.clientWidth };
      });
      rows.push({ h, panjang: extra ? 'panjang' : 'asli', ...r });
      await p.close();
    }
  }
  await b.close();
  console.log('viewport  konten   top   tinggiKontainer  tinggiSection  overflow  prediksi(dihitung)');
  for (const r of rows) {
    const pred = Math.round((Math.max(r.sh, r.h) - r.ch) / 2);
    console.log(`${String(r.h).padEnd(9)} ${r.panjang.padEnd(8)} ${String(r.top).padEnd(5)} ${String(r.ch).padEnd(16)} ${String(r.sh).padEnd(14)} ${String(r.ov).padEnd(9)} ${pred}`);
  }
})();
