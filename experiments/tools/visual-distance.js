// Jarak RUPA antar halaman — diukur dari piksel render, tanpa markup apa pun.
//
// Kenapa alat ini ada. `idiom-distance.js` membaca `design-rules.js`, dan
// `design-rules.js` membaca DOM. Itu membuatnya buta pada dua hal yang sudah
// tercatat sebagai temuan:
//
//   F58 — sumbu KHAS mengukur ASAL-USUL nilai, bukan kekhasan visual. Tiga agent
//         independen memilih ground hijau-nyaris-hitam + aksen lime dan ketiganya
//         KHAS 4/4. Halaman kembar lolos gerbang kekhasan.
//   F70 — N4 dan N5 sama-sama KHAS 5/5 padahal ground, huruf, dan himpunan
//         ukurannya identik.
//   F74 — saluran `layout.centroid` memakai CONTENT_ELS yang seluruhnya elemen
//         TEKS, jadi panel, kartu, dan ilustrasi tak terhitung. Justru itu yang
//         ditambahkan aturan BUILD-04/05.
//   F80 — akibat F74, arah kesimpulan BUILD-05 tak dapat ditentukan pada
//         instrumen yang ada.
//
// Piksel tidak punya kategori elemen, jadi ia tidak bisa buta dengan cara itu.
// Sebuah panel gradien, ilustrasi SVG, dan blok teks sama-sama tinta.
//
// Dua aturan repo yang dipatuhi alat ini:
//
//   1. TIDAK ADA SKOR GABUNGAN (F43). Lima saluran dilaporkan berdampingan,
//      selamanya, dalam satuannya masing-masing. Menjumlahkan saluran berbeda
//      jenis adalah persis cara situs expert pernah bernilai sama dengan kontrol
//      generik.
//   2. LANTAI INSTRUMEN DILAPORKAN BERSAMA ANGKANYA (aturan keterlacakan 1-2).
//      Setiap jalan menghitung ulang sampel pertama dari berkas yang sama dua
//      kali; blok `floor` di keluaran adalah selisihnya dan harus 0 persis.
//      Perhatikan cakupannya: itu lantai EKSTRAKSI, bukan lantai TANGKAPAN.
//      Untuk situs hidup (webfont, animasi masuk, gambar lazy) lantai tangkapan
//      diukur dengan menangkap situs yang sama dua kali dan memasukkan keduanya
//      sebagai grup kontrol di manifest — lihat VIS-01/samples.json.
//
// Lima saluran, satuan berbeda, sengaja tidak dinormalkan ke skala bersama:
//
//   neural  cosine distance descriptor DINOv2-small (0 = rupa identik). Global,
//           mengikat komposisi+warna+tekstur sekaligus; tidak bisa diatribusikan.
//   ink     sebaran terang SPASIAL: rerata luminansi per sel pada grid 12x8,
//           jarak = rerata |selisih| per sel. "Di mana tinta duduk."
//   tone    distribusi terang GLOBAL: histogram luminansi 32 bin, jarak = total
//           variation. Buta terhadap posisi; melengkapi `ink`.
//   chroma  palet yang benar-benar terlihat, tertimbang luas piksel: histogram
//           hue x saturasi (12x4 + 1 bin netral), jarak = total variation.
//   edge    kepadatan detail spasial: magnitudo Sobel per sel pada grid yang
//           sama, jarak = rerata |selisih| per sel. Membedakan halaman padat
//           ornamen dari halaman kosong meski warnanya sama.
//
// Semua jarak: 0 = kembar. neural/tone/chroma berkisar 0..1. ink 0..1 (satuan
// luminansi). edge dalam satuan luminansi-per-piksel, jadi angkanya kecil.
//
// Pemakaian: node visual-distance.js <samples.json> <out.json>
//
// Manifest:
//   { "groups": { "N": [{"label":"N1","png":"path.png"}, ...], ... },
//     "compare": [["N","H"], ["R","N"]],
//     "governed": { "chroma": true } }        // opsional, per saluran
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const [, , manifestPath, outPath] = process.argv;
if (!manifestPath || !outPath) {
  console.error('Usage: node visual-distance.js <samples.json> <out.json>');
  process.exit(1);
}
const MAN = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const BASE = path.dirname(path.resolve(manifestPath));
const round = (n, d = 4) => (n === null || n === undefined || Number.isNaN(n) ? null : Math.round(n * 10 ** d) / 10 ** d);

const GW = 12, GH = 8;          // grid spasial
const TONE_BINS = 32;
const HUE_BINS = 12, SAT_BINS = 4;
const MODEL = 'Xenova/dinov2-small';

