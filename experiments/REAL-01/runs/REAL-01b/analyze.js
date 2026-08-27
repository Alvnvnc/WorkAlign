// Connected-component extraction of non-white regions from a PNG.
// Usage: node analyze.js <png> [threshold] [minArea] [yMin] [yMax]
const { execFileSync } = require('child_process');

const src = process.argv[2];
const THRESH = Number(process.argv[3] ?? 250);
const MINAREA = Number(process.argv[4] ?? 200);
const YMIN = Number(process.argv[5] ?? 0);
const YMAX = Number(process.argv[6] ?? 1e9);

// dump as raw RGB
const raw = execFileSync('magick', [src, '-depth', '8', 'RGB:-'], {
  maxBuffer: 1 << 30,
});
const info = execFileSync('magick', ['identify', '-format', '%w %h', src])
  .toString().trim().split(' ').map(Number);
const [W, H] = info;

function px(x, y) {
  const i = (y * W + x) * 3;
  return [raw[i], raw[i + 1], raw[i + 2]];
}
function lum(x, y) {
  const [r, g, b] = px(x, y);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// mask
const mask = new Uint8Array(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++)
    if (lum(x, y) < THRESH) mask[y * W + x] = 1;

// dilate horizontally+vertically by R to glue near-touching parts of one thumbnail
const R = Number(process.env.DILATE ?? 3);
let m2 = new Uint8Array(mask);
if (R > 0) {
  const tmp = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!mask[y * W + x]) continue;
      for (let d = -R; d <= R; d++) {
        const xx = x + d;
        if (xx >= 0 && xx < W) tmp[y * W + xx] = 1;
      }
    }
  m2 = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!tmp[y * W + x]) continue;
      for (let d = -R; d <= R; d++) {
        const yy = y + d;
        if (yy >= 0 && yy < H) m2[yy * W + x] = 1;
      }
    }
}

// BFS components
const seen = new Uint8Array(W * H);
const comps = [];
const stack = new Int32Array(W * H);
for (let y = YMIN; y < Math.min(H, YMAX); y++) {
  for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!m2[i] || seen[i]) continue;
    let sp = 0;
    stack[sp++] = i;
    seen[i] = 1;
    let x0 = x, x1 = x, y0 = y, y1 = y, n = 0;
    while (sp) {
      const j = stack[--sp];
      const jx = j % W, jy = (j / W) | 0;
      n++;
      if (jx < x0) x0 = jx;
      if (jx > x1) x1 = jx;
      if (jy < y0) y0 = jy;
      if (jy > y1) y1 = jy;
      for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const nx = jx + dx, ny = jy + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        if (ny < YMIN || ny >= YMAX) continue;
        const k = ny * W + nx;
        if (m2[k] && !seen[k]) { seen[k] = 1; stack[sp++] = k; }
      }
    }
    if (n >= MINAREA) comps.push({ x0, y0, x1, y1, n });
  }
}

// per-component stats using the ORIGINAL (undilated) pixels in the bbox
for (const c of comps) {
  // shrink bbox by R (dilation padding), then re-tighten on real ink
  let bx0 = Math.max(0, c.x0 + R), bx1 = Math.min(W - 1, c.x1 - R);
  let by0 = Math.max(0, c.y0 + R), by1 = Math.min(H - 1, c.y1 - R);
  let tx0 = 1e9, tx1 = -1, ty0 = 1e9, ty1 = -1;
  for (let y = by0; y <= by1; y++)
    for (let x = bx0; x <= bx1; x++)
      if (mask[y * W + x]) {
        if (x < tx0) tx0 = x; if (x > tx1) tx1 = x;
        if (y < ty0) ty0 = y; if (y > ty1) ty1 = y;
      }
  if (tx1 < 0) { tx0 = bx0; tx1 = bx1; ty0 = by0; ty1 = by1; }
  c.bx = tx0; c.by = ty0; c.bw = tx1 - tx0 + 1; c.bh = ty1 - ty0 + 1;

  // mean color over full bbox (incl. white pixels inside the thumbnail)
  let sr = 0, sg = 0, sb = 0, cnt = 0;
  let inkR = 0, inkG = 0, inkB = 0, inkN = 0;
  for (let y = ty0; y <= ty1; y++)
    for (let x = tx0; x <= tx1; x++) {
      const [r, g, b] = px(x, y);
      sr += r; sg += g; sb += b; cnt++;
      if (lum(x, y) < THRESH) { inkR += r; inkG += g; inkB += b; inkN++; }
    }
  c.mean = [sr / cnt, sg / cnt, sb / cnt].map(v => Math.round(v));
  c.ink = inkN ? [inkR / inkN, inkG / inkN, inkB / inkN].map(v => Math.round(v)) : [255,255,255];
  c.fill = +(inkN / cnt).toFixed(3);
  // corner sample: is the bbox a solid rectangle (photo) or sparse ink (line art)?
  c.corners = [[tx0,ty0],[tx1,ty0],[tx0,ty1],[tx1,ty1]].map(([x,y]) => px(x,y).join(','));
}

comps.sort((a, b) => a.by - b.by || a.bx - b.bx);
console.log(`# ${src}  ${W}x${H}  thresh=${THRESH} dilate=${R} minArea=${MINAREA}  n=${comps.length}`);
comps.forEach((c, i) => {
  const hex = '#' + c.mean.map(v => v.toString(16).padStart(2, '0')).join('');
  console.log(
    `${String(i + 1).padStart(2, '0')}  x=${String(c.bx).padStart(4)} y=${String(c.by).padStart(4)} ` +
    `w=${String(c.bw).padStart(3)} h=${String(c.bh).padStart(3)} ` +
    `ar=${(c.bw / c.bh).toFixed(3)} mean=${hex} ink=${c.ink.join(',')} fill=${c.fill}`
  );
});
