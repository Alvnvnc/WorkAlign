// Compare a run's measurements against ground-truth measurements.
// Usage: node compare.js <ground-truth-measurements.json> <run-measurements.json> [report.json]
const fs = require('fs');

const [, , gtPath, runPath, reportPath] = process.argv;
const gt = JSON.parse(fs.readFileSync(gtPath, 'utf8'));
const run = JSON.parse(fs.readFileSync(runPath, 'utf8'));

const CORE = ['eyebrow', 'heading', 'description', 'button-group', 'primary-cta', 'secondary-cta', 'metadata'];
const STYLE_KEYS = ['fontSize', 'fontWeight', 'lineHeight', 'color', 'backgroundColor', 'borderRadius'];

const norm = (t) => (t || '').replace(/\s+/g, ' ').trim();

const report = { elements: {}, summary: {} };
let present = 0, textMatches = 0, styleMatches = 0, styleTotal = 0;
const geoDeltas = [];

for (const el of CORE) {
  const g = gt[el];
  const r = run[el];
  if (!r) {
    report.elements[el] = { present: false };
    continue;
  }
  present++;
  const entry = { present: true };

  entry.textMatch = norm(g.text) === norm(r.text);
  if (entry.textMatch) textMatches++;
  else entry.text = { expected: g.text, got: r.text };

  entry.geometry = {};
  for (const k of ['x', 'y', 'width', 'height']) {
    const d = r.box[k] - g.box[k];
    entry.geometry[k] = { expected: g.box[k], got: r.box[k], delta: d };
    geoDeltas.push(Math.abs(d));
  }

  entry.styles = {};
  for (const k of STYLE_KEYS) {
    const match = g.styles[k] === r.styles[k];
    styleTotal++;
    if (match) styleMatches++;
    entry.styles[k] = match ? 'MATCH' : { expected: g.styles[k], got: r.styles[k] };
  }
  report.elements[el] = entry;
}

report.summary = {
  elementCompleteness: `${present}/${CORE.length}`,
  textAccuracy: `${textMatches}/${present}`,
  styleAccuracy: `${styleMatches}/${styleTotal} (${styleTotal ? Math.round((100 * styleMatches) / styleTotal) : 0}%)`,
  geometry: {
    meanAbsDelta: geoDeltas.length ? +(geoDeltas.reduce((a, b) => a + b, 0) / geoDeltas.length).toFixed(1) : null,
    maxAbsDelta: geoDeltas.length ? Math.max(...geoDeltas) : null,
  },
  horizontalOverflow: run.__page__ ? run.__page__.hasHorizontalOverflow : 'unknown',
};

if (reportPath) fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.summary, null, 2));
