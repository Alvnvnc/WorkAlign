// Penjaga berkas untuk eksperimen beragent.
//
// Larangan di dalam prompt adalah HARAPAN, bukan kendali. Agent S4 (BUILD-04)
// diberi tugas menulis satu berkas, memakai 35 tool call, dan menghapus satu
// berkas ukur milik eksperimen. Prompt saat itu melarang MEMBACA berkas repo
// lain; ia tidak melarang menulis atau menghapus — dan tak ada yang memeriksa.
//
// Alat ini memeriksa. Potret pohon berkas sebelum agent dijalankan, potret lagi
// sesudahnya, lalu laporkan setiap penambahan/perubahan/penghapusan di luar
// berkas sasaran yang diizinkan.
//
//   node fs-guard.js snapshot <out.json> [root]
//   node fs-guard.js diff <before.json> [root] --allow <path> [--scope <prefix>...]
//
// --scope WAJIB dipakai bila ada sesi lain yang menulis di repo yang sama.
// Tanpa itu, potret seluruh pohon akan menuduh agent yang diuji atas setiap
// perubahan tetangga: uji pertama alat ini melaporkan 21 "pelanggaran" yang
// seluruhnya milik sesi paralel yang sedang menjalankan BUILD-06.
//
// Deteksi memakai ukuran + mtime. Setiap penulisan mengubah mtime, jadi itu
// cukup untuk "apakah berkas ini disentuh" — dan jauh lebih cepat daripada
// hashing pohon yang penuh PNG.
const fs = require('fs');
const path = require('path');

const SKIP = new Set(['node_modules', '.git', '__pycache__', '.pytest_cache']);

function walk(root, out = {}) {
  for (const e of fs.readdirSync(root, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(root, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.isFile()) {
      const st = fs.statSync(p);
      out[path.relative(process.cwd(), p)] = { size: st.size, mtimeMs: Math.round(st.mtimeMs) };
    }
  }
  return out;
}

const [, , mode, arg1, ...rest] = process.argv;
const root = rest.find((a) => !a.startsWith('--') && rest[rest.indexOf(a) - 1] !== '--allow') || '.';
const allow = [];
for (let i = 0; i < rest.length; i++) if (rest[i] === '--allow') allow.push(path.normalize(rest[i + 1]));
const scopes = [];
for (let i = 0; i < rest.length; i++) if (rest[i] === '--scope') scopes.push(path.normalize(rest[i + 1]).replace(/\/$/, ''));
const inScope = (p) => !scopes.length || scopes.some((sc) => path.normalize(p) === sc || path.normalize(p).startsWith(sc + '/'));

if (mode === 'snapshot') {
  const snap = walk(root === '.' ? process.cwd() : root);
  fs.writeFileSync(arg1, JSON.stringify(snap));
  console.log(`potret: ${Object.keys(snap).length} berkas -> ${arg1}`);
} else if (mode === 'diff') {
  const before = JSON.parse(fs.readFileSync(arg1, 'utf8'));
  const after = walk(root === '.' ? process.cwd() : root);
  const allowed = (p) => allow.some((a) => path.normalize(p) === a || path.normalize(p).startsWith(a.replace(/\/$/, '') + '/'));

  const added = [], changed = [], deleted = [];
  for (const p of Object.keys(after)) {
    if (!inScope(p) || allowed(p)) continue;
    if (!(p in before)) added.push(p);
    else if (before[p].size !== after[p].size || before[p].mtimeMs !== after[p].mtimeMs) changed.push(p);
  }
  for (const p of Object.keys(before)) if (!(p in after) && !allowed(p) && inScope(p)) deleted.push(p);

  const total = added.length + changed.length + deleted.length;
  console.log(`\nPENJAGA BERKAS — ${total === 0 ? 'BERSIH' : `${total} PELANGGARAN`}`);
  if (scopes.length) console.log(`  lingkup  : ${scopes.join(', ')}`);
  if (allow.length) console.log(`  diizinkan: ${allow.join(', ')}`);
  for (const p of deleted) console.log(`  [HAPUS ] ${p}`);
  for (const p of changed) console.log(`  [UBAH  ] ${p}`);
  for (const p of added) console.log(`  [TAMBAH] ${p}`);
  process.exit(total === 0 ? 0 : 1);
} else {
  console.error('Usage: fs-guard.js snapshot <out.json> [root] | diff <before.json> [root] --allow <path>');
  process.exit(2);
}
