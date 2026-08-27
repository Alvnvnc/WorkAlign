'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const htmlPath = path.join(here, 'preview.html');
const themesPath = path.join(here, 'themes.json');
const outputPath = path.join(here, 'browser-receipt.json');
const renderDir = path.join(here, 'render-themes');
const roles = ['ground', 'surface', 'ink', 'muted', 'accent', 'support'];

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function normalizeColor(color) {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return color.toLowerCase();
  return `#${match.slice(1, 4).map((part) => Number(part).toString(16).padStart(2, '0')).join('')}`;
}

function paletteList(registry) {
  return registry.theme_order.flatMap((theme) => registry.themes[theme].palettes.map((palette) => ({ theme, palette })));
}

function tokenMatch(actual, expected) {
  return roles.every((role) => normalizeColor(actual[role]) === expected[role]);
}

(async () => {
  const registry = JSON.parse(fs.readFileSync(themesPath, 'utf8'));
  fs.mkdirSync(renderDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const pageErrors = [];
  const failedRequests = [];
  const page = await browser.newPage();
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('requestfailed', (request) => failedRequests.push(`${request.url()}: ${request.failure()?.errorText || 'failed'}`));

  const viewports = [
    { id: 'desktop-1440x900', width: 1440, height: 900 },
    { id: 'mobile-390x844', width: 390, height: 844 },
  ];
  const renderChecks = [];

  for (const { theme, palette } of paletteList(registry)) {
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(`file://${htmlPath}?theme=${theme}&palette=${palette.id}`, { waitUntil: 'load' });
      const measured = await page.evaluate(({ rolesToRead }) => {
        const root = document.documentElement;
        const style = getComputedStyle(root);
        const seriesA = document.querySelector('.series-a');
        const seriesB = document.querySelector('.series-b');
        return {
          activeTheme: root.getAttribute('data-color-theme-active'),
          activePalette: root.getAttribute('data-color-palette-active'),
          apiCurrent: window.WorkalignColor.current(),
          computedTokens: Object.fromEntries(rolesToRead.map((role) => [role, style.getPropertyValue(`--color-${role}`).trim()])),
          displayedTokens: Object.fromEntries(Array.from(document.querySelectorAll('.swatch[data-token]')).map((swatch) => [
            swatch.dataset.token,
            swatch.querySelector('strong').textContent.trim().toLowerCase(),
          ])),
          pressedThemes: Array.from(document.querySelectorAll('[data-theme-choice][aria-pressed="true"]')).map((button) => button.dataset.themeChoice),
          clientWidth: root.clientWidth,
          scrollWidth: root.scrollWidth,
          overflowX: root.scrollWidth > root.clientWidth,
          cueAttributes: [seriesA?.dataset.cue, seriesB?.dataset.cue],
          strokeDasharrays: [getComputedStyle(seriesA).strokeDasharray, getComputedStyle(seriesB).strokeDasharray],
          directLabels: Array.from(document.querySelectorAll('.direct-label')).map((node) => node.textContent.trim()),
        };
      }, { rolesToRead: roles });
      const screenshot = path.join(renderDir, `${theme}-${palette.id}-${viewport.id}.png`);
      await page.screenshot({ path: screenshot, fullPage: true });
      renderChecks.push({
        theme,
        palette: palette.id,
        viewport: viewport.id,
        expectedTokens: palette.tokens,
        ...measured,
        tokensMatch: tokenMatch(measured.computedTokens, palette.tokens),
        displayedTokensMatch: tokenMatch(measured.displayedTokens, palette.tokens),
        screenshot: path.relative(here, screenshot),
        screenshot_sha256: sha256(screenshot),
      });
    }
  }

  const seededChecks = [];
  const randomizeChecks = [];
  const sessionChecks = [];
  for (const theme of registry.theme_order) {
    await page.goto(`file://${htmlPath}?theme=${theme}&paletteSeed=COLOR-01-audit`, { waitUntil: 'load' });
    const seededFirst = await page.evaluate(() => window.WorkalignColor.current());
    await page.reload({ waitUntil: 'load' });
    const seededSecond = await page.evaluate(() => window.WorkalignColor.current());
    seededChecks.push({ theme, first: seededFirst.palette, second: seededSecond.palette, passed: seededFirst.palette === seededSecond.palette });

    await page.goto(`file://${htmlPath}?theme=${theme}&palette=${theme}-1`, { waitUntil: 'load' });
    const before = await page.evaluate(() => window.WorkalignColor.current());
    const after = await page.evaluate(() => window.WorkalignColor.randomize());
    randomizeChecks.push({
      theme,
      before: before.palette,
      after: after.palette,
      paletteChanged: before.palette !== after.palette,
      tokensChanged: roles.some((role) => before.tokens[role] !== after.tokens[role]),
      passed: before.palette !== after.palette && roles.some((role) => before.tokens[role] !== after.tokens[role]),
    });

    await page.goto(`file://${htmlPath}?theme=${theme}`, { waitUntil: 'load' });
    const sessionFirst = await page.evaluate(() => window.WorkalignColor.current());
    await page.reload({ waitUntil: 'load' });
    const sessionSecond = await page.evaluate(() => window.WorkalignColor.current());
    sessionChecks.push({ theme, first: sessionFirst.palette, second: sessionSecond.palette, passed: sessionFirst.palette === sessionSecond.palette });
  }

  await page.goto(`file://${htmlPath}?theme=not-a-theme&palette=mineral-1`, { waitUntil: 'load' });
  const unknownTheme = await page.evaluate(() => window.WorkalignColor.current());
  await browser.close();

  const checks = {
    all_palette_viewports_rendered: { expected: 24, actual: renderChecks.length, passed: renderChecks.length === 24 },
    no_horizontal_overflow: { passed: renderChecks.every((result) => !result.overflowX) },
    active_identity_matches_request: {
      passed: renderChecks.every((result) => result.activeTheme === result.theme
        && result.activePalette === result.palette
        && result.apiCurrent.theme === result.theme
        && result.apiCurrent.palette === result.palette),
    },
    computed_tokens_match_registry: { passed: renderChecks.every((result) => result.tokensMatch) },
    displayed_tokens_match_registry: { passed: renderChecks.every((result) => result.displayedTokensMatch) },
    theme_control_matches_active_theme: { passed: renderChecks.every((result) => result.pressedThemes.length === 1 && result.pressedThemes[0] === result.theme) },
    non_color_cues_present: {
      passed: renderChecks.every((result) => result.cueAttributes.join(',') === 'solid,dashed'
        && result.strokeDasharrays[0] === 'none'
        && result.strokeDasharrays[1] !== 'none'
        && result.directLabels.length === 2
        && result.directLabels.every(Boolean)),
    },
    seeded_selection_repeats: { passed: seededChecks.every((check) => check.passed), themes: seededChecks },
    session_selection_stable: { passed: sessionChecks.every((check) => check.passed), themes: sessionChecks },
    randomize_changes_variant_and_tokens: { passed: randomizeChecks.every((check) => check.passed), themes: randomizeChecks },
    unknown_theme_falls_back_to_mineral: { passed: unknownTheme.theme === 'mineral' && unknownTheme.palette === 'mineral-1', value: unknownTheme },
    no_browser_errors: { passed: pageErrors.length === 0 && failedRequests.length === 0, page_errors: pageErrors, failed_requests: failedRequests },
  };
  const receipt = {
    schema_version: 2,
    command: 'node experiments/COLOR-01/check-preview.js',
    source_sha256: {
      preview_html: sha256(htmlPath),
      palette_css: sha256(path.join(here, 'palette.css')),
      palette_themes_js: sha256(path.join(here, 'palette-themes.js')),
      themes_json: sha256(themesPath),
      checker: sha256(__filename),
    },
    render_floor: 'Horizontal overflow is reported at 1 CSS px DOM resolution.',
    render_checks: renderChecks,
    checks,
    all_passed: Object.values(checks).every((check) => check.passed),
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(receipt, null, 2)}\n`);
  if (!receipt.all_passed) {
    console.error(JSON.stringify(checks, null, 2));
    process.exitCode = 1;
    return;
  }
  console.log(`COLOR-01 themes: ${renderChecks.length} palette×viewport renders and ${Object.keys(checks).length} checks passed`);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
