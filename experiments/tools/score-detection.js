// Score a critique iteration's deviations.json against the real deltas measured
// from ground truth. Answers the F2 question: what did the agent SEE vs MISS?
// Usage: node score-detection.js <compare-report.json> <deviations.json> [out.json]
const fs = require('fs');

const [, , reportPath, devPath, outPath] = process.argv;
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const claimed = JSON.parse(fs.readFileSync(devPath, 'utf8'));

const GEO_THRESHOLD = 4; // px; below this is font-rendering noise

// Map a free-text property name onto a canonical channel.
function channel(prop = '') {
  const p = String(prop).toLowerCase();
  if (/line ?count|lines|wrap|linebreak/.test(p)) return 'lineCount';
  if (/letterspacing|tracking/.test(p)) return 'width';
  if (/maxwidth|max-width|width|container/.test(p)) return 'width';
  if (/margintop|margin|gap|spacing|padding-top|offset|position|top|^y$/.test(p)) return 'y';
  if (/left|^x$|centering|horizontal/.test(p)) return 'x';
  if (/height/.test(p)) return 'height';
  if (/fontsize|font-size|size/.test(p)) return 'fontSize';
  if (/fontweight|font-weight|weight|bold/.test(p)) return 'fontWeight';
  if (/lineheight|line-height|leading/.test(p)) return 'lineHeight';
  if (/radius/.test(p)) return 'borderRadius';
  if (/background|bg|gradient/.test(p)) return 'backgroundColor';
  if (/colou?r/.test(p)) return 'color';
  return p;
}

// Real deviations, from the measured comparison against ground truth.
const real = [];
for (const [el, e] of Object.entries(report.elements || {})) {
  if (!e.present) {
    real.push({ element: el, channel: 'missing', magnitude: Infinity, detail: 'element absent' });
    continue;
  }
  for (const [k, v] of Object.entries(e.geometry || {})) {
    if (Math.abs(v.delta) >= GEO_THRESHOLD) {
      real.push({ element: el, channel: k, magnitude: Math.abs(v.delta),
        detail: `${k} ${v.got} vs ${v.expected} (${v.delta > 0 ? '+' : ''}${v.delta}px)` });
    }
  }
  for (const [k, v] of Object.entries(e.styles || {})) {
    if (v !== 'MATCH') {
      real.push({ element: el, channel: k, magnitude: null,
        detail: `${k} ${v.got} vs ${v.expected}` });
    }
  }
}

// One claim may name several elements ("primary-cta, secondary-cta") — split them.
const claims = (claimed.deviations || []).flatMap((d) =>
  String(d.element).split(/[,/]|\band\b/).map((e) => e.trim()).filter(Boolean).map((el) => ({
    element: el,
    channel: channel(d.property),
    rawProperty: d.property,
    impact: d.estimatedImpactPx,
    confidence: d.confidence,
  })));

// A wrap-regime claim anywhere explains vertical displacement of every element
// below it, so it is credited against the whole y-cascade (see F8).
const cascadeClaimed = claims.some((c) => c.channel === 'lineCount');

function matches(c, r) {
  if (c.channel === 'lineCount' && r.channel === 'y') return true; // cascade, any element
  if (c.element !== r.element) return false;
  return c.channel === r.channel ||
    (c.channel === 'lineCount' && ['y', 'height'].includes(r.channel));
}

const detected = [], missed = [];
for (const r of real) {
  const hit = claims.find((c) => matches(c, r));
  (hit ? detected : missed).push({ ...r, matchedBy: hit ? hit.rawProperty : undefined });
}
const unmatchedClaims = claims.filter((c) => !real.some((r) => matches(c, r)));

// Naive score: exact element+channel only, no comma-splitting, no cascade credit.
// Reported alongside so the effect of the matcher fix stays visible.
const naiveClaims = (claimed.deviations || []).map((d) => ({ element: d.element, channel: channel(d.property) }));
const naiveDetected = real.filter((r) => naiveClaims.some((c) => c.element === r.element &&
  (c.channel === r.channel || (c.channel === 'lineCount' && ['y', 'height'].includes(r.channel))))).length;

const out = {
  realDeviationCount: real.length,
  claimCount: claims.length,
  detected: detected.length,
  missed: missed.length,
  unverifiedClaims: unmatchedClaims.length,
  recall: real.length ? +(detected.length / real.length).toFixed(2) : null,
  naiveRecall: real.length ? +(naiveDetected / real.length).toFixed(2) : null,
  cascadeClaimed,
  detectedList: detected,
  missedList: missed,
  unverifiedClaimList: unmatchedClaims,
  notes: [
    'unverifiedClaims are not necessarily wrong: they may target sub-element styles the harness measures on the wrapper (known tagging artefact), or properties with no ground-truth channel.',
    'naiveRecall is the pre-fix matcher (exact element+channel, no comma-splitting, no cascade credit), kept for transparency: the matcher was corrected after inspecting HERO-01L B1 output.',
    'A missed style deviation on an element whose pixels already match is a harness tagging artefact, not a real miss — check the pixel diff before treating it as one.',
  ],
};
if (outPath) fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
console.log(JSON.stringify({ realDeviationCount: out.realDeviationCount, claimCount: out.claimCount,
  detected: out.detected, missed: out.missed, unverifiedClaims: out.unverifiedClaims,
  recall: out.recall, naiveRecall: out.naiveRecall }, null, 2));
