'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const output = path.join(here, 'captures.json');
const renderDir = path.join(here, 'render');
const blindDir = path.join(here, 'blind');
const executablePath = '/usr/bin/google-chrome-stable';
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function inspectInPage() {
  const point = (selector, end) => {
    const element = document.querySelector(selector);
    const value = element.getPointAtLength(end ? element.getTotalLength() : 0);
    return { x: +value.x.toFixed(2), y: +value.y.toFixed(2) };
  };
  const delta = document.querySelector('#delta-line');
  const firstFamily = (stack) => stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  const style = (selector) => getComputedStyle(document.querySelector(selector));
  const missingAnchors = [...document.querySelectorAll('a[href^="#"]')]
    .map((anchor) => anchor.getAttribute('href'))
    .filter((href) => href !== '#' && !document.querySelector(href));
  const display = style('h1');
  const body = style('.sub');
  const mono = style('.chart-unit');
  const plot = style('.chart-card svg');
  return {
    geometry: {
      projectStart: point('#project-line', false),
      projectEnd: point('#project-line', true),
      baselineStart: point('#baseline-line', false),
      baselineEnd: point('#baseline-line', true),
      deltaY: [+delta.getAttribute('y1'), +delta.getAttribute('y2')],
      ciBand: document.querySelector('#ci-band').getAttribute('d'),
    },
    fonts: {
      display: display.fontFamily,
      body: body.fontFamily,
      mono: mono.fontFamily,
      display_check: document.fonts.check(`${display.fontSize} "${firstFamily(display.fontFamily)}"`),
      body_check: document.fonts.check(`${body.fontSize} "${firstFamily(body.fontFamily)}"`),
      mono_check: document.fonts.check(`${mono.fontSize} "${firstFamily(mono.fontFamily)}"`),
    },
    treatment_tokens: Object.fromEntries(['ground', 'surface', 'ink', 'muted', 'accent', 'support'].map((role) =>
      [role, style(':root').getPropertyValue(`--tt-${role}`).trim().toLowerCase()])),
    chart_adjacency: {
      plot_background: plot.backgroundColor,
      project_stroke: style('#project-line').stroke,
      baseline_stroke: style('#baseline-line').stroke,
      project_dash: style('#project-line').strokeDasharray,
      baseline_dash: style('#baseline-line').strokeDasharray,
    },
    missing_anchors: missingAnchors,
    client_width: document.documentElement.clientWidth,
    scroll_width: document.documentElement.scrollWidth,
    body_scroll_width: document.body.scrollWidth,
    document_height: document.documentElement.scrollHeight,
  };
}

function matchedFont(family, expected) {
  const actualPath = execFileSync('fc-match', ['-f', '%{file}', family], { encoding: 'utf8' });
  const actualHash = sha256(fs.readFileSync(actualPath));
  return {
    expected_path: expected.path,
    actual_path: actualPath,
    path_matched: actualPath === expected.path,
    expected_sha256: expected.sha256,
    actual_sha256: actualHash,
    binary_matched: actualHash === expected.sha256,
  };
}

