// Score a run's collage placeholders against the frozen manifest.
// Usage: node collage-score.js <manifest.json> <run-measurements.json> [report.json]
const fs = require('fs');
const [, , mPath, rPath, outPath] = process.argv;
const manifest = JSON.parse(fs.readFileSync(mPath, 'utf8'));
const run = JSON.parse(fs.readFileSync(rPath, 'utf8'));

const runItems = Object.keys(run)
  .filter((k) => /^item-\d+$/.test(k))
  .map((k) => ({ id: k, ...run[k].box }))
  .map((o) => ({ ...o, cx: o.x + o.width / 2, cy: o.y + o.height / 2 }));

const report = { items: {}, summary: {} };
let matched = 0;
const d = { x: [], y: [], w: [], h: [], ar: [] };

for (const m of manifest.items) {
  const mcx = m.x + m.width / 2, mcy = m.y + m.height / 2;
  let best = null, bestDist = Infinity;
  for (const r of runItems) {
    const dist = Math.hypot(r.cx - mcx, r.cy - mcy);
    if (dist < bestDist) { bestDist = dist; best = r; }
  }
  if (!best || bestDist > 60) {
    report.items[m.id] = { matched: false, nearest: best ? best.id : null, nearestDist: Math.round(bestDist) };
    continue;
  }
  matched++;
  const dx = best.x - m.x, dy = best.y - m.y, dw = best.width - m.width, dh = best.height - m.height;
  const arRun = best.width / best.height;
  d.x.push(Math.abs(dx)); d.y.push(Math.abs(dy)); d.w.push(Math.abs(dw)); d.h.push(Math.abs(dh));
  d.ar.push(Math.abs(arRun - m.aspect));
  report.items[m.id] = {
    matched: true, runId: best.id, centerDist: Math.round(bestDist),
    dx, dy, dw, dh, aspectExpected: m.aspect, aspectGot: +arRun.toFixed(2),
  };
}

const mean = (a) => (a.length ? +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(1) : null);
report.summary = {
  manifestItems: manifest.items.length,
  runItems: runItems.length,
  matched: `${matched}/${manifest.items.length}`,
  meanAbs: { dx: mean(d.x), dy: mean(d.y), dw: mean(d.w), dh: mean(d.h), dAspect: mean(d.ar) },
};
if (outPath) fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary, null, 2));
