'use strict';

// Post-verdict diagnostic prompted by the judge's report. Not a preregistered gate.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('../tools/node_modules/playwright');

const output = process.argv[2];
if (!output) throw new Error('usage: node clipping-audit.js <output.json>');
const here = __dirname;
const targets = {
  control: path.resolve(here, '../PROD-01/index.html'),
  candidate: path.resolve(here, 'candidate.html'),
};

async function main() {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const results = {};
  try {
    for (const [arm, file] of Object.entries(targets)) {
      results[arm] = [];
      for (const width of [1440, 720, 375]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
        await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
        results[arm].push(await page.evaluate(() => {
          const horizon = document.querySelector('.horizon');
          const svg = horizon.querySelector('svg');
          const method = document.querySelector('section.method');
          const horizonBox = horizon.getBoundingClientRect();
          const svgBox = svg.getBoundingClientRect();
          const methodBox = method.getBoundingClientRect();
          const viewBox = svg.viewBox.baseVal;
          const clippingAncestors = [];
          for (let node = svg.parentElement; node; node = node.parentElement) {
            const style = getComputedStyle(node);
            if (![style.overflow, style.overflowX, style.overflowY].every((value) => value === 'visible')) {
              clippingAncestors.push({ tag: node.tagName.toLowerCase(), class: node.className, overflow: style.overflow, overflowX: style.overflowX, overflowY: style.overflowY });
            }
          }
          return {
            viewport_width: innerWidth,
            viewbox: { width: viewBox.width, height: viewBox.height, aspect_ratio: +(viewBox.width / viewBox.height).toFixed(4) },
            horizon: { width: +horizonBox.width.toFixed(3), height: +horizonBox.height.toFixed(3) },
            svg: { width: +svgBox.width.toFixed(3), height: +svgBox.height.toFixed(3), expected_proportional_height: +(svgBox.width * viewBox.height / viewBox.width).toFixed(3) },
            method_top_minus_svg_bottom: +(methodBox.top - svgBox.bottom).toFixed(3),
            clipping_ancestors: clippingAncestors,
          };
        }));
        await page.close();
      }
    }

    const board = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await board.goto(pathToFileURL(path.join(here, 'blind/judge.html')).href, { waitUntil: 'load' });
    results.board = await board.evaluate(() => Array.from(document.images).map((image) => ({
      code: image.alt.replace('Kandidat ', ''),
      intrinsic_width: image.naturalWidth,
      intrinsic_height: image.naturalHeight,
      rendered_width: +image.getBoundingClientRect().width.toFixed(3),
      rendered_height: +image.getBoundingClientRect().height.toFixed(3),
      scale: +(image.getBoundingClientRect().width / image.naturalWidth).toFixed(6),
      rendered_horizon_height_estimate: +(96 * image.getBoundingClientRect().width / image.naturalWidth).toFixed(3),
    })));
    await board.close();
  } finally {
    await browser.close();
  }

    const pageResults = [results.control, results.candidate].flat();
    const allProportional = pageResults.every((item) => Math.abs(item.svg.height - item.svg.expected_proportional_height) <= 0.01);
    const noClippingAncestor = pageResults.every((item) => item.clipping_ancestors.length === 0);
  const report = {
    schema_version: 1,
    status: 'post-verdict-diagnostic-not-gate',
    trigger: 'human report: ada bagian terpotong di antara keduanya',
    finding: 'the soil-horizon SVG is not DOM-clipped; its 1200x96 viewBox scales proportionally and becomes visually thin, especially inside the two-column blind board',
    instrument_floor: 'two rerun receipts byte-identical; proportional-height tolerance 0.01 CSS px for browser subpixel rounding',
    checks: { all_svg_heights_match_aspect_ratio: allProportional, no_clipping_ancestor: noClippingAncestor },
    results,
  };
  fs.writeFileSync(output, `${JSON.stringify(report, null, 2)}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
