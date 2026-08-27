// MOTION-RULES-01 analysis: floors first, then convergence across the trio.
//
// Reads <site>-rep1/rep2 SPEC-v5 + hold.json and answers, per site:
//   -- what is the instrument's floor here (static hold, replicate)?
//   -- what does hero CONTENT do under scroll (flow / affixed / parallax)?
//   -- how many of those are INDEPENDENT decisions, not one wrapper counted N times?
// Convergence is only computed over answers that clear both floors.
//
// Usage: node analyze.js            (writes analysis.json, prints the tables)
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const SITES = ['alethia', 'pachama', 'watershed'];
// Chrome band heights measured in VIS-01 (samples-heroonly.json _note), stable
// across two replicates there. Reused, not re-measured.
const CHROME = { alethia: 70, pachama: 152, watershed: 108 };

const load = (s, r) => ({
  spec: JSON.parse(fs.readFileSync(path.join(DIR, `${s}-rep${r}`, 'spec-v5.json'), 'utf8')),
  hold: JSON.parse(fs.readFileSync(path.join(DIR, `${s}-rep${r}`, 'hold.json'), 'utf8')),
});

const mainSeg = (segs) => segs.reduce((a, b) => ((b.y1 - b.y0) > (a.y1 - a.y0) ? b : a), segs[0]);
const bps = (segs) => segs.slice(1).map((s) => s.y0);
const r2 = (v) => Math.round(v * 100) / 100;

// behaviour bucket from the long-run vertical slope
const bucket = (r) => (Math.abs(r + 1) < 0.05 ? 'flow' : Math.abs(r) < 0.05 ? 'affixed' : 'parallax');

// zone from where the element sits at scrollY = 0
const zone = (el, chromeTop) => {
  const [, y, , h] = el.rect0;
  if (y + h <= chromeTop + 2) return 'chrome';
  const r = mainSeg(el.seg.cy).slope;
  if (Math.abs(r) < 0.05 && y > 600) return 'overlay'; // consent banners: affixed, bottom of viewport
  return 'content';
};

const corpus = (spec, chromeTop) =>
  spec.elements
    .filter((e) => e.heroMember && !e.timeDriven)
    .map((e) => ({ ...e, zone: zone(e, chromeTop), bucket: bucket(mainSeg(e.seg.cy).slope), ratio: mainSeg(e.seg.cy).slope }));

// Two elements carried by the SAME wrapper report the same numbers. Counting
// them separately would turn one design decision into five observations.
const signature = (e) => JSON.stringify([
  [...e.class].sort(),
  e.ratio,
  e.seg.op.map((s) => [s.y0, s.y1, s.slope]),
  e.seg.scale.map((s) => [s.y0, s.y1, s.slope]),
  e.seg.cy.map((s) => [s.y0, s.y1, s.slope]),
]);

const out = { sites: {}, convergence: {} };