// ---- saluran piksel ---------------------------------------------------------
// Luminansi relatif (sRGB -> linear). Dipakai untuk ink, tone, dan basis Sobel.
// L* CIE + ambang: saluran `edge` di bawah memakai rerata |Sobel| atas luminansi
// LINEAR, dan DETAIL-01 (F97) membuktikan basis itu bisa dipuaskan tekstur
// berkontras di bawah ambang lihat — R5 mendapat skor tertinggi di korpus sambil
// jadi halaman paling kosong. Kesimpulan F88 diukur dengan saluran itu, jadi
// saluran perseptual `edgeVis` ditambahkan BERDAMPINGAN (bukan menggantikan)
// supaya F88 dapat diuji terhadap cacat instrumennya sendiri.
const LSTAR = (y) => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);
const T_VIS = 16;   // sama dengan detail-density.js v2 (~dL* 4, jelas terlihat)

const SRGB = new Float64Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
const lumaOf = (r, g, b) => 0.2126 * SRGB[r] + 0.7152 * SRGB[g] + 0.0722 * SRGB[b];

function pixelFeatures(raw, W, H) {
  const Y = new Float64Array(W * H);
  const tone = new Float64Array(TONE_BINS);
  const chroma = new Float64Array(HUE_BINS * SAT_BINS + 1);
  for (let i = 0, p = 0; i < W * H; i++, p += 3) {
    const r = raw[p], g = raw[p + 1], b = raw[p + 2];
    const y = lumaOf(r, g, b);
    Y[i] = y;
    let bin = Math.floor(y * TONE_BINS); if (bin >= TONE_BINS) bin = TONE_BINS - 1;
    tone[bin]++;
    // HSL untuk chroma
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const mx = Math.max(rn, gn, bn), mn = Math.min(rn, gn, bn), l = (mx + mn) / 2, d = mx - mn;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    // Netral: tak berjenuh, atau nyaris hitam/putih di mana hue tak berarti.
    if (s < 0.10 || l < 0.04 || l > 0.96) { chroma[HUE_BINS * SAT_BINS]++; continue; }
    let h = 0;
    if (mx === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (mx === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
    h = (h + 360) % 360;
    let hb = Math.floor(h / (360 / HUE_BINS)); if (hb >= HUE_BINS) hb = HUE_BINS - 1;
    const sb = s < 0.3 ? 0 : s < 0.55 ? 1 : s < 0.8 ? 2 : 3;
    chroma[hb * SAT_BINS + sb]++;
  }
  const N = W * H;
  for (let i = 0; i < tone.length; i++) tone[i] /= N;
  for (let i = 0; i < chroma.length; i++) chroma[i] /= N;

  // ink: rerata luminansi per sel
  const ink = new Float64Array(GW * GH), cnt = new Float64Array(GW * GH);
  for (let y = 0; y < H; y++) {
    const gy = Math.min(GH - 1, Math.floor((y * GH) / H));
    for (let x = 0; x < W; x++) {
      const gx = Math.min(GW - 1, Math.floor((x * GW) / W));
      ink[gy * GW + gx] += Y[y * W + x]; cnt[gy * GW + gx]++;
    }
  }
  for (let i = 0; i < ink.length; i++) ink[i] /= cnt[i];

  // edgeVis: PANGSA piksel per sel yang gradien L*-nya melewati ambang lihat
  const Lp = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) Lp[i] = LSTAR(Y[i]);
  const evis = new Float64Array(GW * GH), vcnt = new Float64Array(GW * GH);
  for (let y = 1; y < H - 1; y++) {
    const gy = Math.min(GH - 1, Math.floor((y * GH) / H));
    for (let x = 1; x < W - 1; x++) {
      const o = y * W + x;
      const gxv = -Lp[o - W - 1] - 2 * Lp[o - 1] - Lp[o + W - 1] + Lp[o - W + 1] + 2 * Lp[o + 1] + Lp[o + W + 1];
      const gyv = -Lp[o - W - 1] - 2 * Lp[o - W] - Lp[o - W + 1] + Lp[o + W - 1] + 2 * Lp[o + W] + Lp[o + W + 1];
      const gx = Math.min(GW - 1, Math.floor((x * GW) / W));
      if (Math.hypot(gxv, gyv) >= T_VIS) evis[gy * GW + gx]++;
      vcnt[gy * GW + gx]++;
    }
  }
  for (let i = 0; i < evis.length; i++) evis[i] /= vcnt[i];

  // edge: magnitudo Sobel atas Y, dirata-rata per sel (satuan luminansi/piksel)
  const edge = new Float64Array(GW * GH), ecnt = new Float64Array(GW * GH);
  for (let y = 1; y < H - 1; y++) {
    const gy = Math.min(GH - 1, Math.floor((y * GH) / H));
    for (let x = 1; x < W - 1; x++) {
      const o = y * W + x;
      const gxv = -Y[o - W - 1] - 2 * Y[o - 1] - Y[o + W - 1] + Y[o - W + 1] + 2 * Y[o + 1] + Y[o + W + 1];
      const gyv = -Y[o - W - 1] - 2 * Y[o - W] - Y[o - W + 1] + Y[o + W - 1] + 2 * Y[o + W] + Y[o + W + 1];
      const gx = Math.min(GW - 1, Math.floor((x * GW) / W));
      edge[gy * GW + gx] += Math.hypot(gxv, gyv); ecnt[gy * GW + gx]++;
    }
  }
  for (let i = 0; i < edge.length; i++) edge[i] /= ecnt[i];

  return { ink, tone, chroma, edge, edgeVis: evis };
}

// ---- saluran neural ---------------------------------------------------------
// Descriptor DINOv2 baku untuk retrieval: CLS dan rerata token patch, masing-
// masing dinormalkan L2 lalu digabung. Prosesor mengubah ukuran ke 224x224
// (rasio 1440x900 gepeng) — seragam untuk semua sampel, jadi sebanding.
let extractor = null;
async function descriptor(png) {
  if (!extractor) {
    const { pipeline } = await import('@huggingface/transformers');
    extractor = await pipeline('image-feature-extraction', MODEL, { dtype: 'fp32' });
  }
  const out = await extractor(png);
  const [, T, D] = out.dims;
  const d = out.data;
  const cls = new Float64Array(D), mean = new Float64Array(D);
  for (let k = 0; k < D; k++) cls[k] = d[k];
  for (let t = 1; t < T; t++) for (let k = 0; k < D; k++) mean[k] += d[t * D + k];
  for (let k = 0; k < D; k++) mean[k] /= (T - 1);
  const l2 = (v) => { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1; for (let i = 0; i < v.length; i++) v[i] /= s; return v; };
  l2(cls); l2(mean);
  const vec = new Float64Array(2 * D);
  vec.set(cls, 0); vec.set(mean, D);
  return l2(vec);
}

// ---- jarak ------------------------------------------------------------------
const meanAbs = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / a.length; };
const totalVar = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s / 2; };
const cosDist = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return 1 - s; };

