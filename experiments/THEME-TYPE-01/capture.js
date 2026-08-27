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
const roles = ['ground', 'surface', 'ink', 'muted', 'accent', 'support'];
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function inspectInPage(request) {
  const rootStyle = getComputedStyle(document.documentElement);
  const colors = Object.fromEntries(request.roles.map((role) => [role, rootStyle.getPropertyValue(`--color-${role}`).trim().toLowerCase()]));
  const metrics = {};
  for (const element of document.querySelectorAll('[data-measure]')) {
    const box = element.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(element);
    const lineTops = new Set(Array.from(range.getClientRects()).map((rect) => Math.round(rect.top * 10) / 10));
    const style = getComputedStyle(element);
    metrics[element.dataset.measure] = {
      font_role: element.dataset.fontRole,
      x: Math.round((box.left + scrollX) * 1000) / 1000,
      y: Math.round((box.top + scrollY) * 1000) / 1000,
      width: Math.round(box.width * 1000) / 1000,
      height: Math.round(box.height * 1000) / 1000,
      line_count: lineTops.size,
      font_family: style.fontFamily,
      font_size: style.fontSize,
      font_weight: style.fontWeight,
      letter_spacing: style.letterSpacing,
    };
  }
  const bodyFamily = getComputedStyle(document.body).fontFamily;
  const monoFamily = getComputedStyle(document.querySelector('[data-font-role="mono"]')).fontFamily;
  return {
    active_theme: document.documentElement.dataset.theme,
    colors,
    metrics,
    fonts: {
      body: bodyFamily,
      mono: monoFamily,
      body_document_fonts_check: document.fonts.check('17px "Adwaita Sans"'),
      mono_document_fonts_check: document.fonts.check('11px "JetBrains Mono"'),
    },
    client_width: document.documentElement.clientWidth,
    scroll_width: document.documentElement.scrollWidth,
    body_scroll_width: document.body.scrollWidth,
    document_height: document.documentElement.scrollHeight,
  };
}

function comparableMetrics(capture) {
  return capture.metrics;
}

function matchedFont(family, expected) {
  const actualPath = execFileSync('fc-match', ['-f', '%{file}', family], { encoding: 'utf8' });
  return {
    family,
    expected_path: expected.path,
    actual_path: actualPath,
    path_matched: actualPath === expected.path,
    expected_sha256: expected.sha256,
    actual_sha256: sha256(fs.readFileSync(actualPath)),
    binary_matched: sha256(fs.readFileSync(actualPath)) === expected.sha256,
  };
}

