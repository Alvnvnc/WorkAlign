// Ekstrak keputusan KOMPOSISI dari satu viewport hero — tanpa markup apa pun.
//
// F71: berkas aturan kami memuat warna, tangga tipe, tangga spasi, measure, dan
// radius — semuanya NILAI. Ia tidak memuat satu pun keputusan tata letak. F66
// menunjukkan justru di tata letak gaya rumah model itu tinggal, jadi aturan
// yang tidak menyentuhnya tidak akan pernah menggeser halaman menjauh darinya.
//
// `composition.js` tidak bisa dipakai untuk menurunkan aturan itu: ia menuntut
// `[data-el="container"]`, dan situs produksi tidak punya markup kami. Alat ini
// mengukur hal yang sama dari DOM apa adanya, sehingga referensi nyata dan
// artefak agent bisa masuk satu tabel.
//
// Yang diukur adalah keputusan yang bisa ditulis ulang sebagai aturan:
// berapa kolom, di mana gutternya, seberapa lebar pita teks, apakah rata kiri,
// seberapa tinggi isi duduk, dan berapa besar porsi visual.
//
// Pemakaian: node hero-composition.js <url-atau-file> <out.json> [label] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outPath, label, settleArg] = process.argv;
if (!target || !outPath) {
  console.error('Usage: node hero-composition.js <url-or-file> <out.json> [label] [settleMs]');
  process.exit(1);
}
const SETTLE = parseInt(settleArg || '2500', 10);
const VW = 1440, VH = 900;

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(SETTLE);

  const raw = await page.evaluate(({ VW, VH }) => {
    const isMedia = (el) => /^(img|svg|canvas|video|picture)$/i.test(el.tagName);
    const boxes = [];
    for (const el of document.querySelectorAll('body *')) {
      // isi <svg> adalah satu gambar, bukan puluhan kotak isi
      if (el.parentElement && el.parentElement.closest('svg')) continue;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) continue;
      // nav yang menempel bukan bagian komposisi hero
      if (s.position === 'fixed' || s.position === 'sticky') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (r.top >= VH || r.bottom <= 0) continue; // di luar viewport pertama
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      const media = isMedia(el);
      const hasFill = !/rgba?\(0, 0, 0, 0\)|transparent/.test(s.backgroundColor);
      const hasImage = s.backgroundImage && s.backgroundImage !== 'none';
      if (!hasText && !media && !hasFill && !hasImage) continue;
      const left = Math.max(0, r.left), right = Math.min(VW, r.right);
      const top = Math.max(0, r.top), bottom = Math.min(VH, r.bottom);
      const area = (right - left) * (bottom - top);
      // latar section/halaman: mengisi hampir seluruh viewport dan tak memuat teks
      if (!hasText && !media && area > 0.6 * VW * VH) continue;
      boxes.push({
        left, right, top, bottom, area,
        kind: hasText ? 'text' : (media ? 'media' : 'fill'),
        fontSize: hasText ? parseFloat(s.fontSize) : null,
        textLen: hasText ? (el.textContent || '').trim().length : 0,
        ownWidth: r.width,
      });
    }
    return { boxes, docHeight: document.documentElement.scrollHeight };
  }, { VW, VH });

  await browser.close();

  const round = (n, d = 4) => (n === null || Number.isNaN(n) ? null : Math.round(n * 10 ** d) / 10 ** d);
  const ALL = raw.boxes;
  if (!ALL.length) { fs.writeFileSync(outPath, JSON.stringify({ label, error: 'tidak ada kotak isi' }, null, 2)); process.exit(2); }

  // Percobaan 1 gagal: ketiga situs referensi terbaca "1 kolom, 100% lebar,
  // massa visual 76–93%". Sebabnya backdrop full-bleed — gambar/video/fill yang
  // menutupi hampir seluruh viewport — ikut masuk bingkai, sehingga ia menelan
  // gutter, tepi kiri, dan margin sekaligus.
  //
  // Backdrop memang keputusan komposisi, tapi keputusan yang BERBEDA jenis dari
  // penataan isi. Jadi dipisah: bingkai, kolom, dan rata kiri dihitung dari
  // kotak ISI saja; backdrop dilaporkan sendiri sebagai fakta.
  const BACKDROP_MIN = 0.25; // pangsa viewport
  const backdrop = ALL.filter((b) => b.kind !== 'text' && b.area > BACKDROP_MIN * VW * VH);

  // Percobaan 2 masih gagal dengan cara yang sama: bingkai tetap 0–1440 di
  // ketiganya. Sebabnya pita selebar viewport yang luasnya di bawah ambang
  // backdrop — baris nav, strip, wrapper berlatar — spanning penuh sehingga
  // menghapus gutter, margin, dan tepi kiri sekaligus. Kotak selebar itu adalah
  // STRUKTUR, bukan atom isi; ia dikeluarkan dari bingkai dan dihitung sendiri.
  const BAND_MIN_W = 0.9; // pangsa lebar viewport
  const bands = ALL.filter((b) => !backdrop.includes(b) && (b.right - b.left) >= BAND_MIN_W * VW);
  const B = ALL.filter((b) => !backdrop.includes(b) && !bands.includes(b));
  if (!B.length) { fs.writeFileSync(outPath, JSON.stringify({ label, error: 'hanya backdrop/pita, tidak ada atom isi' }, null, 2)); process.exit(2); }

  const text = B.filter((b) => b.kind === 'text');
  const visual = B.filter((b) => b.kind !== 'text');

  // ---- kotak-batas isi -------------------------------------------------------
  const bbox = {
    left: Math.min(...B.map((b) => b.left)), right: Math.max(...B.map((b) => b.right)),
    top: Math.min(...B.map((b) => b.top)), bottom: Math.max(...B.map((b) => b.bottom)),
  };

  // ---- kolom: gutter = pita x yang tak tersentuh kotak isi mana pun ----------
  // Ambang 48px bukan setelan: di bawah itu yang terdeteksi adalah jarak antar
  // kata/tombol, bukan pemisah kolom.
  const STEP = 4, GUTTER_MIN = 48;
  const hit = new Array(Math.ceil(VW / STEP)).fill(false);
  for (const b of B) for (let x = Math.floor(b.left / STEP); x < Math.ceil(b.right / STEP); x++) if (x >= 0 && x < hit.length) hit[x] = true;
  const runs = [];
  let start = null;
  for (let i = 0; i < hit.length; i++) {
    if (!hit[i] && start === null) start = i;
    if (hit[i] && start !== null) { runs.push([start * STEP, i * STEP]); start = null; }
  }
  if (start !== null) runs.push([start * STEP, VW]);
  const gutters = runs.filter(([a, z]) => a > bbox.left && z < bbox.right && z - a >= GUTTER_MIN);
  const bounds = [bbox.left, ...gutters.flatMap(([a, z]) => [a, z]), bbox.right];
  const columns = [];
  for (let i = 0; i < bounds.length; i += 2) {
    const [a, z] = [bounds[i], bounds[i + 1]];
    const inside = B.filter((b) => (b.left + b.right) / 2 >= a && (b.left + b.right) / 2 <= z);
    if (!inside.length) continue;
    columns.push({
      xStart: round(a, 0), xEnd: round(z, 0), widthShare: round((z - a) / VW),
      boxes: inside.length,
      textBoxes: inside.filter((b) => b.kind === 'text').length,
      areaShare: round(inside.reduce((s, b) => s + b.area, 0) / B.reduce((s, b) => s + b.area, 0)),
    });
  }

  // ---- bingkai inti: min/max terlalu mudah digeser satu atom dekoratif -------
  // alethia terbaca 0–1440 karena satu atom di tepi. Bingkai inti memakai
  // persentil tepi (p10 kiri, p90 kanan) sehingga satu outlier tidak
  // mendefinisikan komposisi seluruh halaman.
  const pct = (arr, p) => { const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * p)))]; };
  const coreLeft = pct(B.map((b) => b.left), 0.10);
  const coreRight = pct(B.map((b) => b.right), 0.90);
  const coreTop = pct(B.map((b) => b.top), 0.05);
  const coreBottom = pct(B.map((b) => b.bottom), 0.95);

  // ---- paruh kiri vs paruh kanan --------------------------------------------
  // Cacat "separuh kanan kosong" (F52/F54) yang diwarisi BUILD-01 v1 dan ketiga
  // artefak R belum pernah terukur. Ini ukurannya: pangsa luas atom isi yang
  // pusatnya berada di paruh kanan viewport.
  const areaOf = (list) => list.reduce((s, b) => s + b.area, 0);
  const rightHalf = B.filter((b) => (b.left + b.right) / 2 > VW / 2);
  const rightHalfAreaShare = round(areaOf(rightHalf) / (areaOf(B) || 1));
  const rightHalfBoxShare = round(rightHalf.length / B.length);

  // Koreksi yang ditemukan MATA, bukan angka (RC4): ilustrasi besar di paruh
  // kanan berukuran >25% viewport, jadi ia jatuh ke keranjang backdrop dan paruh
  // kanan terbaca 0% padahal terisi penuh secara visual. Batas backdrop/isi
  // memang kabur untuk ilustrasi sebesar itu.
  //
  // Jadi paruh kanan dilaporkan pada DUA basis. Basis "visual" ikut menghitung
  // backdrop berukuran sedang (25–80% viewport) tetapi tetap membuang latar
  // full-bleed, yang kalau ikut akan membuat setiap halaman terlihat terisi.
  const midBackdrop = backdrop.filter((b) => b.area <= 0.8 * VW * VH);
  const visualSet = [...B, ...midBackdrop];
  const rightVisual = visualSet.filter((b) => (b.left + b.right) / 2 > VW / 2);
  const rightHalfVisualShare = round(areaOf(rightVisual) / (areaOf(visualSet) || 1));

  // ---- baris: berapa blok bertumpuk secara vertikal --------------------------
  const yHit = new Array(Math.ceil(VH / 4)).fill(false);
  for (const b of B) for (let y = Math.floor(b.top / 4); y < Math.ceil(b.bottom / 4); y++) if (y >= 0 && y < yHit.length) yHit[y] = true;
  let rows = 0, prev = false, rowGaps = [], gapStart = null;
  for (let i = 0; i < yHit.length; i++) {
    if (yHit[i] && !prev) rows++;
    if (!yHit[i] && prev) gapStart = i;
    if (yHit[i] && !prev && gapStart !== null) { rowGaps.push((i - gapStart) * 4); gapStart = null; }
    prev = yHit[i];
  }

  // ---- rata kiri: berapa banyak kotak berbagi tepi kiri yang sama ------------
  const leftEdges = {};
  for (const b of B) { const k = Math.round(b.left); leftEdges[k] = (leftEdges[k] || 0) + 1; }
  const dominantLeft = Number(Object.entries(leftEdges).sort((a, b) => b[1] - a[1])[0][0]);
  const alignedLeft = round(B.filter((b) => Math.abs(b.left - dominantLeft) <= 3).length / B.length);

  // ---- pita teks: lebar baris terpanjang yang benar-benar dipakai ------------
  const bodyText = text.filter((b) => b.textLen > 60 && b.fontSize <= 22);
  const headText = text.filter((b) => b.fontSize >= 32);
  const textColumnWidth = text.length ? Math.max(...text.map((b) => b.ownWidth)) : null;

  // ---- vertikal: di mana isi duduk, dan berapa pita blok --------------------
  const contentH = bbox.bottom - bbox.top;
  const gapAbove = bbox.top, gapBelow = VH - bbox.bottom;

  // ---- sisi: menumpuk di satu sisi atau seimbang ----------------------------
  const marginLeft = bbox.left, marginRight = VW - bbox.right;
  const sidedness = round(Math.abs(marginLeft - marginRight) / VW);

  const totalArea = B.reduce((s, b) => s + b.area, 0);
  const out = {
    label: label || target, source: url,
    boxes: { total: B.length, text: text.length, visual: visual.length },
    frame: {
      left: round(bbox.left, 0), right: round(bbox.right, 0), top: round(bbox.top, 0), bottom: round(bbox.bottom, 0),
      widthShare: round((bbox.right - bbox.left) / VW), heightShare: round(contentH / VH),
      marginLeft: round(marginLeft, 0), marginRight: round(marginRight, 0),
      gapAbove: round(gapAbove, 0), gapBelow: round(gapBelow, 0),
      verticalBias: round((gapAbove - gapBelow) / VH), // <0 = duduk di atas tengah
      sidedness,
    },
    frameCore: {
      left: round(coreLeft, 0), right: round(coreRight, 0), top: round(coreTop, 0), bottom: round(coreBottom, 0),
      widthShare: round((coreRight - coreLeft) / VW),
      marginLeft: round(coreLeft, 0), marginRight: round(VW - coreRight, 0),
    },
    halves: { rightAreaShare: rightHalfAreaShare, rightBoxShare: rightHalfBoxShare, rightAreaShareVisual: rightHalfVisualShare },
    frameInk: (() => {
      // Iterasi ketiga. Persentil per-KOTAK meleset saat satu sisi punya banyak
      // atom kecil dan sisi lain satu ilustrasi besar: 20 kotak teks di kiri
      // membuat p90 tepi kanan mendarat di dalam kolom teks (RC3/RC4 terbaca
      // 35–39% lebar padahal paruh kanannya terisi 74%). Basis ini menimbang
      // LUAS: pita x yang memuat 90% tinta visual.
      const XN = 144, YN = 90, xw = VW / XN, yh = VH / YN;
      const xs = new Array(XN).fill(0), ys = new Array(YN).fill(0);
      for (const b of visualSet) {
        const w = Math.max(1, b.right - b.left), h = Math.max(1, b.bottom - b.top);
        for (let i = Math.floor(b.left / xw); i < Math.ceil(b.right / xw); i++) if (i >= 0 && i < XN) xs[i] += (b.area / w) * xw;
        for (let j = Math.floor(b.top / yh); j < Math.ceil(b.bottom / yh); j++) if (j >= 0 && j < YN) ys[j] += (b.area / h) * yh;
      }
      const span = (arr, cell, lo, hi) => {
        const tot = arr.reduce((a, b) => a + b, 0) || 1; let acc = 0, a = null, z = null;
        for (let i = 0; i < arr.length; i++) { acc += arr[i]; if (a === null && acc >= lo * tot) a = i * cell; if (acc >= hi * tot) { z = (i + 1) * cell; break; } }
        return [a ?? 0, z ?? arr.length * cell];
      };
      const [xa, xz] = span(xs, xw, 0.05, 0.95);
      const [ya, yz] = span(ys, yh, 0.05, 0.95);
      return { left: round(xa, 0), right: round(xz, 0), widthShare: round((xz - xa) / VW), heightShare: round((yz - ya) / VH),
               marginLeft: round(xa, 0), marginRight: round(VW - xz, 0) };
    })(),
    frameVisual: (() => {
      const L = pct(visualSet.map((b) => b.left), 0.10), Rr = pct(visualSet.map((b) => b.right), 0.90);
      const T = Math.min(...visualSet.map((b) => b.top)), Bo = Math.max(...visualSet.map((b) => b.bottom));
      return { left: round(L, 0), right: round(Rr, 0), widthShare: round((Rr - L) / VW), heightShare: round((Bo - T) / VH),
               marginLeft: round(L, 0), marginRight: round(VW - Rr, 0) };
    })(),
    rows: { count: rows, gaps: rowGaps.filter((g) => g >= 8) },
    columns: { count: columns.length, gutters: gutters.map(([a, z]) => ({ x: round(a, 0), width: round(z - a, 0) })), list: columns },
    alignment: { dominantLeft: round(dominantLeft, 0), sharedLeftEdge: alignedLeft },
    textBand: {
      widestTextBox: round(textColumnWidth, 0),
      bodyMaxWidth: bodyText.length ? round(Math.max(...bodyText.map((b) => b.ownWidth)), 0) : null,
      headingMaxWidth: headText.length ? round(Math.max(...headText.map((b) => b.ownWidth)), 0) : null,
    },
    visualMass: {
      areaShare: round(visual.reduce((s, b) => s + b.area, 0) / totalArea),
      largest: visual.length ? round(Math.max(...visual.map((b) => b.area)) / (VW * VH)) : 0,
    },
    excluded: { backdropBoxes: backdrop.length, fullWidthBands: bands.length, contentAtoms: B.length },
    backdrop: {
      count: backdrop.length,
      largestViewportShare: backdrop.length ? round(Math.max(...backdrop.map((b) => b.area)) / (VW * VH)) : 0,
      fullBleed: backdrop.some((b) => b.area > 0.8 * VW * VH),
    },
  };

  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`\n${out.label}`);
  console.log(`  kolom ${out.columns.count}  gutter ${out.columns.gutters.map((g) => `${g.width}px@${g.x}`).join(', ') || '—'}`);
  console.log(`  bingkai x ${out.frame.left}–${out.frame.right} (${Math.round(out.frame.widthShare * 100)}% lebar)  margin ${out.frame.marginLeft}/${out.frame.marginRight}  sidedness ${out.frame.sidedness}`);
  console.log(`  vertikal atas ${out.frame.gapAbove} bawah ${out.frame.gapBelow}  bias ${out.frame.verticalBias}  tinggi isi ${Math.round(out.frame.heightShare * 100)}%`);
  console.log(`  bingkai inti x ${out.frameCore.left}–${out.frameCore.right} (${Math.round(out.frameCore.widthShare * 100)}% lebar)  margin ${out.frameCore.marginLeft}/${out.frameCore.marginRight}`);
  console.log(`  bingkai tinta ${Math.round(out.frameInk.widthShare * 100)}% lebar  ${Math.round(out.frameInk.heightShare * 100)}% tinggi  margin ${out.frameInk.marginLeft}/${out.frameInk.marginRight}`);
  console.log(`  paruh kanan: ${Math.round(out.halves.rightAreaShare * 100)}% luas isi (visual ${Math.round(out.halves.rightAreaShareVisual * 100)}%)   baris ${out.rows.count}`);
  console.log(`  rata kiri ${Math.round(out.alignment.sharedLeftEdge * 100)}% pada x=${out.alignment.dominantLeft}`);
  console.log(`  teks: heading maks ${out.textBand.headingMaxWidth}  body maks ${out.textBand.bodyMaxWidth}`);
  console.log(`  massa visual ${Math.round(out.visualMass.areaShare * 100)}% area isi, terbesar ${Math.round(out.visualMass.largest * 100)}% viewport`);
  console.log(`  backdrop ${out.backdrop.count} kotak, terbesar ${Math.round(out.backdrop.largestViewportShare * 100)}% viewport${out.backdrop.fullBleed ? ' (FULL-BLEED)' : ''}`);
  console.log('ditulis:', outPath);
})();
