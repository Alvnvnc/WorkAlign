// Play a deterministic input script against a page and capture a frame
// trajectory: settle -> idle frames -> pointer grid -> scroll sweep.
// Per frame: screenshot + actual (t, pointer, scrollY) + DOM rects of [data-el].
// If the page exposes window.__MOTION_TRUTH__ it is dumped verbatim.
// Usage: node capture-trajectory.js <url-or-file> <outdir> [script.json]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const [, , target, outdir, scriptPath] = process.argv;
if (!target || !outdir) {
  console.error('Usage: node capture-trajectory.js <url-or-file> <outdir> [script.json]');
  process.exit(1);
}

const DEFAULT_SCRIPT = {
  viewport: { width: 1440, height: 900 },
  settleMs: 4000,
  phases: [
    { name: 'idle', frames: 8, intervalMs: 500, pointer: [720, 450] },
    {
      name: 'pointer',
      points: [[80, 80], [720, 80], [1360, 80], [80, 450], [1360, 450],
               [80, 820], [720, 820], [1360, 820], [720, 450]],
      settleMs: 600,
    },
    { name: 'scroll', positions: [0, 225, 450, 675, 900], settleMs: 400, pointer: [720, 450] },
    // holdout states: captured for SCORING ONLY, never shown to the agent.
    // The motion-domain F13 test: does the output generalize off-probe?
    // scrollTo resets context inherited from the preceding phase.
    { name: 'holdout-pointer', type: 'pointer', scrollTo: 0, points: [[400, 300], [1040, 600], [360, 750], [1120, 200]], settleMs: 600 },
    { name: 'holdout-scroll', type: 'scroll', positions: [150, 600], settleMs: 400, pointer: [720, 450] },
  ],
};
const script = scriptPath ? JSON.parse(fs.readFileSync(scriptPath, 'utf8')) : DEFAULT_SCRIPT;

const url = /^https?:\/\//.test(target) ? target : pathToFileURL(path.resolve(target)).href;
fs.mkdirSync(path.join(outdir, 'frames'), { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome-stable',
    headless: true,
  });
  const page = await browser.newPage({ viewport: script.viewport, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(script.settleMs);

  const truth = await page.evaluate(() => window.__MOTION_TRUTH__ || null);
  if (truth) fs.writeFileSync(path.join(outdir, 'motion-truth-dump.json'), JSON.stringify(truth, null, 2));

  const log = { url, viewport: script.viewport, script, startedAt: new Date().toISOString(), frames: [] };
  const t0 = Date.now();

  const snap = async (phase, idx, pointer) => {
    const file = `frames/${phase}-${idx}.png`;
    const scrollY = await page.evaluate(() => window.scrollY || 0);
    await page.screenshot({ path: path.join(outdir, file) });
    const dom = await page.evaluate(() => {
      const out = {};
      for (const el of document.querySelectorAll('[data-el]')) {
        const r = el.getBoundingClientRect();
        out[el.getAttribute('data-el')] = {
          x: +r.x.toFixed(1), y: +r.y.toFixed(1),
          width: +r.width.toFixed(1), height: +r.height.toFixed(1),
        };
      }
      return out;
    });
    log.frames.push({ file, phase, idx, t: Date.now() - t0, pointer, scrollY, dom });
    console.log(`${phase}-${idx}  t=${Date.now() - t0}ms  pointer=${pointer}  scrollY=${scrollY}`);
  };

  for (const ph of script.phases) {
    const kind = ph.type || ph.name;
    if (ph.scrollTo !== undefined) {
      await page.evaluate((y) => window.scrollTo(0, y), ph.scrollTo);
      await page.waitForTimeout(400);
    }
    if (kind === 'idle') {
      await page.mouse.move(ph.pointer[0], ph.pointer[1]);
      for (let i = 0; i < ph.frames; i++) {
        await page.waitForTimeout(ph.intervalMs);
        await snap(ph.name, i, ph.pointer);
      }
    } else if (kind === 'pointer') {
      for (let i = 0; i < ph.points.length; i++) {
        await page.mouse.move(ph.points[i][0], ph.points[i][1]);
        await page.waitForTimeout(ph.settleMs);
        await snap(ph.name, i, ph.points[i]);
      }
    } else if (kind === 'scroll') {
      await page.mouse.move(ph.pointer[0], ph.pointer[1]);
      for (let i = 0; i < ph.positions.length; i++) {
        await page.evaluate((y) => window.scrollTo(0, y), ph.positions[i]);
        await page.waitForTimeout(ph.settleMs);
        await snap(ph.name, i, ph.pointer);
      }
    }
  }

  fs.writeFileSync(path.join(outdir, 'trajectory-log.json'), JSON.stringify(log, null, 2));
  console.log(`saved ${log.frames.length} frames -> ${outdir}`);
  if (truth) console.log('motion truth dumped:', Object.keys(truth.elements).length, 'elements');
  await browser.close();
})();
