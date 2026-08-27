// MOTION-COMPLIANCE: evaluate an artifact against the `motion` rule block.
//
// Reads what scroll-eyes-hero.js already measured (spec-v5.json + hold.json)
// and answers one question per rule: does this page obey M1-M4?
//
// Deliberately split from the extractor. The extractor measures, this decides.
// Mixing them would let a threshold quietly change what gets measured.
//
// M5 is NOT checked here and cannot be: "reach the docked state through
// position:sticky rather than a scroll handler writing translateY" is a
// statement about mechanism, and LOOP-PROTOCOL 3 already records that mechanism
// is not determinable from render. It needs the structural-audit channel.
//
// Refuses to run without hold.json -- the static-hold control is a precondition
// of the block (gate.wajibDidahului), not an optional extra. Time-driven
// elements are excluded from every rule: motion that continues while the page
// sits still is not scroll-driven motion, and M1/M2 do not speak about it.
//
// Usage: node motion-compliance.js <specdir> [--chrome N] [--json out.json]
const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const dir = argv.find((a) => !a.startsWith('--'));
const flag = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
if (!dir) { console.error('Usage: node motion-compliance.js <specdir> [--chrome N] [--json out.json]'); process.exit(1); }

const CHROME_TOP = parseFloat(flag('chrome', 0));
const specPath = path.join(dir, 'spec-v5.json');
const holdPath = path.join(dir, 'hold.json');
if (!fs.existsSync(holdPath)) {
  console.error(`REFUSED: ${holdPath} tidak ada. Probe tahan-diam adalah prasyarat blok, bukan tambahan.`);
  process.exit(2);
}
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const hold = JSON.parse(fs.readFileSync(holdPath, 'utf8'));

// Tolerances. Same numbers as the class thresholds in scroll-eyes-hero.js, so a
// page cannot pass here and be classified as parallax there.
const TOL = { flow: 0.05, affixed: 0.05, scale: 0.0002, rot: 0.002, op: 0.001, cx: 0.02 };
// Minimum segment span. Set to 0 -- i.e. no floor -- and that is a MEASURED
// decision, not a default. A 100px floor was tried first, on the theory that
// short segments are artefacts of the 50px sampling grid. Run against all five
// calibration pages it changed nothing on any page that should pass (positive
// control, pachama, watershed all clean either way) and hid real violations on
// the one that should not: alethia M2 3 -> 5 elements, M4 5 -> 11. It would also
// have missed the single most conspicuous fade in the corpus, alethia's hero
// title going 1 -> 0 in 54px, because that ramp is two 50px segments.
// A threshold that no control needs is a threshold that only hides things.
const MIN_SPAN = 0;

const mainSeg = (segs) => segs.reduce((a, b) => ((b.y1 - b.y0) > (a.y1 - a.y0) ? b : a), segs[0]);
const long = (segs) => segs.filter((s) => s.y1 - s.y0 >= MIN_SPAN);

const timeDriven = new Set(hold.timeDriven.map((r) => r.id));
const tracked = spec.elements.filter((e) => e.heroMember && !timeDriven.has(e.id));

const zone = (e) => {
  const [, y, , h] = e.rect0;
  if (y + h <= CHROME_TOP + 2) return 'chrome';
  if (Math.abs(mainSeg(e.seg.cy).slope) < TOL.affixed && y > 600) return 'overlay';
  return 'content';
};
const content = tracked.filter((e) => zone(e) === 'content');
const chrome = tracked.filter((e) => zone(e) === 'chrome');

const V = [];
const violate = (rule, id, what, got, want) => V.push({ rule, id, what, got, want });

// --- M1: every content element moves at exactly scroll rate, or not at all ---
for (const e of content) {
  for (const s of long(e.seg.cy)) {
    const ok = Math.abs(s.slope + 1) < TOL.flow || Math.abs(s.slope) < TOL.affixed;
    if (!ok) violate('M1', e.id, `cy slope [${s.y0}-${s.y1}]`, s.slope, '-1,00 atau 0,00');
  }
}

// --- M2: no scroll-driven scale or rotation on hero content -----------------
for (const e of content) {
  for (const s of long(e.seg.scale)) if (Math.abs(s.slope) > TOL.scale) violate('M2', e.id, `scale slope [${s.y0}-${s.y1}]`, s.slope, `|slope| <= ${TOL.scale}`);
  // Effective scale from the box, which catches a push-in applied to an ancestor.
  for (const s of long(e.seg.wscale || [])) if (Math.abs(s.slope) > TOL.scale) violate('M2', e.id, `lebar-kotak slope [${s.y0}-${s.y1}]`, s.slope, `|slope| <= ${TOL.scale}`);
  for (const s of long(e.seg.rot)) if (Math.abs(s.slope) > TOL.rot) violate('M2', e.id, `rot slope [${s.y0}-${s.y1}]`, s.slope, `|slope| <= ${TOL.rot}`);
}

