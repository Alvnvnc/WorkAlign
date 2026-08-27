'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const output = path.join(here, 'lock.json');
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const files = [
  'experiments/THEME-TYPE-01/protocol.md',
  'experiments/THEME-TYPE-01/build-themes.py',
  'experiments/THEME-TYPE-01/themes.json',
  'experiments/THEME-TYPE-01/themes.css',
  'experiments/THEME-TYPE-01/specimen.html',
  'experiments/THEME-TYPE-01/capture.js',
  'experiments/THEME-TYPE-01/vet/vet-verdict.json',
  'experiments/COLOR-01/themes.json',
  'experiments/COLOR-01/search-palette.py',
  'experiments/COLOR-05/page-b.html',
  'experiments/TYPE-COLOR-01/treatments.json',
  'experiments/TYPE-COLOR-02/glyph-receipt.json',
];

function hashes() {
  const entries = files.map((name) => {
    const file = path.join(root, name);
    if (!fs.existsSync(file)) throw new Error(`missing frozen input: ${name}`);
    return [name, sha256(file)];
  });
  const treatment = JSON.parse(fs.readFileSync(path.join(root, 'experiments/TYPE-COLOR-01/treatments.json'), 'utf8'));
  for (const family of ['Adwaita Sans', 'JetBrains Mono']) {
    const font = treatment.font_files[family];
    if (sha256(font.path) !== font.sha256) throw new Error(`font binary drift: ${family}`);
    entries.push([font.path, font.sha256]);
  }
  return Object.fromEntries(entries);
}

if (process.argv.includes('--check')) {
  if (!fs.existsSync(output)) throw new Error('lock.json missing');
  const lock = JSON.parse(fs.readFileSync(output, 'utf8'));
  const current = hashes();
  const drift = Object.keys(lock.frozen_files_sha256).filter((name) => current[name] !== lock.frozen_files_sha256[name]);
  if (drift.length) throw new Error(`THEME-TYPE-01 drift: ${drift.join(', ')}`);
  console.log(`THEME-TYPE-01 lock fresh: ${Object.keys(current).length} inputs`);
  process.exit(0);
}

if (fs.existsSync(output)) throw new Error('lock.json exists; use --check');
for (const name of ['captures.json', 'blind-key.json', 'results.md']) {
  if (fs.existsSync(path.join(here, name))) throw new Error(`${name} exists before lock`);
}
for (const name of ['render', 'blind']) {
  if (fs.existsSync(path.join(here, name))) throw new Error(`${name}/ exists before lock`);
}
const receipt = {
  schema_version: 1,
  phase: 'phase-a-locked-before-first-capture',
  locked_at: new Date().toISOString(),
  command: 'node experiments/THEME-TYPE-01/freeze.js',
  freezer_sha256: sha256(__filename),
  frozen_files_sha256: hashes(),
  outputs_absent: true,
};
fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
console.log(`THEME-TYPE-01 locked: ${Object.keys(receipt.frozen_files_sha256).length} inputs`);
