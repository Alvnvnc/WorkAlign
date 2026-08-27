// JUDGE-07 — render kartu buta menjadi PNG 1440x900 untuk hakim model.
//
// DIJALANKAN DI LAPTOP, bukan cortex. Alasan diukur di halusinasi/107.md:
// `system-ui` diselesaikan ke Noto Sans di laptop dan DejaVu Sans di cortex,
// jadi render cortex BUKAN halaman yang dilihat Alvn.
//
// Memakai shot.js apa adanya (instrumen tidak disunting, F219). Flag: KOSONG —
// kartu buta tidak punya overlay cookie maupun pita chrome untuk dibuang; flag
// vet (nocmp,nobadge,hero3,dcl) memotong isi dan akan mengubah apa yang dilihat
// hakim dibanding apa yang dilihat manusia. Settle 4000 ms sama dengan vet.
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');

const REPO = path.resolve(__dirname, '../..');
const TOOLS = path.join(REPO, 'experiments/tools');
const OUT = path.join(__dirname, 'kartu-png');
fs.mkdirSync(OUT, { recursive: true });

// kartu ronde retro: <ronde>/<dir>/kartu/<kode>/index.html
const DIR_RONDE = {
  'LANTAI-01': 'board', 'LANTAI-02': 'board', 'LANTAI-03': 'board',
  'BAHASA-01': 'blind', 'EXPERT-PAIR-03': 'blind',
};

const tugas = [];
const manifes = JSON.parse(fs.readFileSync(path.join(REPO, 'experiments/JUDGE-06/manifes.json')));
for (const b of manifes.banding) {
  const d = DIR_RONDE[b.ronde];
  if (!d) throw new Error('ronde tak dikenal: ' + b.ronde);
  for (const sisi of ['A', 'B']) {
    const kode = b['kode' + sisi];
    tugas.push({
      id: `${b.id}-${sisi}`,
      src: path.join(REPO, 'experiments', b.ronde, d, 'kartu', kode, 'index.html'),
      png: path.join(OUT, `${b.id}-${sisi}.png`),
    });
  }
}
// kartu KONSEP-01 sesi 1 (bagian B)
for (let n = 1; n <= 12; n++) {
  for (const sisi of ['A', 'B']) {
    tugas.push({
      id: `KS1-${n}-${sisi}`,
      src: path.join(REPO, 'experiments/KONSEP-01/board-s1/kartu', `${n}${sisi}`, 'index.html'),
      png: path.join(OUT, `KS1-${n}-${sisi}.png`),
    });
  }
}

let n = 0, lewat = 0;
for (const t of tugas) {
  if (!fs.existsSync(t.src)) { console.error('HILANG: ' + t.src); process.exit(1); }
  if (fs.existsSync(t.png)) { lewat++; continue; }
  execFileSync('node', [path.join(TOOLS, 'shot.js'), t.src, t.png, '1440', '900', '4000'],
               { stdio: 'pipe' });
  if (++n % 10 === 0) console.error(`  ${n} dirender...`);
}
console.error(`selesai: ${n} dirender, ${lewat} dilewati (sudah ada), total ${tugas.length}`);
