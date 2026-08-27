'use strict';

// COLOR-03 — sampling piksel HASIL COMPOSITING dari specimen yang dirender.
//
// Alat ini tidak menghitung kontras. Ia hanya mengumpulkan histogram warna di
// dalam kotak tiap probe, lalu menyerahkannya ke analyze-audit.py yang memakai
// matematika warna COLOR-01. Pemisahan itu disengaja: satu implementasi warna
// untuk tiga eksperimen, dan tidak ada aritmetika kontras yang ditulis dua kali.
//
// Tangkapan di-decode oleh browser itu sendiri ke OffscreenCanvas, jadi tidak
// ada dependensi decoder tambahan dan piksel yang dibaca adalah piksel yang
// benar-benar dicat, termasuk hasil alpha compositing berlapis.
//
// Pemakaian: node experiments/COLOR-03/audit-adjacency.js

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const specimenPath = path.join(here, 'specimen.html');
const adjacencyPath = path.join(here, 'adjacency-spec.json');
const thresholdsPath = path.join(here, 'thresholds.json');
const outputPath = path.join(here, 'samples.json');
const renderDir = path.join(here, 'render');
const arms = ['a0', 'a1', 'b', 'c'];
const viewport = { width: 1440, height: 900 };

function sha256OfBuffer(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function sha256OfFile(file) {
  return sha256OfBuffer(fs.readFileSync(file));
}

(async () => {
  const adjacency = JSON.parse(fs.readFileSync(adjacencyPath, 'utf8'));
  const thresholds = JSON.parse(fs.readFileSync(thresholdsPath, 'utf8'));
  const replicates = thresholds.instrument.capture_replicates;
  fs.mkdirSync(renderDir, { recursive: true });

  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const captures = [];
  const pageErrors = [];
  const failedRequests = [];

  for (const arm of arms) {
    for (let replicate = 1; replicate <= replicates; replicate += 1) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.on('pageerror', (error) => pageErrors.push(`${arm}#${replicate}: ${String(error)}`));
      page.on('requestfailed', (request) => failedRequests.push(
        `${arm}#${replicate}: ${request.url()} ${request.failure()?.errorText || 'failed'}`,
      ));

      await page.goto(`file://${specimenPath}?arm=${arm}`, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);

      const layout = await page.evaluate((probeList) => {
        const root = document.documentElement;
        const rects = {};
        const missing = [];
        for (const probe of probeList) {
          const node = document.querySelector(probe.selector);
          if (!node) { missing.push(probe.id); continue; }
          const box = node.getBoundingClientRect();
          rects[probe.id] = {
            x: box.left + window.scrollX,
            y: box.top + window.scrollY,
            width: box.width,
            height: box.height,
          };
        }
        return {
          rects,
          missing,
          activeArm: root.getAttribute('data-arm'),
          clientWidth: root.clientWidth,
          scrollWidth: root.scrollWidth,
          scrollHeight: root.scrollHeight,
          appliedStylesheets: Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map((link) => link.getAttribute('href')),
        };
      }, adjacency.probes);

      const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
      const screenshotPath = path.join(renderDir, `${arm}-replicate-${replicate}.png`);
      fs.writeFileSync(screenshotPath, screenshot);

      const dataUrl = `data:image/png;base64,${screenshot.toString('base64')}`;
      const sampled = await page.evaluate(async ({ url, rects, probeList }) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context2d = canvas.getContext('2d', { willReadFrequently: true });
        context2d.drawImage(image, 0, 0);
        const full = context2d.getImageData(0, 0, image.width, image.height).data;

        const tally = (x0, y0, x1, y1) => {
          const counts = new Map();
          for (let y = y0; y < y1; y += 1) {
            for (let x = x0; x < x1; x += 1) {
              const offset = (y * image.width + x) * 4;
              const key = (full[offset] << 16) | (full[offset + 1] << 8) | full[offset + 2];
              counts.set(key, (counts.get(key) || 0) + 1);
            }
          }
          return Array.from(counts.entries())
            .map(([key, count]) => [(key >> 16) & 255, (key >> 8) & 255, key & 255, count])
            .sort((left, right) => right[3] - left[3]);
        };

        const probes = {};
        for (const probe of probeList) {
          const rect = rects[probe.id];
          if (!rect) continue;
          const x0 = Math.max(0, Math.round(rect.x));
          const y0 = Math.max(0, Math.round(rect.y));
          const x1 = Math.min(image.width, Math.round(rect.x + rect.width));
          const y1 = Math.min(image.height, Math.round(rect.y + rect.height));
          const histogram = (x1 > x0 && y1 > y0) ? tally(x0, y0, x1, y1) : [];
          probes[probe.id] = {
            kind: probe.kind,
            window: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 },
            pixels: (x1 - x0) * (y1 - y0),
            histogram,
          };
        }

        const wholeImage = tally(0, 0, image.width, image.height);
        return {
          image: { width: image.width, height: image.height },
          probes,
          full_histogram: wholeImage,
        };
      }, { url: dataUrl, rects: layout.rects, probeList: adjacency.probes });

      captures.push({
        arm,
        replicate,
        active_arm_attribute: layout.activeArm,
        applied_stylesheets: layout.appliedStylesheets,
        missing_probes: layout.missing,
        horizontal_overflow: layout.scrollWidth > layout.clientWidth,
        client_width: layout.clientWidth,
        scroll_width: layout.scrollWidth,
        document_height: layout.scrollHeight,
        screenshot: path.relative(here, screenshotPath),
        screenshot_sha256: sha256OfBuffer(screenshot),
        ...sampled,
      });

      await context.close();
    }
  }

  await browser.close();

  const receipt = {
    schema_version: 1,
    command: 'node experiments/COLOR-03/audit-adjacency.js',
    viewport,
    device_scale_factor: 1,
    replicates,
    arms,
    inputs_sha256: {
      specimen_html: sha256OfFile(specimenPath),
      adjacency_spec_json: sha256OfFile(adjacencyPath),
      thresholds_json: sha256OfFile(thresholdsPath),
      sampler_js: sha256OfFile(__filename),
      arm_a0_css: sha256OfFile(path.join(here, 'arm-a0.css')),
      arm_a1_css: sha256OfFile(path.join(here, 'arm-a1.css')),
      arm_b_css: sha256OfFile(path.join(here, 'arm-b.css')),
      arm_c_css: sha256OfFile(path.join(here, 'arm-c.css')),
    },
    sampling_method: {
      decode: 'tangkapan PNG di-decode browser ke OffscreenCanvas; nol dependensi decoder tambahan',
      window: 'kotak batas elemen ber-data-probe, dibulatkan ke piksel bulat',
      coordinates: 'koordinat dokumen (halaman tidak pernah digulir), cocok dengan tangkapan fullPage',
    },
    page_errors: pageErrors,
    failed_requests: failedRequests,
    captures,
  };

  fs.writeFileSync(outputPath, `${JSON.stringify(receipt)}\n`);

  const missing = captures.flatMap((capture) => capture.missing_probes);
  const overflow = captures.filter((capture) => capture.horizontal_overflow);
  console.log(`captures: ${captures.length} (${arms.length} lengan x ${replicates} replikat)`);
  console.log(`probe hilang: ${missing.length}, overflow horizontal: ${overflow.length}, error halaman: ${pageErrors.length}`);
  if (missing.length || overflow.length || pageErrors.length || failedRequests.length) {
    console.error(JSON.stringify({ missing, overflow: overflow.map((item) => item.arm), pageErrors, failedRequests }, null, 2));
    process.exitCode = 1;
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
