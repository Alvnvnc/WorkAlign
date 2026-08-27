// Daftar populasi exemplar — protocol.md §3b butir 1.
// Delapan tautan situs pertama dari tiap galeri, apa adanya, beserta tanggal akses.
// Tidak ada penyaringan selera di sini; penyaringan ada di butir 2 dan 3.
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const fs = require('fs');

const GALERI = [
  ['mesh3d', 'https://mesh3d.gallery/websites'],
  ['godly', 'https://godly.design/sites'],
];

(async () => {
  const b = await chromium.launch();
  const hasil = {};
  for (const [nama, url] of GALERI) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.waitForTimeout(6000);
      const data = await p.evaluate(() => {
        const host = location.hostname.replace(/^www\./, '');
        const out = [];
        for (const a of document.querySelectorAll('a[href]')) {
          let h;
          try { h = new URL(a.href, location.href); } catch { continue; }
          if (!/^https?:$/.test(h.protocol)) continue;
          const hh = h.hostname.replace(/^www\./, '');
          if (hh === host || hh.endsWith('.' + host)) continue;      // tautan internal
          if (/(twitter|x|instagram|linkedin|facebook|github|youtube|awwwards|vercel|patreon|buymeacoffee|producthunt|dribbble|behance)\./.test(hh)) continue;
          const teks = (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);
          out.push({ href: h.origin + (h.pathname === '/' ? '' : h.pathname), host: hh, teks });
        }
        return { judul: document.title, jumlahAnchor: document.querySelectorAll('a[href]').length, keluar: out };
      });
      const unik = [];
      const lihat = new Set();
      for (const r of data.keluar) {
        if (lihat.has(r.host)) continue;
        lihat.add(r.host);
        unik.push(r);
      }
      hasil[nama] = { url, judul: data.judul, anchor_total: data.jumlahAnchor,
                      keluar_unik: unik.length, delapan_pertama: unik.slice(0, 8), semua: unik };
      console.log(`${nama.padEnd(8)} judul="${data.judul.slice(0, 50)}" anchor=${data.jumlahAnchor} keluar-unik=${unik.length}`);
      for (const r of unik.slice(0, 8)) console.log(`   ${r.host.padEnd(30)} ${r.teks}`);
    } catch (e) {
      hasil[nama] = { url, galat: e.message.split('\n')[0] };
      console.log(`${nama.padEnd(8)} GAGAL: ${e.message.split('\n')[0]}`);
    }
    await p.close();
  }
  await b.close();
  fs.writeFileSync('exemplar/daftar.json', JSON.stringify({
    _apa: 'Populasi exemplar KONSEP-01 (protocol.md §3b butir 1) — apa adanya, tanpa seleksi',
    _tanggal_akses: '2026-08-21',
    _flag: { viewport: [1440, 900], waitUntil: 'domcontentloaded', settle_ms: 6000 },
    galeri: hasil,
  }, null, 1));
  console.log('\nditulis: exemplar/daftar.json');
})();
