// Pemeriksaan produksi di luar harness hero: overflow, jangkar, dan geometri data.
// Usage: node responsive-check.js <out.json>
const { chromium } = require('../tools/node_modules/playwright');
const path = require('path');
const fs = require('fs');

const outPath = process.argv[2];
if (!outPath) {
  console.error('Usage: node responsive-check.js <out.json>');
  process.exit(1);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome-stable',
    headless: true,
  });
  const results = [];

  for (const width of [1440, 720, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await page.goto('file://' + path.resolve(__dirname, 'index.html'));
    await page.waitForTimeout(100);
    results.push(await page.evaluate((errors) => {
      const point = (selector, end) => {
        const el = document.querySelector(selector);
        const p = el.getPointAtLength(end ? el.getTotalLength() : 0);
        return { x: +p.x.toFixed(2), y: +p.y.toFixed(2) };
      };
      const missingAnchors = [...document.querySelectorAll('a[href^="#"]')]
        .map((anchor) => anchor.getAttribute('href'))
        .filter((href) => href !== '#' && !document.querySelector(href));
      const delta = document.querySelector('#delta-line');
      return {
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflowX: document.documentElement.scrollWidth > innerWidth,
        missingAnchors,
        pageErrors: errors,
        geometry: {
          projectStart: point('#project-line', false),
          projectEnd: point('#project-line', true),
          baselineStart: point('#baseline-line', false),
          baselineEnd: point('#baseline-line', true),
          deltaY: [+delta.getAttribute('y1'), +delta.getAttribute('y2')],
          ciBand: document.querySelector('#ci-band').getAttribute('d'),
        },
      };
    }, pageErrors));
    await page.close();
  }

  await browser.close();
  const expected = {
    projectStart: { x: 60, y: 190 },
    projectEnd: { x: 588, y: 74 },
    baselineStart: { x: 60, y: 190 },
    baselineEnd: { x: 588, y: 206 },
    deltaY: [74, 206],
    ciBand: 'M60 154 L149 146 L238 127 L327 107 L416 87 L505 71 L588 56 L588 92 L505 111 L416 131 L327 157 L238 185 L149 210 L60 226 Z',
  };
  const pass = results.every((result) =>
    !result.overflowX && result.missingAnchors.length === 0
    && result.pageErrors.length === 0
    && JSON.stringify(result.geometry) === JSON.stringify(expected));
  const report = {
    tool: 'PROD-01/responsive-check.js',
    viewports: [1440, 720, 375],
    coordinateRule: 'y = 28 + (46 - value) * 20',
    expected,
    results,
    pass,
  };
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(pass ? 'responsive-check: LULUS' : 'responsive-check: GAGAL');
  process.exit(pass ? 0 : 1);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
