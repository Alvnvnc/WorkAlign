// Bentuk susunan hero, dari piksel saja.
//
// Kenapa alat ini ada
// -------------------
// Komposisi adalah satu-satunya sumbu besar tanpa gerbang, dan empat percobaan
// gerbang gagal — DUA di antaranya gagal pada data referensi (F52, F54, F108,
// F141). Keempatnya menggerbang KESESUAIAN PER HALAMAN: pangsa lebar >= X,
// pangsa paruh kanan >= Y. Alat ini tidak menggerbang apa pun. Ia mendeskripsikan
// BENTUK susunan supaya pertanyaan yang benar bisa ditanyakan: seberapa beragam
// kerangka yang dipakai situs produksi, dan seberapa sempit yang kami pakai.
//
// Bebas markup: hanya PNG. Itu syaratnya supaya situs produksi bisa jadi sumber,
// pola yang ditetapkan hero-composition.js (F76-B5 -> F77).
//
// CACAT v1, DIDOKUMENTASIKAN — jangan diulang
// -------------------------------------------
// v1 memakai `symX` (simetri cermin LUMINANSI) dan `seam` (lompatan pada rerata
// kolom L*). Dua-duanya GAGAL kalibrasi terhadap label mata yang dikunci lebih
// dulu di COMPO-01/protocol.md §2: symX terpusat 0,0374-0,0970 lawan dua-kolom
// 0,0535-0,1684 (tumpang tindih), seam praktis identik di kedua kelas.
//
// Sebabnya: luminansi bukan susunan. Hero terpusat di atas FOTO tidak simetris
// secara luminansi; dua-kolom berpanel TERANG justru simetris. Buktinya paling
// telak di artefak: FR2 symX 0,4964 lawan FR4 0,0627 dengan susunan identik --
// yang diukur gelap-terangnya panel, bukan letaknya. Dan `seam` hilang karena
// merata-ratakan L* sepanjang 900 px kolom mencuci tepi panel yang hanya
// menempati sebagian tinggi.
//
// v2 mengganti BASIS, bukan ambang: massa gradien dipisah jadi HALUS (goresan
// teks, hilang oleh erosi 1 px) dan KASAR (bidang, panel, foto), lalu yang
// ditanya adalah JARAK MENDATAR antara pusat massa keduanya. Itu langsung
// mengkodekan yang dipakai mata: "teks di satu sisi, gambar di sisi lain".
// Kedua saluran v1 TETAP dihitung dan dilaporkan supaya klaim di atas bisa
// diperiksa ulang.
//
// Saluran dilaporkan BERDAMPINGAN tanpa skor gabungan (F43). Basis L* CIE
// dan ambang T=16 diwarisi apa adanya dari detail-density.js v2 — tidak disetel
// ulang di sini, karena menyetel ambang terhadap korpus yang sedang diukur adalah
// kelas kesalahan F119/F120.
//
//   node composition-shape.js <samples.json> <out.json>
//
// samples.json: { samples:[{label,png}], groups:{nama:[label,...]}, controlPairs:[[a,b],...] }
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const T = 16;                       // ambang |grad L*| terlihat — sama dengan detail-density v2
const EDGE_BAND = 6;                // tebal pita tepi bingkai untuk `bleed`, piksel
const SEAM_SMOOTH = 9;              // jendela haluskan profil kolom sebelum cari jahitan
const SEAM_MARGIN = 0.20;           // abaikan 20% kiri dan kanan: jahitan di tepi itu bingkai, bukan susunan

const SRGB = new Float64Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; SRGB[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
const LSTAR = (y) => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);

