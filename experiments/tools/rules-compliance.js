// FC5 — kepatuhan aturan. Menggantikan G1 untuk halaman yang DIBANGUN.
//
// Membangun dari nol tidak punya referensi piksel untuk disamai, jadi gerbang
// fidelity kosong. Penggantinya: ekstrak ulang sistem desain dari halaman jadi,
// lalu bandingkan dengan berkas aturan yang seharusnya diikuti. Kalau menyimpang,
// "membangun terhadap aturan" tidak benar-benar terjadi.
//
// Pemakaian: node rules-compliance.js <design-rules.json> <hasil-design-rules.js.json> [hasil-hero-composition.json]
//
// Argumen ketiga opsional: bila berkas aturan punya blok `composition` (BUILD-05)
// dan hasil hero-composition.js diberikan, kepatuhan komposisi dilaporkan sebagai
// blok TERPISAH (FC6), bukan dijumlahkan ke FC5. Alasannya penyebut: FC5 harus
// tetap x/8 supaya angka R (aturan lama) dan RC (aturan + komposisi) sebanding.
const fs = require('fs');

const [, , rulesPath, measuredPath, compPath, structPath] = process.argv;
const R = JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
const M = JSON.parse(fs.readFileSync(measuredPath, 'utf8')).rules;

const checks = [];
const add = (name, ok, detail) => checks.push({ name, ok, detail });

// --- tipografi: tidak boleh ada ukuran DI LUAR himpunan yang dideklarasikan ---
const declared = R.typeScale.sizes.map((s) => s.px);
const stray = M.typeScale.sizes.filter((s) => !declared.includes(s));
add('tak ada ukuran font liar', stray.length === 0,
    stray.length ? `di luar aturan: ${stray.join(', ')}px` : `terukur ${M.typeScale.sizes.join(', ')} ⊆ aturan ${declared.join(', ')}`);

// --- rasio skala: hanya bisa dituntut bila terukur teridentifikasi unik ---
// CACAT yang tertangkap DETAIL-03: `scaleFit` di design-rules.js menambatkan
// tangga pada ukuran TERKECIL yang terukur, bukan pada basis yang dideklarasikan
// berkas aturan. Menambahkan satu ukuran kecil karenanya menambatkan ulang
// seluruh tangga dan bisa membalik rasio yang terdeteksi meski setiap ukuran
// duduk pada tangga yang dideklarasikan. RE memakai persis {10,11,13,17,26,52};
// ditambatkan di 13 keenamnya dalam 2,8% dari tangga 1,15, tetapi ditambatkan di
// 10 angka 11px meleset 4,5% sehingga rasio terbaca 1,125 dan cek ini gagal 5/5.
//
// Untuk KEPATUHAN, pertanyaannya bukan "rasio apa yang paling pas" melainkan
// "apakah setiap ukuran duduk pada tangga yang dideklarasikan". Jadi fit dihitung
// ulang di sini, ditambatkan pada R.typeScale.base.
//
// Netral surut: RT/RD yang ukuran terkecilnya = basis (13) mendapat vonis sama.
const sf = M.typeScale.scaleFit;
const declBase = R.typeScale.base, declRatio = R.typeScale.ratio;
const offLadder = M.typeScale.sizes.filter((sz) => {
  const k = Math.round(Math.log(sz / declBase) / Math.log(declRatio));
  return Math.abs(sz - declBase * declRatio ** k) / sz > 0.04;
});
add('rasio skala', offLadder.length === 0,
    offLadder.length === 0
      ? `${M.typeScale.sizes.length}/${M.typeScale.sizes.length} ukuran pada tangga ${declRatio} dari basis ${declBase} (deteksi bebas-tambat: ${sf.ratio})`
      : `di luar tangga ${declRatio} dari basis ${declBase}: ${offLadder.join(', ')}px`);

// --- spasi: baseUnit harus terdeteksi persis, dan tak ada nilai di luar tangga ---
add('unit dasar spasi', M.spacing.baseUnit === R.spacing.baseUnit,
    `terukur ${M.spacing.baseUnit} vs aturan ${R.spacing.baseUnit}`);
const strayS = M.spacing.uniqueValues.filter((v) => !R.spacing.ladder.includes(v));
add('tak ada spasi liar', strayS.length === 0,
    strayS.length ? `di luar tangga: ${strayS.join(', ')}px` : `terukur ${M.spacing.uniqueValues.join(', ')} ⊆ tangga`);

