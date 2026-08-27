// §3b butir 2 — saringan teknis populasi exemplar.
// Flag IDENTIK EXPERT-REF-02 kanal penuh: 1440x900, settle 4000 ms, dcl,nobadge,nocmp,
// dua replikat. Flag TIDAK diubah per-situs (F219). Ambang delta DIBACA dari
// REF-01/replicate-guard.json, tidak disalin (F169).
//
// Probe DOM memakai fungsi ukur yang DIPOTONG dari EXPERT-REF-02/uji-mekanisme.js,
// sama seperti SELISIH-01 — bukan diketik ulang.
//
// Pemakaian: node saring-exemplar.js <mulai> <akhir>
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const T = path.resolve('../tools');
const RG = JSON.parse(fs.readFileSync(path.join(T, '../REF-01/replicate-guard.json')));
const W = 1440, H = 900;

const teks = fs.readFileSync(path.resolve('../EXPERT-REF-02/uji-mekanisme.js'), 'utf8');
const i0 = teks.indexOf('const ukur = ');
const tanda = '}, { W, H });';
const potongan = teks.slice(i0, teks.indexOf(tanda, i0) + tanda.length);
const ukur = new Function('W', 'H', potongan + '\nreturn ukur;')(W, H);

const daftar = JSON.parse(fs.readFileSync('exemplar/daftar.json', 'utf8'));
const situs = [];
for (const [g, d] of Object.entries(daftar.galeri)) {
  for (const s of (d.delapan_pertama || [])) if (s.href) situs.push({ galeri: g, host: s.host, url: s.href });
}
const [mulai, akhir] = [Number(process.argv[2] || 0), Number(process.argv[3] || situs.length)];
fs.mkdirSync('exemplar/captures', { recursive: true });

const jalan = (c, a, o) => execFileSync(c, a, { stdio: 'pipe', ...o }).toString();

(async () => {
  const b = await chromium.launch();
  const out = [];
  for (const s of situs.slice(mulai, akhir)) {
    const slug = s.host.replace(/[^a-z0-9]+/gi, '-');
    const r = { galeri: s.galeri, host: s.host, url: s.url, slug };
    try {
      for (const rep of ['rep1', 'rep2']) {
        jalan('node', [path.join(T, 'shot.js'), s.url,
                       path.resolve(`exemplar/captures/${slug}-${rep}.png`),
                       '1440', '900', '4000', 'dcl,nobadge,nocmp']);
      }
      fs.writeFileSync(`exemplar/captures/${slug}-manifest.json`, JSON.stringify({
        samples: [{ label: 'A', png: `${slug}-rep1.png` }, { label: 'A#2', png: `${slug}-rep2.png` }] }));
      jalan('node', [path.join(T, 'detail-density.js'), `${slug}-manifest.json`, `${slug}-ukur.json`],
            { cwd: path.resolve('exemplar/captures') });
      const U = JSON.parse(fs.readFileSync(`exemplar/captures/${slug}-ukur.json`)).perSample;
      r.density = +U['A'].density.toFixed(5);
      r.gini = +U['A'].gini.toFixed(4);
      r.deltaReplikat = +Math.abs(U['A'].density - U['A#2'].density).toFixed(5);
      r.ambangDelta = RG.ambang;
      r.stabil = r.deltaReplikat < RG.ambang;
      let galat = '';
      try {
        galat = jalan('python3', [path.join(T, 'error-screen.py'),
                                  path.resolve(`exemplar/captures/${slug}-rep1.png`),
                                  path.resolve(`exemplar/captures/${slug}-rep2.png`)]);
      } catch (e) { galat = (e.stdout || '').toString(); }
      r.halamanGalat = galat.split('\n').filter((l) => l.includes('HALAMAN GALAT')).length;
      const p = await b.newPage({ viewport: { width: W, height: H } });
      await p.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await p.waitForTimeout(4000);
      Object.assign(r, await ukur(p));
      await p.close();
      r.lolosSaringan = r.stabil && r.halamanGalat === 0;
    } catch (e) {
      r.galat = e.message.split('\n')[0].slice(0, 140);
      r.lolosSaringan = false;
    }
    out.push(r);
    console.log(`${String(r.host).padEnd(24)} d=${String(r.density ?? '—').padEnd(8)} Δ=${String(r.deltaReplikat ?? '—').padEnd(8)} ` +
                `peran=${String(r.perananTeks ?? '—').padEnd(3)} materi=${String(r.materiDominan ?? '—').padEnd(3)} ` +
                `tembus=${String(r.tembusTepi ?? '—').padEnd(3)} rentang=${String(r.rentangTipe ?? '—').padEnd(6)} ` +
                `${r.lolosSaringan ? 'lolos' : 'GAGAL ' + (r.galat || (r.halamanGalat ? 'halaman-galat' : 'tak stabil'))}`);
  }
  await b.close();
  const f = fs.existsSync('exemplar/saring.json')
    ? JSON.parse(fs.readFileSync('exemplar/saring.json', 'utf8')) : { _apa: 'Saringan teknis populasi exemplar (protocol.md §3b butir 2)', _flag: 'shot.js 1440 900 4000 dcl,nobadge,nocmp — identik EXPERT-REF-02 kanal penuh; tidak diubah per-situs (F219)', _ambang_sumber: 'REF-01/replicate-guard.json', hasil: [] };
  f.hasil = f.hasil.filter((x) => !out.some((y) => y.host === x.host)).concat(out);
  fs.writeFileSync('exemplar/saring.json', JSON.stringify(f, null, 1));
  console.log('\nditulis: exemplar/saring.json (' + f.hasil.length + ' situs)');
})();