// ---------- per site: floors + corpus -------------------------------------
for (const s of SITES) {
  const A = load(s, 1), B = load(s, 2);
  const ca = corpus(A.spec, CHROME[s]), cb = corpus(B.spec, CHROME[s]);

  // replicate floor, matched on id
  const mb = new Map(cb.map((e) => [e.id, e]));
  let matched = 0, clsExact = 0, dRatio = 0, dBp = 0, dOrigin = 0;
  const drift = [];
  for (const ea of ca) {
    const eb = mb.get(ea.id);
    if (!eb) continue;
    matched++;
    const cA = [...ea.class].sort().join('+'), cB = [...eb.class].sort().join('+');
    if (cA === cB) clsExact++;
    else drift.push({ id: ea.id, rep1: cA, rep2: cB });
    dRatio = Math.max(dRatio, Math.abs(ea.ratio - eb.ratio));
    const ba = bps(ea.seg.cy).concat(bps(ea.seg.op)), bb = bps(eb.seg.cy).concat(bps(eb.seg.op));
    for (let k = 0; k < Math.max(ba.length, bb.length); k++) dBp = Math.max(dBp, Math.abs((ba[k] ?? 0) - (bb[k] ?? 0)));
    dOrigin = Math.max(dOrigin, Math.abs(ea.originPx[0] - eb.originPx[0]), Math.abs(ea.originPx[1] - eb.originPx[1]));
  }

  const content = ca.filter((e) => e.zone === 'content');
  const sigs = new Map();
  for (const e of content) {
    const k = signature(e);
    if (!sigs.has(k)) sigs.set(k, []);
    sigs.get(k).push(e.id);
  }

  const fadeSeg = (e) => e.seg.op.filter((x) => Math.abs(x.slope) > 0.001);
  const scaleSeg = (e) => e.seg.scale.filter((x) => Math.abs(x.slope) > 0.0002);

  out.sites[s] = {
    holdFloor: { rep1: A.hold.holdFloor, rep2: B.hold.holdFloor },
    timeDriven: { rep1: A.hold.timeDriven.map((r) => r.id), rep2: B.hold.timeDriven.map((r) => r.id) },
    hysteresisCount: { rep1: A.hold.hysteresis.length, rep2: B.hold.hysteresis.length },
    hysteresisMaxDy: {
      rep1: Math.max(0, ...A.hold.hysteresis.map((r) => r.dy)),
      rep2: Math.max(0, ...B.hold.hysteresis.map((r) => r.dy)),
    },
    replicateFloor: { tracked: [ca.length, cb.length], matched, classExact: `${clsExact}/${matched}`, dRatio: r2(dRatio), dBpPx: dBp, dOriginPx: r2(dOrigin), classDrift: drift },
    counts: {
      corpus: ca.length,
      content: content.length,
      chrome: ca.filter((e) => e.zone === 'chrome').length,
      overlay: ca.filter((e) => e.zone === 'overlay').length,
      independentDecisions: sigs.size,
    },
    contentBuckets: {
      flow: content.filter((e) => e.bucket === 'flow').length,
      affixed: content.filter((e) => e.bucket === 'affixed').length,
      parallax: content.filter((e) => e.bucket === 'parallax').length,
    },
    contentRatios: [...new Set(content.map((e) => e.ratio))].sort((a, b) => a - b),
    contentWithFade: content.filter((e) => fadeSeg(e).length).map((e) => ({ id: e.id, seg: fadeSeg(e).map((x) => [x.y0, x.y1, x.slope]) })),
    contentWithScale: content.filter((e) => scaleSeg(e).length).map((e) => ({ id: e.id, seg: scaleSeg(e).map((x) => [x.y0, x.y1, x.slope]) })),
    contentWithRotate: content.filter((e) => e.class.includes('rotate')).map((e) => e.id),
    contentWithIntermediateRatio: content
      .filter((e) => e.seg.cy.some((x) => Math.abs(x.slope + 1) >= 0.05 && Math.abs(x.slope) >= 0.05))
      .map((e) => ({ id: e.id, seg: e.seg.cy.filter((x) => Math.abs(x.slope + 1) >= 0.05 && Math.abs(x.slope) >= 0.05).map((x) => [x.y0, x.y1, x.slope]) })),
    contentWithBoxScale: content
      .filter((e) => (e.seg.wscale || []).some((x) => Math.abs(x.slope) > 0.0002))
      .map((e) => ({ id: e.id, seg: (e.seg.wscale || []).filter((x) => Math.abs(x.slope) > 0.0002).map((x) => [x.y0, x.y1, x.slope]) })),
    contentWithDrift: content
      .filter((e) => e.seg.cx.some((x) => Math.abs(x.slope) > 0.02))
      .map((e) => ({ id: e.id, seg: e.seg.cx.filter((x) => Math.abs(x.slope) > 0.02).map((x) => [x.y0, x.y1, x.slope]) })),
    chromeBehaviour: ca.filter((e) => e.zone === 'chrome').map((e) => ({ id: e.id, ratio: e.ratio, cy: e.seg.cy.map((x) => [x.y0, x.y1, x.slope]) })),
    signatureGroups: [...sigs.entries()].map(([, ids]) => ids).sort((a, b) => b.length - a.length),
  };
}