// --- tracking: tiap ukuran harus persis seperti yang dideklarasikan ---
const trBad = M.tracking.filter((t) => {
  const want = R.tracking.byPx[String(t.size)];
  return want === undefined || Math.abs(t.emTracking - want) > 0.002;
});
add('tracking per ukuran', trBad.length === 0,
    trBad.length ? trBad.map((t) => `${t.size}px=${t.emTracking} (aturan ${R.tracking.byPx[String(t.size)]})`).join(', ')
                 : M.tracking.map((t) => `${t.size}:${t.emTracking}`).join(' '));

// --- measure ---
const [lo, hi] = R.measure.targetCharsPerLine;
add('measure di pita aturan', M.measureCharsPerLine >= lo && M.measureCharsPerLine <= hi,
    `terukur ${M.measureCharsPerLine} vs aturan ${lo}–${hi} karakter/baris`);

// --- radius ---
const strayR = M.radius.filter((v) => !R.radius.values.includes(v));
add('tak ada radius liar', strayR.length === 0,
    strayR.length ? `di luar aturan: ${strayR.join(', ')}px` : `terukur ${M.radius.join(', ')} ⊆ aturan ${R.radius.values.join(', ')}`);

// --- aksen ---
add('kehematan aksen', M.colour.accentAreaShare > 0 && M.colour.accentAreaShare <= R.colour.accent.maxAreaShare,
    `terukur ${(M.colour.accentAreaShare * 100).toFixed(2)}% vs batas ${(R.colour.accent.maxAreaShare * 100).toFixed(0)}%`);

// --- FC8 kepatuhan ornamen (BUILD-07) ----------------------------------------
// Blok terpisah, alasan sama seperti FC6 dan FC7: penyebut FC5 harus tetap x/8
// supaya R, RC, RT, dan RO sebanding.
let oPassed = null, oTotal = null;
if (R.ornament && structPath && fs.existsSync(structPath)) {
  const D = JSON.parse(fs.readFileSync(structPath, 'utf8')).decoration;
  const oc = [];
  const addO = (name, ok, detail) => oc.push({ name, ok, detail });
  addO('tanda svg cukup', D.svg.count >= R.ornament.marks.minCount,
       `${D.svg.count} svg vs min ${R.ornament.marks.minCount}`);
  addO('gradien ditahan', D.gradients.count <= R.ornament.gradients.maxCount,
       `${D.gradients.count} gradien vs maks ${R.ornament.gradients.maxCount}`);
  addO('bayangan ditahan', D.shadows.count <= R.ornament.shadows.maxCount &&
       (D.shadows.medianBlurPx === null || D.shadows.medianBlurPx <= R.ornament.shadows.maxBlurPx),
       `${D.shadows.count} bayangan, blur median ${D.shadows.medianBlurPx ?? '—'}px vs maks ${R.ornament.shadows.maxCount} / ${R.ornament.shadows.maxBlurPx}px`);
  oPassed = oc.filter((c) => c.ok).length; oTotal = oc.length;
  console.log(`\nFC8 kepatuhan ornamen — ${oPassed}/${oTotal}`);
  for (const c of oc) console.log(`  [${c.ok ? '+' : ' '}] ${c.name.padEnd(26)} ${c.detail}`);
}

const passed = checks.filter((c) => c.ok).length;
console.log(`\nFC5 kepatuhan aturan — ${passed}/${checks.length}`);
for (const c of checks) console.log(`  [${c.ok ? '+' : ' '}] ${c.name.padEnd(26)} ${c.detail}`);

