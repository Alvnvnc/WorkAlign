// Jarak idiom antar sampel independen — alat ukur "generik" versi BUILD-03.
//
// G4 menilai SATU halaman dan tidak bisa, secara prinsip, melihat gaya rumah:
// tiga artefak N di BUILD-02 masing-masing memakai angka custom di setiap
// propertinya (KHAS 4/4) sambil menjadi halaman yang sama (F58). Yang membongkar
// itu bukan penilaian satu halaman melainkan JARAK ANTAR SAMPEL.
//
// Dua hal yang membuat alat ini bukan sekadar "ukur kemiripan":
//
//   1. Konvergensi saja bukan bukti generik. Aturan bersama memaksa konvergensi
//      (kondisi R), dan konvensi domain juga (tiga situs manusia sedomain). Jadi
//      setiap saluran ditandai DIATUR atau TIDAK-DIATUR, dan angka kelompok R
//      pada saluran diatur dibaca sebagai kontrol, bukan temuan.
//   2. Tidak ada skor gabungan. F43 lahir dari menjumlahkan sinyal yang berbeda
//      jenis sampai situs expert bernilai sama dengan kontrol generik. Delapan
//      saluran dilaporkan berdampingan, selamanya.
//
// Pemakaian: node idiom-distance.js <samples.json> <out.json>
const fs = require('fs');

const [, , manifestPath, outPath] = process.argv;
if (!manifestPath || !outPath) {
  console.error('Usage: node idiom-distance.js <samples.json> <out.json>');
  process.exit(1);
}
const MAN = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const round = (n, d = 4) => (n === null || n === undefined || Number.isNaN(n) ? null : Math.round(n * 10 ** d) / 10 ** d);

