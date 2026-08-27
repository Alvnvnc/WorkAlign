'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const source = path.join(root, 'experiments/TYPE-COLOR-01');
const blindDir = path.join(here, 'blind');
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function main() {
  execFileSync(process.execPath, [path.join(here, 'freeze.js'), '--check'], { stdio: 'inherit' });
  const output = path.join(here, 'audit-receipt.json');
  if (fs.existsSync(output)) throw new Error('audit-receipt.json exists; audit is one-shot');

  const glyphPath = path.join(here, 'glyph-receipt.json');
  execFileSync(process.execPath, [path.join(here, 'glyph-shape-check.js'), glyphPath], { stdio: 'inherit' });
  const glyph = JSON.parse(fs.readFileSync(glyphPath, 'utf8'));
  if (glyph.status !== 'pass') throw new Error('glyph checker failed; selector remains closed');

  const captures = JSON.parse(fs.readFileSync(path.join(source, 'captures.json'), 'utf8'));
  const treatments = JSON.parse(fs.readFileSync(path.join(source, 'treatments.json'), 'utf8'));
  const importedGuards = {
    capture_stable: captures.validity.capture_stable,
    color_geometry_invariant: captures.validity.color_geometry_invariant,
    no_render_errors: captures.validity.no_render_errors,
    no_horizontal_overflow: captures.validity.no_horizontal_overflow,
    all_color_roles_resolve: captures.validity.all_color_roles_resolve,
    all_font_roles_resolve: captures.validity.all_font_roles_resolve,
  };
  const screenshotChecks = captures.captures.map((capture) => {
    const file = path.join(root, capture.screenshot);
    return {
      arm: capture.arm,
      viewport: capture.viewport.name,
      replicate: capture.replicate,
      file: capture.screenshot,
      expected_sha256: capture.screenshot_sha256,
      actual_sha256: sha256(fs.readFileSync(file)),
      matched: sha256(fs.readFileSync(file)) === capture.screenshot_sha256,
    };
  });
  const positive = Object.fromEntries(glyph.cases.filter((item) => item.kind === 'positive').map((item) => [item.id, {
    different_pixels: item.raster.different_pixels,
    capture_floor: item.capture_floor,
    expectation_passed: item.expectation_passed,
    document_fonts_check: item.document_fonts_check,
  }]));
  const combinedFontProof = {
    c059: glyph.cases.find((item) => item.id === 'positive-c059').expectation_passed,
    adwaita_sans: glyph.cases.find((item) => item.id === 'positive-adwaita').expectation_passed,
    jetbrains_mono: glyph.cases.find((item) => item.id === 'positive-jetbrains-mono').expectation_passed,
    computed_roles_match_treatment: captures.captures.every((capture) => {
      const arm = treatments.arms.find((item) => item.id === capture.arm);
      const type = treatments.type[arm.type];
      return capture.fonts.display.includes(type.display)
        && capture.fonts.body.includes(type.body)
        && capture.fonts.mono.includes(type.mono)
        && Object.values(capture.font_probes).every((probe) => probe.document_fonts_check);
    }),
  };
  const validity = {
    conformance_rerun_passed: glyph.status === 'pass',
    imported_guards_passed: Object.values(importedGuards).every(Boolean),
    screenshots_match_receipt: screenshotChecks.every((item) => item.matched),
    combined_font_proof_passed: Object.values(combinedFontProof).every(Boolean),
  };
  const receipt = {
    schema_version: 1,
    command: 'node experiments/TYPE-COLOR-02/audit.js',
    inputs_sha256: {
      lock: sha256(fs.readFileSync(path.join(here, 'lock.json'))),
      type_color_01_captures: sha256(fs.readFileSync(path.join(source, 'captures.json'))),
      glyph_receipt: sha256(fs.readFileSync(glyphPath)),
      auditor: sha256(fs.readFileSync(__filename)),
    },
    imported_guards: importedGuards,
    screenshot_checks: screenshotChecks,
    glyph_shape_proof: {
      method: glyph.method,
      noise_floor: glyph.noise_floor,
      negative_control: glyph.cases.find((item) => item.kind === 'negative'),
      positive,
    },
    combined_font_proof: combinedFontProof,
    validity,
    status: Object.values(validity).every(Boolean) ? 'pass' : 'fail',
    selector_open: Object.values(validity).every(Boolean),
    aggregate_score: null,
  };
  fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
  if (receipt.status !== 'pass') throw new Error('TYPE-COLOR-02 audit failed; selector remains closed');

  fs.mkdirSync(blindDir, { recursive: true });
  const primary = Object.fromEntries(treatments.arms.map((arm) => [arm.id,
    captures.captures.find((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop' && capture.replicate === 1)]));
  const order = treatments.arms
    .map((arm) => ({ arm: arm.id, order: sha256(Buffer.from(`TYPE-COLOR-02|${arm.id}`)) }))
    .sort((left, right) => left.order.localeCompare(right.order));
  const mapping = Object.fromEntries(order.map((item, index) => [`K${String(index + 1).padStart(2, '0')}`, item.arm]));
  fs.writeFileSync(path.join(here, 'blind-key.json'), `${JSON.stringify({ schema_version: 1, status: 'sealed-until-human-verdict', mapping }, null, 2)}\n`);
  for (const [code, arm] of Object.entries(mapping)) {
    fs.copyFileSync(path.join(root, primary[arm].screenshot), path.join(blindDir, `${code}.png`));
  }
  const cards = Object.keys(mapping).map((code) => `<figure><img src="${code}.png" alt="Kandidat ${code}"><figcaption>${code}</figcaption></figure>`).join('\n');
  fs.writeFileSync(path.join(blindDir, 'judge.html'), `<!doctype html><meta charset="utf-8"><title>TYPE-COLOR-02 blind board</title><style>body{margin:0;background:#171717;color:#f4f4f4;font:16px system-ui;padding:24px}h1{font-size:20px}p{max-width:70ch;color:#bbb}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;background:#242424;padding:10px}img{width:100%;display:block}figcaption{padding:10px 2px 2px;font-weight:700}@media(max-width:900px){main{grid-template-columns:1fr}}</style><h1>TYPE-COLOR-02 · board buta</h1><p>Urutkan K01-K04 untuk koherensi font+color dan readability/hierarki secara terpisah. Jangan buka blind-key.json sebelum vonis disimpan.</p><main>${cards}</main>`);
  const results = [
    '# TYPE-COLOR-02 — audit font + color', '',
    `Status teknis: **${receipt.status.toUpperCase()}**. Selector manusia: **TERBUKA**, tetapi belum diisi.`, '',
    'TYPE-COLOR-01 tetap gagal; audit ini tidak mengubah run lama. Ia membuktikan bentuk glyph pada artefak impor melalui kanal baru.', '',
    '## Bukti bentuk glyph', '',
    '| kasus | piksel berbeda | lantai capture |', '|---|---:|---|',
    ...glyph.cases.map((item) => `| ${item.id} | ${item.raster.different_pixels} | ${item.capture_floor.declared_byte_identical && item.capture_floor.generic_byte_identical ? 'PNG ulang identik byte' : 'tidak stabil'} |`), '',
    'Sumber: `glyph-receipt.json -> cases`. Perbandingan fixed-box eksak, tanpa ambang selisih. Kontrol negatif wajib 0; kontrol positif wajib bukan 0.', '',
    '## Capture impor', '',
    `Seluruh guard non-legacy: **${receipt.validity.imported_guards_passed ? 'lulus' : 'gagal'}**. Seluruh hash screenshot: **${receipt.validity.screenshots_match_receipt ? 'cocok' : 'drift'}**. Sumber: \`audit-receipt.json\`.`, '',
    '## Pilihan yang masih dibutuhkan', '',
    'Buka `blind/judge.html`. Berikan dua urutan lengkap K01-K04: (1) koherensi font+color, (2) readability/hierarki. Jangan buka `blind-key.json`.', '',
    'Satu penilai dan satu specimen menghasilkan keputusan proyek, bukan temuan taste umum.',
  ].join('\n');
  fs.writeFileSync(path.join(here, 'results.md'), `${results}\n`);
  console.log('TYPE-COLOR-02 audit pass; fresh blind selector opened');
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
