// Ukur M4 dan besaran F261 pada ketiga lengan — DILAPORKAN, bukan dikejar (F266).
// Fungsi pengukur dipotong dari EXPERT-REF-02/uji-mekanisme.js, bukan diketik ulang.
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const W = 1440, H = 900;
const t = fs.readFileSync(path.resolve('../EXPERT-REF-02/uji-mekanisme.js'), 'utf8');
const i = t.indexOf('const ukur = '); const m = '}, { W, H });';
const ukur = new Function('W', 'H', t.slice(i, t.indexOf(m, i) + m.length) + '\nreturn ukur;')(W, H);
(async () => {
  const b = await chromium.launch(); const out = [];
  for (const a of ['K', 'P', 'E']) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto('file://' + path.resolve(`runs/${a}/index.html`), { waitUntil: 'domcontentloaded' });
    await p.waitForTimeout(6000);
    const r = await ukur(p); await p.close();
    out.push({ lengan: a, ...r });
    console.log(`${a}  peran=${String(r.perananTeks).padStart(2)}  blok=${String(r.blokTeks).padStart(2)}  ` +
      `materi=${String(r.materiDominan).padStart(2)}  iris=${String(r.teksBeririsanMateri).padStart(2)}  ` +
      `tembus=${String(r.tembusTepi).padStart(2)}  rentangTipe=${String(r.rentangTipe).padStart(6)}  font=${r.fontTeratas}`);
  }
  await b.close();
  fs.writeFileSync('m4-lengan.json', JSON.stringify({
    _apa: 'M4 dan besaran F261 pada ketiga lengan — dilaporkan, tidak dikejar (protocol.md §6, F266)',
    _fungsi: 'dipotong saat jalan dari EXPERT-REF-02/uji-mekanisme.js',
    _acuan: { 'house UI lama (F260)': 3.81, 'exemplar lisa.locomotive.ca': 1.0,
              'referensi EXPERT-REF-02': [10.0, 26.64, 40.8] },
    lengan: out }, null, 1));
  console.log('\nditulis: m4-lengan.json');
})();
