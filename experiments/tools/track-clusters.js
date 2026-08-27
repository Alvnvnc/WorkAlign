// Track moving ink clusters across a captured trajectory and fit motion
// parameters per phase:
//   idle    -> per-axis sinusoid (amplitude, period, phase, residual RMS)
//   pointer -> displacement gain vs pointer offset from the neutral point
//   scroll  -> cy slope vs scrollY; parallax ratio = slope + 1
// PNG decode via ImageMagick (`convert` -> gray PGM). No npm deps.
// Usage: node track-clusters.js <trajectory-dir> [--min-area 800] [--max-jump 250]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const args = process.argv.slice(2);
const dir = args[0];
if (!dir) {
  console.error('Usage: node track-clusters.js <trajectory-dir> [--min-area N] [--max-jump N]');
  process.exit(1);
}
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? +args[i + 1] : dflt;
};
const MIN_AREA = opt('--min-area', 800);
const MAX_JUMP = opt('--max-jump', 120); // around predicted position (scroll-compensated)
const INK = 245; // gray < INK counts as ink

// ---------- PNG -> gray pixels (via ImageMagick PGM) ----------
function readGray(pngPath) {
  const buf = execFileSync('magick', [pngPath, '-colorspace', 'Gray', '-depth', '8', 'pgm:-'],
    { maxBuffer: 64 * 1024 * 1024 });
  let p = 0;
  const token = () => {
    while (p < buf.length && (buf[p] <= 32 || buf[p] === 35)) {
      if (buf[p] === 35) while (p < buf.length && buf[p] !== 10) p++; // comment
      else p++;
    }
    let s = p;
    while (p < buf.length && buf[p] > 32) p++;
    return buf.slice(s, p).toString('ascii');
  };
  if (token() !== 'P5') throw new Error('not a PGM: ' + pngPath);
  const w = +token(), h = +token(), max = +token();
  p++; // single whitespace after maxval
  if (max !== 255) throw new Error('unexpected maxval ' + max);
  return { w, h, px: buf.slice(p, p + w * h) };
}

// ---------- connected components (4-conn BFS) ----------
function components(img) {
  const { w, h, px } = img;
  const labels = new Int32Array(w * h);
  const out = [];
  const stack = [];
  let nextLabel = 0;
  for (let i = 0; i < w * h; i++) {
    if (px[i] >= INK || labels[i]) continue;
    nextLabel++;
    let sx = 0, sy = 0, n = 0, minX = w, minY = h, maxX = 0, maxY = 0;
    stack.length = 0;
    stack.push(i);
    labels[i] = nextLabel;
    while (stack.length) {
      const j = stack.pop();
      const x = j % w, y = (j / w) | 0;
      sx += x; sy += y; n++;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
      if (x > 0 && px[j - 1] < INK && !labels[j - 1]) { labels[j - 1] = nextLabel; stack.push(j - 1); }
      if (x < w - 1 && px[j + 1] < INK && !labels[j + 1]) { labels[j + 1] = nextLabel; stack.push(j + 1); }
      if (y > 0 && px[j - w] < INK && !labels[j - w]) { labels[j - w] = nextLabel; stack.push(j - w); }
      if (y < h - 1 && px[j + w] < INK && !labels[j + w]) { labels[j + w] = nextLabel; stack.push(j + w); }
    }
    const cw = maxX - minX + 1, ch = maxY - minY + 1;
    if (n < MIN_AREA || cw < 8 || ch < 8) continue;
    out.push({
      cx: sx / n, cy: sy / n, x: minX, y: minY, w: cw, h: ch, area: n,
      clipped: minX === 0 || minY === 0 || maxX === w - 1 || maxY === h - 1,
    });
  }
  return out;
}

// ---------- least squares: y = a*sin(wt) + b*cos(wt) + c ----------
function solve3(M, v) {
  const a = M.map((r, i) => [...r, v[i]]);
  for (let col = 0; col < 3; col++) {
    let piv = col;
    for (let r = col + 1; r < 3; r++) if (Math.abs(a[r][col]) > Math.abs(a[piv][col])) piv = r;
    [a[col], a[piv]] = [a[piv], a[col]];
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const f = a[r][col] / a[col][col];
      for (let c = col; c < 4; c++) a[r][c] -= f * a[col][c];
    }
  }
  return [0, 1, 2].map((i) => a[i][3] / a[i][i]);
}

function fitSinusoid(series) { // series: [[tMs, value], ...]
  let best = null;
  for (let T = 2000; T <= 9000; T += 25) {
    const w = (2 * Math.PI) / T;
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const v = [0, 0, 0];
    for (const [t, y] of series) {
      const row = [Math.sin(w * t), Math.cos(w * t), 1];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) M[r][c] += row[r] * row[c];
        v[r] += row[r] * y;
      }
    }
    let sol;
    try { sol = solve3(M, v); } catch { continue; }
    let sse = 0;
    for (const [t, y] of series) {
      const e = y - (sol[0] * Math.sin(w * t) + sol[1] * Math.cos(w * t) + sol[2]);
      sse += e * e;
    }
    const rms = Math.sqrt(sse / series.length);
    if (!best || rms < best.rms) {
      best = {
        rms: +rms.toFixed(2), periodMs: T,
        amp: +Math.hypot(sol[0], sol[1]).toFixed(2),
        phase: +((Math.atan2(sol[1], sol[0]) + 2 * Math.PI) % (2 * Math.PI)).toFixed(3),
        mean: +sol[2].toFixed(1),
      };
    }
  }
  return best;
}