async function main() {
  execFileSync(process.execPath, [path.join(here, 'freeze.js'), '--check'], { stdio: 'inherit' });
  execFileSync('python3', [path.join(root, 'experiments/tools/vet-check.py'), path.join(here, 'specimen.html')], { stdio: 'inherit' });
  if (fs.existsSync(output)) throw new Error('captures.json exists; capture is one-shot');

  const themeData = JSON.parse(fs.readFileSync(path.join(here, 'themes.json'), 'utf8'));
  if (themeData.status !== 'pass' || themeData.themes.length !== 4) throw new Error('theme build is not valid');
  const sourceTreatment = JSON.parse(fs.readFileSync(path.join(root, 'experiments/TYPE-COLOR-01/treatments.json'), 'utf8'));
  const glyphReceipt = JSON.parse(fs.readFileSync(path.join(root, 'experiments/TYPE-COLOR-02/glyph-receipt.json'), 'utf8'));
  const fontFiles = {
    'Adwaita Sans': sourceTreatment.font_files['Adwaita Sans'],
    'JetBrains Mono': sourceTreatment.font_files['JetBrains Mono'],
  };
  const fontBinaryChecks = Object.fromEntries(Object.entries(fontFiles).map(([family, expected]) => [family, matchedFont(family, expected)]));
  const glyphProof = {
    source: 'experiments/TYPE-COLOR-02/glyph-receipt.json',
    source_sha256: sha256(fs.readFileSync(path.join(root, 'experiments/TYPE-COLOR-02/glyph-receipt.json'))),
    capture_floor: glyphReceipt.noise_floor,
    adwaita: glyphReceipt.cases.find((item) => item.id === 'positive-adwaita').expectation_passed,
    jetbrains_mono: glyphReceipt.cases.find((item) => item.id === 'positive-jetbrains-mono').expectation_passed,
  };

  fs.mkdirSync(renderDir);
  fs.mkdirSync(blindDir);
  const browser = await chromium.launch({ executablePath, headless: true });
  const chromeVersion = browser.version();
  const captures = [];
  const specimenPath = path.join(here, 'specimen.html');
  const viewports = [
    { name: 'desktop', width: 1440, height: 900, replicates: 2 },
    { name: 'mobile', width: 390, height: 844, replicates: 1 },
  ];

  try {
    for (const theme of themeData.themes) {
      for (const viewport of viewports) {
        for (let replicate = 1; replicate <= viewport.replicates; replicate += 1) {
          const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
          const page = await context.newPage();
          const pageErrors = [];
          const failedRequests = [];
          page.on('pageerror', (error) => pageErrors.push(String(error)));
          page.on('requestfailed', (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText || 'failed'}`));
          const url = new URL(pathToFileURL(specimenPath).href);
          url.searchParams.set('theme', theme.id);
          await page.goto(url.href, { waitUntil: 'load' });
          await page.evaluate(() => document.fonts.ready);
          const inspection = await page.evaluate(inspectInPage, { roles });
          const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
          const imageName = `${theme.id}-${viewport.name}-replicate-${replicate}.png`;
          fs.writeFileSync(path.join(renderDir, imageName), screenshot);
          captures.push({
            theme: theme.id,
            direction: theme.direction,
            viewport: { name: viewport.name, width: viewport.width, height: viewport.height },
            replicate,
            screenshot: `experiments/THEME-TYPE-01/render/${imageName}`,
            screenshot_sha256: sha256(screenshot),
            colors_match_registry: roles.every((role) => inspection.colors[role] === theme.tokens[role]),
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

  const primary = Object.fromEntries(themeData.themes.map((theme) => [theme.id,
    captures.find((capture) => capture.theme === theme.id && capture.viewport.name === 'desktop' && capture.replicate === 1)]));
  const captureFloor = Object.fromEntries(themeData.themes.map((theme) => {
    const hashes = captures.filter((capture) => capture.theme === theme.id && capture.viewport.name === 'desktop').map((capture) => capture.screenshot_sha256);
    return [theme.id, { replicate_count: hashes.length, screenshots_byte_identical: new Set(hashes).size === 1, screenshot_sha256: hashes[0] }];
  }));
  const referenceMetrics = JSON.stringify(comparableMetrics(primary[themeData.themes[0].id]));
  const geometryInvariance = Object.fromEntries(themeData.themes.map((theme) => [theme.id,
    JSON.stringify(comparableMetrics(primary[theme.id])) === referenceMetrics]));
  const computedFontsValid = captures.every((capture) =>
    capture.fonts.body.includes('Adwaita Sans')
    && capture.fonts.mono.includes('JetBrains Mono')
    && capture.fonts.body_document_fonts_check
    && capture.fonts.mono_document_fonts_check);
  const validity = {
    theme_guards_passed: themeData.themes.every((theme) => theme.validation.all_constraints_passed),
    capture_stable: Object.values(captureFloor).every((item) => item.screenshots_byte_identical),
    geometry_invariant: Object.values(geometryInvariance).every(Boolean),
    no_render_errors: captures.every((capture) => !capture.page_errors.length && !capture.failed_requests.length),
    no_horizontal_overflow: captures.every((capture) => !capture.horizontal_overflow),
    all_color_roles_match_registry: captures.every((capture) => capture.colors_match_registry),
    computed_fonts_valid: computedFontsValid,
    font_binaries_match: Object.values(fontBinaryChecks).every((item) => item.path_matched && item.binary_matched),
    imported_glyph_proof_passed: glyphProof.adwaita && glyphProof.jetbrains_mono,
    fresh_vet_passed: true,
  };
  const passed = Object.values(validity).every(Boolean);
  const vetVerdictPath = path.join(here, 'vet/vet-verdict.json');
  const receipt = {
    schema_version: 1,
    phase: 'A',
    command: 'node experiments/THEME-TYPE-01/capture.js',
    status: passed ? 'pass' : 'fail',
    selector_open: passed,
    aggregate_score: null,
    runtime: {
      chrome_version: chromeVersion,
      chrome_executable_path: executablePath,
      chrome_executable_sha256: sha256(fs.readFileSync(executablePath)),
    },
    inputs_sha256: {
      lock: sha256(fs.readFileSync(path.join(here, 'lock.json'))),
      themes: sha256(fs.readFileSync(path.join(here, 'themes.json'))),
      stylesheet: sha256(fs.readFileSync(path.join(here, 'themes.css'))),
      specimen: sha256(fs.readFileSync(specimenPath)),
      capture: sha256(fs.readFileSync(__filename)),
      vet_verdict: sha256(fs.readFileSync(vetVerdictPath)),
    },
    guard_source: themeData.guard_source,
    capture_floor: captureFloor,
    geometry_invariance_against: themeData.themes[0].id,
    geometry_invariance: geometryInvariance,
    font_binary_checks: fontBinaryChecks,
    imported_glyph_proof: glyphProof,
    vet_verdict: JSON.parse(fs.readFileSync(vetVerdictPath, 'utf8')),
    validity,
    captures,
  };
  fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
  if (!passed) throw new Error('technical capture failed; blind board remains closed');

  const blindOrder = themeData.themes
    .map((theme) => ({ theme: theme.id, order: sha256(Buffer.from(`THEME-TYPE-01|phase-a|${theme.id}`)) }))
    .sort((left, right) => left.order.localeCompare(right.order));
  const mapping = Object.fromEntries(blindOrder.map((item, index) => [`R${String(index + 1).padStart(2, '0')}`, item.theme]));
  fs.writeFileSync(path.join(here, 'blind-key.json'), `${JSON.stringify({ schema_version: 1, phase: 'A', status: 'sealed-until-human-verdict', mapping }, null, 2)}\n`);
  for (const [code, theme] of Object.entries(mapping)) {
    fs.copyFileSync(path.join(root, primary[theme].screenshot), path.join(blindDir, `${code}.png`));
  }
  const cards = Object.keys(mapping).map((code) => `<figure><img src="${code}.png" alt="Kandidat ${code}"><figcaption>${code}</figcaption></figure>`).join('\n');
  fs.writeFileSync(path.join(blindDir, 'judge.html'), `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THEME-TYPE-01 board buta</title><style>*{box-sizing:border-box}body{margin:0;background:#151515;color:#f5f5f5;font:16px system-ui;padding:24px}header{max-width:76ch;margin-bottom:24px}h1{font-size:22px;margin:0 0 10px}p{color:#bdbdbd;line-height:1.5}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;background:#242424;padding:10px}img{width:100%;display:block}figcaption{padding:10px 2px 2px;font-weight:750}@media(max-width:900px){main{grid-template-columns:1fr}body{padding:14px}}</style><header><h1>THEME-TYPE-01 · fase A</h1><p>Berikan dua urutan lengkap R01–R04: (1) koherensi tema dengan isi/struktur, dan (2) readability/hierarki. Jangan buka blind-key.json sebelum vonis disimpan. Dua tema diteruskan oleh keputusan manusia, bukan gerbang.</p></header><main>${cards}</main></html>`);

  const themeRows = themeData.themes.map((theme) => {
    const signalChecks = theme.validation.contrast_checks.filter((item) => ['accent', 'support'].includes(item.foreground) && item.background === 'ground');
    const minimumSignal = Math.min(...signalChecks.map((item) => item.ratio));
    const cvd = theme.validation.cvd_accent_support.minimum_simulated_distance_oklab;
    return `| ${theme.id} | ${theme.direction} | ${minimumSignal.toFixed(4)} | ${cvd.toFixed(4)} | lulus |`;
  });
  const vet = receipt.vet_verdict;
  const results = [
    '# THEME-TYPE-01 — hasil teknis fase A', '',
    '> Selector manusia terbuka. Lolos teknis bukan bukti tema bagus dan tidak memilih best-of-n.', '',
    '## Empat domain', '',
    '| arm | arah | min sinyal/ground | min simulasi CVD | guard |', '|---|---|---:|---:|---|',
    ...themeRows, '',
    'Sumber angka: `themes.json -> themes[].validation`; ambang dan baseline tersimpan pada tiap check dan dibaca dari `experiments/COLOR-01/search-palette.py` dengan SHA pada `themes.json -> guard_source`. Lantai numerik: perhitungan deterministik atas token sRGB 8-bit; kuantisasi sudah terkandung dalam hex, tanpa noise capture.', '',
    '## Capture dan font', '',
    `Seluruh empat arm: **stabil byte**, **geometri identik**, **tanpa overflow/error**, dan **enam token cocok registry**. Sumber: \`captures.json -> capture_floor, geometry_invariance, validity\`. Lantai capture: dua PNG desktop per arm identik byte; perbedaan replikat 0 byte.`, '',
    `Adwaita Sans dan JetBrains Mono cocok path+SHA binary dan computed role. Bukti bentuk glyph impor juga lulus. Sumber: \`captures.json -> font_binary_checks, imported_glyph_proof\`; lantai raster impor: replikat PNG identik byte menurut \`experiments/TYPE-COLOR-02/glyph-receipt.json -> noise_floor\`.`, '',
    '## Harness hero', '',
    `Vet segar lulus: delta replikat ${vet.tangkapan.deltaReplikat.toFixed(5)} dengan lantai ${vet.tangkapan.ambangDelta.toFixed(5)} dari \`${vet.tangkapan.sumberAmbangDelta}\`; kelayakan ${vet.aturan.kelayakan.nilai.toFixed(5)}, derau ${vet.aturan.derau.nilai.toFixed(4)}, dan titik kerja ${vet.aturan.titikKerja.nilai.toFixed(5)} dengan ambang serta sumber masing-masing di \`vet/vet-verdict.json -> aturan\`.`, '',
    'Status taste pada vonis tetap **BELUM TERUJI**. Angka harness tidak dipakai memilih tema.', '',
    '## Keputusan yang dibutuhkan', '',
    'Buka `blind/judge.html`, lalu berikan dua ranking lengkap R01–R04: (1) koherensi dan (2) readability/hierarki. Jangan buka `blind-key.json`. Dua tema teratas untuk fase B ditentukan setelah vonis manusia tersimpan.', '',
    'Satu penilai dan satu specimen menghasilkan keputusan proyek, bukan temuan universal.',
  ].join('\n');
  fs.writeFileSync(path.join(here, 'results.md'), `${results}\n`);
  console.log('THEME-TYPE-01 phase A capture pass; fresh blind selector opened');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