const CHANNELS = [
  { key: 'neural', label: 'rupa global (DINOv2)', f: (a, b) => round(cosDist(a.vec, b.vec), 5) },
  { key: 'ink', label: 'sebaran terang spasial', f: (a, b) => round(meanAbs(a.px.ink, b.px.ink), 5) },
  { key: 'tone', label: 'distribusi terang global', f: (a, b) => round(totalVar(a.px.tone, b.px.tone), 5) },
  { key: 'chroma', label: 'palet terlihat (luas)', f: (a, b) => round(totalVar(a.px.chroma, b.px.chroma), 5) },
  { key: 'edge', label: 'kepadatan detail (linear)', f: (a, b) => round(meanAbs(a.px.edge, b.px.edge), 5) },
  { key: 'edgeVis', label: 'kepadatan detail TERLIHAT', f: (a, b) => round(meanAbs(a.px.edgeVis, b.px.edgeVis), 5) },
];

const median = (v) => { const a = v.filter((x) => x !== null).sort((p, q) => p - q); return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : round((a[a.length / 2 - 1] + a[a.length / 2]) / 2, 5)) : null; };
const pairsWithin = (l) => { const o = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) o.push([l[i], l[j]]); return o; };
const pairsBetween = (A, B) => { const o = []; for (const a of A) for (const b of B) o.push([a, b]); return o; };

const summarise = (pairs) => {
  const res = {};
  for (const ch of CHANNELS) {
    const vals = pairs.map(([a, b]) => ch.f(a, b));
    const ok = vals.filter((v) => v !== null);
    res[ch.key] = { median: median(vals), min: ok.length ? Math.min(...ok) : null, max: ok.length ? Math.max(...ok) : null, n: ok.length };
  }
  return res;
};

