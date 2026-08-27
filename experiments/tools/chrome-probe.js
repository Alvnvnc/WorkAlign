// Kenapa pita chrome tidak terdeteksi? Cetak SEMUA elemen selebar hampir penuh
// di 200px teratas beserta sifat yang dipakai `shot.js` untuk memutuskan, supaya
// kegagalan deteksinya bisa didiagnosis dan bukan ditebak.
//
// Pemakaian: node chrome-probe.js <url>
const { chromium } = require('playwright');

(async () => {
  const [, , url, fracArg] = process.argv;
  const FRAC = +(fracArg || 0.9);
  if (!url) { console.error('Pemakaian: node chrome-probe.js <url> [fraksiLebar] [out.json]'); process.exit(1); }
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(3000);

  const rows = await p.evaluate((FRAC) => {
    const VW = window.innerWidth;
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.height <= 0 || r.top < -2 || r.top > 200) continue;
      if (r.width < FRAC * VW) continue;
      out.push({
        lebarFrac: +(r.width / VW).toFixed(3),
        tag: el.tagName.toLowerCase(),
        id: el.id || '',
        top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height),
        pos: s.position,
        struktural: /^(header|nav)$/i.test(el.tagName) || el.getAttribute('role') === 'banner',
        tautan: el.querySelectorAll('a').length,
        tombol: el.querySelectorAll('button').length,
        judul: el.querySelectorAll('h1,h2').length,
        teks: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 50),
      });
    }
    return out;
  }, FRAC);

  const outJson = process.argv[4];
  if (outJson) {
    require('fs').writeFileSync(outJson, JSON.stringify({ url, rows }, null, 1));
    console.log(`${outJson} · ${rows.length} baris`);
    await b.close();
    return;
  }

  const k = (s, n) => String(s).padEnd(n).slice(0, n);
  const a = (s, n) => String(s).padStart(n);
  console.log(`${url}\n`);
  console.log(k('tag', 10) + a('atas-bawah', 12) + a('tinggi', 8) + a('posisi', 10)
    + a('struk', 7) + a('a', 4) + a('btn', 5) + a('h1/2', 6) + '  teks');
  console.log('-'.repeat(104));
  for (const r of rows.slice(0, 25)) {
    console.log(k(r.tag + (r.id ? '#' + r.id : ''), 10) + a(`${r.top}-${r.bottom}`, 12)
      + a(r.h, 8) + a(r.pos, 10) + a(r.struktural ? 'ya' : '-', 7)
      + a(r.tautan, 4) + a(r.tombol, 5) + a(r.judul, 6) + '  ' + r.teks);
  }
  await b.close();
})();
