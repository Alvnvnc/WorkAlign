// Second holdout dimension for the static overfit-probe test: VIEWPORT.
//
// The text sweep varied content. This varies the rendering environment —
// viewport width, viewport height, and deviceScaleFactor — while holding the
// content fixed. It probes a different class of latent property than text does:
// sizing strategy (fixed vs viewport-relative units) and sub-pixel rounding,
// which only surfaces at fractional/high device scale factors.
//
// Every artifact is compared against the reference rendered in the identical
// state, so divergence means "fails to track the reference", not "looks wrong".
//
// Usage: node viewport-sweep.js <outdir>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS = {
  reference: 'HERO-01/ground-truth/reference.html',
  D2: 'HERO-01/runs/D2/index.html',
  D0: 'HERO-01/runs/D0/index.html',
  A2: 'HERO-01L/runs/A2/index.html',
  B2: 'HERO-01L/runs/B2/index.html',
};

// Baseline (1440x900 @1) appears once, as state 0.
const STATES = [
  { id: 'base', w: 1440, h: 900, dsf: 1 },
  // width sweep
  { id: 'w1024', w: 1024, h: 900, dsf: 1 },
  { id: 'w1280', w: 1280, h: 900, dsf: 1 },
  { id: 'w1366', w: 1366, h: 900, dsf: 1 },
  { id: 'w1600', w: 1600, h: 900, dsf: 1 },
  { id: 'w1920', w: 1920, h: 900, dsf: 1 },
  // height sweep
  { id: 'h600', w: 1440, h: 600, dsf: 1 },
  { id: 'h720', w: 1440, h: 720, dsf: 1 },
  { id: 'h1200', w: 1440, h: 1200, dsf: 1 },
  // device scale factor sweep (sub-pixel rounding)
  { id: 'dsf125', w: 1440, h: 900, dsf: 1.25 },
  { id: 'dsf150', w: 1440, h: 900, dsf: 1.5 },
  { id: 'dsf200', w: 1440, h: 900, dsf: 2 },
  { id: 'dsf300', w: 1440, h: 900, dsf: 3 },
];

const outdir = process.argv[2];
if (!outdir) { console.error('Usage: node viewport-sweep.js <outdir>'); process.exit(1); }
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const meta = [];

  for (const s of STATES) {
    const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dsf });
    const page = await ctx.newPage();
    for (const [name, rel] of Object.entries(ARTIFACTS)) {
      await page.goto('file://' + path.resolve(rel), { waitUntil: 'networkidle' });
      await page.waitForTimeout(350);
      const boxes = await page.evaluate(() => {
        const grab = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
        };
        return {
          section: grab('[data-el="section"]'),
          container: grab('[data-el="container"]'),
          heading: grab('[data-el="heading"]'),
          description: grab('[data-el="description"]'),
          primary: grab('[data-el="primary-cta"]'),
          scrollWidth: document.documentElement.scrollWidth,
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        };
      });
      await page.screenshot({ path: path.join(outdir, `${name}-${s.id}.png`) });
      meta.push({ state: s.id, ...s, artifact: name, ...boxes });
    }
    await ctx.close();
    process.stderr.write(`state ${s.id} done\n`);
  }

  fs.writeFileSync(path.join(outdir, 'viewport-meta.json'), JSON.stringify(meta, null, 2));
  await browser.close();
  console.log('done:', outdir);
})();
