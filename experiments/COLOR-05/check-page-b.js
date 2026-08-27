#!/usr/bin/env node
"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const ROOT = path.resolve(__dirname, "../..");
const PAGE_REL = "experiments/COLOR-05/page-b.html";
const CHECKER_REL = "experiments/COLOR-05/check-page-b.js";
const RECEIPT_REL = "experiments/COLOR-05/page-b-check.json";
const RENDER_REL = "experiments/COLOR-05/dev-render-b";
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 }
];
const ROLES = [
  "canvas",
  "surface",
  "surface-low",
  "surface-high",
  "plot-bg",
  "text-primary",
  "text-secondary",
  "border-subtle",
  "border-strong",
  "action-rest",
  "action-hover",
  "action-pressed",
  "text-on-action",
  "action-disabled",
  "text-disabled",
  "focus",
  "success-surface",
  "success-text",
  "warning-surface",
  "warning-text",
  "danger-surface",
  "danger-text",
  "series-1",
  "series-2",
  "series-3",
  "scrim",
  "success-solid",
  "warning-solid",
  "danger-solid",
  "table-header",
  "row-zebra",
  "row-selected",
  "tab-active-indicator",
  "link",
  "control-track",
  "code-surface",
  "avatar-chip"
];

function loadPlaywright() {
  const candidates = [
    "@playwright/test",
    path.resolve(path.dirname(process.execPath), "../lib/node_modules/@playwright/test")
  ];

  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (error) {
      if (error.code !== "MODULE_NOT_FOUND") throw error;
    }
  }

  throw new Error("Unable to resolve @playwright/test locally or beside the active Node installation");
}

function sha256File(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const input = fs.createReadStream(filePath);
    input.on("error", reject);
    input.on("data", chunk => hash.update(chunk));
    input.on("end", () => resolve(hash.digest("hex")));
  });
}

async function main() {
  const { chromium } = loadPlaywright();
  const pagePath = path.join(ROOT, PAGE_REL);
  const checkerPath = path.join(ROOT, CHECKER_REL);
  const receiptPath = path.join(ROOT, RECEIPT_REL);
  const renderPath = path.join(ROOT, RENDER_REL);
  const executablePath = '/usr/bin/google-chrome-stable';

  await fsp.mkdir(renderPath, { recursive: true });

  const [checkerSha256, pageSha256, executableSha256] = await Promise.all([
    sha256File(checkerPath),
    sha256File(pagePath),
    sha256File(executablePath)
  ]);

  const browser = await chromium.launch({ headless: true, executablePath });
  const chromeVersion = browser.version();
  const results = [];

  try {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({ viewport });
      const pageErrors = [];
      const consoleErrors = [];
      const nonLocalRequests = [];

      page.on("pageerror", error => pageErrors.push(error.message));
      page.on("console", message => {
        if (message.type() === "error") consoleErrors.push(message.text());
      });
      page.on("request", request => {
        const protocol = new URL(request.url()).protocol;
        if (protocol !== "file:" && protocol !== "data:") nonLocalRequests.push(request.url());
      });

      await page.goto(pathToFileURL(pagePath).href, { waitUntil: "load" });

      const details = await page.evaluate(roleNames => {
        const root = document.documentElement;
        const body = document.body;
        const style = getComputedStyle(root);
        const values = Object.fromEntries(
          roleNames.map(role => [role, style.getPropertyValue(`--color-${role}`).trim()])
        );
        const marks = [...document.querySelectorAll("svg polyline[data-color-series=regional-latency]")];
        const allPolylines = [...document.querySelectorAll("svg polyline")];
        const disabled = [...document.querySelectorAll(":disabled")];
        const inert = [...document.querySelectorAll("[inert]")];

        return {
          locationSearch: location.search,
          activeCss: root.dataset.activeCss,
          externalStylesheets: document.querySelectorAll("link[rel=stylesheet]").length,
          roleCount: roleNames.length,
          resolvedRoleCount: Object.values(values).filter(Boolean).length,
          unresolvedRoles: Object.entries(values).filter(([, value]) => !value).map(([role]) => role),
          documentClientWidth: root.clientWidth,
          documentScrollWidth: root.scrollWidth,
          bodyClientWidth: body.clientWidth,
          bodyScrollWidth: body.scrollWidth,
          commonSeriesMarkCount: marks.length,
          totalPolylineCount: allPolylines.length,
          commonSeriesValues: [...new Set(marks.map(mark => mark.dataset.colorSeries))],
          nativeDisabledCount: disabled.length,
          allDisabledNative: disabled.length > 0 && disabled.every(element => element.disabled === true),
          nativeInertCount: inert.length,
          allInertNative: inert.length > 0 && inert.every(element => element.inert === true)
        };
      }, ROLES);

      const checks = {
        noPageErrors: pageErrors.length === 0,
        noConsoleErrors: consoleErrors.length === 0,
        noHorizontalOverflow:
          details.documentScrollWidth <= details.documentClientWidth &&
          details.bodyScrollWidth <= details.bodyClientWidth,
        all37RoleVariablesResolve:
          details.roleCount === 37 &&
          details.resolvedRoleCount === 37 &&
          details.unresolvedRoles.length === 0,
        exactlyThreeCommonSeriesMarks:
          details.commonSeriesMarkCount === 3 &&
          details.totalPolylineCount === 3 &&
          details.commonSeriesValues.length === 1 &&
          details.commonSeriesValues[0] === "regional-latency",
        nativeDisabledExists: details.nativeDisabledCount > 0 && details.allDisabledNative,
        nativeInertExists: details.nativeInertCount > 0 && details.allInertNative,
        fallbackCssOnly:
          details.activeCss === "default" &&
          details.externalStylesheets === 0 &&
          details.locationSearch === "",
        noNetworkRequests: nonLocalRequests.length === 0
      };
      const screenshotName = `page-b-${viewport.width}x${viewport.height}.png`;

      await page.screenshot({
        path: path.join(renderPath, screenshotName),
        fullPage: false
      });

      results.push({
        viewport,
        screenshot: `${RENDER_REL}/${screenshotName}`,
        checks,
        details: {
          ...details,
          pageErrors,
          consoleErrors,
          nonLocalRequests
        }
      });

      await page.close();
    }
  } finally {
    await browser.close();
  }

  const passed = results.every(result => Object.values(result.checks).every(Boolean));
  const receipt = {
    schema_version: 2,
    checker: {
      path: CHECKER_REL,
      sha256: checkerSha256
    },
    source: PAGE_REL,
    source_sha256: pageSha256,
    browser: {
      chrome_version: chromeVersion,
      executable_path: executablePath,
      executable_sha256: executableSha256
    },
    checked_at: new Date().toISOString(),
    css_mode: "fallback only; file URL without css query parameter",
    passed,
    results
  };

  await fsp.writeFile(receiptPath, `${JSON.stringify(receipt, null, 2)}\n`);
  console.log(JSON.stringify({
    passed,
    checker_sha256: checkerSha256,
    source_sha256: pageSha256,
    chrome_version: chromeVersion,
    executable_path: executablePath,
    executable_sha256: executableSha256,
    viewports: results.map(result => ({ viewport: result.viewport, checks: result.checks }))
  }, null, 2));

  if (!passed) process.exitCode = 1;
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
