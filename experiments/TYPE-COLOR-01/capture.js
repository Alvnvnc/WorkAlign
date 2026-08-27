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
const round = (value) => Math.round(value * 1000) / 1000;

function fontCss(type) {
  const displayTail = type.display === type.body ? 'sans-serif' : 'serif';
  return `:root { --font-display: "${type.display}", ${displayTail}; --font-body: "${type.body}", sans-serif; --font-mono: "${type.mono}", monospace; }`;
}

function inspectInPage(request) {
  const rootStyle = getComputedStyle(document.documentElement);
  const roles = Object.fromEntries(request.roles.map((role) => [role, rootStyle.getPropertyValue(`--color-${role}`).trim()]));
  const fonts = Object.fromEntries(['display', 'body', 'mono'].map((role) => [role, rootStyle.getPropertyValue(`--font-${role}`).trim()]));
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

  const generic = (stack) => {
    const values = stack.split(',').map((value) => value.trim().replace(/^['"]|['"]$/g, '').toLowerCase()).reverse();
    return values.find((value) => ['serif', 'sans-serif', 'monospace'].includes(value)) || 'sans-serif';
  };
  const first = (stack) => stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;left:-99999px;top:0;white-space:pre;visibility:hidden';
  document.body.appendChild(probe);
  const fontProbes = {};
  for (const [role, selector] of Object.entries({ display: '[data-measure="headline"]', body: '[data-measure="intro"]', mono: '[data-measure="code"]' })) {
    const source = document.querySelector(selector);
    const style = getComputedStyle(source);
    const text = source.textContent.trim().replace(/\s+/g, ' ').slice(0, 60);
    const measure = (family) => {
      probe.style.fontFamily = family;
      probe.style.fontSize = style.fontSize;
      probe.style.fontWeight = style.fontWeight;
      probe.style.letterSpacing = style.letterSpacing;
      probe.textContent = text;
      return probe.getBoundingClientRect().width;
    };
    const tail = generic(style.fontFamily);
    const declared = measure(style.fontFamily);
    const fallback = measure(tail);
    fontProbes[role] = {
      family: first(style.fontFamily),
      stack: style.fontFamily,
      generic: tail,
      width_declared: Math.round(declared * 100) / 100,
      width_generic: Math.round(fallback * 100) / 100,
      delta_px: Math.round(Math.abs(declared - fallback) * 100) / 100,
      document_fonts_check: document.fonts.check(`${style.fontSize} "${first(style.fontFamily)}"`),
      sample: text,
    };
  }
  probe.remove();
  return {
    roles,
    fonts,
    metrics,
    font_probes: fontProbes,
    client_width: document.documentElement.clientWidth,
    scroll_width: document.documentElement.scrollWidth,
    body_scroll_width: document.body.scrollWidth,
    document_height: document.documentElement.scrollHeight,
  };
}

function comparableMetrics(capture) {
  return Object.fromEntries(Object.entries(capture.metrics).map(([key, value]) => [key, {
    x: value.x, y: value.y, width: value.width, height: value.height, line_count: value.line_count,
    font_family: value.font_family, font_size: value.font_size, font_weight: value.font_weight,
    letter_spacing: value.letter_spacing,
  }]));
}

async function main() {
  execFileSync(process.execPath, [path.join(here, 'freeze.js'), '--check'], { stdio: 'inherit' });
  if (fs.existsSync(output)) throw new Error('captures.json exists; capture is one-shot');
  const treatments = JSON.parse(fs.readFileSync(path.join(here, 'treatments.json'), 'utf8'));
  const system = JSON.parse(fs.readFileSync(path.join(root, 'experiments/COLOR-03/system.json'), 'utf8'));
  const specimenPath = path.join(here, 'specimen.html');
  const specimen = fs.readFileSync(specimenPath, 'utf8');
  const fallbackSource = fs.readFileSync(path.join(root, 'experiments/tools/font-fallback-check.js'), 'utf8');
  const floorMatch = /delta > ([0-9.]+)/.exec(fallbackSource);
  if (!floorMatch) throw new Error('cannot read fallback floor from source tool');
  const fallbackFloor = Number(floorMatch[1]);

  fs.mkdirSync(renderDir, { recursive: true });
  fs.mkdirSync(blindDir, { recursive: true });
  const browser = await chromium.launch({ executablePath, headless: true });
  const chromeVersion = browser.version();
  const captures = [];
  const viewports = [
    { name: 'desktop', width: 1440, height: 900, replicates: 2 },
    { name: 'mobile', width: 390, height: 844, replicates: 1 },
  ];

  try {
    for (const arm of treatments.arms) {
      const type = treatments.type[arm.type];
      const color = treatments.color[arm.color];
      const colorCss = fs.readFileSync(path.join(root, color.css), 'utf8');
      const typographyCss = fontCss(type);
      const probeHtml = specimen.replace('</head>', `<style>${colorCss}\n${typographyCss}</style></head>`);
      const probePath = path.join(renderDir, `${arm.id}-font-probe.html`);
      const probeOutput = path.join(renderDir, `${arm.id}-fallback.json`);
      fs.writeFileSync(probePath, probeHtml);
      execFileSync(process.execPath, [path.join(root, 'experiments/tools/font-fallback-check.js'), probePath, probeOutput, arm.id, '0'], { stdio: 'inherit' });

      for (const viewport of viewports) {
        for (let replicate = 1; replicate <= viewport.replicates; replicate += 1) {
          const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
          const page = await context.newPage();
          const pageErrors = [];
          const failedRequests = [];
          page.on('pageerror', (error) => pageErrors.push(String(error)));
          page.on('requestfailed', (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText || 'failed'}`));
          await page.goto(pathToFileURL(specimenPath).href, { waitUntil: 'load' });
          await page.addStyleTag({ content: colorCss });
          await page.addStyleTag({ content: typographyCss });
          await page.evaluate(() => document.fonts.ready);
          const inspection = await page.evaluate(inspectInPage, { roles: system.roles });
          const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
          const imageName = `${arm.id}-${viewport.name}-replicate-${replicate}.png`;
          fs.writeFileSync(path.join(renderDir, imageName), screenshot);
          captures.push({
            arm: arm.id,
            type: arm.type,
            color: arm.color,
            viewport: { name: viewport.name, width: viewport.width, height: viewport.height },
            replicate,
            screenshot: `experiments/TYPE-COLOR-01/render/${imageName}`,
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

  const primary = Object.fromEntries(treatments.arms.map((arm) => [arm.id,
    captures.find((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop' && capture.replicate === 1)]));
  const captureFloor = Object.fromEntries(treatments.arms.map((arm) => {
    const hashes = captures.filter((capture) => capture.arm === arm.id && capture.viewport.name === 'desktop').map((capture) => capture.screenshot_sha256);
    return [arm.id, { replicate_count: hashes.length, screenshots_byte_identical: new Set(hashes).size === 1, screenshot_sha256: hashes[0] }];
  }));
  const geometryInvariance = {};
  for (const type of ['t0', 't1']) {
    geometryInvariance[type] = JSON.stringify(comparableMetrics(primary[`${type}c0`])) === JSON.stringify(comparableMetrics(primary[`${type}c1`]));
  }
  const fallback = Object.fromEntries(treatments.arms.map((arm) => [arm.id,
    JSON.parse(fs.readFileSync(path.join(renderDir, `${arm.id}-fallback.json`), 'utf8'))]));
  const namedFontsUsed = Object.fromEntries(treatments.arms.map((arm) => {
    const probes = primary[arm.id].font_probes;
    const used = Object.fromEntries(Object.entries(probes).map(([role, probe]) => [role,
      probe.document_fonts_check && probe.delta_px > fallbackFloor]));
    return [arm.id, used];
  }));
  const validity = {
    capture_stable: Object.values(captureFloor).every((value) => value.screenshots_byte_identical),
    color_geometry_invariant: Object.values(geometryInvariance).every(Boolean),
    no_render_errors: captures.every((capture) => !capture.page_errors.length && !capture.failed_requests.length),
    no_horizontal_overflow: captures.every((capture) => !capture.horizontal_overflow),
    all_color_roles_resolve: captures.every((capture) => Object.values(capture.roles).every(Boolean)),
    all_font_roles_resolve: captures.every((capture) => Object.values(capture.fonts).every(Boolean)),
    named_fonts_rendered: Object.values(namedFontsUsed).every((roles) => Object.values(roles).every(Boolean)),
  };

  const receipt = {
    schema_version: 1,
    command: 'node experiments/TYPE-COLOR-01/capture.js',
    runtime: {
      chrome_version: chromeVersion,
      chrome_executable_path: executablePath,
      chrome_executable_sha256: sha256(fs.readFileSync(executablePath)),
    },
    inputs_sha256: {
      lock: sha256(fs.readFileSync(path.join(here, 'lock.json'))),
      specimen: sha256(fs.readFileSync(specimenPath)),
      treatments: sha256(fs.readFileSync(path.join(here, 'treatments.json'))),
      capture: sha256(fs.readFileSync(__filename)),
    },
    fallback_floor: {
      delta_px: fallbackFloor,
      source: 'experiments/tools/font-fallback-check.js',
      source_sha256: sha256(Buffer.from(fallbackSource)),
    },
    capture_floor: captureFloor,
    geometry_invariance_by_type: geometryInvariance,
    named_fonts_used: namedFontsUsed,
    fallback_tool_receipts: fallback,
    validity,
    captures,
    aggregate_score: null,
  };
  fs.writeFileSync(output, `${JSON.stringify(receipt, null, 2)}\n`);

  const blindOrder = treatments.arms
    .map((arm) => ({ arm: arm.id, order: sha256(Buffer.from(`TYPE-COLOR-01|${arm.id}`)) }))
    .sort((left, right) => left.order.localeCompare(right.order));
  const key = {
    schema_version: 1,
    status: 'sealed-until-human-verdict',
    mapping: Object.fromEntries(blindOrder.map((item, index) => [`Q${String(index + 1).padStart(2, '0')}`, item.arm])),
  };
  fs.writeFileSync(path.join(here, 'blind-key.json'), `${JSON.stringify(key, null, 2)}\n`);
  for (let index = 0; index < blindOrder.length; index += 1) {
    const code = `Q${String(index + 1).padStart(2, '0')}`;
    fs.copyFileSync(path.join(root, primary[blindOrder[index].arm].screenshot), path.join(blindDir, `${code}.png`));
  }
  const cards = blindOrder.map((_, index) => {
    const code = `Q${String(index + 1).padStart(2, '0')}`;
    return `<figure><img src="${code}.png" alt="Kandidat ${code}"><figcaption>${code}</figcaption></figure>`;
  }).join('\n');
  fs.writeFileSync(path.join(blindDir, 'judge.html'), `<!doctype html><meta charset="utf-8"><title>TYPE-COLOR-01 blind board</title><style>body{margin:0;background:#171717;color:#f4f4f4;font:16px system-ui;padding:24px}h1{font-size:20px}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}figure{margin:0;background:#242424;padding:10px}img{width:100%;display:block}figcaption{padding:10px 2px 2px;font-weight:700}@media(max-width:900px){main{grid-template-columns:1fr}}</style><h1>Nilai koherensi dan readability secara terpisah. Jangan buka blind-key.json.</h1><main>${cards}</main>`);

  const predictions = {
    P1_color_geometry_invariant: validity.color_geometry_invariant,
    P2_display_changes: ['c0', 'c1'].every((color) => primary[`t0${color}`].font_probes.display.width_declared !== primary[`t1${color}`].font_probes.display.width_declared),
    P2_body_mono_same: ['c0', 'c1'].every((color) =>
      primary[`t0${color}`].font_probes.body.width_declared === primary[`t1${color}`].font_probes.body.width_declared
      && primary[`t0${color}`].font_probes.mono.width_declared === primary[`t1${color}`].font_probes.mono.width_declared),
    P3_stable_and_responsive: validity.capture_stable && validity.no_render_errors && validity.no_horizontal_overflow,
    P4_named_fonts_rendered: validity.named_fonts_rendered,
  };
  const results = [
    '# TYPE-COLOR-01 — hasil teknis', '',
    '> Pemilih manusia masih kosong. Lolos teknis bukan bukti pasangan desain terbaik.', '',
    '## Font yang diuji', '',
    '- Body/UI: **Adwaita Sans**.',
    '- Display treatment: **C059**; control memakai Adwaita Sans.',
    '- Data/code: **JetBrains Mono**.', '',
    '## Prediksi teknis', '',
    '| prediksi | status |', '|---|---|',
    ...Object.entries(predictions).map(([name, passed]) => `| ${name} | ${passed ? 'lulus' : 'meleset'} |`), '',
    `Sumber: \`captures.json -> validity, geometry_invariance_by_type, named_fonts_used\`. Capture floor: dua PNG desktop per sel; ${validity.capture_stable ? 'seluruhnya identik byte' : 'ada yang berbeda'}. Lantai fallback ${fallbackFloor}px dibaca dari \`experiments/tools/font-fallback-check.js\`, bukan disalin sebagai konstanta.`, '',
    '## Keputusan manusia', '',
    'Buka `blind/judge.html`, nilai Q01-Q04 untuk (1) koherensi font+color dan (2) readability/hierarki, lalu simpan vonis sebelum membuka `blind-key.json`.', '',
    'Taste, mutu, expert, dan universalitas belum diuji. Satu vonis Alvn nanti adalah keputusan proyek pada satu specimen, bukan temuan populasi.',
  ].join('\n');
  fs.writeFileSync(path.join(here, 'results.md'), `${results}\n`);
  console.log(`TYPE-COLOR-01 captures complete; validity=${Object.values(validity).every(Boolean)}; blind board written`);
  if (!Object.values(validity).every(Boolean)) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
