// REAL-02 freeze: deterministic scroll sweep of alethia.earth scope region.
// Videos paused at fixed timestamps; per-frame element state dump (opacity/transform).
// Usage: node sweep-alethia.js <outdir>   (writes frames/, sweep-log.json, probe.json)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , outdir] = process.argv;
if (!outdir) {
  console.error('Usage: node sweep-alethia.js <outdir>');
  process.exit(1);
}
fs.mkdirSync(path.join(outdir, 'frames'), { recursive: true });

const URL = 'https://www.alethia.earth/';
const SWEEP_Y = [0, 300, 600, 900, 1200, 1500, 1800, 2100, 2400, 2700];
const SCOPE_MAX_Y = 3200;
const VIDEO_FREEZE_T = 1.0;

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

  const freezeVideos = () =>
    page.evaluate((t) => {
      const out = [];
      document.querySelectorAll('video').forEach((v) => {
        v.pause();
        try {
          v.currentTime = Math.min(t, (v.duration || t) - 0.05);
        } catch (e) {}
        out.push({ src: (v.currentSrc || '').slice(-40), t: v.currentTime, paused: v.paused });
      });
      return out;
    }, VIDEO_FREEZE_T);

  await freezeVideos();
  await page.waitForTimeout(500);

  const probe = await page.evaluate((scope) => {
    const els = [];
    const all = document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,a,button,span,div,img,video,canvas,svg,li');
    let idx = 0;
    for (const el of all) {
      const r = el.getBoundingClientRect();
      const top = r.y + window.scrollY;
      const keep = top <= scope && r.width >= 2 && r.height >= 2;
      if (keep) {
        const directText = [...el.childNodes]
          .filter((n) => n.nodeType === 3 && n.textContent.trim().length > 0)
          .map((n) => n.textContent.trim())
          .join(' ');
        const s = getComputedStyle(el);
        els.push({
          idx,
          tag: el.tagName,
          text: (directText || '').slice(0, 80),
          pos: s.position,
          y: Math.round(top),
          x: Math.round(r.x),
          w: Math.round(r.width),
          h: Math.round(r.height),
        });
      }
      idx++;
    }
    const fixed = [...document.querySelectorAll('*')]
      .filter((el) => getComputedStyle(el).position === 'fixed')
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { tag: el.tagName, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
      });
    return { docHeight: document.documentElement.scrollHeight, els, fixed };
  }, SCOPE_MAX_Y);

  const sweepLog = { url: URL, sweepY: SWEEP_Y, videoFreezeT: VIDEO_FREEZE_T, frames: [] };

  for (const y of SWEEP_Y) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(1600);
    const videos = await freezeVideos();
    await page.waitForTimeout(200);

    const states = await page.evaluate(() => {
      const out = [];
      const all = document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,a,button,span,div,img,video,canvas,svg,li');
      let idx = 0;
      for (const el of all) {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        const vr = r.width >= 2 && r.height >= 2 && r.y + r.height > 0 && r.y < window.innerHeight;
        if (vr) {
          out.push({
            idx,
            op: s.opacity,
            vis: s.visibility,
            tf: s.transform === 'none' ? null : s.transform,
            vy: Math.round(r.y),
          });
        }
        idx++;
      }
      return { scrollY: window.scrollY, states: out };
    });

    const frame = `frames/y${String(y).padStart(4, '0')}.png`;
    await page.screenshot({ path: path.join(outdir, frame) });
    sweepLog.frames.push({ y, frame, actualScrollY: states.scrollY, videos, nVisible: states.states.length, states: states.states });
    console.log(`y=${y} actual=${states.scrollY} visible=${states.states.length}`);
  }

  fs.writeFileSync(path.join(outdir, 'sweep-log.json'), JSON.stringify(sweepLog, null, 2));
  fs.writeFileSync(path.join(outdir, 'probe.json'), JSON.stringify(probe, null, 2));
  console.log('done. els in scope:', probe.els.length, '| fixed layers:', probe.fixed.length, '| docHeight:', probe.docHeight);
  await browser.close();
})();
