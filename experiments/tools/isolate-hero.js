// Isolate the nondeterminism source in the hero: videos vs canvas vs other.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outdir = '/tmp/opencode/isolate';
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('https://www.alethia.earth/', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(6000);

  const freeze = () =>
    page.evaluate(async () => {
      for (const v of document.querySelectorAll('video')) {
        v.pause();
        try {
          await new Promise((res) => {
            const to = setTimeout(res, 2000);
            v.addEventListener('seeked', () => { clearTimeout(to); res(); }, { once: true });
            v.currentTime = 1.0;
          });
        } catch (e) {}
      }
    });

  const pair = async (name) => {
    await freeze();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outdir, `${name}-1.png`) });
    await page.waitForTimeout(1500);
    await freeze();
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(outdir, `${name}-2.png`) });
  };

  await pair('baseline');
  await page.evaluate(() => document.querySelectorAll('video').forEach((v) => (v.style.visibility = 'hidden')));
  await page.waitForTimeout(500);
  await pair('no-video');
  await page.evaluate(() => {
    document.querySelectorAll('video').forEach((v) => (v.style.visibility = ''));
    document.querySelectorAll('canvas').forEach((c) => (c.style.visibility = 'hidden'));
  });
  await page.waitForTimeout(500);
  await pair('no-canvas');
  await page.evaluate(() => {
    document.querySelectorAll('canvas').forEach((c) => (c.style.visibility = ''));
    const s = document.createElement('style');
    s.textContent = '*,*::before,*::after{animation-play-state:paused!important;transition:none!important}';
    document.head.appendChild(s);
  });
  await page.waitForTimeout(500);
  await pair('css-frozen');
  await browser.close();
  console.log('done');
})();
