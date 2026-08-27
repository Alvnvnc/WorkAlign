// REAL-01 supplement: capture the Projects and About views of gionatannese.com,
// plus a second home capture for a collage-determinism check.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outdir = process.argv[2] || 'REAL-01/capture';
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
  await page.goto('https://www.gionatannese.com/', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: path.join(outdir, 'home-capture2.png') });

  for (const view of ['Projects', 'About']) {
    try {
      await page.click(`text=${view}`, { timeout: 5000 });
      await page.waitForTimeout(3500);
      const probe = await page.evaluate(() => {
        const grab = (sel, limit = 12) =>
          [...document.querySelectorAll(sel)].slice(0, limit).map((el) => {
            const s = getComputedStyle(el);
            const r = el.getBoundingClientRect();
            return {
              tag: el.tagName,
              text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 100),
              fontFamily: s.fontFamily.split(',')[0],
              fontSize: s.fontSize,
              fontWeight: s.fontWeight,
              visible: r.width > 2 && r.height > 2,
              box: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
            };
          });
        return {
          headings: grab('h1,h2,h3'),
          paragraphs: grab('p', 6),
          links: grab('a', 15),
          counts: {
            images: document.images.length,
            canvas: document.querySelectorAll('canvas').length,
          },
          docHeight: document.documentElement.scrollHeight,
        };
      });
      await page.screenshot({ path: path.join(outdir, `${view.toLowerCase()}-1440x900.png`) });
      fs.writeFileSync(path.join(outdir, `${view.toLowerCase()}-probe.json`), JSON.stringify(probe, null, 2));
      console.log(`${view}: captured (docHeight ${probe.docHeight}, canvas ${probe.counts.canvas})`);
    } catch (e) {
      console.log(`${view}: FAILED - ${e.message.split('\n')[0]}`);
    }
  }
  await browser.close();
})();
