// REAL-02 recon: inventory alethia.earth structure, motion elements, fonts.
// Usage: node recon-alethia.js <outdir>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , outdir] = process.argv;
if (!outdir) {
  console.error('Usage: node recon-alethia.js <outdir>');
  process.exit(1);
}
fs.mkdirSync(outdir, { recursive: true });

const URL = 'https://www.alethia.earth/';

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome-stable',
    headless: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(6000);

  const probe = await page.evaluate(() => {
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return {
        x: Math.round(r.x + window.scrollX),
        y: Math.round(r.y + window.scrollY),
        w: Math.round(r.width),
        h: Math.round(r.height),
      };
    };
    const fonts = new Set();
    for (const f of document.fonts) fonts.add(`${f.family} ${f.weight} (${f.status})`);

    const appear = [...document.querySelectorAll('[data-framer-appear-id]')].map((el) => ({
      id: el.getAttribute('data-framer-appear-id'),
      tag: el.tagName,
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 100),
      box: box(el),
    }));

    const videos = [...document.querySelectorAll('video')].map((el) => ({
      src: (el.currentSrc || el.src || '').slice(0, 140),
      autoplay: el.autoplay,
      loop: el.loop,
      muted: el.muted,
      duration: el.duration,
      box: box(el),
    }));

    const canvases = [...document.querySelectorAll('canvas')].map((el) => ({
      box: box(el),
      cls: el.className,
    }));

    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5')].map((el) => ({
      tag: el.tagName,
      text: (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 120),
      y: Math.round(el.getBoundingClientRect().y + window.scrollY),
    }));

    return {
      title: document.title,
      url: location.href,
      docHeight: document.documentElement.scrollHeight,
      loadedFonts: [...fonts],
      body: (() => {
        const s = getComputedStyle(document.body);
        return { backgroundColor: s.backgroundColor, color: s.color, fontFamily: s.fontFamily };
      })(),
      counts: {
        appear: appear.length,
        videos: videos.length,
        canvases: canvases.length,
        svgs: document.querySelectorAll('svg').length,
        sections: document.querySelectorAll('section').length,
        images: document.images.length,
      },
      appear,
      videos,
      canvases,
      headings,
    };
  });

  await page.screenshot({ path: path.join(outdir, 'viewport-1440x900.png') });
  fs.writeFileSync(path.join(outdir, 'recon-probe.json'), JSON.stringify(probe, null, 2));
  console.log('docHeight:', probe.docHeight);
  console.log('counts:', JSON.stringify(probe.counts));
  console.log('headings:', probe.headings.length, '| appear:', probe.appear.length, '| videos:', probe.videos.length, '| canvases:', probe.canvases.length);
  await browser.close();
})();
