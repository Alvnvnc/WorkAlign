// Motion-domain equivalent of single-run variance (F9): run the SAME input
// script twice against the SAME target, then measure (a) per-frame pixel diff
// of matched (phase, idx) pairs and (b) fitted-parameter jitter between the
// two motion manifests. All convergence claims must exceed this floor.
// Expects both dirs to contain trajectory-log.json + motion-manifest.json
// (run track-clusters.js first). Uses ImageMagick `compare -metric AE`.
// Usage: node trajectory-noise-floor.js <rep1dir> <rep2dir> [out.json]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const [, , dirA, dirB, outPath] = process.argv;
if (!dirA || !dirB) {
  console.error('Usage: node trajectory-noise-floor.js <rep1dir> <rep2dir> [out.json]');
  process.exit(1);
}

const logA = JSON.parse(fs.readFileSync(path.join(dirA, 'trajectory-log.json'), 'utf8'));
const logB = JSON.parse(fs.readFileSync(path.join(dirB, 'trajectory-log.json'), 'utf8'));
const manA = JSON.parse(fs.readFileSync(path.join(dirA, 'motion-manifest.json'), 'utf8'));
const manB = JSON.parse(fs.readFileSync(path.join(dirB, 'motion-manifest.json'), 'utf8'));

const key = (f) => `${f.phase}-${f.idx}`;
const mapB = Object.fromEntries(logB.frames.map((f) => [key(f), f]));

// ---- (a) per-frame pixel diff ----
const diffs = [];
for (const fa of logA.frames) {
  const fb = mapB[key(fa)];
  if (!fb) continue;
  let ae;
  try {
    execFileSync('compare', ['-metric', 'AE', path.join(dirA, fa.file), path.join(dirB, fb.file), 'null:']);
    ae = 0;
  } catch (e) {
    ae = parseInt((e.stderr || '').toString().trim(), 10) || 0;
  }
  const total = logA.viewport.width * logA.viewport.height;
  diffs.push({ frame: key(fa), ae, pct: +(100 * ae / total).toFixed(4) });
}

const pcts = diffs.map((d) => d.pct).sort((a, b) => a - b);
const stats = (a) => ({
  n: a.length,
  mean: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(4),
  p95: a[Math.min(a.length - 1, Math.floor(0.95 * a.length))],
  max: a[a.length - 1],
});
const perPhase = {};
for (const d of diffs) (perPhase[d.frame.replace(/-\d+$/, '')] ||= []).push(d.pct);
const phaseStats = Object.fromEntries(Object.entries(perPhase).map(([p, a]) => [p, stats(a.sort((x, y) => x - y))]));

// ---- (b) parameter jitter between manifests ----
const jitter = [];
for (const [phase, dataA] of Object.entries(manA.phases)) {
  const dataB = manB.phases[phase];
  if (!dataB) continue;
  for (const trA of dataA.tracks) {
    let best = null, bestD = Infinity;
    for (const trB of dataB.tracks) {
      const d = Math.hypot(trA.anchor.cx - trB.anchor.cx, trA.anchor.cy - trB.anchor.cy);
      if (d < bestD) { bestD = d; best = trB; }
    }
    if (!best || bestD > 30) continue;
    const row = { phase, track: trA.id, anchorDist: +bestD.toFixed(1) };
    if (trA.fitX && best.fitX) {
      row.dAmpX = +(trA.fitX.amp - best.fitX.amp).toFixed(2);
      row.dPeriodX = trA.fitX.periodMs - best.fitX.periodMs;
      row.dAmpY = +(trA.fitY.amp - best.fitY.amp).toFixed(2);
      row.dPeriodY = trA.fitY.periodMs - best.fitY.periodMs;
    }
    if (trA.gainX !== undefined && best.gainX !== undefined) {
      row.dGainX = +(trA.gainX - best.gainX).toFixed(4);
      row.dGainY = +(trA.gainY - best.gainY).toFixed(4);
    }
    if (trA.ratioY !== undefined && best.ratioY !== undefined) {
      row.dRatioY = +(trA.ratioY - best.ratioY).toFixed(4);
    }
    jitter.push(row);
  }
}

const report = {
  reps: [dirA, dirB],
  pixelDiffPct: { overall: stats(pcts), perPhase: phaseStats },
  paramJitter: jitter,
};
if (outPath) fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.pixelDiffPct, null, 2));
console.log('param jitter rows:', jitter.length);
for (const j of jitter) console.log(' ', JSON.stringify(j));
