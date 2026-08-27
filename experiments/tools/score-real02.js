// REAL-02 scoring: masked pixel diff per scroll position.
// Denominator = keep-region pixels (from mask), reported beside rep1-vs-rep2 floor.
// Usage: node score-real02.js <sweepFramesDir>
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const [, , framesDir] = process.argv;
if (!framesDir) {
  console.error('Usage: node score-real02.js <sweepFramesDir>');
  process.exit(1);
}
const CAP = path.resolve(__dirname, '../REAL-02/capture');
const MASKS = path.join(CAP, 'masks');
const REP1 = path.join(CAP, 'rep1/frames');
const REP2 = path.join(CAP, 'rep2/frames');

const masks = fs.readdirSync(MASKS).filter((f) => f.startsWith('keep-')).sort();
console.log('frame | agent-vs-ref masked % | floor (rep1-vs-rep2 masked) % | keep%');
let sumA = 0, sumF = 0, n = 0;
for (const m of masks) {
  const y = m.replace('keep-', '');
  const agent = path.join(framesDir, y);
  if (!fs.existsSync(agent)) { console.log(y, 'MISSING'); continue; }
  const mask = path.join(MASKS, m);
  const keepPct = parseFloat(execSync(`magick "${mask}" -format "%[fx:mean*100]" info:`, { encoding: 'utf8' }));
  const keepPx = Math.round((keepPct / 100) * 1440 * 900);

  const work = '/tmp/opencode/score02';
  fs.mkdirSync(work, { recursive: true });
  execSync(`magick "${agent}" "${mask}" -compose Multiply -composite "${work}/a.png"`);
  execSync(`magick "${REP1}/${y}" "${mask}" -compose Multiply -composite "${work}/r1.png"`);
  execSync(`magick "${REP2}/${y}" "${mask}" -compose Multiply -composite "${work}/r2.png"`);

  const dA = parseFloat(execSync(`compare -fuzz 5% -metric AE "${work}/a.png" "${work}/r1.png" null: 2>&1 || true`, { encoding: 'utf8' }).trim().split(' ')[0]);
  const dF = parseFloat(execSync(`compare -fuzz 5% -metric AE "${work}/r1.png" "${work}/r2.png" null: 2>&1 || true`, { encoding: 'utf8' }).trim().split(' ')[0]);
  const pa = (100 * dA) / keepPx;
  const pf = (100 * dF) / keepPx;
  sumA += pa; sumF += pf; n++;
  console.log(`${y} | ${pa.toFixed(4)} | ${pf.toFixed(4)} | ${keepPct.toFixed(1)}`);
}
console.log(`MEAN | ${(sumA / n).toFixed(4)} | ${(sumF / n).toFixed(4)}`);
