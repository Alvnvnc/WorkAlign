// Cari OVERLAY PENANDA KUTUB: elemen mengambang kecil yang menaut ke situs
// builder (framer.com / webflow.com) atau ke penyedia widget. Lencana semacam
// ini ada di setiap demo templat dan tidak pernah ada di situs produksi
// berbayar — membiarkannya berarti menanam label kutub di dalam gambar.
//
// Pemakaian: node overlay-probe.js <url> [out.json]
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const [, , url, out] = process.argv;
  if (!url) { console.error('Pemakaian: node overlay-probe.js <url> [out.json]'); process.exit(1); }
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(3000);

  const rows = await p.evaluate(() => {
    const out = [];
    const VW = window.innerWidth, VH = window.innerHeight;
    for (const el of document.querySelectorAll('body *')) {
      const s = getComputedStyle(el);
      if (s.position !== 'fixed' && s.position !== 'absolute') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (r.width > 400 || r.height > 120) continue;
      if (r.bottom < VH * 0.55 || r.top > VH || r.left > VW || r.right < 0) continue;
      const a = el.tagName === 'A' ? el : el.querySelector('a');
      const href = a ? a.href : '';
      out.push({
        tag: el.tagName.toLowerCase(), id: el.id || '',
        cls: (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/)[0] || '',
        w: Math.round(r.width), h: Math.round(r.height),
        x: Math.round(r.left), y: Math.round(r.top),
        href, teks: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 40),
      });
    }
    return out;
  });

  // hanya yang PALING LUAR per posisi, supaya anak-anaknya tidak dihitung ganda
  const uniq = [];
  for (const r of rows) if (!uniq.some((u) => u.x === r.x && u.y === r.y)) uniq.push(r);

  if (out) fs.writeFileSync(out, JSON.stringify({ url, overlay: uniq }, null, 1));
  console.log(url);
  for (const r of uniq) {
    console.log(`  ${r.tag}${r.id ? '#' + r.id : ''}${r.cls ? '.' + r.cls : ''} ${r.w}x${r.h} @${r.x},${r.y} `
      + `${r.href ? '-> ' + r.href.slice(0, 48) : ''} "${r.teks}"`);
  }
  if (!uniq.length) console.log('  (tak ada overlay mengambang di paruh bawah)');
  await b.close();
})();
