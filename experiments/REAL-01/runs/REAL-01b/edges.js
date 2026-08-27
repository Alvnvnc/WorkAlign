// Rectangle-edge detector inside a window.
// Finds rows/cols with strong horizontal/vertical luminance step (rect borders).
// Usage: node edges.js <png> x y w h [minRunFrac]
const { execFileSync } = require('child_process');
const src = process.argv[2];
const [X, Y, W_, H_] = process.argv.slice(3, 7).map(Number);
const MINFRAC = Number(process.argv[7] ?? 0.35);

const raw = execFileSync('magick', [src, '-depth', '8', 'RGB:-'], { maxBuffer: 1 << 30 });
const [W, H] = execFileSync('magick', ['identify', '-format', '%w %h', src]).toString().trim().split(' ').map(Number);
const lum = (x, y) => { const i = (y * W + x) * 3; return 0.2126 * raw[i] + 0.7152 * raw[i+1] + 0.0722 * raw[i+2]; };

const STEP = Number(process.env.STEP ?? 6);

console.log(`window ${X},${Y} ${W_}x${H_}`);
console.log('-- horizontal edges (row y : count of x where |L(y)-L(y-1)|>STEP, x-range) --');
for (let y = Y; y < Y + H_; y++) {
  let n = 0, x0 = 1e9, x1 = -1;
  for (let x = X; x < X + W_; x++) {
    if (Math.abs(lum(x, y) - lum(x, y - 1)) > STEP) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; }
  }
  if (n >= MINFRAC * W_) console.log(`  y=${y}  n=${String(n).padStart(3)}  x=${x0}..${x1}  (span ${x1-x0+1})`);
}
console.log('-- vertical edges (col x : count of y where |L(x)-L(x-1)|>STEP, y-range) --');
for (let x = X; x < X + W_; x++) {
  let n = 0, y0 = 1e9, y1 = -1;
  for (let y = Y; y < Y + H_; y++) {
    if (Math.abs(lum(x, y) - lum(x - 1, y)) > STEP) { n++; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (n >= MINFRAC * H_) console.log(`  x=${x}  n=${String(n).padStart(3)}  y=${y0}..${y1}  (span ${y1-y0+1})`);
}