async function main() {
  execFileSync(process.execPath, [path.join(here, 'freeze.js'), '--check'], { stdio: 'inherit' });
  execFileSync('python3', [path.join(root, 'experiments/tools/vet-check.py'), path.join(root, 'experiments/PROD-01/index.html')], { stdio: 'inherit' });
  execFileSync('python3', [path.join(root, 'experiments/tools/vet-check.py'), path.join(here, 'candidate.html')], { stdio: 'inherit' });
  if (fs.existsSync(output)) throw new Error('captures.json exists; capture is one-shot');

  const build = JSON.parse(fs.readFileSync(path.join(here, 'build-receipt.json'), 'utf8'));
  const themes = JSON.parse(fs.readFileSync(path.join(root, 'experiments/THEME-TYPE-01/themes.json'), 'utf8'));
  const grove = themes.themes.find((theme) => theme.id === 'grove');
  const sourceFonts = JSON.parse(fs.readFileSync(path.join(root, 'experiments/TYPE-COLOR-01/treatments.json'), 'utf8'));
  const glyphPath = path.join(root, 'experiments/TYPE-COLOR-02/glyph-receipt.json');
  const glyph = JSON.parse(fs.readFileSync(glyphPath, 'utf8'));
  const families = ['C059', 'Adwaita Sans', 'JetBrains Mono'];
  const fontBinaryChecks = Object.fromEntries(families.map((family) => [family, matchedFont(family, sourceFonts.font_files[family])]));
  const glyphIds = { C059: 'positive-c059', 'Adwaita Sans': 'positive-adwaita', 'JetBrains Mono': 'positive-jetbrains-mono' };
  const glyphProof = Object.fromEntries(Object.entries(glyphIds).map(([family, id]) => {
    const item = glyph.cases.find((entry) => entry.id === id);
    return [family, { different_pixels: item.raster.different_pixels, expectation_passed: item.expectation_passed }];
  }));

  fs.mkdirSync(renderDir);
  fs.mkdirSync(blindDir);
  const arms = [
    { id: 'control', file: path.join(root, 'experiments/PROD-01/index.html') },
    { id: 'candidate', file: path.join(here, 'candidate.html') },
  ];
  const viewports = [
    { name: 'desktop', width: 1440, height: 900, replicates: 2 },
    { name: 'tablet', width: 720, height: 900, replicates: 1 },
    { name: 'mobile', width: 375, height: 900, replicates: 1 },
  ];
  const browser = await chromium.launch({ executablePath, headless: true });
  const captures = [];
  try {
    for (const arm of arms) {
      for (const viewport of viewports) {
        for (let replicate = 1; replicate <= viewport.replicates; replicate += 1) {
          const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
          const page = await context.newPage();
          const pageErrors = [];
          const failedRequests = [];
          page.on('pageerror', (error) => pageErrors.push(String(error)));
          page.on('requestfailed', (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText || 'failed'}`));
          await page.goto(pathToFileURL(arm.file).href, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const inspection = await page.evaluate(inspectInPage);
          const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
          const imageName = `${arm.id}-${viewport.name}-replicate-${replicate}.png`;
          fs.writeFileSync(path.join(renderDir, imageName), screenshot);
          captures.push({
            arm: arm.id,
            viewport,
            replicate,
            screenshot: `experiments/THEME-TYPE-03/render/${imageName}`,
            screenshot_sha256: sha256(screenshot),
            horizontal_overflow: inspection.scroll_width > inspection.client_width || inspection.body_scroll_width > inspection.client_width,
            page_errors: pageErrors,
            failed_requests: failedRequests,
            ...inspection,
          });
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }

  const primary = Object.fromEntries(arms.map((arm) => [arm.id,
    captures.find((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop' && capture.replicate === 1)]));
  const captureFloor = Object.fromEntries(arms.map((arm) => {
    const hashes = captures.filter((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop').map((capture) => capture.screenshot_sha256);
    return [arm.id, { replicate_count: hashes.length, screenshots_byte_identical: new Set(hashes).size === 1, screenshot_sha256: hashes[0] }];
  }));
  const candidateCaptures = captures.filter((capture) => capture.arm === 'candidate');
  const expectedRgb = Object.fromEntries(Object.entries(grove.tokens).map(([role, value]) => {
    const channels = [1, 3, 5].map((index) => parseInt(value.slice(index, index + 2), 16));
    return [role, `rgb(${channels.join(', ')})`];
  }));
  const candidateFontValid = candidateCaptures.every((capture) =>
    capture.fonts.display.includes('C059')
    && capture.fonts.body.includes('Adwaita Sans')
    && capture.fonts.mono.includes('JetBrains Mono')
    && capture.fonts.display_check && capture.fonts.body_check && capture.fonts.mono_check);
  const tokenValid = candidateCaptures.every((capture) => Object.entries(grove.tokens).every(([role, value]) => capture.treatment_tokens[role] === value));
  const chartAdjacencyValid = candidateCaptures.every((capture) =>
    capture.chart_adjacency.plot_background === expectedRgb.ground
    && capture.chart_adjacency.project_stroke === expectedRgb.accent
    && capture.chart_adjacency.baseline_stroke === expectedRgb.support
    && capture.chart_adjacency.project_dash === 'none'
    && capture.chart_adjacency.baseline_dash !== 'none');
  const geometryIdentical = captures.every((capture) => JSON.stringify(capture.geometry) === JSON.stringify(primary.control.geometry));
  const controlResponsive = JSON.parse(fs.readFileSync(path.join(root, 'experiments/PROD-01/responsive/check.json'), 'utf8'));
  const candidateVet = JSON.parse(fs.readFileSync(path.join(here, 'vet/vet-verdict.json'), 'utf8'));
  const validity = {
    build_receipt_passed: build.status === 'pass' && build.control_unchanged && build.candidate_diff_is_single_link_injection,
    control_responsive_receipt_passed: controlResponsive.pass,
    grove_source_guard_passed: grove.validation.all_constraints_passed,
    capture_stable: Object.values(captureFloor).every((item) => item.screenshots_byte_identical),
    no_render_errors: captures.every((capture) => !capture.page_errors.length && !capture.failed_requests.length),
    no_missing_anchors: captures.every((capture) => !capture.missing_anchors.length),
    no_horizontal_overflow: captures.every((capture) => !capture.horizontal_overflow),
    chart_geometry_identical: geometryIdentical,
    candidate_tokens_match_registry: tokenValid,
    candidate_chart_uses_validated_ground_adjacency_and_non_color_pattern: chartAdjacencyValid,
    candidate_fonts_match_treatment: candidateFontValid,
    font_binaries_match: Object.values(fontBinaryChecks).every((item) => item.path_matched && item.binary_matched),
    imported_glyph_proof_passed: Object.values(glyphProof).every((item) => item.expectation_passed),
    candidate_vet_fresh_and_passed: candidateVet.lolos && candidateVet.sha256Masukan === sha256(fs.readFileSync(path.join(here, 'candidate.html'))),
  };
  const passed = Object.values(validity).every(Boolean);
  const receipt = {
    schema_version: 1,
    command: 'node experiments/THEME-TYPE-03/capture.js',
    status: passed ? 'pass' : 'fail',
    selector_open: passed,
    aggregate_score: null,
    inputs_sha256: {
      lock: sha256(fs.readFileSync(path.join(here, 'lock.json'))),
      control: sha256(fs.readFileSync(path.join(root, 'experiments/PROD-01/index.html'))),
      candidate: sha256(fs.readFileSync(path.join(here, 'candidate.html'))),
      stylesheet: sha256(fs.readFileSync(path.join(here, 'treatment.css'))),
      capture: sha256(fs.readFileSync(__filename)),
    },
    capture_floor: captureFloor,
    chart_geometry_reference: primary.control.geometry,
    font_binary_checks: fontBinaryChecks,
    imported_glyph_proof: {
      source: 'experiments/TYPE-COLOR-02/glyph-receipt.json',
      source_sha256: sha256(fs.readFileSync(glyphPath)),
      noise_floor: glyph.noise_floor,
      cases: glyphProof,
    },
    candidate_vet: candidateVet,
    validity,
    captures,
  };
  fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
  if (!passed) throw new Error('paired capture failed; selector remains closed');

  const order = arms.map((arm) => ({ arm: arm.id, order: sha256(Buffer.from(`THEME-TYPE-03|${arm.id}`)) }))
    .sort((left, right) => left.order.localeCompare(right.order));
  const mapping = Object.fromEntries(order.map((item, index) => [`P${String(index + 1).padStart(2, '0')}`, item.arm]));
  fs.writeFileSync(path.join(here, 'blind-key.json'), `${JSON.stringify({ schema_version: 1, status: 'sealed-until-human-verdict', mapping }, null, 2)}\n`);
  for (const [code, arm] of Object.entries(mapping)) {
    fs.copyFileSync(path.join(root, primary[arm].screenshot), path.join(blindDir, `${code}.png`));
  }
  const cards = Object.keys(mapping).map((code) => `<figure><img src="${code}.png" alt="Kandidat ${code}"><figcaption>${code}</figcaption></figure>`).join('\n');
  fs.writeFileSync(path.join(blindDir, 'judge.html'), `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THEME-TYPE-03 paired board</title><style>*{box-sizing:border-box}body{margin:0;background:#151515;color:#f5f5f5;font:16px system-ui;padding:24px}header{max-width:76ch;margin-bottom:24px}h1{font-size:22px;margin:0 0 10px}p{color:#bdbdbd;line-height:1.5}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;background:#242424;padding:10px}img{width:100%;display:block}figcaption{padding:10px 2px 2px;font-weight:750}@media(max-width:900px){main{grid-template-columns:1fr}body{padding:14px}}</style><header><h1>THEME-TYPE-03 · replikasi halaman produk</h1><p>Pilih P01 atau P02 secara terpisah untuk (1) koherensi sebagai halaman produk dan (2) readability/hierarki. Seri diperbolehkan. Jangan buka blind-key.json sebelum vonis disimpan.</p></header><main>${cards}</main></html>`);

  const vet = candidateVet;
  const results = [
    '# THEME-TYPE-03 — hasil teknis replikasi', '',
    '> Selector paired terbuka. Lolos teknis bukan bukti redesign lebih baik.', '',
    '## Transformasi', '',
    'Kontrol PROD-01 tetap byte-identik. Kandidat berbeda melalui satu injeksi `treatment.css`; markup, copy, chartData, script, motion, dan horizon tanah dipertahankan. Sumber: `build-receipt.json`; pemeriksaan struktur eksak, lantai 0 byte.', '',
    '## Browser dan data', '',
    'Dua PNG desktop per lengan identik byte. Control/candidate bebas overflow, anchor hilang, request gagal, dan page error pada 1440, 720, serta 375 CSS px. Geometri chart identik tepat di seluruh delapan capture. Sumber: `captures.json -> capture_floor, chart_geometry_reference, validity`; lantai capture 0 byte dan koordinat DOM dibulatkan 0,01 unit SVG.', '',
    'Grove cocok registry dan guard sumbernya lulus. Plot memakai ground sehingga project/accent dan baseline/support memakai adjacency tervalidasi; seri juga tetap solid/dashed. Sumber: `captures.json -> validity, captures[].chart_adjacency` dan `THEME-TYPE-01/themes.json`; token sRGB 8-bit deterministik.', '',
    'C059, Adwaita Sans, dan JetBrains Mono cocok computed family, path+SHA binary, `document.fonts.check()`, dan bukti glyph. Sumber: `captures.json -> font_binary_checks, imported_glyph_proof`; lantai glyph adalah replikat PNG identik byte.', '',
    '## Vet kandidat', '',
    `Vet segar kode 0: delta replikat ${vet.tangkapan.deltaReplikat.toFixed(5)} dengan lantai ${vet.tangkapan.ambangDelta.toFixed(5)} dari \`${vet.tangkapan.sumberAmbangDelta}\`; kelayakan ${vet.aturan.kelayakan.nilai.toFixed(5)}, derau ${vet.aturan.derau.nilai.toFixed(4)}, titik kerja ${vet.aturan.titikKerja.nilai.toFixed(5)}. Ambang dan sumber per aturan: \`vet/vet-verdict.json\`. Status taste tetap BELUM TERUJI.`, '',
    '## Keputusan yang dibutuhkan', '',
    'Buka `blind/judge.html`. Pilih P01 atau P02 untuk (1) koherensi halaman produk dan (2) readability/hierarki; seri diperbolehkan. Jangan buka `blind-key.json`.', '',
    'Pedon fiktif dan data produk sintetis. Satu penilai menghasilkan keputusan proyek, bukan temuan universal.',
  ].join('\n');
  fs.writeFileSync(path.join(here, 'results.md'), `${results}\n`);
  console.log('THEME-TYPE-03 paired capture pass; fresh blind selector opened');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
