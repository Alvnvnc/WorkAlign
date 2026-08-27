// REAL-02d intermediate verification renderer (NOT the protocol sweep).
// Same viewport/engine as tools/sweep-local.js, fewer waits, arbitrary scrollY list.
// Usage: node quick.js <html> <outdir> <y1,y2,...>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const [, , target, outdir, ys] = process.argv;
const YS = (ys || '0').split(',').map(Number);
fs.mkdirSync(outdir, { recursive: true });
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(target), { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(2500);
  for (const y of YS) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(outdir, `y${String(y).padStart(4, '0')}.png`) });
  }
  const info = await page.evaluate(() => ({
    docH: document.documentElement.scrollHeight,
    anchors: [...document.querySelectorAll('body *')].filter(e => e.children.length === 0 && (e.textContent || '').trim()).length,
  }));
  console.log(JSON.stringify(info));
  await browser.close();
})();
