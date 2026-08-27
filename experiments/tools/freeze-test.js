// Test: deterministic video freeze via seeked-event wait. Two captures in one session.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outdir = process.argv[2] || '/tmp/opencode/freeze-test';
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto('https://www.alethia.earth/', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(6000);

  const freeze = () =>
    page.evaluate(async (t) => {
      const vids = [...document.querySelectorAll('video')];
      await Promise.all(
        vids.map(
          (v) =>
            new Promise((res) => {
              const done = () => res(v.currentTime);
              const to = setTimeout(done, 3000);
              v.addEventListener('seeked', () => { clearTimeout(to); done(); }, { once: true });
              v.pause();
              try { v.currentTime = Math.min(t, (v.duration || t) - 0.05); } catch (e) { clearTimeout(to); done(); }
            })
        )
      );
      return vids.map((v) => ({ src: (v.currentSrc || '').slice(-30), t: v.currentTime, paused: v.paused, ready: v.readyState }));
    }, 1.0);

  for (const rep of ['a', 'b']) {
    const st = await freeze();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(outdir, `hero-${rep}.png`) });
    console.log(rep, JSON.stringify(st.slice(0, 4)));
    await page.waitForTimeout(2000);
  }
  await browser.close();
})();