async function shape(png) {
  const img = sharp(png);
  const { width: W, height: H } = await img.metadata();
  const { data } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });

  const L = new Float64Array(W * H);
  for (let i = 0, p = 0; i < W * H; i++, p += 3)
    L[i] = LSTAR(0.2126 * SRGB[data[p]] + 0.7152 * SRGB[data[p + 1]] + 0.0722 * SRGB[data[p + 2]]);

  // --- symX: asimetri cermin mendatar -------------------------------------
  // Halaman terpusat mendekati cerminan dirinya; dua-kolom tidak.
  let symAcc = 0, symN = 0;
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0, xm = W - 1; x < xm; x++, xm--) { symAcc += Math.abs(L[row + x] - L[row + xm]); symN++; }
  }
  const symX = symAcc / symN / 100;          // dinormalkan ke rentang L* 0..100

  // --- massa gradien terlihat, dan sentroidnya -----------------------------
  let mSum = 0, mX = 0, mY = 0;
  const colMass = new Float64Array(W);
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const gx = L[i + 1] - L[i - 1], gy = L[i + W] - L[i - W];
      if (Math.hypot(gx, gy) >= T) { mSum++; mX += x; mY += y; colMass[x]++; }
    }
  }
  const massX = mSum ? mX / mSum / W : 0.5;
  const massY = mSum ? mY / mSum / H : 0.5;

  // --- v2: pisahkan massa HALUS (teks) dari KASAR (bidang/foto) ------------
  // Goresan teks lebarnya 1-3 px, jadi erosi 4-tetangga 1 px menghapusnya;
  // tepi panel dan struktur foto sebagian bertahan. Tidak ada ambang baru:
  // maskernya masker gradien T yang sama.
  const g = new Uint8Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (Math.hypot(L[i + 1] - L[i - 1], L[i + W] - L[i - W]) >= T) g[i] = 1;
  }
  let fx = 0, fn = 0, cx = 0, cn = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    if (!g[i]) continue;
    const eroded = g[i - 1] && g[i + 1] && g[i - W] && g[i + W];
    if (eroded) { cx += x; cn++; } else { fx += x; fn++; }
  }
  const textX = fn ? fx / fn / W : 0.5;      // pusat massa mendatar goresan halus
  const imgX  = cn ? cx / cn / W : 0.5;      // pusat massa mendatar bidang kasar
  const split = Math.abs(textX - imgX);     // teks di satu sisi, gambar di sisi lain
  const fineShare = mSum ? fn / (fn + cn) : 0;

  // --- seam: lompatan tegak terkuat pada profil rerata-kolom ---------------
  // Panel kanan berpelat menghasilkan tepi tajam pada rerata kolom L*; latar
  // full-bleed atau terpusat tidak.
  const colL = new Float64Array(W);
  for (let x = 0; x < W; x++) { let s = 0; for (let y = 0; y < H; y++) s += L[y * W + x]; colL[x] = s / H; }
  const sm = new Float64Array(W);
  const half = (SEAM_SMOOTH - 1) / 2;
  for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let k = -half; k <= half; k++) { const j = x + k; if (j >= 0 && j < W) { s += colL[j]; n++; } }
    sm[x] = s / n;
  }
  let seam = 0, seamAt = 0;
  const lo = Math.floor(W * SEAM_MARGIN), hi = Math.ceil(W * (1 - SEAM_MARGIN));
  for (let x = lo + 1; x < hi; x++) { const d = Math.abs(sm[x] - sm[x - 1]); if (d > seam) { seam = d; seamAt = x; } }
  seam /= 100;

  // --- bleed: pangsa piksel tepi bingkai yang BUKAN warna ground modus -----
  // Ground modus dicari dari histogram L* seluruh halaman (bin 1 satuan L*).
  const hist = new Int32Array(101);
  for (let i = 0; i < W * H; i++) hist[Math.min(100, Math.max(0, Math.round(L[i])))]++;
  let modeL = 0; for (let b = 1; b <= 100; b++) if (hist[b] > hist[modeL]) modeL = b;
  let edgeN = 0, edgeOff = 0;
  const mark = (i) => { edgeN++; if (Math.abs(L[i] - modeL) > 4) edgeOff++; };   // dL* 4 = ambang lihat, sama dengan T
  for (let y = 0; y < H; y++) for (let b = 0; b < EDGE_BAND; b++) { mark(y * W + b); mark(y * W + (W - 1 - b)); }
  for (let x = 0; x < W; x++) for (let b = 0; b < EDGE_BAND; b++) { mark(b * W + x); mark((H - 1 - b) * W + x); }
  const bleed = edgeOff / edgeN;

  return { split: +split.toFixed(5), textX: +textX.toFixed(5), imgX: +imgX.toFixed(5),
           massX: +massX.toFixed(5), massY: +massY.toFixed(5), bleed: +bleed.toFixed(5),
           fineShare: +fineShare.toFixed(5),
           symX: +symX.toFixed(5), seam: +seam.toFixed(5), seamAt, modeL, W, H };
}

