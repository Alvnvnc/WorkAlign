// REAL-02: sweep-capture a local HTML output with the SAME protocol as the frozen
// reference sweep (identical SWEEP_Y), tracking data-el elements and text anchors.
// Usage: node sweep-local.js <htmlPathOrUrl> <outdir>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outdir, scaleArg] = process.argv;
if (!target || !outdir) {
  console.error('Usage: node sweep-local.js <htmlPathOrUrl> <outdir> [scrollScale]');
  process.exit(1);
}
const SCALE = scaleArg ? parseFloat(scaleArg) : 1;
fs.mkdirSync(path.join(outdir, 'frames'), { recursive: true });

const SWEEP_Y = [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2400, 2700];

const ANCHORS = [
  ['nav', 'resources'],
  ['hero-title', 'where ecosystem science'],
  ['hero-cta', "let’s talk"],
  ['hero-counter', 'verified'],
  ['vision-title', 'ecosystem-level accounting'],
  ['vision-chip', 'reach record high'],
  ['steps-heading', 'scientific credibility'],
  ['carbon-card', 'accumulated carbon'],
  ['step-01', 'gold-standard'],
  ['step-02', 'atmospheric monitoring'],
  ['step-03', 'algorithmic'],
  ['step-04', 'blockchain-secured'],
  ['step-05', 'built for scale'],
];

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = target.startsWith('http') ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(6000);

  const sweepLog = { target, sweepY: SWEEP_Y, scale: SCALE, frames: [] };
  for (const y of SWEEP_Y) {
    const yy = Math.round(y * SCALE);
    await page.evaluate((v) => window.scrollTo(0, v), yy);
    await page.waitForTimeout(1600);
    const states = await page.evaluate((anchors) => {
      const read = (el) => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { op: s.opacity, vis: s.visibility, tf: s.transform === 'none' ? null : s.transform, vy: Math.round(r.y), x: Math.round(r.x) };
      };
      const out = { dataEl: {}, anchors: {} };
      document.querySelectorAll('[data-el]').forEach((el) => {
        out.dataEl[el.getAttribute('data-el')] = read(el);
      });
      const texts = [...document.querySelectorAll('body *')].filter(
        (el) => el.children.length === 0 && (el.textContent || '').trim().length > 0
      );
      for (const [name, needle] of anchors) {
        const hits = texts
          .filter((el) => (el.textContent || '').toLowerCase().includes(needle))
          .map((el) => read(el));
        if (hits.length) out.anchors[name] = hits;
      }
      return { scrollY: window.scrollY, docHeight: document.documentElement.scrollHeight, ...out };
    }, ANCHORS);

    const frame = `frames/y${String(y).padStart(4, '0')}.png`;
    await page.screenshot({ path: path.join(outdir, frame) });
    sweepLog.frames.push({ y, frame, ...states });
    console.log(`y=${y} actual=${states.scrollY} dataEl=${Object.keys(states.dataEl).length} anchors=${Object.keys(states.anchors).length}`);
  }
  fs.writeFileSync(path.join(outdir, 'sweep-log.json'), JSON.stringify(sweepLog, null, 2));
  console.log('done');
  await browser.close();
})();
