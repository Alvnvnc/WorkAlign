// Extract a page's ACTUAL design system from its rendered DOM, and score how
// GENERIC that system is.
//
// The three gates in LOOP-PROTOCOL.md check that a page is faithful, mechanically
// sound, and robust. None of them can tell a distinctive page from a stock one:
// an artifact built entirely from framework defaults passes all three. This tool
// measures the missing axis.
//
// What "generic" means operationally here is NOT "uses a 4px grid" — good design
// usually does. It is: every value is an off-the-shelf default and none was
// chosen for this page. So the tells are measured as SHARE OF STOCK VALUES plus
// ABSENCE OF ANY CUSTOM ONE, alongside positive signals of deliberate craft
// (a coherent type ratio, optical tracking, restrained accent, controlled measure).
//
// Usage: node design-rules.js <url-or-file> <out.json> [label] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

// SCOPED VARIANT of design-rules.js. Identical scoring; the ONLY difference is
// that element collection can be limited to the first viewport.
//
// Why it exists (F151): references are production pages measured whole, artifacts
// are single heroes. Every COUNT-shaped quantity -- distinct radii, distinct font
// sizes, palette size -- is therefore larger for the reference by construction,
// and reading that as "the reference is richer" repeats F102 exactly. Comparing
// like with like needs the reference cropped to one viewport, not the artifact
// inflated to a page.
//
// `--viewport 0` (the default) collects the whole document and must reproduce
// design-rules.js byte for byte apart from the timestamp; that neutrality check
// is a precondition for using any number this tool emits.
//
// Usage: node design-rules-scoped.js <url-or-file> <out.json> [label] [settleMs] [--viewport 900]
const argvAll = process.argv.slice(2);
const vpIdx = argvAll.indexOf('--viewport');
const VIEWPORT_H = vpIdx >= 0 ? parseFloat(argvAll[vpIdx + 1]) : 0;
const positional = argvAll.filter((a, i) => a !== '--viewport' && !(vpIdx >= 0 && i === vpIdx + 1));
const [target, outPath, label, settleArg] = positional;
if (!target || !outPath) {
  console.error('Usage: node design-rules-scoped.js <url-or-file> <out.json> [label] [settleMs] [--viewport 900]');
  process.exit(1);
}
const SETTLE = parseInt(settleArg || '2500', 10);

