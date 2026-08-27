'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { deriveGraph } = require('./derive-lib');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const graphPath = path.join(here, 'graph-b.json');
const renderDir = path.join(here, 'render-b');
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

async function main() {
  execFileSync(process.execPath, [path.join(here, 'freeze-inputs.js'), '--check'], { stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(here, 'freeze-run.js'), '--check'], { stdio: 'inherit' });
  if (fs.existsSync(graphPath)) throw new Error('graph-b.json already exists; holdout derivation is one-shot');

  const train = JSON.parse(fs.readFileSync(path.join(here, 'train-receipt.json'), 'utf8'));
  const armG = fs.readFileSync(path.join(here, 'arm-g.css'));
  if (train.phase !== 'arm-g-frozen-before-holdout' || sha256(armG) !== train.arm_g_sha256) {
    throw new Error('arm G is not the CSS frozen before holdout');
  }

  const system = JSON.parse(fs.readFileSync(path.join(root, 'experiments/COLOR-03/system.json'), 'utf8'));
  const baseline = fs.readFileSync(path.join(root, 'experiments/COLOR-03/arm-b.css'));
  const result = await deriveGraph({
    htmlPath: path.join(here, 'page-b.html'),
    cssText: baseline.toString('utf8'),
    policyPath: path.join(here, 'conformance-policy.json'),
    roles: system.roles,
    viewport: { width: 1440, height: 900 },
    executablePath: '/usr/bin/google-chrome-stable',
  });

  if (!result.graph.capture_repeat.screenshots_byte_identical) throw new Error('holdout identity captures differ');
  if (result.graph.page_errors.length) throw new Error(`holdout page errors: ${result.graph.page_errors.join('; ')}`);
  if (result.graph.requested_css.sha256 !== sha256(baseline)) throw new Error('graph B CSS fingerprint mismatch');
  if (result.graph.identity.role_count !== system.role_count) throw new Error('graph B role count mismatch');

  fs.mkdirSync(renderDir, { recursive: true });
  fs.writeFileSync(path.join(renderDir, 'identity-replicate-1.png'), result.screenshot);
  fs.writeFileSync(path.join(renderDir, 'identity-replicate-2.png'), result.repeatScreenshot);
  fs.writeFileSync(graphPath, `${JSON.stringify(result.graph, null, 2)}\n`);
  console.log(`COLOR-05 graph B written: ${result.graph.edges.length} edges, ${result.graph.edges.filter((edge) => edge.binding).length} binding`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
