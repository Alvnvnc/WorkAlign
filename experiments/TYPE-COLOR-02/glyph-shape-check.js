'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const casesPath = path.join(here, 'glyph-cases.json');
const outputPath = path.resolve(process.argv[2] || path.join(here, 'glyph-receipt.json'));
const executablePath = '/usr/bin/google-chrome-stable';
const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');

function comparePngInPage(request) {
  const load = async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    return { width: image.width, height: image.height, data: context.getImageData(0, 0, image.width, image.height).data };
  };
  return Promise.all([load(request.left), load(request.right)]).then(([left, right]) => {
    if (left.width !== right.width || left.height !== right.height) throw new Error('probe raster dimensions differ');
    let differentPixels = 0;
    let absoluteChannelDelta = 0;
    for (let offset = 0; offset < left.data.length; offset += 4) {
      let pixelDifferent = false;
      for (let channel = 0; channel < 3; channel += 1) {
        const delta = Math.abs(left.data[offset + channel] - right.data[offset + channel]);
        absoluteChannelDelta += delta;
        if (delta) pixelDifferent = true;
      }
      if (pixelDifferent) differentPixels += 1;
    }
    return {
      width: left.width,
      height: left.height,
      pixels: left.width * left.height,
      different_pixels: differentPixels,
      absolute_channel_delta: absoluteChannelDelta,
      byte_identical_raster: differentPixels === 0,
    };
  });
}

async function render(browser, stack, sample) {
  const context = await browser.newContext({ viewport: { width: 900, height: 220 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.setContent(`<!doctype html><style>*{box-sizing:border-box}html,body{margin:0;background:white}#probe{width:800px;height:150px;overflow:hidden;padding:20px;color:black;background:white;font-family:${stack};font-size:64px;font-weight:400;line-height:1.2;letter-spacing:0;white-space:nowrap}</style><div id="probe"></div>`);
  await page.locator('#probe').evaluate((element, text) => { element.textContent = text; }, sample);
  await page.evaluate(() => document.fonts.ready);
  const family = stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  const fontCheck = await page.evaluate(({ name }) => document.fonts.check(`64px "${name}"`), { name: family });
  const screenshot = await page.locator('#probe').screenshot({ type: 'png' });
  await context.close();
  return { screenshot, fontCheck };
}

async function compare(browser, left, right) {
  const context = await browser.newContext({ viewport: { width: 900, height: 220 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const result = await page.evaluate(comparePngInPage, {
    left: `data:image/png;base64,${left.toString('base64')}`,
    right: `data:image/png;base64,${right.toString('base64')}`,
  });
  await context.close();
  return result;
}

async function main() {
  const spec = JSON.parse(fs.readFileSync(casesPath, 'utf8'));
  const browser = await chromium.launch({ executablePath, headless: true });
  const runtimeVersion = browser.version();
  const results = [];
  try {
    for (const item of spec.cases) {
      if (item.kind === 'positive') {
        const resolved = execFileSync('fc-match', ['-f', '%{file}', item.family], { encoding: 'utf8' }).trim();
        if (resolved !== item.font_path) throw new Error(`${item.id}: fc-match resolved ${resolved}`);
        if (sha256(fs.readFileSync(item.font_path)) !== item.font_sha256) throw new Error(`${item.id}: font binary hash drift`);
      }
      const declared = [
        await render(browser, item.declared_stack, spec.sample),
        await render(browser, item.declared_stack, spec.sample),
      ];
      const generic = [
        await render(browser, item.generic, spec.sample),
        await render(browser, item.generic, spec.sample),
      ];
      const declaredStable = declared[0].screenshot.equals(declared[1].screenshot);
      const genericStable = generic[0].screenshot.equals(generic[1].screenshot);
      const raster = await compare(browser, declared[0].screenshot, generic[0].screenshot);
      const expectationPassed = item.kind === 'negative' ? raster.different_pixels === 0 : raster.different_pixels > 0;
      results.push({
        id: item.id,
        kind: item.kind,
        declared_stack: item.declared_stack,
        generic: item.generic,
        font_path: item.font_path || null,
        font_sha256: item.font_sha256 || null,
        document_fonts_check: declared.every((capture) => capture.fontCheck),
        capture_floor: {
          declared_byte_identical: declaredStable,
          generic_byte_identical: genericStable,
          declared_sha256: sha256(declared[0].screenshot),
          generic_sha256: sha256(generic[0].screenshot),
        },
        raster,
        expectation_passed: expectationPassed,
      });
    }
  } finally {
    await browser.close();
  }
  const receipt = {
    schema_version: 1,
    command: `node experiments/TYPE-COLOR-02/glyph-shape-check.js ${path.relative(rootForCommand(), outputPath)}`,
    runtime: {
      chrome_version: runtimeVersion,
      chrome_executable_path: executablePath,
      chrome_executable_sha256: sha256(fs.readFileSync(executablePath)),
    },
    inputs_sha256: {
      checker: sha256(fs.readFileSync(__filename)),
      cases: sha256(fs.readFileSync(casesPath)),
    },
    method: 'fixed 800x150 raster; exact RGB pixel comparison; no difference threshold',
    noise_floor: 'two independent PNG captures per declared and generic stack must be byte-identical',
    cases: results,
    status: results.every((item) => item.document_fonts_check
      && item.capture_floor.declared_byte_identical
      && item.capture_floor.generic_byte_identical
      && item.expectation_passed) ? 'pass' : 'fail',
    aggregate_score: null,
  };
  fs.writeFileSync(outputPath, `${JSON.stringify(receipt, null, 2)}\n`);
  console.log(`TYPE-COLOR-02 glyph checker: ${receipt.status}; ${results.map((item) => `${item.id}=${item.raster.different_pixels}`).join(', ')}`);
  if (receipt.status !== 'pass') process.exitCode = 1;
}

function rootForCommand() {
  return path.resolve(here, '..', '..');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
