// Ekstraksi SUSUNAN dan DEKORASI — sumbu yang tak pernah diukur alat mana pun
// di repo ini.
//
// Latar: BUILD-03 menunjukkan yang berulang pada keluaran model adalah BENTUK,
// bukan warna (jarak lintas-domain 0,0564 < jarak dalam-domain 0,0799). Dan
// `design-rules.js` hanya membaca token: ukuran, spasi, warna, radius, tracking,
// huruf. Ia diam soal susunan, kedalaman, dan ornamen — sehingga aturan yang
// diturunkannya menghasilkan halaman dengan NOL gradien, NOL bayangan, NOL svg,
// NOL animasi, dan tetap diberi skor tertinggi.
//
// Alat ini tidak memberi skor. Ia hanya memancarkan fakta, karena aturannya
// belum ada dan menilai sebelum punya aturan adalah kesalahan yang sama dengan
// kegagalan kalibrasi F43.
//
// Pemakaian: node structure-rules.js <url-atau-file> <out.json> [label] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outPath, label, settleArg] = process.argv;
if (!target || !outPath) {
  console.error('Usage: node structure-rules.js <url-or-file> <out.json> [label] [settleMs]');
  process.exit(1);
}
const SETTLE = parseInt(settleArg || '2500', 10);

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(SETTLE);

  const raw = await page.evaluate(() => {
    const VW = 1440, VH = 900, VA = VW * VH;
    const inView = (r) => r.bottom > 0 && r.top < VH && r.right > 0 && r.left < VW;
    const els = [];
    for (const el of document.querySelectorAll('body *')) {
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0 || !inView(r)) continue;
      const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      els.push({
        tag: el.tagName.toLowerCase(),
        rect: { l: r.left, t: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom },
        area: r.width * r.height,
        ownText,
        bgImage: s.backgroundImage === 'none' ? null : s.backgroundImage,
        shadow: s.boxShadow === 'none' ? null : s.boxShadow,
        textShadow: s.textShadow === 'none' ? null : s.textShadow,
        filter: s.filter === 'none' ? null : s.filter,
        backdrop: s.backdropFilter && s.backdropFilter !== 'none' ? s.backdropFilter : null,
        opacity: parseFloat(s.opacity),
        transform: s.transform === 'none' ? null : s.transform,
        zIndex: s.zIndex === 'auto' ? null : parseInt(s.zIndex, 10),
        position: s.position,
        radius: s.borderTopLeftRadius,
        border: s.borderTopWidth === '0px' ? null : `${s.borderTopWidth} ${s.borderTopStyle}`,
        mixBlend: s.mixBlendMode === 'normal' ? null : s.mixBlendMode,
        depth: (() => { let d = 0, n = el; while (n.parentElement) { d++; n = n.parentElement; } return d; })(),
        dataEl: el.getAttribute('data-el') || null,
      });
    }

    // --- pemisahan kolom: anak langsung container yang berdampingan horizontal
    const cont = document.querySelector('[data-el="container"]') || document.body;
    const kids = [...cont.children].map((c) => {
      const r = c.getBoundingClientRect();
      return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height };
    }).filter((k) => k.w > 0 && k.h > 0);
    // dua blok dianggap berdampingan bila rentang vertikalnya tumpang tindih >50%
    const sideBySide = [];
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) {
      const a = kids[i], b = kids[j];
      const ov = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (ov > 0.5 * Math.min(a.h, b.h) && (a.r <= b.l + 2 || b.r <= a.l + 2)) sideBySide.push([i, j]);
    }
    // grid/flex apa pun di rantai container
    const contStyle = getComputedStyle(cont);
    const gridCols = contStyle.gridTemplateColumns && contStyle.gridTemplateColumns !== 'none'
      ? contStyle.gridTemplateColumns : null;

    return { els, kids, sideBySide, gridCols, contDisplay: contStyle.display,
             docHeight: document.documentElement.scrollHeight, VA };
  });
  await browser.close();

  const round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;
  const E = raw.els;
  const VA = raw.VA;

  // ---- dekorasi: kosakata yang belum pernah kami punya ----------------------
  const grads = E.filter((e) => e.bgImage && /gradient/.test(e.bgImage));
  const gradTypes = [...new Set(grads.flatMap((e) => (e.bgImage.match(/(linear|radial|conic)-gradient/g) || [])))];
  const textures = E.filter((e) => e.bgImage && !/gradient/.test(e.bgImage));
  const shadows = E.filter((e) => e.shadow);
  const shadowBlur = shadows.map((e) => {
    const m = e.shadow.match(/(-?\d+(?:\.\d+)?)px/g) || [];
    return m.length >= 3 ? Math.abs(parseFloat(m[2])) : 0;
  }).sort((a, b) => a - b);
  const svgs = E.filter((e) => e.tag === 'svg');
  const radii = [...new Set(E.map((e) => Math.round(parseFloat(e.radius) || 0)).filter((r) => r > 0))].sort((a, b) => a - b);

  const decoration = {
    gradients: { count: grads.length, types: gradTypes, areaShare: round(grads.reduce((a, e) => a + e.area, 0) / VA) },
    textures: { count: textures.length },
    shadows: { count: shadows.length, medianBlurPx: shadowBlur.length ? shadowBlur[Math.floor(shadowBlur.length / 2)] : null },
    textShadows: E.filter((e) => e.textShadow).length,
    filters: E.filter((e) => e.filter).length,
    backdropFilters: E.filter((e) => e.backdrop).length,
    mixBlend: E.filter((e) => e.mixBlend).length,
    svg: { count: svgs.length, areaShare: round(svgs.reduce((a, e) => a + e.area, 0) / VA) },
    translucent: E.filter((e) => e.opacity < 1 && e.opacity > 0).length,
    radiusVariety: radii.length,
    radii,
    borders: E.filter((e) => e.border).length,
  };

  // ---- kedalaman / layering -------------------------------------------------
  // tumpang tindih antar elemen yang BUKAN leluhur-keturunan adalah tanda
  // penumpukan (kartu melayang, kolase), bukan sekadar sarang normal.
  const overlaps = [];
  const big = E.filter((e) => e.area > 0.004 * VA);
  for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length; j++) {
    const a = big[i].rect, b = big[j].rect;
    const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l);
    const oy = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (ox <= 0 || oy <= 0) continue;
    const inter = ox * oy;
    const contained = inter >= 0.98 * Math.min(big[i].area, big[j].area);
    if (contained) continue; // sarang normal
    overlaps.push(round(inter / Math.min(big[i].area, big[j].area), 3));
  }
  const zSet = [...new Set(E.map((e) => e.zIndex).filter((z) => z !== null && !Number.isNaN(z)))].sort((a, b) => a - b);
  const depth = {
    partialOverlapPairs: overlaps.length,
    maxOverlapFraction: overlaps.length ? Math.max(...overlaps) : 0,
    explicitZLevels: zSet,
    absolutePositioned: E.filter((e) => e.position === 'absolute' || e.position === 'fixed').length,
    transformed: E.filter((e) => e.transform).length,
    is3D: E.filter((e) => e.transform && /matrix3d|perspective|translateZ|rotate[XY3]/.test(e.transform)).length,
    maxNesting: E.length ? Math.max(...E.map((e) => e.depth)) : 0,
  };

  // ---- susunan --------------------------------------------------------------
  const textEls = E.filter((e) => e.ownText);
  const bbox = (list) => list.length ? {
    l: Math.min(...list.map((e) => e.rect.l)), r: Math.max(...list.map((e) => e.rect.r)),
    t: Math.min(...list.map((e) => e.rect.t)), b: Math.max(...list.map((e) => e.rect.b)),
  } : null;
  const tb = bbox(textEls);
  // panel visual: blok besar tanpa teks sendiri (svg/img/canvas/kotak berlatar)
  const visuals = E.filter((e) => !e.ownText && e.area > 0.03 * VA &&
    (e.tag === 'svg' || e.tag === 'img' || e.tag === 'canvas' || e.bgImage || (e.shadow && e.area < 0.5 * VA)));
  const vb = bbox(visuals);
  const sideOf = (b) => b === null ? null
    : (b.l + b.r) / 2 < 1440 / 3 ? 'kiri' : (b.l + b.r) / 2 > 2 * 1440 / 3 ? 'kanan' : 'tengah';

  const structure = {
    containerDisplay: raw.contDisplay,
    gridTemplateColumns: raw.gridCols,
    topLevelBlocks: raw.kids.length,
    sideBySidePairs: raw.sideBySide.length,
    columnSplit: raw.sideBySide.length > 0,
    textBBox: tb ? { l: Math.round(tb.l), r: Math.round(tb.r), widthShare: round((tb.r - tb.l) / 1440) } : null,
    textSide: sideOf(tb),
    visualBlocks: visuals.length,
    visualBBox: vb ? { l: Math.round(vb.l), r: Math.round(vb.r), areaShare: round(visuals.reduce((a, e) => a + e.area, 0) / VA) } : null,
    visualSide: sideOf(vb),
    docHeightViewports: round(raw.docHeight / 900, 2),
  };

  const out = { label: label || target, source: url, structure, depth, decoration };
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

  console.log(`\n${out.label}`);
  console.log(`  SUSUNAN   kolom=${structure.columnSplit ? 'ya' : 'tidak'} (${structure.sideBySidePairs} pasang)  teks=${structure.textSide} (${Math.round((structure.textBBox?.widthShare || 0) * 100)}% lebar)  visual=${structure.visualSide || '—'} (${structure.visualBlocks} blok, ${Math.round((structure.visualBBox?.areaShare || 0) * 100)}% area)  tinggi=${structure.docHeightViewports}vh`);
  console.log(`  KEDALAMAN tumpang-tindih=${depth.partialOverlapPairs}  z-level=${depth.explicitZLevels.length}  absolut=${depth.absolutePositioned}  3D=${depth.is3D}`);
  console.log(`  DEKORASI  gradien=${decoration.gradients.count}${decoration.gradients.types.length ? ' [' + decoration.gradients.types.join(',') + ']' : ''}  bayangan=${decoration.shadows.count} (blur ~${decoration.shadows.medianBlurPx}px)  svg=${decoration.svg.count}  tekstur=${decoration.textures.count}  blur/filter=${decoration.filters + decoration.backdropFilters}  tembus=${decoration.translucent}  radius=${decoration.radiusVariety} nilai`);
  console.log('ditulis:', outPath);
})();
