// SCROLL-EYES-HERO: SPEC-v5 extraction that is BLIND TO THE SITE.
//
// scroll-eyes.js v1 carries 13 hardcoded text anchors taken from alethia.earth.
// Pointed at pachama or watershed it measures site A with site B's dictionary.
// This variant drops anchors entirely: elements are picked by role + geometry,
// identified by a stable key derived from their own label, and scoped to the
// hero band (anything intersecting [0,900) at scrollY=0).
//
// It also tracks what v1 could not see: media (img/video/svg/canvas/bg-image)
// and transform-carrying wrappers with no text of their own. In all three
// reference sites the hero's motion is carried by exactly those.
//
// Two probes run on EVERY execution, because in the motion domain not
// everything that moves is moved by scroll:
//   hold   -- 3 samples at scrollY=0 without scrolling  -> time-driven motion
//   return -- scroll back to 0 at the end and resample  -> one-shot entrances
// Both land in hold.json. Elements that move during hold are NOT scroll-driven
// and must be excluded from rule derivation.
//
// Fit maths (linfit / pwfit / decomposition) is copied unchanged from
// scroll-eyes.js so SPEC-v5 stays comparable across both tools.
//
// Usage: node scroll-eyes-hero.js <urlOrPath> <outdir> [--step 50] [--max 2000]
//                                 [--settle 900] [--band 900] [--cap 40]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const argv = process.argv.slice(2);
const [target, outdir] = argv.filter((a) => !a.startsWith('--'));
const flag = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 ? parseFloat(argv[i + 1]) : d;
};
if (!target || !outdir) {
  console.error('Usage: node scroll-eyes-hero.js <urlOrPath> <outdir> [--step 50] [--max 2000] [--settle 900] [--band 900] [--cap 40]');
  process.exit(1);
}
const STEP = flag('step', 50);
const MAXY = flag('max', 2000);
const SETTLE = flag('settle', target.startsWith('http') ? 900 : 400);
const BAND = flag('band', 900);
const CAP = flag('cap', 40);
fs.mkdirSync(outdir, { recursive: true });

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = target.startsWith('http') ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(6000);

  // Instant scrolling only. Does not touch the scroll->transform mapping; it
  // removes smooth-scroll lag that would otherwise be read as a control signal.
  await page.addStyleTag({ content: 'html,body{scroll-behavior:auto !important}' });

  // Carrier probe. An element whose transform is scroll-driven is at IDENTITY at
  // scrollY = 0 by construction, so scanning only at rest never selects it --
  // and those are exactly the elements that break M1/M2. Caught by the negative
  // control: a push-in panel drove its whole subtree and was never tracked.
  // Scroll once, mark whatever is transformed there, come back, then select.
  //
  // The probe RELOADS afterwards instead of scrolling back. Scrolling back is not
  // a return: alethia leaves 12 elements in a different state after a round trip
  // (hysteresis, max 74px), so a probe that scrolled back would have selected the
  // hero corpus from a page already knocked out of its initial state. Carriers
  // are carried across the reload as DOM paths, and the resolve rate is reported.
  await page.evaluate(() => window.scrollTo(0, 300));
  await page.waitForTimeout(SETTLE);
  const carrierPaths = await page.evaluate(() => {
    const pathOf = (el) => {
      const parts = [];
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        const p = n.parentElement;
        if (!p) return null;
        parts.unshift(`${n.tagName.toLowerCase()}:nth-child(${[...p.children].indexOf(n) + 1})`);
      }
      return 'body>' + parts.join('>');
    };
    const out = [];
    for (const el of document.querySelectorAll('body *')) {
      const t = getComputedStyle(el).transform;
      if (t && t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)') { const p = pathOf(el); if (p) out.push(p); }
    }
    return out;
  });

  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(6000);
  await page.addStyleTag({ content: 'html,body{scroll-behavior:auto !important}' });
  const carriersResolved = await page.evaluate((paths) => {
    let n = 0;
    for (const p of paths) {
      let el = null;
      try { el = document.querySelector(p); } catch { el = null; }
      if (el) { el.setAttribute('data-eyes-carrier', '1'); n++; }
    }
    return n;
  }, carrierPaths);

  const meta = await page.evaluate(({ band, cap }) => {
    const norm = (s) =>
      (s || '').normalize('NFKC').toLowerCase().replace(/['’‘]/g, "'").replace(/\s+/g, ' ').trim();
    const slug = (s) =>
      norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'x';
    const base = (u) => {
      const m = /url\(["']?(.*?)["']?\)/.exec(u) || [];
      const s = (m[1] || u || '').split('?')[0].split('/').pop() || '';
      return s.slice(0, 28);
    };
    const isIdentity = (t) => !t || t === 'none' || t === 'matrix(1, 0, 0, 1, 0, 0)';

    const cands = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) continue;
      if (r.top >= band || r.bottom <= 0) continue; // hero band at scrollY = 0
      const s = getComputedStyle(el);
      if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) <= 0.05) continue;

      const tag = el.tagName.toLowerCase();
      const txt = (el.textContent || '').trim();
      const area = r.width * r.height;
      let role = null, label = '';
      if (['img', 'video', 'canvas', 'svg', 'picture'].includes(tag)) {
        role = 'media';
        label = tag + '-' + base(el.getAttribute('src') || el.getAttribute('data-src') || el.getAttribute('alt') || '');
      } else if (s.backgroundImage && s.backgroundImage !== 'none' && area >= 2500) {
        role = 'media';
        label = 'bg-' + base(s.backgroundImage);
      } else if (el.children.length === 0 && txt.length > 2) {
        role = 'text';
        label = txt;
      } else if (!isIdentity(s.transform) || el.hasAttribute('data-eyes-carrier')) {
        role = 'carrier';
        label = tag + '-' + slug(txt).slice(0, 12);
      }
      if (!role) continue;

      cands.push({
        el, role, area,
        label: norm(label).slice(0, 40),
        rect0: [r.x, r.y, r.width, r.height],
        fontPx: parseFloat(s.fontSize) || null,
        pos: s.position,
        tag,
      });
    }

    // text first (semantic anchors), then media and carriers by area.
    const order = { text: 0, media: 1, carrier: 2 };
    cands.sort((a, b) => order[a.role] - order[b.role] || b.area - a.area);

    const iou = (A, B) => {
      const x0 = Math.max(A[0], B[0]), y0 = Math.max(A[1], B[1]);
      const x1 = Math.min(A[0] + A[2], B[0] + B[2]), y1 = Math.min(A[1] + A[3], B[1] + B[3]);
      const i = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
      return i / (A[2] * A[3] + B[2] * B[3] - i);
    };

    const kept = [], used = new Map();
    for (const c of cands) {
      if (kept.length >= cap) break;
      if (kept.some((k) => k.role === c.role && iou(k.rect0, c.rect0) > 0.9)) continue;
      // data-el wins when the page declares it (testbed, our own artifacts).
      let id = c.el.getAttribute('data-el') || c.role[0] + '-' + slug(c.label);
      const n = (used.get(id) || 0) + 1;
      used.set(id, n);
      if (n > 1) id += '-' + n;
      c.id = id;
      kept.push(c);
    }

    kept.forEach((c, i) => c.el.setAttribute('data-eyes', String(i)));
    const maxScrollDoc = document.documentElement.scrollHeight - 900;
    return {
      maxScrollDoc,
      docHeight: document.documentElement.scrollHeight,
      tracked: kept.map((c, i) => ({
        i, id: c.id, role: c.role, tag: c.tag, pos: c.pos,
        label: c.label, rect0: c.rect0.map((v) => Math.round(v * 100) / 100), fontPx: c.fontPx,
      })),
      candidates: cands.length,
    };
  }, { band: BAND, cap: CAP });

  // EFFECTIVE opacity, not the element's own. alethia fades whole scenes by
  // animating a wrapper: every child keeps `opacity: 1` while nothing of it is
  // painted. Reading `s.opacity` per element makes the tool blind to exactly
  // the fade choreography it exists to measure -- and lets scene-2 elements,
  // invisible at scrollY=0, enter the hero corpus. Probe on alethia: 13 of 42
  // band candidates sit at effective opacity 0 while reporting own-opacity 1.
  const dump = async () =>
    page.evaluate(() => {
      const out = [];
      document.querySelectorAll('[data-eyes]').forEach((el) => {
        const i = parseInt(el.getAttribute('data-eyes'));
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        const m = new DOMMatrixReadOnly(s.transform);
        const o = s.transformOrigin.split(' ').map(parseFloat);
        let eop = 1;
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
          const cs = getComputedStyle(n);
          eop *= parseFloat(cs.opacity);
          if (cs.visibility === 'hidden' || cs.display === 'none') { eop = 0; break; }
        }
        out.push({
          i, x: r.x, vy: r.y, w: r.width, h: r.height,
          op: +eop.toFixed(4), ownOp: parseFloat(s.opacity),
          cv: el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }),
          a: m.a, b: m.b, e: m.e, f: m.f, ox: o[0], oy: o[1],
        });
      });
      return out;
    });

  // --- probe 1: static hold. No scrolling at all. --------------------------
  const holdSamples = [];
  for (let k = 0; k < 3; k++) {
    if (k) await page.waitForTimeout(SETTLE);
    holdSamples.push(await dump());
  }

  // --- sweep ---------------------------------------------------------------
  const maxScroll = Math.min(meta.maxScrollDoc, MAXY);
  const series = {};
  for (const t of meta.tracked) series[t.id] = { pos: t.pos, role: t.role, label: t.label, samples: [] };

  for (let y = 0; y <= maxScroll; y += STEP) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(SETTLE);
    const d = await dump();
    const byI = new Map(d.map((s) => [s.i, s]));
    for (const t of meta.tracked) {
      const s = byI.get(t.i);
      if (s && s.w > 0) series[t.id].samples.push({ y, ...s });
    }
  }

  // --- probe 2: return to zero --------------------------------------------
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(SETTLE * 2);
  const backSample = await dump();

  const dmax = (A, B, f) => {
    const mb = new Map(B.map((s) => [s.i, s]));
    let out = 0;
    for (const a of A) { const b = mb.get(a.i); if (b) out = Math.max(out, Math.abs(f(a) - f(b))); }
    return out;
  };
  const perEl = (A, B) => {
    const mb = new Map(B.map((s) => [s.i, s]));
    const rows = [];
    for (const a of A) {
      const b = mb.get(a.i); if (!b) continue;
      const t = meta.tracked[a.i];
      const dy = Math.abs((a.vy + a.h / 2) - (b.vy + b.h / 2));
      const dx = Math.abs((a.x + a.w / 2) - (b.x + b.w / 2));
      const dop = Math.abs(a.op - b.op);
      const dsc = Math.abs(Math.hypot(a.a, a.b) - Math.hypot(b.a, b.b));
      if (dy > 0.5 || dx > 0.5 || dop > 0.01 || dsc > 0.002)
        rows.push({ id: t.id, role: t.role, dy: +dy.toFixed(2), dx: +dx.toFixed(2), dop: +dop.toFixed(3), dscale: +dsc.toFixed(4) });
    }
    return rows;
  };

  const hold = {
    target, step: STEP, settleMs: SETTLE, maxScroll,
    holdFloor: {
      dyPx: Math.max(dmax(holdSamples[0], holdSamples[1], (s) => s.vy + s.h / 2), dmax(holdSamples[1], holdSamples[2], (s) => s.vy + s.h / 2)),
      dxPx: Math.max(dmax(holdSamples[0], holdSamples[1], (s) => s.x + s.w / 2), dmax(holdSamples[1], holdSamples[2], (s) => s.x + s.w / 2)),
      dOpacity: Math.max(dmax(holdSamples[0], holdSamples[1], (s) => s.op), dmax(holdSamples[1], holdSamples[2], (s) => s.op)),
      dScale: Math.max(dmax(holdSamples[0], holdSamples[1], (s) => Math.hypot(s.a, s.b)), dmax(holdSamples[1], holdSamples[2], (s) => Math.hypot(s.a, s.b))),
    },
    // CONSECUTIVE pairs, not first-vs-last. An element that loops -- out and
    // back within the hold window -- returns to where it started, so first-vs-last
    // sees nothing. Caught on alethia: holdFloor.dyPx read 113.79 while the
    // first-vs-last list flagged no element moving at all.
    timeDriven: (() => {
      const m = new Map();
      for (const r of [...perEl(holdSamples[0], holdSamples[1]), ...perEl(holdSamples[1], holdSamples[2])]) {
        const p = m.get(r.id);
        if (!p) m.set(r.id, r);
        else for (const k of ['dy', 'dx', 'dop', 'dscale']) p[k] = Math.max(p[k], r[k]);
      }
      return [...m.values()];
    })(),
    hysteresis: perEl(holdSamples[2], backSample),
    holdSamples,
  };
  fs.writeFileSync(path.join(outdir, 'hold.json'), JSON.stringify(hold, null, 2));
  fs.writeFileSync(path.join(outdir, 'series.json'), JSON.stringify(series, null, 2));

  // --- fit (verbatim from scroll-eyes.js) ----------------------------------
  const linfit = (xs, ys) => {
    const n = xs.length;
    if (n < 2) return { m: 0, c: ys[0] || 0, maxres: 0, sse: 0 };
    const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0;
    for (let k = 0; k < n; k++) { sxy += (xs[k] - mx) * (ys[k] - my); sxx += (xs[k] - mx) ** 2; }
    const m = sxx ? sxy / sxx : 0, c = my - m * mx;
    let maxres = 0, sse = 0;
    for (let k = 0; k < n; k++) { const r = ys[k] - (m * xs[k] + c); maxres = Math.max(maxres, Math.abs(r)); sse += r * r; }
    return { m, c, maxres, sse };
  };
  const pwfit = (xs, ys, tol, depth = 0) => {
    const f = linfit(xs, ys);
    if (f.maxres <= tol || xs.length < 5 || depth >= 2) return [{ y0: xs[0], y1: xs[xs.length - 1], m: f.m, res: f.maxres }];
    let best = null;
    for (let i = 1; i < xs.length - 1; i++) {
      const A = linfit(xs.slice(0, i + 1), ys.slice(0, i + 1));
      const B = linfit(xs.slice(i), ys.slice(i));
      const tot = A.sse + B.sse;
      if (!best || tot < best.tot) best = { i, tot };
    }
    if (best.tot >= f.sse * 0.9) return [{ y0: xs[0], y1: xs[xs.length - 1], m: f.m, res: f.maxres }];
    const i = best.i;
    const merged = [
      ...pwfit(xs.slice(0, i + 1), ys.slice(0, i + 1), tol, depth + 1),
      ...pwfit(xs.slice(i), ys.slice(i), tol, depth + 1),
    ];
    // MERGE, changed from scroll-eyes.js v1 (see MOTION-RULES-01/protocol.md §5b).
    // v1 merged neighbours when |m1-m2| <= 1e-9. getComputedStyle quantises
    // opacity to 6 decimals, so two halves of ONE straight ramp came back
    // 7.4e-9 apart and stayed split: the fade ramp 300->600 was reported as
    // 300->550 + 550->600 and read as a breakpoint at 550 that does not exist.
    // The epsilon sat below the measurement's own quantisation floor.
    // Criterion now: merge if the REFIT of the union still fits within the
    // channel tolerance -- the same test pwfit uses to accept a fit at all.
    const out = [];
    for (const s of merged) {
      const p = out[out.length - 1];
      if (p) {
        const i0 = xs.indexOf(p.y0), i1 = xs.indexOf(s.y1);
        const u = linfit(xs.slice(i0, i1 + 1), ys.slice(i0, i1 + 1));
        if (i0 >= 0 && i1 >= 0 && u.maxres <= tol) { p.y1 = s.y1; p.m = u.m; p.res = u.maxres; continue; }
      }
      out.push({ ...s });
    }
    return out;
  };
  const r2 = (v) => Math.round(v * 100) / 100;

  const timeDrivenIds = new Set(hold.timeDriven.map((r) => r.id));
  const spec = { target, step: STEP, band: BAND, maxScroll, carrierProbe: { found: carrierPaths.length, resolved: carriersResolved }, elements: [] };
  for (const t of meta.tracked) {
    const S = series[t.id].samples;
    if (S.length < 5) continue;
    const xs = S.map((s) => s.y);
    const ch = {
      cx: S.map((s) => s.x + s.w / 2),
      cy: S.map((s) => s.vy + s.h / 2),
      scale: S.map((s) => Math.hypot(s.a, s.b)),
      // EFFECTIVE scale from the box itself. `hypot(a,b)` reads the element's own
      // matrix only, so a push-in applied to an ancestor is invisible to it --
      // the same shape of blindness as own-opacity vs effective opacity (F138).
      // SCROLL-EYES-01 2 already named `w/w0` as the cross-check; it was never
      // wired up. The negative control is what made that cost visible.
      wscale: S.map((s) => (S[0].w ? s.w / S[0].w : 1)),
      rot: S.map((s) => (Math.atan2(s.b, s.a) * 180) / Math.PI),
      op: S.map((s) => s.op),
    };
    const seg = {
      cx: pwfit(xs, ch.cx, 2), cy: pwfit(xs, ch.cy, 2),
      scale: pwfit(xs, ch.scale, 0.01), wscale: pwfit(xs, ch.wscale, 0.01),
      rot: pwfit(xs, ch.rot, 0.5), op: pwfit(xs, ch.op, 0.05),
    };
    const cls = new Set();
    const isPinned = t.pos === 'fixed' && Math.abs(seg.cy[0].m) < 0.05;
    if (isPinned) cls.add('pinned');
    for (const s of seg.cy) {
      if (Math.abs(s.m + 1) < 0.05) cls.add('flow');
      else if (Math.abs(s.m) < 0.05) { if (!isPinned) cls.add('static-in-scene'); }
      else cls.add('parallax');
    }
    if (seg.op.some((s) => Math.abs(s.m) > 0.001)) cls.add('fade');
    if (seg.scale.some((s) => Math.abs(s.m) > 0.0002)) cls.add('scale');
    if (seg.rot.some((s) => Math.abs(s.m) > 0.002)) cls.add('rotate');

    // Hero membership is decided HERE, not by the band filter, and is reported
    // as a field so the analysis can see what was excluded and why. An element
    // that is unpainted at scrollY=0 but fades in while the hero is still on
    // screen is hero choreography; one that only appears later is scene 2.
    const vis0 = S[0].cv && S[0].op > 0.05;
    const firstVis = S.find((s) => s.cv && s.op > 0.05);

    spec.elements.push({
      id: t.id, mode: 'dom', role: t.role, tag: t.tag, pos: t.pos,
      label: t.label, rect0: t.rect0, fontPx: t.fontPx,
      visible0: vis0,
      firstVisibleY: firstVis ? firstVis.y : null,
      heroMember: vis0 || (firstVis != null && firstVis.y < 450),
      timeDriven: timeDrivenIds.has(t.id),
      originPx: [r2(S[0].ox), r2(S[0].oy)],
      class: [...cls],
      seg: {
        cy: seg.cy.map((s) => ({ y0: s.y0, y1: s.y1, slope: r2(s.m), res: r2(s.res) })),
        cx: seg.cx.map((s) => ({ y0: s.y0, y1: s.y1, slope: r2(s.m), res: r2(s.res) })),
        scale: seg.scale.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(5), res: r2(s.res * 100) / 100 })),
        wscale: seg.wscale.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(5), res: r2(s.res * 100) / 100 })),
        rot: seg.rot.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(4), res: r2(s.res) })),
        op: seg.op.map((s) => ({ y0: s.y0, y1: s.y1, slope: +s.m.toFixed(4), res: r2(s.res) })),
      },
    });
  }
  fs.writeFileSync(path.join(outdir, 'spec-v5.json'), JSON.stringify(spec, null, 2));
  console.log(
    `carriers ${carriersResolved}/${carrierPaths.length} | candidates ${meta.candidates} | tracked ${meta.tracked.length} | spec ${spec.elements.length}` +
    ` | maxScroll ${maxScroll} | hold dy ${hold.holdFloor.dyPx.toFixed(2)}px dop ${hold.holdFloor.dOpacity.toFixed(3)}` +
    ` | time-driven ${hold.timeDriven.length} | hysteresis ${hold.hysteresis.length}`
  );
  await browser.close();
})();
