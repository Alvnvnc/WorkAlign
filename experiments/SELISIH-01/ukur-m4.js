// SELISIH-01 sumbu sekunder — M4 (rentang tipe) pada dua jangkar LANTAI-03.
//
// Kesetiaan salinan TIDAK diklaim, ia DIBUKTIKAN dua kali:
//   1. fungsi pengukurnya tidak diketik ulang — ia DIPOTONG dari teks
//      `../EXPERT-REF-02/uji-mekanisme.js` saat jalan, lalu dipakai apa adanya;
//   2. keempat angka negatif F261 wajib direproduksi persis (A1 5,20 · N4 5,44 ·
//      B5 5,20 · X1 5,04) sebelum angka jangkar ditulis. Gagal -> keluar kode 1
//      dan tidak menulis apa pun (protocol.md §4 butir 4).
//
// Alat sumbernya TIDAK disunting (ATURAN-HARNESS §3).
//
// Pemakaian: node ukur-m4.js
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const W = 1440, H = 900;
const SUMBER = path.resolve('../EXPERT-REF-02/uji-mekanisme.js');
const teks = fs.readFileSync(SUMBER, 'utf8');
const i = teks.indexOf('const ukur = ');
const tanda = '}, { W, H });';
const j = teks.indexOf(tanda, i);
if (i < 0 || j < 0) { console.error('GAGAL memotong fungsi ukur dari sumber'); process.exit(1); }
const potongan = teks.slice(i, j + tanda.length);
const ukur = new Function('W', 'H', potongan + '\nreturn ukur;')(W, H);

// Empat negatif F261, path persis seperti di uji-mekanisme.js
const GUARD = [
  ['A1 (L14)', '../UNPIN-01/runs/A1/index.html', 5.20],
  ['N4 (L15)', '../BUILD-03/runs/N4/index.html', 5.44],
  ['B5 (L16)', '../UNPIN-01/runs/B5/index.html', 5.20],
  ['X1 (L18)', '../BUILD-03/runs/X1/index.html', 5.04],
];
const JANGKAR = [
  ['J-B2-K', '../EXPERT-PAIR-02/runs/B2-K/index.html'],
  ['J-B2-H', '../EXPERT-PAIR-02/runs/B2-H/index.html'],
  ['D-G-K', '../EXPERT-PAIR-03/runs/G-K/index.html'],
  ['D-G-E', '../EXPERT-PAIR-03/runs/G-E/index.html'],
];

(async () => {
  const b = await chromium.launch();
  const jalan = async ([nama, rel]) => {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto('file://' + path.resolve(rel), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForTimeout(6000);          // flag identik uji-mekanisme.js (F219)
    const r = await ukur(p);
    await p.close();
    return { nama, berkas: rel, ...r };
  };

  const guard = [];
  for (const g of GUARD) {
    const r = await jalan(g);
    r.harusnya = g[2];
    r.cocok = r.rentangTipe === g[2];
    guard.push(r);
    console.log(`guard ${r.nama.padEnd(10)} rentang ${String(r.rentangTipe).padStart(6)}  ` +
                `harusnya ${String(g[2]).padStart(5)}  ${r.cocok ? 'COCOK' : 'MELESET'}`);
  }
  const lulus = guard.every((r) => r.cocok);
  if (!lulus) {
    await b.close();
    console.error('\nPENJAGA REPRODUKSI GAGAL — M4 tidak dilaporkan (protocol.md §4 butir 4).');
    process.exit(1);
  }
  console.log('\npenjaga reproduksi: 4/4 COCOK — salinan setia, angka jangkar boleh ditulis\n');

  const hasil = [];
  for (const a of JANGKAR) {
    const r = await jalan(a);
    hasil.push(r);
    console.log(`${r.nama.padEnd(8)} rentang ${String(r.rentangTipe).padStart(6)}  ` +
                `peran ${String(r.perananTeks).padStart(2)}  materi ${String(r.materiDominan).padStart(2)}  ` +
                `tembus ${String(r.tembusTepi).padStart(2)}  font ${r.fontTeratas}`);
  }
  await b.close();

  const p = (n) => hasil.find((x) => x.nama === n).rentangTipe;
  const selisih = { J: +Math.abs(p('J-B2-K') - p('J-B2-H')).toFixed(2),
                    D: +Math.abs(p('D-G-K') - p('D-G-E')).toFixed(2) };
  const out = {
    _apa: 'SELISIH-01 sumbu sekunder M4 pada dua jangkar LANTAI-03',
    _sumber_fungsi: path.relative(path.resolve('..'), SUMBER),
    _sumber_sha256: crypto.createHash('sha256').update(teks).digest('hex'),
    _potongan_sha256: crypto.createHash('sha256').update(potongan).digest('hex'),
    _flag: { viewport: [W, H], waitUntil: 'domcontentloaded', settle_ms: 6000,
             _catatan: 'identik uji-mekanisme.js; tidak diubah per-halaman (F219)' },
    penjaga_reproduksi: { lulus: lulus, rincian: guard },
    jangkar: hasil,
    selisih_rentang_tipe: selisih,
    informatif_J_lebih_besar_dari_D: selisih.J > selisih.D,
    _aturan: 'protocol.md §4 butir 1 dan 4 — M4 hanya ikut jadi ambang bila J > D.',
  };
  fs.writeFileSync('m4.json', JSON.stringify(out, null, 2));
  console.log(`\nselisih rentang tipe  J ${selisih.J}  D ${selisih.D}  -> ` +
              `informatif (J>D): ${out.informatif_J_lebih_besar_dari_D}`);
  console.log('ditulis: m4.json');
})();
