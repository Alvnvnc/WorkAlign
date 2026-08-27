// Profil KEPADATAN DETAIL satu viewport — dari piksel, tanpa markup.
//
// F88 menyisakan satu sumbu tempat seluruh 22 artefak model duduk sebagai satu
// klaster dan ketiga situs manusia sebagai klaster lain ~2x lebih jauh:
// kepadatan detail (`edge`). Tiga generasi berkas aturan — pigmen (F71), huruf
// (F61/F81), ornamen (F73), komposisi (F77) — tak satu pun menggesernya.
//
// `visual-distance.js` melaporkan JARAK. Aturan tidak bisa diturunkan dari
// jarak; ia butuh PITA ABSOLUT dari referensi. Itu alat ini: pola yang sama
// dengan `hero-composition.js`, yang harus bebas-markup supaya situs produksi
// bisa jadi sumber aturan (F76-B5 -> F77).
//
// Yang diukur sengaja dipilih supaya bisa diterjemahkan jadi KEPUTUSAN, bukan
// sekadar angka. "Capai Sobel 0,13" adalah bocoran metrik dan tak bisa
// ditindaklanjuti; "detail menjangkau berapa sel, berapa gugus, sehalus apa"
// bisa.
//
// CACAT VERSI 1, dibongkar oleh mata sebelum satu aturan pun ditulis. v1 memakai
// rerata magnitudo Sobel atas luminansi LINEAR. Dengan basis itu **R5 mendapat
// skor terbaik di seluruh korpus** — density 0,232 (di atas ketiga situs
// manusia), coverage 1,0, gini 0,237, deadCells 0 — padahal ia halaman paling
// KOSONG yang pernah diukur di sini: paruh kanannya benar-benar hampa. Angkanya
// datang dari tekstur lingkaran konsentris berkontras sangat rendah yang
// menutupi seluruh latar.
//
// Sweep ambang membongkarnya: 69,2% piksel R5 bergradien >= 4, tetapi hanya
// **5,4% >= 16** — teksturnya seluruhnya hidup di pita 4–8. Bandingkan alethia
// (30,4% -> 24,5%) dan watershed (20,9% -> 14,3%), yang detailnya bertahan di
// kontras tinggi.
//
// Aturan yang diturunkan dari v1 bisa dipuaskan dengan menempelkan tekstur tak
// terlihat. Itu persis kelas kecurangan yang F75 peringatkan.
//
// v2: basis diganti ke **L\* CIE** (perseptual, JND ~ 1) dan detail dihitung
// sebagai PANGSA PIKSEL yang gradiennya melewati ambang, bukan rerata magnitudo.
// Ambang operatif |grad L\*| >= 16 (kira-kira langkah dL\* ~ 4, jelas terlihat).
// **Ambang 16 dipilih SESUDAH melihat data** — karena itu seluruh sweep
// (1/2/4/8/16/32) ikut dilaporkan di `sweep`, supaya pilihannya bisa diaudit dan
// kepekaan kesimpulan terhadapnya terlihat.
//
//   density      pangsa piksel berdetail terlihat di seluruh frame
//   coverage     pangsa sel (dari 96) yang membawa detail >= 10% sel terpadat.
//                Menjawab "detail menjangkau seberapa luas frame"
//   gini         ketimpangan energi antar sel. 0 = rata, 1 = menumpuk di satu
//                sel. Tanpa ambang
//   top8share    pangsa energi di 8 sel terpadat dari 96. Tanpa ambang
//   deadCells    jumlah sel di bawah 2% sel terpadat — bidang benar-benar kosong
//   clusters     jumlah gugus tersambung (4-arah) di antara sel >= 25% terpadat.
//                Perkiraan bebas-markup untuk "berapa banyak elemen visual"
//   persistence  share(16) / share(4) — berapa banyak detail BERTAHAN saat ambang
//                dinaikkan dari nyaris-tak-terlihat ke jelas-terlihat. Diagnostik
//                anti-curang: R5 = 0,078 (teksturnya lenyap), ketiga referensi
//                0,685–0,807. Ia TIDAK menggantikan `density` — halaman R yang
//                nyaris kosong justru 0,96 karena sedikit detailnya berkontras
//                tinggi. Dibaca berpasangan dengan density, tak pernah sendiri
//   fineGrain    1 - share(blur7) / share(asli) pada ambang yang sama. Pada basis
//                v2 nilainya bisa NEGATIF: blur melebarkan goresan tipis sehingga
//                lebih banyak piksel melewati ambang. Dilaporkan apa adanya, dan
//                TIDAK dipakai sebagai sumbu aturan — ia tak memisahkan (H
//                -0,016..+0,249 vs model -0,049..-0,804 memang berbeda, tetapi
//                R5 -0,049 berimpit dengan pachama -0,016)
//   regions      energi per sembilan wilayah (kiri/tengah/kanan x atas/tengah/bawah),
//                dinormalkan ke total 1 — di mana detail duduk
//
// Pemakaian: node detail-density.js <manifest.json> <out.json>
//   manifest: { "samples": [{"label":"H-alethia","png":"..."}], "groups": {"H":["H-alethia",...]} }
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const [, , manifestPath, outPath] = process.argv;
if (!manifestPath || !outPath) {
  console.error('Usage: node detail-density.js <manifest.json> <out.json>');
  process.exit(1);
}
const MAN = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const BASE = path.dirname(path.resolve(manifestPath));
const round = (n, d = 4) => (n === null || Number.isNaN(n) ? null : Math.round(n * 10 ** d) / 10 ** d);