// --- FC7 kepatuhan huruf (BUILD-06) ------------------------------------------
// Dipisah dari FC5 dengan alasan yang sama seperti FC6: penyebut FC5 harus tetap
// x/8 supaya angka R, RC, dan RT sebanding. Sebelumnya cek ini menumpang di FC5
// dan akan mengubah penyebutnya jadi x/9 hanya untuk kondisi yang punya aturan huruf.
let tPassed = null, tTotal = null;
{
  const tchecks = [];
  const addT = (name, ok, detail) => tchecks.push({ name, ok, detail });
// --- typeface (ditambahkan setelah F59/F61) ---
// Tanpa cek ini, halaman yang memancarkan stack UI sistem tetap lolos penuh —
// dan itulah yang terjadi pada ketiga artefak R di BUILD-02.
if (R.typeface && M.typeface) {
  const strip = (s) => (s || '').split(',')[0].trim().replace(/^["']|["']$/g, '');
  const wantDisplay = strip(R.typeface.display && R.typeface.display.family);
  const wantBody = strip(R.typeface.body && R.typeface.body.family);
  const t = M.typeface;
  const sysOk = t.systemStackAreaShare <= 0.05;
  const famOk = (!wantDisplay || t.displayFamily === wantDisplay) && (!wantBody || t.bodyFamily === wantBody);
  addT('huruf sesuai aturan', sysOk && famOk,
      sysOk ? `display=${t.displayFamily} body=${t.bodyFamily} (aturan ${wantDisplay} / ${wantBody})`
            : `stack UI sistem ${Math.round(t.systemStackAreaShare * 100)}% area — tidak ada keputusan huruf`);
}
  if (tchecks.length) {
    tPassed = tchecks.filter((c) => c.ok).length; tTotal = tchecks.length;
    console.log(`\nFC7 kepatuhan huruf — ${tPassed}/${tTotal}`);
    for (const c of tchecks) console.log(`  [${c.ok ? '+' : ' '}] ${c.name.padEnd(26)} ${c.detail}`);
  }
}

// --- FC6 kepatuhan komposisi (BUILD-05) -------------------------------------
let compPassed = null, compTotal = null;
if (R.composition && compPath && fs.existsSync(compPath)) {
  const C = JSON.parse(fs.readFileSync(compPath, 'utf8'));
  const K = R.composition;
  const cc = [];
  const addc = (name, ok, detail) => cc.push({ name, ok, detail });
  // Basis tinta (luas-tertimbang) dipakai bila ada: dua basis sebelumnya salah
  // mengklasifikasi ilustrasi paruh kanan sebagai backdrop, lalu salah menghitung
  // bingkai saat jumlah kotak antar sisi timpang. Riwayatnya di hero-composition.js.
  const F = C.frameInk || C.frameCore;
  const rightShare = C.halves.rightAreaShareVisual !== undefined ? C.halves.rightAreaShareVisual : C.halves.rightAreaShare;
  addc('lebar isi', F.widthShare >= K.frame.contentWidthShare.min,
       `${(F.widthShare * 100).toFixed(0)}% vs min ${K.frame.contentWidthShare.min * 100}%`);
  addc('margin dalam batas', F.marginLeft <= K.frame.marginMaxPx && F.marginRight <= K.frame.marginMaxPx,
       `${F.marginLeft}/${F.marginRight} vs maks ${K.frame.marginMaxPx}`);
  addc('tinggi isi', F.heightShare >= K.verticalFill.contentHeightShare.min,
       `${(F.heightShare * 100).toFixed(0)}% vs min ${K.verticalFill.contentHeightShare.min * 100}%`);
  addc('paruh kanan terisi', rightShare >= K.halves.rightHalfAreaShare.min,
       `${(rightShare * 100).toFixed(0)}% vs min ${K.halves.rightHalfAreaShare.min * 100}%`);
  addc('pita heading', C.textBand.headingMaxWidth !== null && C.textBand.headingMaxWidth <= K.headingBand.maxWidthPx * 1.05,
       `${C.textBand.headingMaxWidth}px vs maks ${K.headingBand.maxWidthPx}px (+5%)`);
  addc('backdrop hadir', C.backdrop.largestViewportShare >= K.backdrop.minViewportShare,
       `${(C.backdrop.largestViewportShare * 100).toFixed(0)}% viewport vs min ${K.backdrop.minViewportShare * 100}%`);
  compPassed = cc.filter((c) => c.ok).length; compTotal = cc.length;
  console.log(`\nFC6 kepatuhan komposisi — ${compPassed}/${compTotal}`);
  for (const c of cc) console.log(`  [${c.ok ? '+' : ' '}] ${c.name.padEnd(26)} ${c.detail}`);
}

process.exit(passed === checks.length && (compPassed === null || compPassed === compTotal) && (tPassed === null || tPassed === tTotal) && (oPassed === null || oPassed === oTotal) ? 0 : 1);