// --- M3: chrome resolves within 50px, then never moves again ----------------
// Run directly on raw samples, exactly as M3's own self-test is written: read
// the top at scrollY 50, 200, 900, 2000 and require one number.
//
// The fitted-segment version of this check FAILED THE POSITIVE CONTROL, and the
// control was right. A utility bar in normal flow keeps sliding in viewport
// coordinates forever -- slope -1 to y = -infinity -- so "still moving" flagged
// a bar that had simply scrolled away. Moving off screen is not reacting to
// scroll. An element is only judged over the range where it is still visible.
const seriesPath = path.join(dir, 'series.json');
if (!fs.existsSync(seriesPath)) { console.error(`REFUSED: ${seriesPath} tidak ada; M3 dibaca dari sampel mentah.`); process.exit(2); }
const series = JSON.parse(fs.readFileSync(seriesPath, 'utf8'));
const ONSCREEN = (s) => s.vy + s.h > 0 && s.vy < 900;

for (const e of chrome) {
  const S = (series[e.id]?.samples || []).filter((s) => s.y >= 50 && ONSCREEN(s));
  if (S.length < 2) continue; // left the viewport inside the first 50px: no longer chrome
  const tops = S.map((s) => s.vy);
  const spread = Math.max(...tops) - Math.min(...tops);
  if (spread > 1) {
    const at = (y) => { const s = S.find((x) => x.y === y); return s ? Math.round(s.vy * 10) / 10 : '—'; };
    violate('M3', e.id, `top pada scrollY 50/200/900/2000 (rentang ${S[0].y}-${S[S.length - 1].y})`,
      `${at(50)} / ${at(200)} / ${at(900)} / ${at(2000)}`, `satu angka (sebaran ${spread.toFixed(1)}px > 1px)`);
  }
}
if (CHROME_TOP > 0 && chrome.length === 0) violate('M3', '-', 'elemen chrome terlacak', 0, '>=1 (pita chrome dideklarasikan tapi kosong)');

// --- M4 (pilihan): hero content leaves by scrolling, not by fading/drifting --
const soft = [];
for (const e of content) {
  for (const s of long(e.seg.op)) if (Math.abs(s.slope) > TOL.op) soft.push({ rule: 'M4', id: e.id, what: `opacity slope [${s.y0}-${s.y1}]`, got: s.slope, want: `|slope| <= ${TOL.op}` });
  for (const s of long(e.seg.cx)) if (Math.abs(s.slope) > TOL.cx) soft.push({ rule: 'M4', id: e.id, what: `cx slope [${s.y0}-${s.y1}]`, got: s.slope, want: `|slope| <= ${TOL.cx}` });
}

const byRule = (arr, r) => arr.filter((v) => v.rule === r);
const els = (arr) => new Set(arr.map((v) => v.id)).size;
const out = {
  target: spec.target,
  chromeTop: CHROME_TOP,
  counts: { tracked: tracked.length, content: content.length, chrome: chrome.length, timeDrivenExcluded: [...timeDriven].length },
  verdict: {
    M1: byRule(V, 'M1').length ? `GAGAL (${els(byRule(V, 'M1'))} elemen)` : 'LULUS',
    M2: byRule(V, 'M2').length ? `GAGAL (${els(byRule(V, 'M2'))} elemen)` : 'LULUS',
    M3: byRule(V, 'M3').length ? `GAGAL (${els(byRule(V, 'M3'))} elemen)` : 'LULUS',
    M4: soft.length ? `MENYIMPANG (${els(soft)} elemen)` : 'LULUS',
    M5: 'TIDAK DAPAT DIPERIKSA DI SINI — saluran audit struktural',
  },
  violations: V,
  deviationsM4: soft,
  timeDrivenExcluded: [...timeDriven],
};

const jsonOut = flag('json', null);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(out, null, 2));

console.log(`${spec.target}`);
console.log(`  terlacak ${out.counts.tracked} (isi ${out.counts.content} · chrome ${out.counts.chrome} · berbasis-waktu dikeluarkan ${out.counts.timeDrivenExcluded})`);
for (const [k, v] of Object.entries(out.verdict)) console.log(`  ${k}: ${v}`);
for (const v of V) console.log(`    x ${v.rule} ${v.id} ${v.what}: ${v.got} (wajib ${v.want})`);
for (const v of soft) console.log(`    ~ ${v.rule} ${v.id} ${v.what}: ${v.got} (pola 2/3: ${v.want})`);
process.exit(V.length ? 1 : 0);