(async () => {
  const resolve = (p) => (path.isAbsolute(p) ? p : path.join(BASE, p));
  const load = async (s) => {
    const png = resolve(s.png);
    const img = sharp(png);
    const meta = await img.metadata();
    const { data } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
    return { label: s.label, png, w: meta.width, h: meta.height, px: pixelFeatures(data, meta.width, meta.height), vec: await descriptor(png) };
  };

  const groups = {};
  for (const [name, members] of Object.entries(MAN.groups)) {
    groups[name] = [];
    for (const m of members) groups[name].push(await load(m));
  }

  // Semua sampel wajib seukuran; grid dan histogram sebanding hanya bila begitu.
  const all = Object.values(groups).flat();
  const dims = new Set(all.map((s) => `${s.w}x${s.h}`));
  if (dims.size > 1) {
    console.error('DIMENSI TIDAK SERAGAM:', [...dims].join(', '), '— tangkap ulang pada viewport yang sama.');
    process.exit(2);
  }

  // Lantai instrumen: sampel pertama dihitung ulang dari berkas yang sama.
  const first = all[0];
  const again = await load({ label: first.label + '#2', png: path.relative(BASE, first.png) });
  const floor = {};
  for (const ch of CHANNELS) floor[ch.key] = ch.f(first, again);

  const out = {
    tool: 'visual-distance.js',
    model: MODEL,
    grid: `${GW}x${GH}`,
    viewport: [...dims][0],
    manifest: manifestPath,
    capturedAt: new Date().toISOString(),
    note: 'Tanpa skor gabungan (F43). floor = ekstraksi ganda berkas yang sama, BUKAN tangkapan ulang.',
    channels: CHANNELS.map((c) => ({ key: c.key, label: c.label, governed: (MAN.governed || {})[c.key] ?? null })),
    floor,
    within: {},
    between: {},
    perPair: {},
  };

  for (const [name, members] of Object.entries(groups)) {
    const pw = pairsWithin(members);
    out.within[name] = { n: members.length, pairs: pw.length, ...(pw.length ? { channels: summarise(pw) } : {}) };
    if (pw.length) out.perPair[name] = pw.map(([a, b]) => ({ pair: `${a.label}×${b.label}`, ...Object.fromEntries(CHANNELS.map((c) => [c.key, c.f(a, b)])) }));
  }
  for (const [a, b] of MAN.compare || []) {
    if (!groups[a] || !groups[b]) continue;
    out.between[`${a} × ${b}`] = { pairs: pairsBetween(groups[a], groups[b]).length, channels: summarise(pairsBetween(groups[a], groups[b])) };
  }

  // Pasangan kontrol BERPADANAN (aturan keterlacakan 6): dua tangkapan halaman
  // yang sama. Jawabannya sudah diketahui — nol kalau instrumen benar — dan
  // selisihnya adalah lantai TANGKAPAN, satu-satunya angka yang boleh dipakai
  // untuk memutuskan jarak mana yang nyata pada situs hidup.
  if (MAN.controlPairs?.length) {
    const byLabel = Object.fromEntries(all.map((s) => [s.label, s]));
    out.control = MAN.controlPairs.map(([x, y]) => {
      const a = byLabel[x], b = byLabel[y];
      if (!a || !b) return { pair: `${x}×${y}`, error: 'label tak ditemukan' };
      return { pair: `${x}×${y}`, ...Object.fromEntries(CHANNELS.map((c) => [c.key, c.f(a, b)])) };
    });
    out.captureFloor = Object.fromEntries(CHANNELS.map((c) => [c.key, median(out.control.map((r) => r[c.key] ?? null))]));
  }

  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

  // ---- laporan --------------------------------------------------------------
  const pad = (s, n) => String(s).padEnd(n);
  const num = (v) => (v === null ? '   —   ' : v.toFixed(5).padStart(9));
  const cols = [...Object.keys(out.within).filter((k) => out.within[k].channels), ...Object.keys(out.between)];
  console.log('\nJARAK RUPA — median antar pasangan (0 = kembar)\n');
  console.log(pad('saluran', 26) + pad('lantai', 11) + cols.map((c) => pad(c, 13)).join(''));
  for (const ch of CHANNELS) {
    const row = cols.map((c) => {
      const src = out.within[c] ? out.within[c].channels : out.between[c].channels;
      return pad(num(src?.[ch.key]?.median), 13);
    }).join('');
    console.log(pad(ch.label, 26) + pad(num(floor[ch.key]).trim(), 11) + row);
  }
  if (out.control) {
    console.log('\nkontrol tangkapan (halaman sama, ditangkap dua kali):');
    for (const r of out.control) console.log('  ' + pad(r.pair, 34) + CHANNELS.map((c) => num(r[c.key] ?? null)).join(' '));
    console.log('  ' + pad('LANTAI TANGKAPAN (median)', 34) + CHANNELS.map((c) => num(out.captureFloor[c.key])).join(' '));
    console.log('  ' + pad('', 34) + CHANNELS.map((c) => pad(c.key, 10)).join(''));
  }
  const dirty = CHANNELS.filter((c) => floor[c.key] !== 0);
  console.log('\nlantai ekstraksi:', dirty.length ? 'TIDAK NOL pada ' + dirty.map((c) => c.key).join(', ') + ' — angka di bawahnya tak bermakna' : 'nol persis di lima saluran');
  console.log('ditulis:', outPath);
})();