const GW = 12, GH = 8;
const BLUR = 3;              // radius kotak; jendela 7px membunuh tekstur halus, menyisakan tepi bidang besar
const COVER_FRAC = 0.10;     // sel dianggap "membawa detail" bila >= 10% sel terpadat
const DEAD_FRAC = 0.02;
const CLUSTER_FRAC = 0.25;
const T = 16;                // ambang operatif |grad L*| (v2) — lihat catatan cacat v1 di kepala berkas
const SWEEP = [1, 2, 4, 8, 16, 32];

const SRGB = new Float64Array(256);
for (let i = 0; i < 256; i++) { const c = i / 255; SRGB[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }
// L* CIE dari luminansi relatif: skala perseptual, sehingga ambang bisa dinyatakan
// dalam kelipatan JND alih-alih angka tanpa arti.
const LSTAR = (y) => (y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y);

// pangsa piksel yang gradiennya melewati ambang t
const edgeShare = (Y, W, H, t) => {
  let c = 0, n = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const o = y * W + x;
    const gx = -Y[o - W - 1] - 2 * Y[o - 1] - Y[o + W - 1] + Y[o - W + 1] + 2 * Y[o + 1] + Y[o + W + 1];
    const gy = -Y[o - W - 1] - 2 * Y[o - W] - Y[o - W + 1] + Y[o + W - 1] + 2 * Y[o + W] + Y[o + W + 1];
    if (Math.hypot(gx, gy) >= t) c++;
    n++;
  }
  return c / n;
};

// blur kotak terpisah (horizontal lalu vertikal), radius r
const boxBlur = (Y, W, H, r) => {
  const t = new Float64Array(W * H), o = new Float64Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let k = -r; k <= r; k++) { const xx = x + k; if (xx < 0 || xx >= W) continue; s += Y[y * W + xx]; n++; }
    t[y * W + x] = s / n;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let k = -r; k <= r; k++) { const yy = y + k; if (yy < 0 || yy >= H) continue; s += t[yy * W + x]; n++; }
    o[y * W + x] = s / n;
  }
  return o;
};

const gini = (v) => {
  const a = [...v].sort((p, q) => p - q), n = a.length;
  const sum = a.reduce((p, q) => p + q, 0);
  if (sum === 0) return 0;
  let acc = 0;
  for (let i = 0; i < n; i++) acc += (2 * (i + 1) - n - 1) * a[i];
  return acc / (n * sum);
};

// gugus tersambung 4-arah di antara sel yang melewati ambang
const countClusters = (cells, thr) => {
  const on = cells.map((v) => v >= thr);
  const seen = new Array(cells.length).fill(false);
  let n = 0;
  for (let i = 0; i < cells.length; i++) {
    if (!on[i] || seen[i]) continue;
    n++; const st = [i]; seen[i] = true;
    while (st.length) {
      const c = st.pop(), cx = c % GW, cy = (c / GW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        const j = ny * GW + nx;
        if (on[j] && !seen[j]) { seen[j] = true; st.push(j); }
      }
    }
  }
  return n;
};

