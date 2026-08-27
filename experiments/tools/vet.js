// VET — satu pintu masuk penilaian hero. Dipakai loop agent mana pun.
//
// Menjalankan rantai lengkap yang selama ini tersebar di skrip percobaan:
//   1. tangkap DUA KALI  (shot.js, flag IDENTIK korpus v3 — mengubah flag per
//      situs membuat angka tak sebanding, pelajaran F219)
//   2. saringan halaman-galat        (error-screen.py, F213 — celah terukur)
//   3. penjaga replikat              (replicate-guard.json, F222 — celah terukur)
//   4. ukur density                  (detail-density.js — lantai ekstraksi 0)
//   5. gerbang G6 v3                 (gate-g6-v3.json — TIGA aturan TERPISAH, F43)
//
// SEMUA ambang dibaca dari berkasnya, tidak pernah disalin ke sini (F169).
//
// Vonis ditulis ke <outdir>/vet-verdict.json BESERTA sha256 masukan — kuitansi
// yang bisa diperiksa murah oleh hook (vet-check.py) tanpa mengulang tangkapan.
//
// Kode keluar:
//   0  lolos semua aturan yang menggagalkan
//   1  gagal gerbang (aturan yang gagal disebut di stdout beserta angkanya)
//   2  tangkapan halaman-galat (kedua-duanya atau salah satu replikat)
//   3  tangkapan tak stabil antar-replikat -> satu-bingkai TIDAK SAH (F222);
//      jalur yang benar: pipeline gerak (scroll-eyes-hero.js), bukan ulang-tangkap
//
// Yang TIDAK dilakukan alat ini, dengan sengaja:
//   - TIDAK menggabungkan aturan jadi satu skor (F43)
//   - TIDAK mengklaim mutu. "Lolos" berarti tidak-kosong, tidak-derau,
//     tidak-di-bawah-titik-kerja. Pada titik kerja 0,06 gerbang meloloskan 85%
//     keluaran kita dan 62% templat pasar (F216) — ia pelindung dari penolakan
//     palsu, BUKAN pemilih dan BUKAN bukti bagus. Kriterium taste: JUDGE-02.
//
// Pemakaian: node vet.js <url-atau-berkas.html> <outdir>
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const [, , target, outdir] = process.argv;
if (!target || !outdir) {
  console.error('Pemakaian: node vet.js <url-atau-berkas.html> <outdir>');
  process.exit(64);
}
const T = path.dirname(__filename);                 // experiments/tools
const GATE = JSON.parse(fs.readFileSync(path.join(T, '../TASTE-01/gate-g6-v3.json')));
const RG = JSON.parse(fs.readFileSync(path.join(T, '../REF-01/replicate-guard.json')));
fs.mkdirSync(outdir, { recursive: true });

const jalan = (cmd, args, opt) => execFileSync(cmd, args, { stdio: 'pipe', ...opt }).toString();
const sha = (p) => /^https?:/.test(p) ? null
  : crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

// --- 1. tangkap dua kali, flag identik korpus v3 --------------------------
const png = { rep1: path.join(outdir, 'rep1.png'), rep2: path.join(outdir, 'rep2.png') };
for (const r of ['rep1', 'rep2']) {
  jalan('node', [path.join(T, 'shot.js'), target, png[r], '1440', '900', '4000',
                 'nocmp,nobadge,hero3,dcl']);
}

// --- 2. saringan halaman-galat --------------------------------------------
let galat = [];
try {
  const keluar = jalan('python3', [path.join(T, 'error-screen.py'), png.rep1, png.rep2]);
  galat = keluar.split('\n').filter(l => l.includes('HALAMAN GALAT'))
    .map(l => l.trim().split(/\s+/)[0]);
} catch (e) {
  const keluar = (e.stdout || '').toString();
  galat = keluar.split('\n').filter(l => l.includes('HALAMAN GALAT'))
    .map(l => l.trim().split(/\s+/)[0]);
}

