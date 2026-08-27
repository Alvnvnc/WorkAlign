// SCROLL-EYES diff: parameter-space distance between two spec-v5 files.
// Usage: node scroll-eyes-diff.js <specA> <specB>
const fs = require('fs');
const [, , aPath, bPath] = process.argv;
const A = JSON.parse(fs.readFileSync(aPath, 'utf8'));
const B = JSON.parse(fs.readFileSync(bPath, 'utf8'));

const byId = (spec) => new Map(spec.elements.map((e) => [e.id, e]));
const MA = byId(A), MB = byId(B);

const mainSeg = (segs) => segs.reduce((a, b) => ((b.y1 - b.y0) > (a.y1 - a.y0) ? b : a), segs[0]);
const bps = (segs) => segs.slice(1).map((s) => s.y0);

console.log('id | classA | classB | match | dRatio | dBp(px) | dOrigin(px)');
let n = 0, clsOk = 0;
for (const [id, ea] of MA) {
  const eb = MB.get(id);
  if (!eb) continue;
  n++;
  const ca = [...ea.class].sort().join('+'), cb = [...eb.class].sort().join('+');
  const match = ca === cb;
  if (match) clsOk++;
  const ra = mainSeg(ea.seg.cy).slope, rb = mainSeg(eb.seg.cy).slope;
  const ba = bps(ea.seg.cy).concat(bps(ea.seg.op)), bb = bps(eb.seg.cy).concat(bps(eb.seg.op));
  let dBp = 0;
  for (let k = 0; k < Math.max(ba.length, bb.length); k++) {
    dBp = Math.max(dBp, Math.abs((ba[k] ?? -1) - (bb[k] ?? -1)));
  }
  const dOr = Math.max(Math.abs(ea.originPx[0] - eb.originPx[0]), Math.abs(ea.originPx[1] - eb.originPx[1]));
  console.log(`${id} | ${ca} | ${cb} | ${match ? 'Y' : 'N'} | ${Math.abs(ra - rb).toFixed(2)} | ${dBp} | ${dOr.toFixed(0)}`);
}
console.log(`\nmatched ${n} | class-exact ${clsOk}/${n}`);