const CH = ['split', 'textX', 'imgX', 'massY', 'bleed'];   // v2; symX & seam tetap dihitung, dilaporkan, tidak dipakai jarak

// Jarak antar dua bentuk: rerata |selisih| per saluran setelah tiap saluran
// diskalakan oleh rentangnya SENDIRI di seluruh korpus. Skala per-saluran itu
// perlu supaya saluran bersatuan berbeda tidak saling menenggelamkan; ia
// dilaporkan di keluaran supaya angkanya bisa ditelusuri.
const dist = (a, b, scale) =>
  CH.reduce((s, c) => s + Math.abs(a[c] - b[c]) / (scale[c] || 1), 0) / CH.length;

const median = (v) => { const s = [...v].sort((x, y) => x - y); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

(async () => {
  const [, , manifestPath, outPath] = process.argv;
  if (!manifestPath || !outPath) { console.error('node composition-shape.js <samples.json> <out.json>'); process.exit(1); }
  const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const base = path.dirname(manifestPath);

  const shapes = {};
  for (const s of man.samples) shapes[s.label] = await shape(path.resolve(base, s.png));

  // lantai ekstraksi: hitung ulang berkas pertama, wajib NOL PERSIS
  const first = man.samples[0];
  const again = await shape(path.resolve(base, first.png));
  const extraction = CH.reduce((m, c) => Math.max(m, Math.abs(again[c] - shapes[first.label][c])), 0);

  // skala per saluran dari rentang korpus
  const scale = {};
  for (const c of CH) {
    const v = Object.values(shapes).map((s) => s[c]);
    scale[c] = Math.max(...v) - Math.min(...v) || 1;
  }

  const within = {};
  for (const [g, labels] of Object.entries(man.groups || {})) {
    const ls = labels.filter((l) => shapes[l]);
    const ds = [];
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) ds.push(dist(shapes[ls[i]], shapes[ls[j]], scale));
    if (ds.length) within[g] = { n: ls.length, pairs: ds.length, median: +median(ds).toFixed(5),
                                 min: +Math.min(...ds).toFixed(5), max: +Math.max(...ds).toFixed(5) };
  }

  const control = (man.controlPairs || [])
    .filter(([a, b]) => shapes[a] && shapes[b])
    .map(([a, b]) => ({ pair: `${a}×${b}`, d: +dist(shapes[a], shapes[b], scale).toFixed(5),
                        perCh: Object.fromEntries(CH.map((c) => [c, +Math.abs(shapes[a][c] - shapes[b][c]).toFixed(5)])) }));
  const captureFloor = control.length
    ? { median: +median(control.map((c) => c.d)).toFixed(5), max: +Math.max(...control.map((c) => c.d)).toFixed(5) }
    : null;

  fs.writeFileSync(outPath, JSON.stringify(
    { tool: 'composition-shape', T, edgeBand: EDGE_BAND, seamSmooth: SEAM_SMOOTH, seamMargin: SEAM_MARGIN,
      manifest: manifestPath, channels: CH, scale, shapes, within, control, captureFloor,
      extractionFloor: +extraction.toFixed(8) }, null, 2));

  const pad = (s, n) => String(s).padEnd(n);
  console.log('\nBENTUK SUSUNAN — per sampel\n');
  const SHOW = [...CH, 'symX', 'seam'];
  console.log(pad('sampel', 20) + SHOW.map((c) => pad(c, 9)).join(''));
  for (const [l, s] of Object.entries(shapes))
    console.log(pad(l, 20) + SHOW.map((c) => pad(s[c].toFixed(4), 9)).join(''));
  console.log('\nsebaran DALAM grup (median jarak antar pasangan):');
  for (const [g, w] of Object.entries(within))
    console.log(`  ${pad(g, 16)} n=${pad(w.n, 4)} median ${w.median.toFixed(5)}   [${w.min.toFixed(5)} .. ${w.max.toFixed(5)}]`);
  if (captureFloor) console.log(`\nlantai tangkapan: median ${captureFloor.median} · MAKS ${captureFloor.max}  (yang berlaku maks — disiplin VIS-01)`);
  console.log(`lantai ekstraksi: ${extraction === 0 ? 'NOL PERSIS' : extraction}`);
  console.log(`ditulis: ${outPath}`);
})();