// Tailwind stock scales (v3 defaults) — the most common source of "generic".
const TW_FONT = [12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128];
const TW_RADIUS = [0, 2, 4, 6, 8, 12, 16, 24, 9999];
const TW_SPACE = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(SETTLE);

  const raw = await page.evaluate((vpH) => {
    const vis = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.05;
    };
    // Scope, when asked: the element must intersect the first viewport band at
    // scrollY = 0. Same rule scroll-eyes-hero.js uses, so "hero" means the same
    // thing in both tools.
    const inScope = (el) => {
      if (!vpH) return true;
      const r = el.getBoundingClientRect();
      return r.top < vpH && r.bottom > 0;
    };
    const textEls = [], boxEls = [];
    for (const el of document.querySelectorAll('*')) {
      if (!vis(el) || !inScope(el)) continue;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (own) {
        textEls.push({
          fontSize: parseFloat(s.fontSize),
          fontWeight: parseInt(s.fontWeight, 10) || 400,
          lineHeight: parseFloat(s.lineHeight) || null,
          letterSpacing: s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing),
          color: s.color,
          area: r.width * r.height,
          textLen: (el.textContent || '').trim().length,
          width: r.width,
          maxWidth: s.maxWidth === 'none' ? null : parseFloat(s.maxWidth),
          transform: s.textTransform,
          fontFamily: s.fontFamily,
        });
      }
      boxEls.push({
        radius: parseFloat(s.borderTopLeftRadius) || 0,
        bg: s.backgroundColor,
        bgImage: s.backgroundImage === 'none' ? null : s.backgroundImage,
        area: r.width * r.height,
        mt: parseFloat(s.marginTop) || 0, mb: parseFloat(s.marginBottom) || 0,
        pt: parseFloat(s.paddingTop) || 0, pb: parseFloat(s.paddingBottom) || 0,
        gap: parseFloat(s.rowGap) || 0,
        shadow: s.boxShadow === 'none' ? null : s.boxShadow,
      });
    }
    return { textEls, boxEls, bodyBg: getComputedStyle(document.body).backgroundColor,
             docHeight: document.documentElement.scrollHeight };
  }, VIEWPORT_H);
  await browser.close();

  const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
  const near = (v, list, tol = 0.6) => list.some((x) => Math.abs(v - x) <= tol);

  // ---- type scale -----------------------------------------------------------
  const sizeArea = new Map();
  for (const t of raw.textEls) {
    const k = round(t.fontSize, 0);
    sizeArea.set(k, (sizeArea.get(k) || 0) + t.area);
  }
  const sizes = [...sizeArea.keys()].sort((a, b) => a - b);

  // ---- validity gate --------------------------------------------------------
  // A page still showing a loader/intro has almost no rendered text, yet every
  // "non-stock share" signal reads as a pass on the handful of values present.
  // gionatannese.com at 4s settle scored KHAS 3/4 on a 99.88%-white page with
  // three font sizes. Refuse to emit a score unless there is enough page to
  // measure; an unmeasurable page is not a generic one.
  const VIEWPORT_AREA = 1440 * 900;
  const textAreaShare = round([...sizeArea.values()].reduce((a, b) => a + b, 0) / VIEWPORT_AREA, 4);
  const validity = {
    textElements: raw.textEls.length,
    textAreaShare,
    distinctSizes: sizes.length,
    checks: [],
  };
  const req = (name, ok, detail) => validity.checks.push({ name, ok, detail });
  // Element COUNT cannot measure this: a hero section is 7 text elements by
  // design, while the gionatannese loader had 32. Area share separates cleanly —
  // loader 1.26% vs every rendered control 11.6–14.3%, a ~9x margin — so the
  // 1.5% floor is a non-rendering detector, not a tuned threshold.
  req('halaman tidak kosong', raw.textEls.length >= 5, `${raw.textEls.length} elemen teks (min 5)`);
  req('cukup area teks', textAreaShare >= 0.015, `${(textAreaShare * 100).toFixed(2)}% viewport (min 1.50%)`);
  req('cukup ragam ukuran', sizes.length >= 3, `${sizes.length} ukuran (min 3)`);
  validity.valid = validity.checks.every((c) => c.ok);

  const ratios = sizes.slice(1).map((s, i) => round(s / sizes[i], 3));
  const ratioSpread = ratios.length > 1
    ? round(Math.max(...ratios) - Math.min(...ratios), 3) : 0;
  // A tight body scale plus one large display step is good design, but it makes
  // raw ratio spread look terrible. The real question is whether every size sits
  // on ONE geometric scale, with steps allowed to be skipped.
  const scaleFit = (() => {
    if (sizes.length < 3) return { ratio: null, fit: null };
    // With few sizes, several ratios fit ALL of them. Ranking by count alone made
    // the tie-break the ARRAY ORDER: a page built on a declared 1.15 was reported
    // as 1.125 simply because 1.125 is listed first, even though its residuals
    // were 3x larger. So ties are broken by mean relative residual — the reported
    // ratio must be the best-fitting one, not the first-listed one.
    let best = { ratio: null, fit: 0, residual: Infinity };
    for (const r of [1.125, 1.15, 1.2, 1.25, 1.333, 1.414, 1.5]) {
      const base = sizes[0];
      const errs = sizes.map((sz) => {
        const k = Math.round(Math.log(sz / base) / Math.log(r));
        return Math.abs(sz - base * r ** k) / sz;
      });
      const fit = round(errs.filter((e) => e <= 0.04).length / sizes.length, 3);
      const residual = errs.reduce((a, b) => a + b, 0) / errs.length;
      if (fit > best.fit || (fit === best.fit && residual < best.residual)) {
        best = { ratio: r, fit, residual: round(residual, 4) };
      }
    }
    // A ratio is only IDENTIFIED if no other ratio fits every size equally well.
    const alsoFit = [1.125, 1.15, 1.2, 1.25, 1.333, 1.414, 1.5].filter((r) => {
      if (r === best.ratio) return false;
      const base = sizes[0];
      return sizes.every((sz) => {
        const k = Math.round(Math.log(sz / base) / Math.log(r));
        return Math.abs(sz - base * r ** k) / sz <= 0.04;
      });
    });
    best.identified = best.fit === 1 ? alsoFit.length === 0 : null;
    best.alsoFit = alsoFit;
    return best;
  })();

  // ---- spacing rhythm -------------------------------------------------------
  const spacings = [];
  for (const b of raw.boxEls) for (const v of [b.mt, b.mb, b.pt, b.pb, b.gap]) if (v > 0) spacings.push(round(v, 0));
  const spaceCounts = {};
  for (const s of spacings) spaceCounts[s] = (spaceCounts[s] || 0) + 1;
  const baseUnit = (() => {
    for (const u of [8, 6, 4, 5, 3]) {
      const onGrid = spacings.filter((s) => s % u === 0).length;
      if (spacings.length && onGrid / spacings.length >= 0.72) return u;
    }
    return null;
  })();

  // ---- colour roles ---------------------------------------------------------
  const colArea = new Map();
  for (const b of raw.boxEls) {
    if (!b.bg || /rgba?\(0, 0, 0, 0\)/.test(b.bg)) continue;
    colArea.set(b.bg, (colArea.get(b.bg) || 0) + b.area);
  }
  const totalArea = [...colArea.values()].reduce((a, b) => a + b, 0) || 1;
  const palette = [...colArea.entries()].sort((a, b) => b[1] - a[1])
    .slice(0, 10).map(([c, a]) => ({ color: c, areaShare: round(a / totalArea, 4) }));
  // saturated colours = accents; their area share is the restraint signal
  // HSL saturation at mid lightness. The naive (max-min)/max explodes on dark
  // colours: a near-black green background scored 0.52 and was counted as an
  // accent, which is what produced the 72.7% reading on a dark-themed site.
  const hsl = (c) => {
    const m = c.match(/\d+(\.\d+)?/g); if (!m) return { s: 0, l: 0 };
    const [r, g, b] = m.slice(0, 3).map((x) => Number(x) / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    const d = mx - mn;
    const sS = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    return { s: sS, l };
  };
  // the dominant surface is the page's ground, never its accent
  const dominant = [...colArea.entries()].sort((a, b) => b[1] - a[1])[0];
  // text colour counts too: an accent is often ink, not fill
  const inkArea = new Map();
  for (const t of raw.textEls) inkArea.set(t.color, (inkArea.get(t.color) || 0) + t.area);
  const dominantInk = [...inkArea.entries()].sort((a, b) => b[1] - a[1])[0];
  const inkTotal = [...inkArea.values()].reduce((a, b) => a + b, 0) || 1;
  const isAccent = (c, skip) => {
    if (skip && c === skip) return false;
    const { s: sS, l } = hsl(c);
    return sS > 0.35 && l > 0.18 && l < 0.82;
  };
  const bgAccent = [...colArea.entries()].filter(([c]) => isAccent(c, dominant && dominant[0]))
    .reduce((a, [, v]) => a + v, 0) / totalArea;
  const inkAccent = [...inkArea.entries()].filter(([c]) => isAccent(c, dominantInk && dominantInk[0]))
    .reduce((a, [, v]) => a + v, 0) / inkTotal;
  const accentShare = round(Math.max(bgAccent, inkAccent), 4);
  const accentChannel = inkAccent > bgAccent ? 'teks' : 'latar';

  // ---- palet tinta & gradien (aditif, BUILD-03) ------------------------------
  // Aksen pada keluaran agent hidup di TEKS dan GRADIEN, bukan di
  // background-color. `palette` di atas hanya memuat warna latar, jadi lime pada
  // heading ber-gradien tidak pernah muncul di berkas hasil — dan saluran "jarak
  // hue aksen" BUILD-03 jadi tak terukur. Dua daftar ini murni tambahan; tidak
  // ada satu pun logika skor yang disentuh.
  const inkPalette = [...inkArea.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
    .map(([c, a]) => ({ color: c, areaShare: round(a / inkTotal, 4) }));
  const gradArea = new Map();
  for (const b of raw.boxEls) {
    if (!b.bgImage || !/gradient/.test(b.bgImage)) continue;
    for (const c of b.bgImage.match(/rgba?\([^)]+\)/g) || []) {
      if (/rgba\([^)]*,\s*0\s*\)$/.test(c)) continue; // stop transparan bukan keputusan warna
      gradArea.set(c, (gradArea.get(c) || 0) + b.area);
    }
  }
  const gradTotal = [...gradArea.values()].reduce((a, b) => a + b, 0) || 1;
  const gradientPalette = [...gradArea.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)
    .map(([c, a]) => ({ color: c, areaShare: round(a / gradTotal, 4) }));

  // ---- optical tracking: do large sizes get tighter? -------------------------
  const bySize = new Map();
  for (const t of raw.textEls) {
    const k = round(t.fontSize, 0);
    if (!bySize.has(k)) bySize.set(k, []);
    bySize.get(k).push(t.letterSpacing / t.fontSize); // in em
  }
  const trackingBySize = [...bySize.entries()].sort((a, b) => a[0] - b[0])
    .map(([s, v]) => ({ size: s, emTracking: round(v.reduce((a, b) => a + b, 0) / v.length, 4) }));
  const bigs = trackingBySize.filter((t) => t.size >= 32);
  const smalls = trackingBySize.filter((t) => t.size <= 18);
  const opticalTracking = bigs.length && smalls.length
    ? round((smalls.reduce((a, t) => a + t.emTracking, 0) / smalls.length) -
            (bigs.reduce((a, t) => a + t.emTracking, 0) / bigs.length), 4)
    : null; // >0 means large text is tighter than small text = deliberate

  // ---- typeface -------------------------------------------------------------
  // Ditambahkan setelah F59: alat ini mengekstrak ukuran, spasi, warna, radius,
  // dan tracking — lalu melewatkan HURUF, keputusan tipografi paling kasatmata
  // pada sebuah halaman. Akibatnya berkas aturan turunannya tak memuat typeface
  // sama sekali, dan tiga agent yang membangun terhadap aturan itu jatuh ke
  // system stack tanpa melanggar satu baris pun.
  //
  // Stack UI sistem diperlakukan seperti nilai stok framework: memancarkan
  // `-apple-system, BlinkMacSystemFont, "Segoe UI", …` bukan memilih huruf,
  // melainkan menolak memilih. Huruf bernama — termasuk yang web-safe seperti
  // Georgia — adalah keputusan.
  const SYSTEM_TOKENS = new Set([
    '-apple-system', 'blinkmacsystemfont', 'system-ui', 'ui-sans-serif', 'ui-serif',
    'ui-monospace', 'ui-rounded', 'segoe ui', 'roboto', 'oxygen', 'ubuntu', 'cantarell',
    'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy',
  ]);
  const firstFamily = (stack) => (stack || '').split(',')[0].trim().replace(/^["']|["']$/g, '');
  // Nama keluarga sering membawa bobot: alethia memancarkan "Geist Medium" untuk
  // display dan "Geist" untuk body. Tanpa normalisasi itu terbaca sebagai DUA
  // huruf yang dipasangkan, padahal satu huruf dua bobot — positif palsu.
  const WEIGHT_WORDS = /[\s-]*(thin|extralight|ultralight|light|regular|book|normal|medium|semibold|demibold|bold|extrabold|ultrabold|black|heavy|italic|oblique|variable|vf)$/i;
  const baseFamily = (name) => { let n = (name || '').trim(); let prev; do { prev = n; n = n.replace(WEIGHT_WORDS, '').trim(); } while (n !== prev && n); return n || name; };
  const isSystemStack = (stack) => SYSTEM_TOKENS.has(firstFamily(stack).toLowerCase());

  const famArea = new Map();
  for (const t of raw.textEls) {
    const f = firstFamily(t.fontFamily) || '(tak diketahui)';
    famArea.set(f, (famArea.get(f) || 0) + t.area);
  }
  const famTotal = [...famArea.values()].reduce((a, b) => a + b, 0) || 1;
  const families = [...famArea.entries()].sort((a, b) => b[1] - a[1])
    .map(([name, a]) => ({ name, areaShare: round(a / famTotal, 4) }));

  // huruf display = milik ukuran terbesar; huruf body = milik ukuran <=20 dengan
  // area teks terbanyak. Perbedaan di antara keduanya adalah pemasangan huruf.
  const biggest = raw.textEls.length ? raw.textEls.reduce((a, b) => (b.fontSize > a.fontSize ? b : a)) : null;
  const bodyCandidates = raw.textEls.filter((t) => t.fontSize <= 20);
  const bodyByArea = new Map();
  for (const t of bodyCandidates) bodyByArea.set(t.fontFamily, (bodyByArea.get(t.fontFamily) || 0) + t.area);
  const bodyStack = [...bodyByArea.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  const displayFamily = biggest ? firstFamily(biggest.fontFamily) : null;
  const bodyFamily = bodyStack ? firstFamily(bodyStack) : null;
  const systemShare = round(
    raw.textEls.filter((t) => isSystemStack(t.fontFamily)).reduce((a, t) => a + t.area, 0) / famTotal, 4);

  const typeface = {
    families,
    displayFamily,
    displayStack: biggest ? biggest.fontFamily : null,
    bodyFamily,
    bodyStack,
    paired: !!(displayFamily && bodyFamily) && baseFamily(displayFamily) !== baseFamily(bodyFamily),
    displayBase: displayFamily ? baseFamily(displayFamily) : null,
    bodyBase: bodyFamily ? baseFamily(bodyFamily) : null,
    systemStackAreaShare: systemShare,
    verdict: systemShare >= 0.8 ? 'stack sistem — tidak ada keputusan huruf'
           : systemShare > 0.2 ? 'campuran'
           : 'huruf bernama',
  };

  // ---- measure (characters per line) for body copy ---------------------------
  const body = raw.textEls.filter((t) => t.fontSize <= 20 && t.textLen > 60);
  const cpl = body.map((t) => round(t.textLen / Math.max(1, Math.ceil(t.textLen * t.fontSize * 0.5 / t.width)), 0));
  const medianCpl = cpl.length ? cpl.sort((a, b) => a - b)[Math.floor(cpl.length / 2)] : null;

  // ---- radius scale ---------------------------------------------------------
  const radii = [...new Set(raw.boxEls.map((b) => round(b.radius, 0)).filter((r) => r > 0))].sort((a, b) => a - b);

  // ---- stock-value shares (the genericness tells) ---------------------------
  const stockFont = sizes.length ? round(sizes.filter((s) => near(s, TW_FONT)).length / sizes.length, 3) : null;
  const stockRadius = radii.length ? round(radii.filter((r) => near(r, TW_RADIUS)).length / radii.length, 3) : null;
  const uniqSpace = [...new Set(spacings)];
  const stockSpace = uniqSpace.length ? round(uniqSpace.filter((s) => near(s, TW_SPACE)).length / uniqSpace.length, 3) : null;

  // ---- score ---------------------------------------------------------------
  // Each signal is reported with its evidence; the score is a transparent sum so
  // any single component can be argued with rather than hidden in a black box.
  // Calibration failed on the first design: a real production site (alethia.earth)
  // scored the same as a deliberately stock page. The signals were rewarding
  // SMALL AND UNIFORM, not EXPERT — "4-9 font sizes" punishes a rich multi-scene
  // site for being rich. The discriminating signals in the data were the
  // stock-share ones. So the score is split into two genuinely different axes:
  //
  //   BESPOKE  — were these values chosen for this page, or taken off the shelf?
  //   COHERENT — do the chosen values form a system with rules?
  //
  // A page can be bespoke but incoherent (random custom numbers) or coherent but
  // generic (flawless framework defaults). Expert requires both, and collapsing
  // them into one number is what hid the failure.
  const bespoke = [], coherent = [];
  const addB = (name, ok, detail) => bespoke.push({ name, verdict: ok ? 'baik' : 'lemah', points: ok ? 1 : 0, detail });
  const addC = (name, ok, detail) => coherent.push({ name, verdict: ok ? 'baik' : 'lemah', points: ok ? 1 : 0, detail });

  addB('font non-stok', stockFont !== null && stockFont < 0.8,
       `${Math.round((stockFont ?? 0) * 100)}% ukuran font = default Tailwind`);
  addB('spasi non-stok', stockSpace !== null && stockSpace < 0.85,
       `${Math.round((stockSpace ?? 0) * 100)}% nilai spasi unik = default Tailwind`);
  addB('radius non-stok', stockRadius !== null && stockRadius < 0.8,
       radii.length ? `radius: ${radii.slice(0, 8).join(', ')}${radii.length > 8 ? '…' : ''}px` : 'tidak ada radius');
  addB('tracking optis', opticalTracking !== null && opticalTracking > 0.004,
       opticalTracking === null ? 'tak terukur'
         : `teks besar ${opticalTracking > 0 ? 'lebih rapat' : 'TIDAK lebih rapat'} (Δ ${opticalTracking} em)`);

  // Sinyal kelima, dipromosikan 6 Agustus 2026 (F61 -> F62). Stack UI sistem
  // adalah nilai stok yang paling kasatmata dari semuanya. Ambang 0,20 bukan
  // hasil penyetelan: pemisahan terukurnya 0% (semua halaman berhuruf bernama)
  // vs 93-100% (semua halaman berstack sistem) — tidak ada satu pun pengamatan
  // di antaranya, jadi ambang mana pun di rentang itu memberi hasil sama.
  addB('huruf bernama', typeface.systemStackAreaShare <= 0.20,
       typeface.systemStackAreaShare <= 0.20
         ? `${typeface.displayFamily}${typeface.paired ? ` + ${typeface.bodyFamily}` : ''}`
         : `stack UI sistem ${Math.round(typeface.systemStackAreaShare * 100)}% area`);

  addC('skala geometrik', scaleFit.fit !== null && scaleFit.fit >= 0.75,
       scaleFit.ratio ? `${Math.round(scaleFit.fit * 100)}% ukuran pada skala rasio ${scaleFit.ratio}` : 'terlalu sedikit ukuran');
  addC('ritme spasi', !!baseUnit, baseUnit ? `≥72% spasi kelipatan ${baseUnit}px` : 'tidak ada unit dasar konsisten');
  addC('kehematan aksen', accentShare > 0 && accentShare < 0.12,
       `aksen (${accentChannel}) menutupi ${round(accentShare * 100, 2)}% area`);
  addC('measure terkendali', medianCpl !== null && medianCpl >= 40 && medianCpl <= 85,
       medianCpl === null ? 'tak ada body copy panjang' : `median ±${medianCpl} karakter/baris`);

  const bScore = bespoke.reduce((a, x) => a + x.points, 0);
  const cScore = coherent.reduce((a, x) => a + x.points, 0);
  const signals = [...bespoke, ...coherent];

  const out = {
    label: label || target, source: url, capturedAt: null, scopeViewport: VIEWPORT_H || null,
    rules: {
      typeScale: { sizes, ratios, ratioSpread, scaleFit, areaShareBySize: Object.fromEntries([...sizeArea].map(([k, v]) => [k, round(v / (totalArea || 1), 4)])) },
      spacing: { baseUnit, uniqueValues: uniqSpace.sort((a, b) => a - b), histogram: spaceCounts },
      colour: { bodyBg: raw.bodyBg, palette, inkPalette, gradientPalette, accentAreaShare: accentShare, accentChannel },
      radius: radii,
      tracking: trackingBySize,
      typeface,
      measureCharsPerLine: medianCpl,
    },
    validity,
    axes: {
      bespoke: { score: validity.valid ? bScore : null, max: bespoke.length, signals: bespoke },
      coherent: { score: validity.valid ? cScore : null, max: coherent.length, signals: coherent },
      // Ambang menjaga MAKNA yang sama seperti saat sumbu KHAS punya 4 sinyal:
      // "paling banyak satu saluran dibiarkan pada default". 3/4 -> 4/5.
      verdict: !validity.valid ? 'TIDAK VALID — halaman tak cukup terukur, skor ditahan'
             : bScore >= 4 && cScore >= 3 ? 'khas + berisistem (expert)'
             : bScore >= 4 ? 'khas tapi kurang berisistem'
             : cScore >= 3 ? 'berisistem tapi memakai nilai stok (generik rapi)'
             : 'generik',
      stockShares: { font: stockFont, spacing: stockSpace, radius: stockRadius },
    },
  };
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`\n${out.label}`);
  if (!validity.valid) {
    console.log(`  TIDAK VALID — skor ditahan, bukan 'generik'`);
    for (const c of validity.checks) console.log(`   valid [${c.ok ? '+' : ' '}] ${c.name.padEnd(18)} ${c.detail}`);
    console.log('  (naikkan settleMs, atau halaman butuh scroll/interaksi agar konten termuat)');
    console.log('ditulis:', outPath);
    process.exit(2);
  }
  console.log(`  KHAS      ${bScore}/${bespoke.length}   BERISISTEM ${cScore}/${coherent.length}   -> ${out.axes.verdict}`);
  for (const x of bespoke)  console.log(`   khas  [${x.verdict === 'baik' ? '+' : ' '}] ${x.name.padEnd(18)} ${x.detail}`);
  for (const x of coherent) console.log(`   sist. [${x.verdict === 'baik' ? '+' : ' '}] ${x.name.padEnd(18)} ${x.detail}`);
  console.log(`   huruf     ${typeface.verdict}${typeface.paired ? ' · dipasangkan' : ''}`);
  console.log(`             display=${typeface.displayFamily || '—'}  body=${typeface.bodyFamily || '—'}  stack sistem ${Math.round(typeface.systemStackAreaShare * 100)}% area`);
  console.log('ditulis:', outPath);
})();