// ---- warna ------------------------------------------------------------------
const parse = (c) => {
  const m = (c || '').match(/-?\d+(\.\d+)?/g);
  if (!m || m.length < 3) return null;
  const [r, g, b] = m.slice(0, 3).map(Number);
  const a = m.length >= 4 ? Number(m[3]) : 1;
  return { r, g, b, a };
};
const toHsl = (c) => {
  const p = parse(c); if (!p || p.a === 0) return null;
  const r = p.r / 255, g = p.g / 255, b = p.b / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (mx === r) h = 60 * (((g - b) / d) % 6);
    else if (mx === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { h: (h + 360) % 360, s, l };
};
// jarak hue melingkar, dinormalkan ke 0..1 (180 derajat = 1)
const dHue = (a, b) => {
  if (a === null || b === null) return null;
  const d = Math.abs(a - b) % 360;
  return round((d > 180 ? 360 - d : d) / 180);
};

// Ground = latar body. Bila body transparan/tak berwarna, jatuh ke permukaan
// dominan. Dipakai bodyBg lebih dulu supaya angka tetap sebanding dengan F58,
// yang dilaporkan dari bodyBg.
const groundOf = (R) => {
  const b = toHsl(R.colour.bodyBg);
  if (b) return b;
  const top = (R.colour.palette || [])[0];
  return top ? toHsl(top.color) : null;
};

// Aksen = warna paling berjenuh yang BUKAN permukaan/tinta dominan, diambil dari
// tiga saluran: latar, tinta, gradien. Tanpa dua yang terakhir, lime pada heading
// ber-gradien tak pernah terlihat — itu sebabnya `inkPalette` dan
// `gradientPalette` ditambahkan ke design-rules.js.
//
// CACAT VERSI 1, ditemukan saat angkanya bertengkar dengan mata (lihat
// results.md §3): ketiga daftar punya PENYEBUT areaShare yang berbeda
// (share area latar / area tinta / area gradien), jadi mengurutkan gabungannya
// membandingkan hal yang tak sebanding — dan v1 memilih wash gradien beralpha
// 0,10 di N1 ketimbang lime rgb(156,177,102) yang dilihat mata.
//
// v2: kandidat wajib cukup pekat (alpha >= 0,5); gradien hanya dipakai bila
// latar dan tinta tak memberi kandidat. Stop gradien beralpha rendah adalah
// wash dekoratif, bukan aksen yang orang lihat.
const alphaOf = (c) => { const p = parse(c); return p ? p.a : 0; };
const accentOf = (R, { v1 = false } = {}) => {
  const grab = (list, skipFirst, minAlpha) => {
    const out = [];
    (list || []).forEach((e, i) => {
      if (skipFirst && i === 0) return; // permukaan/tinta dominan = ground, bukan aksen
      if (alphaOf(e.color) < minAlpha) return;
      const c = toHsl(e.color);
      if (c && c.s > 0.35 && c.l > 0.18 && c.l < 0.82) out.push({ ...c, areaShare: e.areaShare, color: e.color });
    });
    return out;
  };
  const pick = (arr) => (arr.length ? arr.sort((a, b) => (b.areaShare - a.areaShare) || (b.s - a.s))[0] : null);
  if (v1) return pick([...grab(R.colour.palette, true, 0), ...grab(R.colour.inkPalette, true, 0), ...grab(R.colour.gradientPalette, false, 0)]);
  const painted = [...grab(R.colour.palette, true, 0.5), ...grab(R.colour.inkPalette, true, 0.5)];
  return pick(painted) || pick(grab(R.colour.gradientPalette, false, 0.5)) || pick(grab(R.colour.gradientPalette, false, 0));
};

// ---- saluran POST-HOC: pengulangan nilai warna persis ------------------------
// TIDAK dipra-registrasi. Lahir dari melihat nilai mentahnya: rgba(217,164,65)
// muncul di N4, N5, X1, dan X3 — dua brief berbeda, empat agent independen,
// triplet RGB yang sama persis. Dilaporkan sebagai deskriptif, bukan sebagai uji
// yang lulus kriteria yang ditulis di muka.
const NEUTRAL = /^rgba?\((255, 255, 255|0, 0, 0)[,)]/;
const colourSet = (R) => {
  const s = new Set();
  for (const list of [R.colour.palette, R.colour.inkPalette, R.colour.gradientPalette]) {
    for (const e of list || []) {
      const p = parse(e.color);
      if (!p || p.a === 0 || NEUTRAL.test(e.color)) continue;
      s.add(`${p.r},${p.g},${p.b}`); // alpha diabaikan: keputusannya ada di tripletnya
    }
  }
  return s;
};

// ---- himpunan ---------------------------------------------------------------
const jaccard = (A, B, tol = 0) => {
  if (!A?.length || !B?.length) return null;
  const used = new Set();
  let inter = 0;
  for (const a of A) {
    const j = B.findIndex((b, i) => !used.has(i) && Math.abs(a - b) <= tol);
    if (j >= 0) { used.add(j); inter++; }
  }
  return round(1 - inter / (A.length + B.length - inter));
};

// ---- tata letak -------------------------------------------------------------
const CONTENT_ELS = ['eyebrow', 'heading', 'description', 'button-group', 'primary-cta', 'secondary-cta', 'metadata'];
const VW = 1440, VH = 900;
const layoutDist = (A, B, keys) => {
  const shared = keys.filter((k) => A?.[k]?.box && B?.[k]?.box);
  if (!shared.length) return { centroid: null, iou: null, n: 0 };
  let cSum = 0, iSum = 0;
  for (const k of shared) {
    const a = A[k].box, b = B[k].box;
    const acx = (a.x + a.width / 2) / VW, acy = (a.y + a.height / 2) / VH;
    const bcx = (b.x + b.width / 2) / VW, bcy = (b.y + b.height / 2) / VH;
    cSum += Math.hypot(acx - bcx, acy - bcy);
    const ix = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
    const iy = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
    const inter = ix * iy;
    const uni = a.width * a.height + b.width * b.height - inter;
    iSum += uni > 0 ? inter / uni : 0;
  }
  return { centroid: round(cSum / shared.length), iou: round(iSum / shared.length), n: shared.length };
};

// ---- muat sampel ------------------------------------------------------------
const load = (s) => {
  const dr = JSON.parse(fs.readFileSync(s.rules, 'utf8'));
  const layout = s.layout && fs.existsSync(s.layout) ? JSON.parse(fs.readFileSync(s.layout, 'utf8')) : null;
  return { label: s.label, R: dr.rules, axes: dr.axes, layout };
};
const COMP = MAN.composition && fs.existsSync(MAN.composition)
  ? JSON.parse(fs.readFileSync(MAN.composition, 'utf8')) : {};

const groups = {};
for (const [name, members] of Object.entries(MAN.groups)) groups[name] = members.map(load);

// ---- delapan saluran --------------------------------------------------------
// governed: apakah `design-rules-agent.json` berbicara soal saluran ini.
const CHANNELS = [
  { key: 'ground.l', governed: true, label: 'ground lightness', f: (a, b) => { const x = groundOf(a.R), y = groundOf(b.R); return x && y ? round(Math.abs(x.l - y.l)) : null; } },
  { key: 'ground.s', governed: true, label: 'ground saturation', f: (a, b) => { const x = groundOf(a.R), y = groundOf(b.R); return x && y ? round(Math.abs(x.s - y.s)) : null; } },
  { key: 'ground.h', governed: true, label: 'ground hue', f: (a, b) => { const x = groundOf(a.R), y = groundOf(b.R); return x && y && x.s > 0.08 && y.s > 0.08 ? dHue(x.h, y.h) : null; } },
  { key: 'accent.h', governed: true, label: 'accent hue (v2)', f: (a, b) => { const x = accentOf(a.R), y = accentOf(b.R); return x && y ? dHue(x.h, y.h) : null; } },
  { key: 'accent.h.v1', governed: true, label: 'accent hue (v1, cacat)', f: (a, b) => { const x = accentOf(a.R, { v1: true }), y = accentOf(b.R, { v1: true }); return x && y ? dHue(x.h, y.h) : null; } },
  { key: 'rgbRepeat', governed: true, label: 'RGB persis sama [post-hoc]', f: (a, b) => { const x = colourSet(a.R), y = colourSet(b.R); let n = 0; for (const c of x) if (y.has(c)) n++; return n; } },
  { key: 'typeScale', governed: true, label: 'himpunan ukuran', f: (a, b) => jaccard(a.R.typeScale.sizes, b.R.typeScale.sizes, 1) },
  { key: 'spacing', governed: true, label: 'tangga spasi', f: (a, b) => jaccard(a.R.spacing.uniqueValues, b.R.spacing.uniqueValues, 0) },
  { key: 'measure', governed: true, label: 'karakter/baris', f: (a, b) => (a.R.measureCharsPerLine != null && b.R.measureCharsPerLine != null ? Math.abs(a.R.measureCharsPerLine - b.R.measureCharsPerLine) : null) },
  { key: 'typeface', governed: false, label: 'huruf (0=sama)', f: (a, b) => { const x = a.R.typeface, y = b.R.typeface; if (!x || !y) return null; const d = (x.displayBase === y.displayBase ? 0 : 0.5) + (x.bodyBase === y.bodyBase ? 0 : 0.5); return round(d); } },
  { key: 'layout.centroid', governed: false, label: 'sentroid isi', f: (a, b) => layoutDist(a.layout, b.layout, CONTENT_ELS).centroid },
  { key: 'layout.iou', governed: false, label: 'IoU isi (1=identik)', f: (a, b) => layoutDist(a.layout, b.layout, CONTENT_ELS).iou },
  { key: 'composition', governed: false, label: 'komposisi (occ,side,span)', f: (a, b) => { const x = COMP[a.label], y = COMP[b.label]; if (!x || !y) return null; return round(Math.hypot(x.occupancy - y.occupancy, x.sidedness - y.sidedness, x.declaredSpan - y.declaredSpan)); } },
];

const median = (v) => { const a = v.filter((x) => x !== null).sort((p, q) => p - q); return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : round((a[a.length / 2 - 1] + a[a.length / 2]) / 2)) : null; };

