// Scroll-trajectory capture: measure motion as a FUNCTION of scrollY, not as
// disconnected frames.
//
// Why this exists: sampling 10 frames 300px apart tells you an element moved,
// not how it moved. A Framer-style scroll transition spans ~200-800px, so at
// 300px spacing a whole transition can fall between two samples. Scroll is a
// controlled independent variable (unlike wall-clock phase, F21), so the motion
// IS a reproducible function of scrollY and can be sampled as densely as we like.
//
// Two decoupled sampling rates:
//   - element STATE  : cheap (rect + computed style) -> sample densely (default 25px)
//   - SCREENSHOTS    : expensive -> left to the existing sweep tooling
//
// Element identity is content-derived, not positional, so lazy-mounted elements
// can be joined into one trajectory across the whole scrub (the existing
// sweep-log keys on NodeList index, which shifts as scenes mount).
//
// Usage: node scroll-trajectory.js <url-or-file> <out.json> [stepPx] [maxY] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outPath, stepArg, maxArg, settleArg] = process.argv;
if (!target || !outPath) {
  console.error('Usage: node scroll-trajectory.js <url-or-file> <out.json> [stepPx] [maxY] [settleMs]');
  process.exit(1);
}
const STEP = parseInt(stepArg || '25', 10);
const MAXY = parseInt(maxArg || '2700', 10);
const SETTLE = parseInt(settleArg || '8000', 10);

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });

  // Settle the TIME clock before touching the SCROLL clock, so time-driven
  // effects (count-ups, entrance animations) do not bleed into scroll curves.
  await page.waitForTimeout(SETTLE);
  await page.evaluate(async () => {
    for (const v of document.querySelectorAll('video')) {
      try { v.pause(); v.currentTime = 1.0; } catch (e) {}
    }
    await new Promise((r) => setTimeout(r, 300));
  });

  await page.evaluate(() => {
    // Content-derived stable key so an element keeps its identity across the
    // scrub even when scenes mount late and NodeList indices shift.
    window.__key__ = (el) => {
      const tag = el.tagName.toLowerCase();
      const de = el.getAttribute('data-el');
      if (de) return `data-el:${de}`;
      if (tag === 'video' || tag === 'img') {
        const s = (el.currentSrc || el.src || '').split('/').pop().split('?')[0];
        return `${tag}:${s}`;
      }
      if (tag === 'canvas') return `canvas:${el.width}x${el.height}`;
      const t = (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      return t ? `${tag}:${t}` : null;
    };
    window.__sample__ = () => {
      const out = {};
      const els = document.querySelectorAll('h1,h2,h3,h4,p,span,a,button,li,video,canvas,img,[data-el]');
      for (const el of els) {
        // leaf-ish text nodes only, to avoid double-counting wrappers
        if (!['VIDEO', 'CANVAS', 'IMG'].includes(el.tagName) &&
            el.querySelector('h1,h2,h3,h4,p,span,a,button,li')) continue;
        const k = window.__key__(el);
        if (!k) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 && r.height < 1) continue;
        const s = getComputedStyle(el);
        // viewport coordinates are what the eye sees; document coords are
        // meaningless for pinned/fixed scenes
        let tx = 0, ty = 0, sc = 1, rot = 0;
        const m = s.transform;
        if (m && m !== 'none') {
          const n = m.match(/matrix\(([^)]+)\)/) || m.match(/matrix3d\(([^)]+)\)/);
          if (n) {
            const v = n[1].split(',').map(parseFloat);
            if (v.length === 6) { tx = v[4]; ty = v[5]; sc = Math.hypot(v[0], v[1]); rot = Math.atan2(v[1], v[0]) * 180 / Math.PI; }
            else if (v.length === 16) { tx = v[12]; ty = v[13]; sc = Math.hypot(v[0], v[1]); rot = Math.atan2(v[1], v[0]) * 180 / Math.PI; }
          }
        }
        // effective opacity = product along the ancestor chain: a wrapper
        // fading out leaves the leaf's own computed opacity at 1
        let effOp = 1;
        for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
          const as = getComputedStyle(a);
          effOp *= parseFloat(as.opacity);
          if (as.visibility === 'hidden' || as.display === 'none') { effOp = 0; break; }
        }
        out[k] = {
          x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
          op: +effOp.toFixed(3), ownOp: +parseFloat(s.opacity).toFixed(3),
          tx: +tx.toFixed(1), ty: +ty.toFixed(1), sc: +sc.toFixed(3), rot: +rot.toFixed(1),
          vis: s.visibility,
        };
      }
      return out;
    };
  });

  const ys = [];
  for (let y = 0; y <= MAXY; y += STEP) ys.push(y);
  const traj = {};   // key -> { samples: [...] }
  const seenAt = {}; // key -> [firstY, lastY]

  for (const y of ys) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    // two rAFs so scroll-driven layout/style has settled before reading
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const snap = await page.evaluate(() => window.__sample__());
    for (const [k, v] of Object.entries(snap)) {
      (traj[k] = traj[k] || { samples: [] }).samples.push({ scrollY: y, ...v });
      if (!seenAt[k]) seenAt[k] = [y, y]; else seenAt[k][1] = y;
    }
  }

  const out = {
    url, stepPx: STEP, maxY: MAXY, settleMs: SETTLE,
    sampleCount: ys.length,
    elements: Object.fromEntries(Object.entries(traj).map(([k, v]) => [k, {
      mountY: seenAt[k][0], unmountY: seenAt[k][1],
      nSamples: v.samples.length, samples: v.samples,
    }])),
  };
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(`elemen terlacak: ${Object.keys(traj).length}, sampel per elemen: ≤${ys.length}, step ${STEP}px`);
  await browser.close();
})();
