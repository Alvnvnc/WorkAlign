// For each element carrying a measured deviation, decide whether that deviation
// has a PIXEL SIGNATURE: crop both renders to the element's box (union of expected
// and actual) and diff. Invisible deviations are ones a render-based critique loop
// cannot in principle see.
// Usage: node visibility.js <reference.png> <run.png> <compare-report.json> [out.json]
const { execFileSync } = require('child_process');
const fs = require('fs');

const [, , refPng, runPng, reportPath, outPath] = process.argv;
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const PAD = 6;

function diffCrop(box) {
  const geom = `${box.w}x${box.h}+${box.x}+${box.y}`;
  execFileSync('magick', [refPng, '-crop', geom, '+repage', '/tmp/_vis_ref.png']);
  execFileSync('magick', [runPng, '-crop', geom, '+repage', '/tmp/_vis_run.png']);
  try {
    const out = execFileSync('compare',
      ['-metric', 'AE', '-fuzz', '5%', '/tmp/_vis_ref.png', '/tmp/_vis_run.png', 'null:'],
      { stdio: ['ignore', 'pipe', 'pipe'] });
    return parseFloat(String(out)) || 0;
  } catch (e) {
    // ImageMagick's compare exits non-zero when images differ; the metric is on stderr.
    return parseFloat(String(e.stderr)) || 0;
  }
}

const results = {};
for (const [el, e] of Object.entries(report.elements || {})) {
  if (!e.present || !e.geometry) continue;
  const g = e.geometry;
  const x0 = Math.min(g.x.expected, g.x.got), y0 = Math.min(g.y.expected, g.y.got);
  const x1 = Math.max(g.x.expected + g.width.expected, g.x.got + g.width.got);
  const y1 = Math.max(g.y.expected + g.height.expected, g.y.got + g.height.got);
  const box = {
    x: Math.max(0, x0 - PAD), y: Math.max(0, y0 - PAD),
    w: Math.min(1440, x1 - x0 + 2 * PAD), h: Math.min(900, y1 - y0 + 2 * PAD),
  };
  const px = diffCrop(box);
  const deviations = [];
  for (const [k, v] of Object.entries(g)) if (Math.abs(v.delta) >= 4) deviations.push(`${k}${v.delta > 0 ? '+' : ''}${v.delta}px`);
  for (const [k, v] of Object.entries(e.styles || {})) if (v !== 'MATCH') deviations.push(k);
  results[el] = {
    deviations,
    pixelsDifferentInElementRegion: px,
    verdict: deviations.length === 0 ? 'no-deviation' : (px <= 2 ? 'INVISIBLE' : 'visible'),
  };
}

const invisible = Object.entries(results).filter(([, r]) => r.verdict === 'INVISIBLE');
const out = {
  perElement: results,
  invisibleDeviationElements: invisible.map(([el, r]) => ({ element: el, deviations: r.deviations })),
  note: 'INVISIBLE = the element region is pixel-identical despite a measured deviation. Such deviations cannot be found by any render-based critique, and are latent seeds of regime-flip failures (F8).',
};
if (outPath) fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.perElement, null, 2));
