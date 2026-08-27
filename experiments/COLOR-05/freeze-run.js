'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const lockPath = path.join(here, 'run-lock.json');
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const file = (relative) => path.resolve(root, relative);
const frozen = [
  'experiments/COLOR-05/pre-run-lock.json',
  'experiments/COLOR-05/protocol.md',
  'experiments/COLOR-05/solver-spec.json',
  'experiments/COLOR-05/freeze-inputs.js'
];

if (process.argv.includes('--check')) {
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const drift = Object.entries(lock.frozen_files_sha256)
    .filter(([name, expected]) => sha256(file(name)) !== expected)
    .map(([name]) => name);
  if (drift.length) throw new Error(`run lock drift: ${drift.join(', ')}`);
  console.log(`COLOR-05 run lock fresh: ${Object.keys(lock.frozen_files_sha256).length} files`);
  process.exit(0);
}

if (fs.existsSync(lockPath)) throw new Error('run-lock.json already exists; use --check');
for (const output of ['graph-a.json', 'graph-b.json', 'arm-g.css', 'train-receipt.json', 'eval-receipt.json']) {
  if (fs.existsSync(path.join(here, output))) throw new Error(`${output} exists before run lock`);
}
const pre = JSON.parse(fs.readFileSync(path.join(here, 'pre-run-lock.json'), 'utf8'));
if (pre.phase !== 'pre-training-lock') throw new Error('invalid pre-run lock');

const receipt = {
  schema_version: 1,
  phase: 'run-locked-before-graph-a',
  locked_at: new Date().toISOString(),
  command: 'node experiments/COLOR-05/freeze-run.js',
  freezer_sha256: sha256(__filename),
  frozen_files_sha256: Object.fromEntries(frozen.map((name) => [name, sha256(file(name))])),
  pre_run_lock_sha256: sha256(path.join(here, 'pre-run-lock.json')),
  outputs_absent_at_lock: {
    graph_a: true,
    graph_b: true,
    arm_g: true,
    train_receipt: true,
    eval_receipt: true
  },
  predictions: ['R1', 'R2', 'R3', 'R4', 'R5'],
  post_lock_rule: 'Any bug or frozen-file drift aborts COLOR-05; no in-run repair.'
};
fs.writeFileSync(lockPath, `${JSON.stringify(receipt, null, 2)}\n`);
console.log('COLOR-05 run locked before graph A');