// --- 3+4. ukur kedua replikat ---------------------------------------------
fs.writeFileSync(path.join(outdir, 'manifest.json'), JSON.stringify({
  samples: [{ label: 'K', png: 'rep1.png' }, { label: 'K#2', png: 'rep2.png' }],
}));
jalan('node', [path.join(T, 'detail-density.js'), 'manifest.json', 'ukur.json'],
      { cwd: outdir });
const U = JSON.parse(fs.readFileSync(path.join(outdir, 'ukur.json'))).perSample;
const v1 = U['K'], v2 = U['K#2'];
const delta = Math.abs(v1.density - v2.density);

// --- 5. gerbang v3: tiga aturan, dilaporkan terpisah ----------------------
const aturan = {
  kelayakan: { nilai: v1.density, ambang: GATE.kelayakan.nilai,
               lolos: v1.density >= GATE.kelayakan.nilai,
               sumber: 'TASTE-01/gate-g6-v3.json # kelayakan' },
  derau: { nilai: v1.gini, ambang: GATE.penjagaDerau.nilai,
           lolos: v1.gini >= GATE.penjagaDerau.nilai,
           sumber: 'TASTE-01/gate-g6-v3.json # penjagaDerau' },
  titikKerja: { nilai: v1.density, ambang: GATE.titikKerjaKegenerikan.nilai,
                lolos: v1.density >= GATE.titikKerjaKegenerikan.nilai,
                sumber: 'TASTE-01/gate-g6-v3.json # titikKerjaKegenerikan (keputusan biaya Alvn, F216)' },
};

const vonis = {
  _alat: 'vet.js', target, waktu: null,   // waktu diisi pemanggil bila perlu; bukan bagian vonis
  sha256Masukan: sha(target),
  tangkapan: {
    galat, deltaReplikat: +delta.toFixed(5),
    ambangDelta: RG.ambang, sumberAmbangDelta: 'REF-01/replicate-guard.json',
    stabil: delta < RG.ambang,
    rep1: { density: +v1.density.toFixed(5), gini: +v1.gini.toFixed(4) },
    rep2: { density: +v2.density.toFixed(5), gini: +v2.gini.toFixed(4) },
    catatan: 'vonis gerbang dihitung pada rep1, konsisten dengan cara korpus diukur; rep2 = bukti stabilitas',
  },
  aturan,
  statusTaste: 'BELUM TERUJI. Lolos gerbang BUKAN bukti mutu: pada titik kerja 0,06 gerbang '
    + 'meloloskan 85% keluaran agent dan 62% templat pasar (F216). DILARANG memakai gerbang '
    + 'sebagai pemilih best-of-n. Kriterium taste menunggu JUDGE-02.',
};

let kode = 0;
if (galat.length) kode = 2;
else if (delta >= RG.ambang) kode = 3;
else if (!aturan.kelayakan.lolos || !aturan.derau.lolos || !aturan.titikKerja.lolos) kode = 1;
vonis.kodeKeluar = kode;
vonis.lolos = kode === 0;
fs.writeFileSync(path.join(outdir, 'vet-verdict.json'), JSON.stringify(vonis, null, 1));

const c = (b) => b ? 'lolos' : 'GAGAL';
console.log(`\nVET  ${target}`);
if (galat.length) console.log(`  TANGKAPAN GALAT: ${galat.join(', ')} — perbaiki halaman/muatnya, bukan alatnya`);
console.log(`  replikat  delta ${delta.toFixed(5)}  ambang ${RG.ambang}  ${delta < RG.ambang ? 'stabil' : 'TAK STABIL -> jalur gerak, bukan satu-bingkai (F222)'}`);
for (const [n, a] of Object.entries(aturan)) {
  console.log(`  ${n.padEnd(11)} ${String(a.nilai.toFixed(4)).padStart(8)} vs ${a.ambang}  ${c(a.lolos)}`);
}
console.log(`  -> kode keluar ${kode}${kode === 0 ? ' (lolos — dan lolos != bagus; baca statusTaste)' : ''}`);
console.log(`  vonis: ${path.join(outdir, 'vet-verdict.json')}\n`);
process.exit(kode);