const pairsWithin = (list) => { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push([list[i], list[j]]); return out; };
const pairsBetween = (A, B) => { const out = []; for (const a of A) for (const b of B) out.push([a, b]); return out; };

const summarise = (pairs) => {
  const res = {};
  for (const ch of CHANNELS) {
    const vals = pairs.map(([a, b]) => ch.f(a, b));
    const ok = vals.filter((v) => v !== null);
    res[ch.key] = { median: median(vals), min: ok.length ? Math.min(...ok) : null, max: ok.length ? Math.max(...ok) : null, n: ok.length };
  }
  return res;
};

const out = { manifest: manifestPath, channels: CHANNELS.map((c) => ({ key: c.key, label: c.label, governed: c.governed })), within: {}, between: {}, perSample: {} };

for (const [name, members] of Object.entries(groups)) {
  out.within[name] = { n: members.length, pairs: pairsWithin(members).length, ...(members.length > 1 ? { channels: summarise(pairsWithin(members)) } : {}) };
  out.perSample[name] = members.map((m) => {
    const g = groundOf(m.R), ac = accentOf(m.R);
    return {
      label: m.label,
      ground: g ? { hex: m.R.colour.bodyBg, h: round(g.h, 1), s: round(g.s, 3), l: round(g.l, 3) } : null,
      accent: ac ? { color: ac.color, h: round(ac.h, 1), s: round(ac.s, 3), l: round(ac.l, 3) } : null,
      sizes: m.R.typeScale.sizes,
      baseUnit: m.R.spacing.baseUnit,
      typeface: m.R.typeface ? { display: m.R.typeface.displayBase, body: m.R.typeface.bodyBase, systemShare: m.R.typeface.systemStackAreaShare } : null,
      cpl: m.R.measureCharsPerLine,
      khas: m.axes?.bespoke ? `${m.axes.bespoke.score}/${m.axes.bespoke.max}` : null,
      berisistem: m.axes?.coherent ? `${m.axes.coherent.score}/${m.axes.coherent.max}` : null,
    };
  });
}
for (const [a, b] of MAN.compare || []) {
  if (!groups[a] || !groups[b]) continue;
  out.between[`${a} × ${b}`] = { pairs: pairsBetween(groups[a], groups[b]).length, channels: summarise(pairsBetween(groups[a], groups[b])) };
}

fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

// ---- laporan ----------------------------------------------------------------
const pad = (s, n) => String(s).padEnd(n);
const num = (v) => (v === null ? '  —  ' : String(v).padStart(6));
const cols = [...Object.keys(out.within), ...Object.keys(out.between)];
console.log('\nJARAK IDIOM — median antar pasangan (0 = kembar)\n');
console.log(pad('saluran', 26) + pad('atur', 6) + cols.map((c) => pad(c, 14)).join(''));
for (const ch of CHANNELS) {
  const row = cols.map((c) => {
    const src = out.within[c] ? out.within[c].channels : out.between[c].channels;
    return pad(num(src?.[ch.key]?.median), 14);
  }).join('');
  console.log(pad(ch.label, 26) + pad(ch.governed ? 'ya' : 'TIDAK', 6) + row);
}
console.log('\nper sampel:');
for (const [name, list] of Object.entries(out.perSample)) {
  console.log(`\n  ${name}`);
  for (const s of list) {
    console.log(`   ${pad(s.label, 6)} ground l=${String(s.ground?.l).padStart(5)} h=${String(s.ground?.h).padStart(5)}` +
      `  aksen h=${String(s.accent?.h ?? '—').padStart(5)}  ukuran=${s.sizes.length}  unit=${s.baseUnit ?? '—'}` +
      `  cpl=${s.cpl ?? '—'}  huruf=${s.typeface?.display ?? '—'}  KHAS ${s.khas} BERISISTEM ${s.berisistem}`);
  }
}
console.log('\nditulis:', outPath);
