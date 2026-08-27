'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pathToFileURL } = require('url');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const root = path.resolve(here, '..', '..');
const outputPath = path.join(here, 'actual-captures.json');
const renderDir = path.join(here, 'render-actual');
const executablePath = '/usr/bin/google-chrome-stable';
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function parseTokensInPage(roles) {
  const parse = (value) => {
    const probe = document.createElement('span');
    probe.style.color = value;
    document.body.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    const match = /rgba?\(([^)]+)\)/.exec(resolved);
    if (!match) return null;
    const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length === 4 ? parts[3] : 1 };
  };
  const rootStyle = getComputedStyle(document.documentElement);
  return Object.fromEntries(roles.map((role) => {
    const value = rootStyle.getPropertyValue(`--color-${role}`).trim();
    return [role, { requested: value, parsed: parse(value) }];
  }));
}

async function main() {
  if (fs.existsSync(outputPath)) throw new Error('actual-captures.json already exists; capture is one-shot');
  const system = JSON.parse(fs.readFileSync(path.join(root, 'experiments/COLOR-03/system.json'), 'utf8'));
  const train = JSON.parse(fs.readFileSync(path.join(here, 'train-receipt.json'), 'utf8'));
  const arms = {
    b: fs.readFileSync(path.join(root, 'experiments/COLOR-03/arm-b.css'), 'utf8'),
    g: fs.readFileSync(path.join(here, 'arm-g.css'), 'utf8'),
  };
  if (sha256(Buffer.from(arms.g)) !== train.arm_g_sha256) throw new Error('arm G drift before actual capture');

  fs.mkdirSync(renderDir, { recursive: true });
  const browser = await chromium.launch({ executablePath, headless: true });
  const captures = [];
  const pages = {
    a: path.join(root, 'experiments/COLOR-03/specimen.html'),
    b: path.join(here, 'page-b.html'),
  };
  const viewports = [
    { name: 'desktop', width: 1440, height: 900, replicates: 2 },
    { name: 'mobile', width: 390, height: 844, replicates: 1 },
  ];

  try {
    for (const [pageName, htmlPath] of Object.entries(pages)) {
      for (const [arm, cssText] of Object.entries(arms)) {
        for (const viewport of viewports) {
          for (let replicate = 1; replicate <= viewport.replicates; replicate += 1) {
            const context = await browser.newContext({
              viewport: { width: viewport.width, height: viewport.height },
              deviceScaleFactor: 1,
            });
            const page = await context.newPage();
            const pageErrors = [];
            const failedRequests = [];
            page.on('pageerror', (error) => pageErrors.push(String(error)));
            page.on('requestfailed', (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText || 'failed'}`));
            await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
            await page.addStyleTag({ content: cssText });
            await page.evaluate(() => document.fonts.ready);
            const inspection = await page.evaluate(parseTokensInPage, system.roles);
            const layout = await page.evaluate(() => ({
              client_width: document.documentElement.clientWidth,
              scroll_width: document.documentElement.scrollWidth,
              body_scroll_width: document.body.scrollWidth,
              document_height: document.documentElement.scrollHeight,
              series_cues: Array.from(document.querySelectorAll('[data-color-series]')).map((mark) => {
                const group = mark.closest('[data-color-series-group]');
                const label = group ? group.querySelector('.direct-label') : null;
                const style = getComputedStyle(mark);
                return {
                  series: mark.getAttribute('data-color-series'),
                  group: group ? group.getAttribute('data-color-series-group') : null,
                  direct_label: label ? label.textContent.trim() : null,
                  stroke_dasharray: style.strokeDasharray,
                  stroke_linecap: style.strokeLinecap,
                };
              }),
            }));
            const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
            const relative = `${pageName}-${arm}-${viewport.name}-replicate-${replicate}.png`;
            fs.writeFileSync(path.join(renderDir, relative), screenshot);
            captures.push({
              page: pageName,
              arm,
              viewport: { width: viewport.width, height: viewport.height, name: viewport.name },
              replicate,
              screenshot: `experiments/COLOR-05/render-actual/${relative}`,
              screenshot_sha256: sha256(screenshot),
              horizontal_overflow: layout.scroll_width > layout.client_width || layout.body_scroll_width > layout.client_width,
              page_errors: pageErrors,
              failed_requests: failedRequests,
              tokens: inspection,
              ...layout,
            });
            await context.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }

  const desktopGroups = new Map();
  for (const capture of captures.filter((item) => item.viewport.name === 'desktop')) {
    const key = `${capture.page}|${capture.arm}`;
    if (!desktopGroups.has(key)) desktopGroups.set(key, []);
    desktopGroups.get(key).push(capture.screenshot_sha256);
  }
  const captureFloor = Object.fromEntries(Array.from(desktopGroups.entries()).map(([key, hashes]) => [key, {
    replicate_count: hashes.length,
    screenshots_byte_identical: new Set(hashes).size === 1,
    screenshot_sha256: hashes[0],
  }]));
  const receipt = {
    schema_version: 1,
    command: 'node experiments/COLOR-05/capture-actual.js',
    runtime: {
      chrome_version: browser.version(),
      chrome_executable_path: executablePath,
      chrome_executable_sha256: sha256(fs.readFileSync(executablePath)),
    },
    inputs_sha256: {
      page_a: sha256(fs.readFileSync(pages.a)),
      page_b: sha256(fs.readFileSync(pages.b)),
      arm_b: sha256(Buffer.from(arms.b)),
      arm_g: sha256(Buffer.from(arms.g)),
      capture_script: sha256(fs.readFileSync(__filename)),
    },
    capture_floor: captureFloor,
    captures,
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(receipt, null, 2)}\n`);

  const unstable = Object.entries(captureFloor).filter(([, value]) => !value.screenshots_byte_identical);
  const desktopErrors = captures.filter((capture) => capture.viewport.name === 'desktop'
    && (capture.horizontal_overflow || capture.page_errors.length || capture.failed_requests.length));
  console.log(`COLOR-05 actual captures: ${captures.length}; unstable=${unstable.length}; desktop-errors=${desktopErrors.length}`);
  if (unstable.length || desktopErrors.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
