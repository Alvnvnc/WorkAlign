// §3b butir 1 untuk mesh3d, revisi: halaman detail memuat tautan BAGI-BAGI (bsky, dst)
// lebih dulu, jadi daftar hitam bagi-bagi diperluas dan SELURUH kandidat luar dicatat
// supaya pemilihannya dapat diperiksa.
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const fs = require('fs');
const BAGI = /(^|\.)((bsky|bluesky|twitter|x|instagram|linkedin|facebook|github|youtube|reddit|pinterest|threads|mastodon|t|tumblr|whatsapp|telegram|awwwards|vercel|netlify|patreon|producthunt|dribbble|behance)\.)/;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('https://mesh3d.gallery/websites', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(6000);
  const internal = await p.evaluate(() => {
    const out = [];
    for (const a of document.querySelectorAll('a[href]')) {
      const h = new URL(a.href, location.href);
      if (h.hostname.replace(/^www\./, '') !== 'mesh3d.gallery') continue;
      if (!/^\/website\/[^/]+$/.test(h.pathname)) continue;
      out.push(h.pathname);
    }
    return [...new Set(out)];
  });
  const hasil = [];
  for (const path of internal.slice(0, 8)) {
    const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      await d.goto('https://mesh3d.gallery' + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await d.waitForTimeout(4000);
      const semua = await d.evaluate(() => {
        const o = [];
        for (const a of document.querySelectorAll('a[href]')) {
          const h = new URL(a.href, location.href);
          const hh = h.hostname.replace(/^www\./, '');
          if (hh === 'mesh3d.gallery' || !/^https?:$/.test(h.protocol)) continue;
          o.push({ host: hh, href: h.origin, teks: (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
        }
        const s = new Set();
        return o.filter((r) => (s.has(r.host) ? false : s.add(r.host)));
      });
      const situs = semua.find((r) => !new RegExp(BAGI.source).test('.' + r.host)) || null;
      hasil.push({ detail: path, kandidat_luar: semua, situs });
      console.log(`${path.padEnd(60)} -> ${situs ? situs.host : 'TIDAK ADA'}   [kandidat: ${semua.map((r) => r.host).join(', ')}]`);
    } catch (e) { hasil.push({ detail: path, galat: e.message.split('\n')[0] }); console.log(path, 'GALAT'); }
    await d.close();
  }
  await b.close();
  const f = JSON.parse(fs.readFileSync('exemplar/daftar.json', 'utf8'));
  f.galeri.mesh3d.catatan = 'Halaman daftar tidak memuat tautan luar; situs didaftar lewat satu lompatan mekanis ke halaman detail internal. Tautan bagi-bagi (bsky dsb) disaring daftar hitam; seluruh kandidat per halaman ikut disimpan.';
  f.galeri.mesh3d.delapan_pertama = hasil.map((h) => (h.situs ? { href: h.situs.href, host: h.situs.host, teks: h.detail } : { galat: h.galat || 'tanpa tautan luar', teks: h.detail }));
  f.galeri.mesh3d.detail_mentah = hasil;
  fs.writeFileSync('exemplar/daftar.json', JSON.stringify(f, null, 1));
  console.log('\ndiperbarui: exemplar/daftar.json');
})();
