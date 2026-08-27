// Static overfit-probe test (F13 follow-up).
//
// The critique loop converged to a pixel-exact match while leaving the
// description's max-width at 640px instead of the reference's 620px, because at
// the ORIGINAL text both widths wrap identically. This sweeps HELD-OUT states —
// different description copy — and asks whether that latent difference surfaces.
//
// Target for each text = the ground-truth reference rendered with that text.
// Every artifact is rendered with the identical text via DOM substitution, so
// no HTML string surgery and no per-file markup assumptions.
//
// Usage: node text-swap-sweep.js <texts.json> <outdir>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS = {
  reference: 'HERO-01/ground-truth/reference.html',   // ground truth, max-width 620
  D2: 'HERO-01/runs/D2/index.html',                   // oracle spec,  max-width 620
  D0: 'HERO-01/runs/D0/index.html',                   // direct,       max-width 640
  A2: 'HERO-01L/runs/A2/index.html',                  // loop (fresh), max-width 640
  B2: 'HERO-01L/runs/B2/index.html',                  // loop (repair),max-width 640
};

const [, , textsPath, outdir] = process.argv;
const texts = JSON.parse(fs.readFileSync(textsPath, 'utf8'));
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const meta = [];

  for (const [name, rel] of Object.entries(ARTIFACTS)) {
    const abs = path.resolve(rel);
    for (let i = 0; i < texts.length; i++) {
      await page.goto('file://' + abs, { waitUntil: 'networkidle' });
      await page.waitForTimeout(350);
      const info = await page.evaluate((t) => {
        const el = document.querySelector('[data-el="description"]');
        if (!el) return { ok: false };
        el.textContent = t;
        // force layout, then report how the text actually laid out
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const lh = parseFloat(cs.lineHeight);
        return {
          ok: true,
          width: Math.round(r.width),
          height: Math.round(r.height),
          lines: Math.round(r.height / lh),
          maxWidth: cs.maxWidth,
        };
      }, texts[i]);
      await page.waitForTimeout(120);
      const png = path.join(outdir, `${name}-${String(i).padStart(2, '0')}.png`);
      await page.screenshot({ path: png, clip: { x: 0, y: 0, width: 1440, height: 720 } });
      meta.push({ artifact: name, textIndex: i, ...info });
    }
    process.stderr.write(`rendered ${name}\n`);
  }

  fs.writeFileSync(path.join(outdir, 'layout-meta.json'), JSON.stringify(meta, null, 2));
  await browser.close();
  console.log('done:', outdir);
})();
