// SCROLL-EYES v1: read scroll->transform control signals per object.
// Sweeps scrollY, samples bbox/opacity/transform-matrix/origin per tracked element,
// decomposes (translate/scale/rot), fits piecewise-linear vs scrollY, emits SPEC-v5.
// Usage: node scroll-eyes.js <htmlPathOrUrl> <outdir> [step=100] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outdir, stepArg, settleArg] = process.argv;
if (!target || !outdir) {
  console.error('Usage: node scroll-eyes.js <htmlPathOrUrl> <outdir> [step] [settleMs]');
  process.exit(1);
}
const STEP = stepArg ? parseInt(stepArg) : 100;
fs.mkdirSync(outdir, { recursive: true });

const norm = (s) =>
  (s || '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const ANCHORS = [
  ['nav', 'resources'], ['hero-title', 'where ecosystem science'], ['hero-cta', "let's talk"],
  ['hero-counter', 'verified'], ['vision-title', 'ecosystem-level accounting'],
  ['vision-chip', 'reach record high'], ['steps-heading', 'scientific credibility'],
  ['carbon-card', 'accumulated carbon'], ['step-01', 'gold-standard'], ['step-02', 'atmospheric monitoring'],
  ['step-03', 'algorithmic'], ['step-04', 'blockchain-secured'], ['step-05', 'built for scale'],
];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = target.startsWith('http') ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(6000);

  const meta = await page.evaluate((anchors) => {
    const norm = (s) =>
      (s || '')
        .normalize('NFKC')
        .toLowerCase()
        .replace(/['’‘]/g, "'")
        .replace(/\s+/g, ' ')
        .trim();
    const truth = window.__SCROLL_TRUTH__ || null;
    const maxScroll = Math.min(document.documentElement.scrollHeight - 900, 4000);
    const leaves = [...document.querySelectorAll('body *')].filter(
      (el) => el.children.length === 0 && (el.textContent || '').trim().length > 2
    );
    const ids = new Map();
    document.querySelectorAll('[data-el]').forEach((el) => ids.set(el, el.getAttribute('data-el')));
    for (const [name, needle] of anchors) {
      for (const el of leaves) {
        if (norm(el.textContent).includes(needle) && !ids.has(el)) { ids.set(el, name); break; }
      }
    }
    let auto = 0;
    for (const el of leaves) {
      if (ids.has(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.y + window.scrollY < 3000 && r.width > 4 && auto < 20) { ids.set(el, 'auto-' + auto++); }
    }
    const tracked = [...ids.entries()].map(([el, id], i) => {
      el.setAttribute('data-eyes', String(i));
      const s = getComputedStyle(el);
      return { id, i, pos: s.position };
    });
    return { truth, maxScroll, tracked };
  }, ANCHORS);

  const SETTLE = settleArg ? parseInt(settleArg) : (target.startsWith('http') ? 1200 : 500);
  const series = {};
  for (const t of meta.tracked) series[t.id] = { pos: t.pos, samples: [] };

  for (let y = 0; y <= meta.maxScroll; y += STEP) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(SETTLE);
    const dump = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('[data-eyes]').forEach((el) => {
        const i = parseInt(el.getAttribute('data-eyes'));
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        const m = new DOMMatrixReadOnly(s.transform);
        const o = s.transformOrigin.split(' ').map(parseFloat);
        out.push({ i, x: r.x, vy: r.y, w: r.width, h: r.height, op: parseFloat(s.opacity), a: m.a, b: m.b, e: m.e, f: m.f, ox: o[0], oy: o[1] });
      });
      return out;
    });
    const byI = new Map(dump.map((d) => [d.i, d]));
    for (const t of meta.tracked) {
      const d = byI.get(t.i);
      if (d && d.w > 0) series[t.id].samples.push({ y, ...d });
    }
  }

  fs.writeFileSync(path.join(outdir, 'series.json'), JSON.stringify(series, null, 2));
  if (meta.truth) fs.writeFileSync(path.join(outdir, 'truth.json'), JSON.stringify(meta.truth, null, 2));

  const linfit = (xs, ys) => {
    const n = xs.length;
    if (n < 2) return { m: 0, c: ys[0] || 0, maxres: 0, sse: 0 };
    const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0;
    for (let k = 0; k < n; k++) { sxy += (xs[k] - mx) * (ys[k] - my); sxx += (xs[k] - mx) ** 2; }
    const m = sxx ? sxy / sxx : 0, c = my - m * mx;
    let maxres = 0, sse = 0;
    for (let k = 0; k < n; k++) { const r = ys[k] - (m * xs[k] + c); maxres = Math.max(maxres, Math.abs(r)); sse += r * r; }
    return { m, c, maxres, sse };
  };
  const pwfit = (xs, ys, tol, depth = 0) => {
    const f = linfit(xs, ys);
    if (f.maxres <= tol || xs.length < 5 || depth >= 2) return [{ y0: xs[0], y1: xs[xs.length - 1], m: f.m, res: f.maxres }];
    let best = null;
    for (let i = 1; i < xs.length - 1; i++) {
      const A = linfit(xs.slice(0, i + 1), ys.slice(0, i + 1));
      const B = linfit(xs.slice(i), ys.slice(i));
      const tot = A.sse + B.sse;
      if (!best || tot < best.tot) best = { i, tot };
    }
    if (best.tot >= f.sse * 0.9) return [{ y0: xs[0], y1: xs[xs.length - 1], m: f.m, res: f.maxres }];
    const i = best.i;
    const merged = [
      ...pwfit(xs.slice(0, i + 1), ys.slice(0, i + 1), tol, depth + 1),
      ...pwfit(xs.slice(i), ys.slice(i), tol, depth + 1),
    ];
    const out = [];
    for (const s of merged) {
      const p = out[out.length - 1];
      if (p && Math.abs(p.m - s.m) <= 1e-9) p.y1 = s.y1;
      else out.push({ ...s });
    }
    return out;
  };
  const r2 = (v) => Math.round(v * 100) / 100;

  const spec = { target, step: STEP, elements: [] };
  for (const t of meta.tracked) {
    const S = series[t.id].samples;
    if (S.length < 5) continue;
    const xs = S.map((s) => s.y);
    const ch = {
      cx: S.map((s) => s.x + s.w / 2),
      cy: S.map((s) => s.vy + s.h / 2),
      scale: S.map((s) => Math.hypot(s.a, s.b)),
      rot: S.map((s) => (Math.atan2(s.b, s.a) * 180) / Math.PI),
      op: S.map((s) => s.op),
    };
    const seg = {
      cx: pwfit(xs, ch.cx, 2), cy: pwfit(xs, ch.cy, 2),
      scale: pwfit(xs, ch.scale, 0.01), rot: pwfit(xs, ch.rot, 0.5), op: pwfit(xs, ch.op, 0.05),
    };
    const cls = new Set();
    const isPinned = series[t.id].pos === 'fixed' && Math.abs(seg.cy[0].m) < 0.05;
    if (isPinned) cls.add('pinned');
    for (const s of seg.cy) {
      if (Math.abs(s.m + 1) < 0.05) cls.add('flow');
      else if (Math.abs(s.m) < 0.05) { if (!isPinned) cls.add('static-in-scene'); }
      else cls.add('parallax');
    }
    if (seg.op.some((s) => Math.abs(s.m) > 0.001)) cls.add('fade');
    if (seg.scale.some((s) => Math.abs(s.m) > 0.0002)) cls.add('scale');
    if (seg.rot.some((s) => Math.abs(s.m) > 0.002)) cls.add('rotate');
    spec.elements.push({
      id: t.id, mode: 'dom', pos: series[t.id].pos,
      originPx: [r2(S[0].ox), r2(S[0].oy)],
      class: [...cls],
      seg: {
        cy: seg.cy.map((s) => ({ y0: s.y0, y1: s.y1, slope: r2(s.m), res: r2(s.res) })),
        cx: seg.cx.map((s) => ({ y0: s.y0, y1: s.y1, slope: r2(s.m), res: r2(s.res) })),
        scale: seg.scale.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(5), res: r2(s.res * 100) / 100 })),
        rot: seg.rot.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(4), res: r2(s.res) })),
        op: seg.op.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(4), res: r2(s.res) })),
      },
    });
  }
  fs.writeFileSync(path.join(outdir, 'spec-v5.json'), JSON.stringify(spec, null, 2));
  console.log('tracked:', meta.tracked.length, '| spec elements:', spec.elements.length, '| maxScroll:', meta.maxScroll);
  await browser.close();
})();
