// REAL-02: compare choreography curves (per text-anchor: opacity/transform/viewport-y
// vs scrollY) between two sweep-local logs. Prints per-anchor max |delta| and the y
// positions where delta is largest.
// Usage: node choreo-compare.js <refSweepLog> <agentSweepLog>
const path = require('path');
const fs = require('fs');

const [, , refPath, agentPath] = process.argv;
if (!refPath || !agentPath) {
  console.error('Usage: node choreo-compare.js <refSweepLog> <agentSweepLog>');
  process.exit(1);
}
const ref = JSON.parse(fs.readFileSync(refPath, 'utf8'));
const ag = JSON.parse(fs.readFileSync(agentPath, 'utf8'));

const parseTf = (tf) => {
  if (!tf) return null;
  const m = tf.match(/matrix\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(',').map(Number);
  return { a: p[0], b: p[1], e: p[4], f: p[5] };
};

const byY = (log) => {
  const out = {};
  for (const f of log.frames) out[f.y] = f;
  return out;
};
const R = byY(ref);
const A = byY(ag);

const names = new Set();
for (const f of ref.frames) for (const k of Object.keys(f.anchors || {})) names.add(k);

console.log('anchor | max|dOp| | max|dVy|px | worst-y (op/vy) | note');
for (const name of [...names].sort()) {
  let maxOp = 0, maxVy = 0, wOpY = '-', wVyY = '-';
  for (const y of Object.keys(R)) {
    const rf = (R[y].anchors || {})[name];
    const af = (A[y] && (A[y].anchors || {})[name]) || (A[y] && (A[y].dataEl || {})[name] && [ { op: (A[y].dataEl[name] || {}).op, vy: (A[y].dataEl[name] || {}).vy } ]);
    if (!rf || !af) continue;
    const r0 = rf[0], a0 = Array.isArray(af) ? af[0] : af;
    const rOp = parseFloat(r0.op), aOp = parseFloat(a0.op);
    const visible = (e, op) => op >= 0.5 && e.vy > -100 && e.vy < 900;
    if (rOp > 0.05 || aOp > 0.05) {
      const dOp = Math.abs(rOp - aOp);
      if (dOp > maxOp) { maxOp = dOp; wOpY = y; }
    }
    if (visible(r0, rOp) && visible(a0, aOp)) {
      const dVy = Math.abs(r0.vy - a0.vy);
      if (dVy > maxVy) { maxVy = dVy; wVyY = y; }
    }
  }
  const note = maxOp < 0.05 && maxVy < 24 ? 'sejalan' : maxOp < 0.2 && maxVy < 60 ? 'dekat' : 'melenceng';
  console.log(`${name} | ${maxOp.toFixed(2)} | ${maxVy} | ${wOpY}/${wVyY} | ${note}`);
}
