// SCROLL-EYES validation: compare spec-v5.json vs truth.json against protocol tolerances.
// Usage: node validate-eyes.js <specdir>
const path = require('path');
const fs = require('fs');

const [, , dir] = process.argv;
const spec = JSON.parse(fs.readFileSync(path.join(dir, 'spec-v5.json'), 'utf8'));
const truth = JSON.parse(fs.readFileSync(path.join(dir, 'truth.json'), 'utf8'));

const TOL = { ratio: 0.01, bp: 20, pivot: 2, slopeScale: 0.0002, slopeRot: 0.02 };
let pass = 0, fail = 0;
const row = (id, what, got, exp, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${what}: got=${got} exp=${exp}`);
  ok ? pass++ : fail++;
};

for (const el of spec.elements) {
  const t = truth[el.id];
  if (!t) continue;
  const main = el.seg.cy.reduce((a, b) => ((b.y1 - b.y0) > (a.y1 - a.y0) ? b : a));
  row(el.id, 'ratio', main.slope, t.ratio, Math.abs(main.slope - t.ratio) <= TOL.ratio);

  const clsOk = t.cls.every((c) => el.class.includes(c)) && el.class.every((c) => t.cls.includes(c));
  row(el.id, 'class', el.class.join('+'), t.cls.join('+'), clsOk);

  if (t.ramp) {
    const s = el.seg.op.find((s) => Math.abs(s.m ?? s.slope) > 0.001 || Math.abs(s.slope) > 0.001);
    if (s) {
      row(el.id, 'ramp-y0', s.y0, t.ramp[0], Math.abs(s.y0 - t.ramp[0]) <= TOL.bp);
      row(el.id, 'ramp-y1', s.y1, t.ramp[1], Math.abs(s.y1 - t.ramp[1]) <= TOL.bp);
    } else row(el.id, 'ramp', 'none', t.ramp, false);
  }
  if (t.scale) {
    const s = el.seg.scale.find((s) => Math.abs(s.slope) > 0.0002);
    if (s) {
      row(el.id, 'scale-slope', s.slope, 0.0006, Math.abs(s.slope - 0.0006) <= TOL.slopeScale);
      row(el.id, 'scale-bp', s.y1, 1000, Math.abs(s.y1 - 1000) <= TOL.bp);
    } else row(el.id, 'scale', 'none', t.scale, false);
  }
  if (t.rot) {
    const s = el.seg.rot.find((s) => Math.abs(s.slope) > 0.002);
    if (s) row(el.id, 'rot-slope', s.slope, 0.008, Math.abs(s.slope - 0.008) <= TOL.slopeRot);
    else row(el.id, 'rot', 'none', t.rot, false);
  }
  if (t.originPct) {
    const exp = [t.originPct[0] * 2, t.originPct[1] * 1];
    row(el.id, 'pivot', el.originPx.join(','), exp.join(','), Math.abs(el.originPx[0] - exp[0]) <= TOL.pivot && Math.abs(el.originPx[1] - exp[1]) <= TOL.pivot);
  }
}
console.log(`\n${pass} pass / ${fail} fail`);
