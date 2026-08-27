'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const phaseA = path.join(root, 'experiments/THEME-TYPE-01');
const output = path.join(here, 'captures.json');
const renderDir = path.join(here, 'render');
const blindDir = path.join(here, 'blind');
const executablePath = '/usr/bin/google-chrome-stable';
const roles = ['ground', 'surface', 'ink', 'muted', 'accent', 'support'];
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function fontCss(type) {
  const displayTail = type.display === type.body ? 'sans-serif' : 'serif';
  return `:root{--font-display:"${type.display}",${displayTail};--font-body:"${type.body}",sans-serif;--font-mono:"${type.mono}",monospace}body{font-family:var(--font-body)!important}h1{font-family:var(--font-display)!important}`;
}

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
  const headline = getComputedStyle(document.querySelector('h1'));
  const body = getComputedStyle(document.querySelector('.dek'));
  const mono = getComputedStyle(document.querySelector('.finding-code'));
  const firstFamily = (stack) => stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  return {
    active_theme: document.documentElement.dataset.theme,
    colors,
    metrics,
    fonts: {
      display: headline.fontFamily,
      body: body.fontFamily,
      mono: mono.fontFamily,
      display_document_fonts_check: document.fonts.check(`${headline.fontSize} "${firstFamily(headline.fontFamily)}"`),
      body_document_fonts_check: document.fonts.check(`${body.fontSize} "${firstFamily(body.fontFamily)}"`),
      mono_document_fonts_check: document.fonts.check(`${mono.fontSize} "${firstFamily(mono.fontFamily)}"`),
    },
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
    family,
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
  execFileSync(process.execPath, [path.join(phaseA, 'freeze.js'), '--check'], { stdio: 'inherit' });
  execFileSync('python3', [path.join(root, 'experiments/tools/vet-check.py'), path.join(phaseA, 'specimen.html')], { stdio: 'inherit' });
  if (fs.existsSync(output)) throw new Error('captures.json exists; capture is one-shot');

  const treatments = JSON.parse(fs.readFileSync(path.join(here, 'treatments.json'), 'utf8'));
  const phaseAThemes = JSON.parse(fs.readFileSync(path.join(phaseA, 'themes.json'), 'utf8'));
  const phaseADecision = JSON.parse(fs.readFileSync(path.join(phaseA, 'decision.json'), 'utf8'));
  const selected = Object.values(treatments.themes).map((theme) => theme.id);
  if (JSON.stringify(selected) !== JSON.stringify(phaseADecision.selection_rule.selected_themes)) throw new Error('phase B themes do not match phase A decision');
  const themeById = Object.fromEntries(phaseAThemes.themes.map((theme) => [theme.id, theme]));
  const sourceTreatment = JSON.parse(fs.readFileSync(path.join(root, treatments.font_source), 'utf8'));
  const glyphReceiptPath = path.join(root, 'experiments/TYPE-COLOR-02/glyph-receipt.json');
  const glyphReceipt = JSON.parse(fs.readFileSync(glyphReceiptPath, 'utf8'));
  const fontBinaryChecks = Object.fromEntries(['C059', 'Adwaita Sans', 'JetBrains Mono'].map((family) =>
    [family, matchedFont(family, sourceTreatment.font_files[family])]));
  const glyphIds = { C059: 'positive-c059', 'Adwaita Sans': 'positive-adwaita', 'JetBrains Mono': 'positive-jetbrains-mono' };
  const glyphProof = {
    source: 'experiments/TYPE-COLOR-02/glyph-receipt.json',
    source_sha256: sha256(fs.readFileSync(glyphReceiptPath)),
    capture_floor: glyphReceipt.noise_floor,
    cases: Object.fromEntries(Object.entries(glyphIds).map(([family, id]) => {
      const item = glyphReceipt.cases.find((entry) => entry.id === id);
      return [family, { different_pixels: item.raster.different_pixels, expectation_passed: item.expectation_passed }];
    })),
  };

  fs.mkdirSync(renderDir);
  fs.mkdirSync(blindDir);
  const browser = await chromium.launch({ executablePath, headless: true });
  const chromeVersion = browser.version();
  const captures = [];
  const specimenPath = path.join(phaseA, 'specimen.html');
  const viewports = [
    { name: 'desktop', width: 1440, height: 900, replicates: 2 },
    { name: 'mobile', width: 390, height: 844, replicates: 1 },
  ];

  try {
    for (const arm of treatments.arms) {
      const type = treatments.type[arm.type];
      const themeId = treatments.themes[arm.theme].id;
      const theme = themeById[themeId];
      if (!theme || !theme.validation.all_constraints_passed) throw new Error(`invalid theme ${themeId}`);
      for (const viewport of viewports) {
        for (let replicate = 1; replicate <= viewport.replicates; replicate += 1) {
          const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
          const page = await context.newPage();
          const pageErrors = [];
          const failedRequests = [];
          page.on('pageerror', (error) => pageErrors.push(String(error)));
          page.on('requestfailed', (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText || 'failed'}`));
          const url = new URL(pathToFileURL(specimenPath).href);
          url.searchParams.set('theme', themeId);
          await page.goto(url.href, { waitUntil: 'load' });
          await page.addStyleTag({ content: fontCss(type) });
          await page.evaluate(() => document.fonts.ready);
          const inspection = await page.evaluate(inspectInPage, { roles });
          const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
          const imageName = `${arm.id}-${viewport.name}-replicate-${replicate}.png`;
          fs.writeFileSync(path.join(renderDir, imageName), screenshot);
          captures.push({
            arm: arm.id,
            type: arm.type,
            theme: themeId,
            viewport: { name: viewport.name, width: viewport.width, height: viewport.height },
            replicate,
            screenshot: `experiments/THEME-TYPE-02/render/${imageName}`,
            screenshot_sha256: sha256(screenshot),
            colors_match_registry: roles.every((role) => inspection.colors[role] === theme.tokens[role]),
            fonts_match_treatment: inspection.fonts.display.includes(type.display)
              && inspection.fonts.body.includes(type.body)
              && inspection.fonts.mono.includes(type.mono),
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

  const primary = Object.fromEntries(treatments.arms.map((arm) => [arm.id,
    captures.find((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop' && capture.replicate === 1)]));
  const captureFloor = Object.fromEntries(treatments.arms.map((arm) => {
    const hashes = captures.filter((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop').map((capture) => capture.screenshot_sha256);
    return [arm.id, { replicate_count: hashes.length, screenshots_byte_identical: new Set(hashes).size === 1, screenshot_sha256: hashes[0] }];
  }));
  const geometryInvariance = {
    t0: JSON.stringify(primary.t0g.metrics) === JSON.stringify(primary.t0n.metrics),
    t1: JSON.stringify(primary.t1g.metrics) === JSON.stringify(primary.t1n.metrics),
  };
  const displayConsequences = Object.fromEntries(['g', 'n'].map((theme) => {
    const control = primary[`t0${theme}`].metrics.headline;
    const treatment = primary[`t1${theme}`].metrics.headline;
    return [theme, {
      control: { font_family: control.font_family, width: control.width, height: control.height, line_count: control.line_count },
      treatment: { font_family: treatment.font_family, width: treatment.width, height: treatment.height, line_count: treatment.line_count },
      family_changed: control.font_family !== treatment.font_family,
      geometry_changed: control.width !== treatment.width || control.height !== treatment.height || control.line_count !== treatment.line_count,
    }];
  }));
  const validity = {
    phase_a_selection_matches: JSON.stringify(selected) === JSON.stringify(phaseADecision.selection_rule.selected_themes),
    theme_guards_passed: selected.every((id) => themeById[id].validation.all_constraints_passed),
    capture_stable: Object.values(captureFloor).every((item) => item.screenshots_byte_identical),
    color_geometry_invariant: Object.values(geometryInvariance).every(Boolean),
    display_treatment_rendered: Object.values(displayConsequences).every((item) => item.family_changed),
    no_render_errors: captures.every((capture) => !capture.page_errors.length && !capture.failed_requests.length),
    no_horizontal_overflow: captures.every((capture) => !capture.horizontal_overflow),
    all_color_roles_match_registry: captures.every((capture) => capture.colors_match_registry),
    computed_fonts_match_treatment: captures.every((capture) => capture.fonts_match_treatment
      && capture.fonts.display_document_fonts_check
      && capture.fonts.body_document_fonts_check
      && capture.fonts.mono_document_fonts_check),
    font_binaries_match: Object.values(fontBinaryChecks).every((item) => item.path_matched && item.binary_matched),
    imported_glyph_proof_passed: Object.values(glyphProof.cases).every((item) => item.expectation_passed),
    fresh_phase_a_vet_passed: true,
  };
  const passed = Object.values(validity).every(Boolean);
  const receipt = {
    schema_version: 1,
    phase: 'B',
    command: 'node experiments/THEME-TYPE-02/capture.js',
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
      treatments: sha256(fs.readFileSync(path.join(here, 'treatments.json'))),
      capture: sha256(fs.readFileSync(__filename)),
      phase_a_specimen: sha256(fs.readFileSync(specimenPath)),
      phase_a_themes: sha256(fs.readFileSync(path.join(phaseA, 'themes.json'))),
      phase_a_decision: sha256(fs.readFileSync(path.join(phaseA, 'decision.json'))),
    },
    capture_floor: captureFloor,
    geometry_invariance_by_type: geometryInvariance,
    display_consequences: displayConsequences,
    font_binary_checks: fontBinaryChecks,
    imported_glyph_proof: glyphProof,
    validity,
    captures,
  };
  fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);
  if (!passed) throw new Error('technical capture failed; blind board remains closed');

  const blindOrder = treatments.arms
    .map((arm) => ({ arm: arm.id, order: sha256(Buffer.from(`THEME-TYPE-02|phase-b|${arm.id}`)) }))
    .sort((left, right) => left.order.localeCompare(right.order));
  const mapping = Object.fromEntries(blindOrder.map((item, index) => [`S${String(index + 1).padStart(2, '0')}`, item.arm]));
  fs.writeFileSync(path.join(here, 'blind-key.json'), `${JSON.stringify({ schema_version: 1, phase: 'B', status: 'sealed-until-human-verdict', mapping }, null, 2)}\n`);
  for (const [code, arm] of Object.entries(mapping)) {
    fs.copyFileSync(path.join(root, primary[arm].screenshot), path.join(blindDir, `${code}.png`));
  }
  const cards = Object.keys(mapping).map((code) => `<figure><img src="${code}.png" alt="Kandidat ${code}"><figcaption>${code}</figcaption></figure>`).join('\n');
  fs.writeFileSync(path.join(blindDir, 'judge.html'), `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>THEME-TYPE-02 board buta</title><style>*{box-sizing:border-box}body{margin:0;background:#151515;color:#f5f5f5;font:16px system-ui;padding:24px}header{max-width:76ch;margin-bottom:24px}h1{font-size:22px;margin:0 0 10px}p{color:#bdbdbd;line-height:1.5}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;background:#242424;padding:10px}img{width:100%;display:block}figcaption{padding:10px 2px 2px;font-weight:750}@media(max-width:900px){main{grid-template-columns:1fr}body{padding:14px}}</style><header><h1>THEME-TYPE-02 · fase B</h1><p>Berikan dua urutan lengkap S01-S04: (1) koherensi font+tema dan (2) readability/hierarki. Jangan buka blind-key.json sebelum vonis disimpan.</p></header><main>${cards}</main></html>`);

  const displayRows = Object.entries(displayConsequences).map(([theme, item]) =>
    `| ${theme} | ${item.control.height.toFixed(3)} / ${item.control.line_count} | ${item.treatment.height.toFixed(3)} / ${item.treatment.line_count} | ${item.geometry_changed ? 'berubah' : 'tetap'} |`);
  const results = [
    '# THEME-TYPE-02 — hasil teknis fase B', '',
    '> Selector manusia terbuka. Lolos teknis bukan bukti pasangan terbaik.', '',
    '## Validitas', '',
    'Seluruh empat sel stabil byte, bebas overflow/error, cocok treatment dan registry, serta geometri identik lintas tema di dalam font yang sama. Sumber: `captures.json -> capture_floor, geometry_invariance_by_type, validity`. Lantai capture: dua PNG desktop per sel identik byte; perbedaan replikat 0 byte.', '',
    'C059, Adwaita Sans, dan JetBrains Mono cocok path+SHA binary, computed family, `document.fonts.check()`, dan bukti bentuk glyph impor. Sumber: `captures.json -> font_binary_checks, imported_glyph_proof, validity`; lantai raster impor adalah replikat PNG identik byte dari `experiments/TYPE-COLOR-02/glyph-receipt.json`.', '',
    '## Konsekuensi display', '',
    '| tema | T0 tinggi/baris | T1 tinggi/baris | geometri headline |', '|---|---:|---:|---|',
    ...displayRows, '',
    'Sumber angka: `captures.json -> display_consequences`; resolusi DOM 0,001 CSS px dan lantai capture 0 byte. Perubahan ini dilaporkan, bukan diperbaiki per-arm.', '',
    '## Keputusan yang dibutuhkan', '',
    'Buka `blind/judge.html`, lalu berikan dua ranking lengkap S01-S04: (1) koherensi font+tema dan (2) readability/hierarki. Jangan buka `blind-key.json`.', '',
    'Satu penilai dan satu specimen menghasilkan keputusan proyek, bukan temuan universal.',
  ].join('\n');
  fs.writeFileSync(path.join(here, 'results.md'), `${results}\n`);
  console.log('THEME-TYPE-02 phase B capture pass; fresh blind selector opened');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
