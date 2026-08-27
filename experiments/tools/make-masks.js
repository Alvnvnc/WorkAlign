// Derive per-frame deterministic keep-masks from rep1 vs rep2.
// White = keep, black = exclude (regions where the live target is itself nondeterministic).
// Usage: node make-masks.js <rep1dir> <rep2dir> <maskdir>
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const [, , rep1, rep2, maskdir] = process.argv;
if (!rep1 || !rep2 || !maskdir) {
  console.error('Usage: node make-masks.js <rep1dir> <rep2dir> <maskdir>');
  process.exit(1);
}
fs.mkdirSync(maskdir, { recursive: true });

const frames = fs.readdirSync(path.join(rep1, 'frames')).filter((f) => f.endsWith('.png'));
for (const f of frames) {
  const a = path.join(rep1, 'frames', f);
  const b = path.join(rep2, 'frames', f);
  const diff = path.join(maskdir, 'diff-' + f);
  const keep = path.join(maskdir, 'keep-' + f);
  try {
    execSync(`compare -fuzz 5% -highlight-color white -lowlight-color black "${a}" "${b}" "${diff}"`, { stdio: 'pipe' });
  } catch (e) {}
  execSync(`magick "${diff}" -morphology Dilate Disk:12 -blur 0x8 -threshold 50% -negate "${keep}"`);
  const stats = execSync(`magick "${keep}" -format "%[fx:mean*100]" info:`, { encoding: 'utf8' });
  console.log(f, 'keep%:', stats.trim());
  fs.rmSync(diff);
}
console.log('masks written to', maskdir);