// ---------- main ----------
const log = JSON.parse(fs.readFileSync(path.join(dir, 'trajectory-log.json'), 'utf8'));
const kindOf = {};
for (const ph of log.script.phases) kindOf[ph.name] = ph.type || ph.name;
const phases = {};
for (const f of log.frames) (phases[f.phase] ||= []).push(f);

const manifest = { dir, minArea: MIN_AREA, maxJump: MAX_JUMP, phases: {} };

for (const [phaseName, frames] of Object.entries(phases)) {
  // detect components per frame
  const perFrame = frames.map((f) => ({
    log: f,
    comps: components(readGray(path.join(dir, f.file))),
  }));

  // temporal chaining with motion prediction; tracks may spawn mid-phase
  // (elements entering view). Scroll phase: document elements are predicted
  // to shift by -dScroll; fixed elements by 0. Both hypotheses are scored
  // and the nearest valid candidate wins (global greedy by distance).
  const tracks = [];
  for (let k = 0; k < perFrame.length; k++) {
    const { log: fl, comps } = perFrame[k];
    const used = new Set();
    const dScroll = k > 0 && phaseName === 'scroll' ? fl.scrollY - perFrame[k - 1].log.scrollY : 0;
    const pairs = [];
    for (const tr of tracks.filter((t) => t.lastK === k - 1)) {
      for (let ci = 0; ci < comps.length; ci++) {
        const c = comps[ci];
        for (const dy of [-dScroll, 0]) {
          const d = Math.hypot(c.cx - tr.last.cx, c.cy - (tr.last.cy + dy));
          if (d >= MAX_JUMP) continue;
          let penalty = 0;
          if (!c.clipped) {
            const ratio = c.area / tr.last.area;
            if (ratio < 0.5 || ratio > 2) penalty = 1e9; // size mismatch: likely a different element
          }
          pairs.push({ d: d + penalty, tr, ci });
        }
      }
    }
    pairs.sort((a, b) => a.d - b.d);
    const matchedTracks = new Set();
    for (const p of pairs) {
      if (used.has(p.ci) || matchedTracks.has(p.tr)) continue;
      used.add(p.ci); matchedTracks.add(p.tr);
      const c = comps[p.ci];
      p.tr.series.push({ k, t: fl.t, ...c });
      p.tr.last = c; p.tr.lastK = k;
    }
    for (let ci = 0; ci < comps.length; ci++) {
      if (used.has(ci)) continue;
      const c = comps[ci];
      tracks.push({ id: `${phaseName}-trk-${tracks.length}`, firstK: k, lastK: k, last: c, series: [{ k, t: fl.t, ...c }] });
    }
  }

  const usable = tracks.filter((tr) => tr.series.length >= 3);
  const out = { tracks: [] };
  const kind = kindOf[phaseName] || phaseName;

  for (const tr of usable) {
    const pts = tr.series.filter((s) => !s.clipped);
    const entry = {
      id: tr.id,
      anchor: { cx: +tr.series[0].cx.toFixed(1), cy: +tr.series[0].cy.toFixed(1), w: tr.series[0].w, h: tr.series[0].h },
      points: tr.series.length,
      clippedPoints: tr.series.length - pts.length,
      series: tr.series.map((s) => [s.t, +s.cx.toFixed(1), +s.cy.toFixed(1)]),
    };

    if (kind === 'idle' && pts.length >= 4) {
      entry.fitX = fitSinusoid(pts.map((s) => [s.t, s.cx]));
      entry.fitY = fitSinusoid(pts.map((s) => [s.t, s.cy]));
      const xs = tr.series.map((s) => s.cx), ys = tr.series.map((s) => s.cy);
      const range = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
      entry.static = range < 2;
    } else if (kind === 'pointer') {
      const neutral = frames.findIndex((f) => f.pointer[0] === 720 && f.pointer[1] === 450);
      const ref = tr.series.find((s) => s.k === neutral);
      if (ref) {
        let sxx = 0, sxy = 0, syy = 0, syx = 0;
        for (const s of tr.series) {
          if (s.k === neutral) continue;
          const dpx = frames[s.k].pointer[0] - 720, dpy = frames[s.k].pointer[1] - 450;
          sxx += dpx * (s.cx - ref.cx); sxy += dpx * dpx;
          syy += dpy * (s.cy - ref.cy); syx += dpy * dpy;
        }
        entry.gainX = +(sxx / sxy).toFixed(4);
        entry.gainY = +(syy / syx).toFixed(4);
      }
    } else if (kind === 'scroll' && pts.length >= 3) {
      const n = pts.length;
      const smx = pts.reduce((a, s) => a + frames[s.k].scrollY, 0) / n;
      const smy = pts.reduce((a, s) => a + s.cy, 0) / n;
      let num = 0, den = 0;
      for (const s of pts) {
        num += (frames[s.k].scrollY - smx) * (s.cy - smy);
        den += (frames[s.k].scrollY - smx) ** 2;
      }
      const slope = num / den;
      entry.slopeY = +slope.toFixed(4);
      entry.ratioY = +(slope + 1).toFixed(4); // document-static element has slope -1
    }
    out.tracks.push(entry);
  }
  manifest.phases[phaseName] = out;
  console.log(`${phaseName}: ${tracks.length} tracks (${usable.length} usable)`);
}

const outPath = path.join(dir, 'motion-manifest.json');
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2));
console.log('saved', outPath);
