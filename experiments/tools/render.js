// Render an HTML file at a fixed viewport, save a screenshot, and measure
// every [data-el] element (bounding box + key computed styles).
// Usage: node render.js <input.html> <output.png> [measurements.json]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , inputHtml, outputPng, outputJson] = process.argv;
if (!inputHtml || !outputPng) {
  console.error('Usage: node render.js <input.html> <output.png> [measurements.json]');
  process.exit(1);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome-stable',
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto('file://' + path.resolve(inputHtml), { waitUntil: 'networkidle' });
  // Give CDN-based Tailwind a moment to apply styles after networkidle.
  await page.waitForTimeout(500);

  const measurements = await page.evaluate(() => {
    const els = document.querySelectorAll('[data-el]');
    const out = {};
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      out[el.getAttribute('data-el')] = {
        box: {
          x: Math.round(r.x),
          y: Math.round(r.y),
          width: Math.round(r.width),
          height: Math.round(r.height),
        },
        styles: {
          fontSize: s.fontSize,
          fontWeight: s.fontWeight,
          lineHeight: s.lineHeight,
          color: s.color,
          backgroundColor: s.backgroundColor,
          borderRadius: s.borderRadius,
          border: s.border,
          textAlign: s.textAlign,
        },
        text: el.innerText.replace(/\s+/g, ' ').trim().slice(0, 120),
      };
    }
    out.__page__ = {
      scrollWidth: document.documentElement.scrollWidth,
      hasHorizontalOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
    return out;
  });

  await page.screenshot({ path: outputPng, clip: { x: 0, y: 0, width: 1440, height: 900 } });
  if (outputJson) fs.writeFileSync(outputJson, JSON.stringify(measurements, null, 2));
  console.log('screenshot:', outputPng);
  if (outputJson) console.log('measurements:', outputJson);
  await browser.close();
})();
