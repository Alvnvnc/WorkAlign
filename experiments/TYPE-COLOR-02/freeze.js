'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const output = path.join(here, 'lock.json');
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const fixed = [
  'experiments/TYPE-COLOR-02/protocol.md',
  'experiments/TYPE-COLOR-02/glyph-cases.json',
  'experiments/TYPE-COLOR-02/glyph-shape-check.js',
  'experiments/TYPE-COLOR-02/conformance-1.json',
  'experiments/TYPE-COLOR-02/conformance-2.json',
  'experiments/TYPE-COLOR-02/audit.js',
  'experiments/TYPE-COLOR-01/lock.json',
  'experiments/TYPE-COLOR-01/specimen.html',
  'experiments/TYPE-COLOR-01/treatments.json',
  'experiments/TYPE-COLOR-01/capture.js',
  'experiments/TYPE-COLOR-01/captures.json',
];

function inputs() {
  execFileSync(process.execPath, [path.join(root, 'experiments/TYPE-COLOR-01/freeze.js'), '--check'], { stdio: 'inherit' });
  const captures = JSON.parse(fs.readFileSync(path.join(root, 'experiments/TYPE-COLOR-01/captures.json'), 'utf8'));
  const screenshotFiles = captures.captures.map((capture) => capture.screenshot);
  const names = [...fixed, ...screenshotFiles];
  return Object.fromEntries(names.map((name) => {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) throw new Error(`missing audit input: ${name}`);
    return [name, sha256(file)];
  }));
}

if (process.argv.includes('--check')) {
  const lock = JSON.parse(fs.readFileSync(output, 'utf8'));
  const current = inputs();
  const drift = Object.keys(lock.frozen_files_sha256).filter((name) => current[name] !== lock.frozen_files_sha256[name]);
  if (drift.length) throw new Error(`TYPE-COLOR-02 drift: ${drift.join(', ')}`);
  console.log(`TYPE-COLOR-02 lock fresh: ${Object.keys(current).length} inputs`);
  process.exit(0);
}

if (fs.existsSync(output)) throw new Error('lock.json exists; use --check');
for (const name of ['glyph-receipt.json', 'audit-receipt.json', 'blind-key.json', 'results.md']) {
  if (fs.existsSync(path.join(here, name))) throw new Error(`${name} exists before audit lock`);
}
const receipt = {
  schema_version: 1,
  phase: 'locked-before-glyph-rerun-and-audit',
  locked_at: new Date().toISOString(),
  command: 'node experiments/TYPE-COLOR-02/freeze.js',
  freezer_sha256: sha256(__filename),
  frozen_files_sha256: inputs(),
  outputs_absent: true,
};
fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
console.log(`TYPE-COLOR-02 locked: ${Object.keys(receipt.frozen_files_sha256).length} inputs`);