// ---------- convergence ----------------------------------------------------
const agree = (fn) => {
  const vals = SITES.map((s) => fn(out.sites[s]));
  const same = vals.every((v) => JSON.stringify(v) === JSON.stringify(vals[0]));
  return { values: Object.fromEntries(SITES.map((s, i) => [s, vals[i]])), agreeing: same ? 3 : new Set(vals.map((v) => JSON.stringify(v))).size === 2 ? 2 : 1 };
};

out.convergence = {
  'Q1 hero content ever parallax': agree((x) => x.contentWithIntermediateRatio.length > 0),
  'Q2 hero content ratios observed': agree((x) => x.contentRatios.filter((r) => Math.abs(r + 1) < 0.05 || Math.abs(r) < 0.05).length === x.contentRatios.length),
  'Q3 hero content scroll-driven scale': agree((x) => x.contentWithScale.length + x.contentWithBoxScale.length > 0),
  'Q4 hero content scroll-driven rotate': agree((x) => x.contentWithRotate.length > 0),
  'Q5 hero content scroll-driven fade': agree((x) => x.contentWithFade.length > 0),
  'Q6 chrome affixed at top': agree((x) => x.chromeBehaviour.length > 0 && x.chromeBehaviour.every((c) => Math.abs(c.ratio) < 0.05)),
  'Q7 hero content horizontal drift': agree((x) => x.contentWithDrift.length > 0),
};

fs.writeFileSync(path.join(DIR, 'analysis.json'), JSON.stringify(out, null, 2));

// ---------- print ----------------------------------------------------------
console.log('FLOORS');
console.log('site       hold-dy  hold-dop  repl-class  d|ratio|  d-bp(px)  d-origin(px)  time-driven  hysteresis');
for (const s of SITES) {
  const x = out.sites[s];
  const hd = Math.max(x.holdFloor.rep1.dyPx, x.holdFloor.rep2.dyPx);
  const ho = Math.max(x.holdFloor.rep1.dOpacity, x.holdFloor.rep2.dOpacity);
  console.log(
    `${s.padEnd(10)} ${hd.toFixed(2).padStart(7)}  ${ho.toFixed(3).padStart(8)}  ${x.replicateFloor.classExact.padStart(10)}` +
    `  ${String(x.replicateFloor.dRatio).padStart(8)}  ${String(x.replicateFloor.dBpPx).padStart(8)}  ${String(x.replicateFloor.dOriginPx).padStart(12)}` +
    `  ${(x.timeDriven.rep1.length + '/' + x.timeDriven.rep2.length).padStart(11)}  ${(x.hysteresisCount.rep1 + '/' + x.hysteresisCount.rep2).padStart(10)}`
  );
}

console.log('\nHERO CORPUS (rep1, timeDriven excluded)');
console.log('site       corpus  content  chrome  overlay  indep  flow  affixed  parallax  ratios');
for (const s of SITES) {
  const x = out.sites[s], c = x.counts, b = x.contentBuckets;
  console.log(
    `${s.padEnd(10)} ${String(c.corpus).padStart(6)}  ${String(c.content).padStart(7)}  ${String(c.chrome).padStart(6)}  ${String(c.overlay).padStart(7)}` +
    `  ${String(c.independentDecisions).padStart(5)}  ${String(b.flow).padStart(4)}  ${String(b.affixed).padStart(7)}  ${String(b.parallax).padStart(8)}  ${JSON.stringify(x.contentRatios)}`
  );
}

console.log('\nCONVERGENCE');
for (const [q, v] of Object.entries(out.convergence)) {
  console.log(`${v.agreeing}/3  ${q.padEnd(40)} ${JSON.stringify(v.values)}`);
}
