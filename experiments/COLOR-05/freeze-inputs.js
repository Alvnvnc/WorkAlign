'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const output = path.join(here, 'pre-run-lock.json');
const chrome = '/usr/bin/google-chrome-stable';

const relative = (file) => path.relative(root, file);
const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const resolve = (file) => path.resolve(root, file);

const frozen = [
  'experiments/COLOR-05/development-order.md',
  'experiments/COLOR-05/role-contract.json',
  'experiments/COLOR-05/page-b.html',
  'experiments/COLOR-05/page-b-author.json',
  'experiments/COLOR-05/check-page-b.js',
  'experiments/COLOR-05/page-b-check.json',
  'experiments/COLOR-05/fixture.html',
  'experiments/COLOR-05/derive-lib.js',
  'experiments/COLOR-05/conformance-policy.json',
  'experiments/COLOR-05/run-conformance.js',
  'experiments/COLOR-05/conformance-receipt.json',
  'experiments/COLOR-03/specimen.html',
  'experiments/COLOR-03/system.json',
  'experiments/COLOR-03/role-spec-v1-resolved.json',
  'experiments/COLOR-03/arm-b.css',
  'experiments/COLOR-03/thresholds.json',
  'experiments/COLOR-03/ramp-spec.json',
  'experiments/COLOR-03/build-system.py',
  'experiments/COLOR-02/build-system.py',
  'experiments/COLOR-01/search-palette.py',
];

const forbiddenOutputs = [
  'experiments/COLOR-05/graph-a.json',
  'experiments/COLOR-05/graph-b.json',
  'experiments/COLOR-05/arm-g.css',
  'experiments/COLOR-05/train-receipt.json',
  'experiments/COLOR-05/eval-receipt.json',
];

function currentHashes() {
  return Object.fromEntries(frozen.map((name) => {
    const file = resolve(name);
    if (!fs.existsSync(file)) throw new Error(`frozen input missing: ${name}`);
    return [name, sha256(file)];
  }));
}

if (process.argv.includes('--check')) {
  if (!fs.existsSync(output)) throw new Error('pre-run-lock.json does not exist');
  const lock = JSON.parse(fs.readFileSync(output, 'utf8'));
  const actual = currentHashes();
  const drift = Object.keys(lock.frozen_files_sha256).filter((name) => actual[name] !== lock.frozen_files_sha256[name]);
  if (drift.length) throw new Error(`frozen inputs drifted: ${drift.join(', ')}`);
  console.log(`COLOR-05 lock fresh: ${Object.keys(actual).length} frozen inputs match`);
  process.exit(0);
}

if (fs.existsSync(output)) throw new Error('pre-run-lock.json already exists; use --check, never overwrite a lock');
const existingOutputs = forbiddenOutputs.filter((name) => fs.existsSync(resolve(name)));
if (existingOutputs.length) throw new Error(`run outputs already exist before lock: ${existingOutputs.join(', ')}`);

const pageBCheck = JSON.parse(fs.readFileSync(resolve('experiments/COLOR-05/page-b-check.json'), 'utf8'));
const conformance = JSON.parse(fs.readFileSync(resolve('experiments/COLOR-05/conformance-receipt.json'), 'utf8'));
if (!pageBCheck.passed) throw new Error('page B precheck is not passing');
if (conformance.status !== 'pass' || conformance.consecutive_pass_runs < 2) {
  throw new Error('deriver conformance is not passing twice consecutively');
}

const receipt = {
  schema_version: 1,
  phase: 'pre-training-lock',
  locked_at: new Date().toISOString(),
  command: 'node experiments/COLOR-05/freeze-inputs.js',
  freezer_sha256: sha256(__filename),
  frozen_files_sha256: currentHashes(),
  pages: {
    training_a: {
      file: 'experiments/COLOR-03/specimen.html',
      graph_seen_by_solver_at_lock: false,
    },
    holdout_b: {
      file: 'experiments/COLOR-05/page-b.html',
      independently_authored: true,
      visible_to_solver: false,
      precheck_passed: true,
    },
  },
  phase_order_proof: {
    outputs_required_absent: Object.fromEntries(forbiddenOutputs.map((name) => [name, !fs.existsSync(resolve(name))])),
    conformance_status: conformance.status,
    conformance_consecutive_pass_runs: conformance.consecutive_pass_runs,
    conformance_checks: conformance.test_counts,
  },
  runtime: {
    chrome_executable: chrome,
    chrome_version: execFileSync(chrome, ['--version'], { encoding: 'utf8' }).trim(),
    chrome_executable_sha256: sha256(chrome),
  },
  solver_input_allowlist: [
    'experiments/COLOR-05/pre-run-lock.json',
    'experiments/COLOR-05/graph-a.json (generated after this lock)',
    'experiments/COLOR-03/system.json',
    'experiments/COLOR-03/role-spec-v1-resolved.json',
    'experiments/COLOR-03/arm-b.css',
    'experiments/COLOR-03/thresholds.json',
    'experiments/COLOR-03/ramp-spec.json',
    'experiments/COLOR-03/build-system.py',
    'experiments/COLOR-02/build-system.py',
    'experiments/COLOR-01/search-palette.py',
  ],
  solver_forbidden: [
    'experiments/COLOR-05/page-b.html',
    'experiments/COLOR-05/page-b-author.json',
    'experiments/COLOR-05/page-b-check.json',
    'experiments/COLOR-05/graph-b.json',
    'experiments/COLOR-05/eval-receipt.json',
  ],
  note: 'The solver may receive graph A only after this lock. Page B content and graph B are evaluator-only until arm-g.css is frozen.',
};

fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
console.log(`COLOR-05 pre-run lock written: ${relative(output)} · ${Object.keys(receipt.frozen_files_sha256).length} inputs`);