const profile = async (png) => {
  const img = sharp(png);
  const meta = await img.metadata();
  const { data } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = meta.width, H = meta.height;
  const Y = new Float64Array(W * H);
  for (let i = 0, p = 0; i < W * H; i++, p += 3) Y[i] = LSTAR(0.2126 * SRGB[data[p]] + 0.7152 * SRGB[data[p + 1]] + 0.0722 * SRGB[data[p + 2]]);

  const density = edgeShare(Y, W, H, T);
  const blurred = edgeShare(boxBlur(Y, W, H, BLUR), W, H, T);
  const fineGrain = density > 0 ? 1 - blurred / density : 0;
  const sweep = Object.fromEntries(SWEEP.map((t) => [t, round(edgeShare(Y, W, H, t), 4)]));

  // pangsa piksel berdetail per sel
  const cells = new Float64Array(GW * GH), cnt = new Float64Array(GW * GH);
  for (let y = 1; y < H - 1; y++) {
    const gy = Math.min(GH - 1, ((y * GH) / H) | 0);
    for (let x = 1; x < W - 1; x++) {
      const o = y * W + x;
      const dx = -Y[o - W - 1] - 2 * Y[o - 1] - Y[o + W - 1] + Y[o - W + 1] + 2 * Y[o + 1] + Y[o + W + 1];
      const dy = -Y[o - W - 1] - 2 * Y[o - W] - Y[o - W + 1] + Y[o + W - 1] + 2 * Y[o + W] + Y[o + W + 1];
      const gx = Math.min(GW - 1, ((x * GW) / W) | 0);
      if (Math.hypot(dx, dy) >= T) cells[gy * GW + gx]++;
      cnt[gy * GW + gx]++;
    }
  }
  for (let i = 0; i < cells.length; i++) cells[i] /= cnt[i];

  const mx = Math.max(...cells);
  const total = cells.reduce((p, q) => p + q, 0);
  const sorted = [...cells].sort((a, b) => b - a);

  // sembilan wilayah
  const regions = {};
  const cols = ['kiri', 'tengah', 'kanan'], rows = ['atas', 'tengah', 'bawah'];
  for (let ry = 0; ry < 3; ry++) for (let rx = 0; rx < 3; rx++) {
    let s = 0;
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      if (((gx * 3) / GW | 0) === rx && ((gy * 3) / GH | 0) === ry) s += cells[gy * GW + gx];
    }
    regions[`${rows[ry]}-${cols[rx]}`] = round(total ? s / total : 0, 4);
  }

  return {
    density: round(density, 5),
    sweep,
    persistence: round(sweep[4] ? sweep[16] / sweep[4] : 0, 4),
    fineGrain: round(fineGrain, 4),
    coverage: round(cells.filter((v) => v >= COVER_FRAC * mx).length / cells.length, 4),
    gini: round(gini([...cells]), 4),
    top8share: round(total ? sorted.slice(0, 8).reduce((p, q) => p + q, 0) / total : 0, 4),
    deadCells: cells.filter((v) => v < DEAD_FRAC * mx).length,
    clusters: countClusters([...cells], CLUSTER_FRAC * mx),
    regions,
    grid: [...cells].map((v) => round(v, 5)),
  };
};

(async () => {
  const resolve = (p) => (path.isAbsolute(p) ? p : path.join(BASE, p));
  const out = {
    tool: 'detail-density.js',
    grid: `${GW}x${GH}`,
    params: { basis: "L* CIE (v2)", threshold: T, thresholdNote: "dipilih pasca-data; sweep penuh ada di setiap sampel", blurRadius: BLUR, coverFrac: COVER_FRAC, deadFrac: DEAD_FRAC, clusterFrac: CLUSTER_FRAC },
    capturedAt: new Date().toISOString(),
    note: 'Tanpa skor gabungan (F43). Angka absolut, bukan jarak — supaya bisa jadi sumber pita aturan.',
    perSample: {},
    perGroup: {},
  };

  for (const s of MAN.samples) out.perSample[s.label] = await profile(resolve(s.png));

  // lantai instrumen: sampel pertama dihitung ulang dari berkas yang sama
  const f0 = MAN.samples[0];
  const again = await profile(resolve(f0.png));
  const a = out.perSample[f0.label];
  out.floor = Object.fromEntries(['density', 'persistence', 'coverage', 'gini', 'top8share', 'fineGrain']
    .map((k) => [k, round(Math.abs(a[k] - again[k]), 6)]));
  out.floor.deadCells = Math.abs(a.deadCells - again.deadCells);
  out.floor.clusters = Math.abs(a.clusters - again.clusters);

  const KEYS = ['density', 'persistence', 'coverage', 'gini', 'top8share', 'deadCells', 'clusters'];
  const med = (v) => { const x = [...v].sort((p, q) => p - q); return x.length % 2 ? x[(x.length - 1) / 2] : (x[x.length / 2 - 1] + x[x.length / 2]) / 2; };
  for (const [g, labels] of Object.entries(MAN.groups || {})) {
    const rows = labels.map((l) => out.perSample[l]).filter(Boolean);
    if (!rows.length) continue;
    out.perGroup[g] = { n: rows.length };
    for (const k of KEYS) {
      const v = rows.map((r) => r[k]);
      out.perGroup[g][k] = { median: round(med(v), 4), min: round(Math.min(...v), 4), max: round(Math.max(...v), 4) };
    }
  }

  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

  const pad = (s, n) => String(s).padEnd(n);
  console.log('\nPROFIL KEPADATAN DETAIL — per sampel\n');
  console.log(pad('sampel', 14) + ['density', 'persist', 'coverage', 'gini', 'top8', 'dead', 'clus'].map((h) => pad(h, 11)).join(''));
  for (const [g, labels] of Object.entries(MAN.groups || {})) {
    for (const l of labels) {
      const r = out.perSample[l]; if (!r) continue;
      console.log(pad(l, 14) + [r.density, r.persistence, r.coverage, r.gini, r.top8share, r.deadCells, r.clusters].map((v) => pad(v, 11)).join(''));
    }
    console.log('');
  }
  console.log('median per grup:\n');
  console.log(pad('grup', 14) + KEYS.map((h) => pad(h, 11)).join(''));
  for (const [g, b] of Object.entries(out.perGroup)) {
    console.log(pad(`${g} (n=${b.n})`, 14) + KEYS.map((k) => pad(b[k].median, 11)).join(''));
  }
  console.log('\nlantai ekstraksi:', JSON.stringify(out.floor));
  console.log('ditulis:', outPath);
})();
