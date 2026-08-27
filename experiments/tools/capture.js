// Freeze a live site: viewport + full-page screenshots plus a DOM probe
// (fonts, palette, headline structure) for experiment ground truth.
// Usage: node capture.js <url> <outdir>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , url, outdir] = process.argv;
if (!url || !outdir) {
  console.error('Usage: node capture.js <url> <outdir>');
  process.exit(1);
}
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome-stable',
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(4000); // let intro animations settle

  const probe = await page.evaluate(() => {
    const fonts = new Set();
    for (const f of document.fonts) fonts.add(`${f.family} ${f.weight} (${f.status})`);
    const pick = (el) => {
      if (!el) return null;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        tag: el.tagName,
        text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160),
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        color: s.color,
        box: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
      };
    };
    const bodyStyle = getComputedStyle(document.body);
    return {
      title: document.title,
      url: location.href,
      loadedFonts: [...fonts],
      body: { backgroundColor: bodyStyle.backgroundColor, color: bodyStyle.color, fontFamily: bodyStyle.fontFamily },
      h1: pick(document.querySelector('h1')),
      h2: pick(document.querySelector('h2')),
      nav: pick(document.querySelector('nav, header')),
      firstParagraph: pick(document.querySelector('main p, p')),
      counts: {
        images: document.images.length,
        videos: document.querySelectorAll('video').length,
        canvas: document.querySelectorAll('canvas').length,
        svgs: document.querySelectorAll('svg').length,
        sections: document.querySelectorAll('section').length,
      },
      docHeight: document.documentElement.scrollHeight,
    };
  });

  await page.screenshot({ path: path.join(outdir, 'viewport-1440x900.png') });
  await page.screenshot({ path: path.join(outdir, 'fullpage.png'), fullPage: true });
  fs.writeFileSync(path.join(outdir, 'dom-probe.json'), JSON.stringify(probe, null, 2));
  console.log('saved viewport-1440x900.png, fullpage.png, dom-probe.json');
  console.log('docHeight:', probe.docHeight, 'fonts:', probe.loadedFonts.length, 'canvas:', probe.counts.canvas);
  await browser.close();
})();
