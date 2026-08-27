'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('../tools/node_modules/playwright');

const DEFAULT_VIEWPORT = { width: 1100, height: 900 };
const NATIVE_CONTROLS = new Set(['button', 'input', 'select', 'textarea', 'a', 'summary']);
const CONTROL_ROLES = new Set([
  'button', 'checkbox', 'combobox', 'link', 'listbox', 'menuitem', 'menuitemcheckbox',
  'menuitemradio', 'option', 'radio', 'scrollbar', 'searchbox', 'slider', 'spinbutton',
  'switch', 'tab', 'textbox', 'treeitem',
]);

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function sha256File(file) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const input = fs.createReadStream(file);
    input.on('error', reject);
    input.on('data', (chunk) => hash.update(chunk));
    input.on('end', () => resolve(hash.digest('hex')));
  });
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function dotted(object, key) {
  let cursor = object;
  for (const part of key.split('.')) {
    if (!cursor || !Object.prototype.hasOwnProperty.call(cursor, part)) {
      throw new Error(`threshold key not found in source: ${key}`);
    }
    cursor = cursor[part];
  }
  return cursor;
}

function sentinelFor(role, salt) {
  const digest = crypto.createHash('sha256').update(`${role}#${salt}`).digest();
  return [2 + (digest[0] % 251), 2 + (digest[1] % 251), 2 + (digest[2] % 251)];
}

function aliasFree(colours, keys) {
  for (let left = 0; left < colours.length; left += 1) {
    for (let right = left + 1; right < colours.length; right += 1) {
      const leftKey = colours[left].join(',');
      const rightKey = colours[right].join(',');
      for (let step = 1; step <= 254; step += 1) {
        const proportion = step / 255;
        const mixed = [0, 1, 2].map((channel) => Math.round(
          colours[left][channel] * (1 - proportion) + colours[right][channel] * proportion,
        )).join(',');
        if (keys.has(mixed) && mixed !== leftKey && mixed !== rightKey) return false;
      }
    }
  }
  return true;
}

function buildSentinels(roles, maximumSalt = 512) {
  if (!Array.isArray(roles) || roles.length === 0 || new Set(roles).size !== roles.length) {
    throw new Error('roles must be a non-empty unique string array');
  }
  for (let salt = 0; salt <= maximumSalt; salt += 1) {
    const colours = roles.map((role) => sentinelFor(role, salt));
    const keys = new Set(colours.map((rgb) => rgb.join(',')));
    if (keys.size === roles.length && aliasFree(colours, keys)) {
      return { salt, colours: Object.fromEntries(roles.map((role, index) => [role, colours[index]])) };
    }
  }
  throw new Error(`no unique alias-free sentinel palette found through salt ${maximumSalt}`);
}

function identityCss(roles, sentinels, requestedTokens) {
  const lines = [':root {'];
  for (const role of roles) {
    const token = requestedTokens[role];
    if (!token || !token.parsed) throw new Error(`requested CSS does not resolve --color-${role}`);
    const [red, green, blue] = sentinels.colours[role];
    const alpha = token.parsed.a;
    lines.push(alpha === 1
      ? `  --color-${role}: rgb(${red}, ${green}, ${blue});`
      : `  --color-${role}: rgba(${red}, ${green}, ${blue}, ${alpha});`);
  }
  lines.push('}');
  return lines.join('\n');
}

function verifyAlphaCompositeAliases(roles, colours, requestedTokens) {
  const layers = roles.map((role) => ({
    role,
    rgb: colours[role],
    alpha: requestedTokens[role].parsed.a,
  }));
  const sentinelByKey = new Map(layers.map((layer) => [layer.rgb.join(','), layer.role]));
  const over = (foreground, backdrop) => {
    const alpha = foreground.alpha + backdrop.alpha * (1 - foreground.alpha);
    if (alpha === 0) return { rgb: [0, 0, 0], alpha: 0 };
    return {
      rgb: [0, 1, 2].map((channel) => Math.round((
        foreground.rgb[channel] * foreground.alpha
        + backdrop.rgb[channel] * backdrop.alpha * (1 - foreground.alpha)
      ) / alpha)),
      alpha,
    };
  };
  const twoLayerAliases = [];
  const threeLayerAliases = [];
  for (const foreground of layers) {
    for (const backdrop of layers) {
      const composite = over(foreground, backdrop);
      const alias = sentinelByKey.get(composite.rgb.join(','));
      if (alias && alias !== foreground.role && alias !== backdrop.role) {
        twoLayerAliases.push({ layers: [foreground.role, backdrop.role], alias, rgb: composite.rgb });
      }
      for (const bottom of layers) {
        const threeLayer = over(foreground, over(backdrop, bottom));
        const threeAlias = sentinelByKey.get(threeLayer.rgb.join(','));
        if (threeAlias && ![foreground.role, backdrop.role, bottom.role].includes(threeAlias)) {
          threeLayerAliases.push({
            layers: [foreground.role, backdrop.role, bottom.role], alias: threeAlias, rgb: threeLayer.rgb,
          });
        }
      }
    }
  }
  return {
    method: 'rounded sRGB source-over using each requested token alpha; aliases to participating layer roles are not third-role aliases',
    requested_alpha_by_role: Object.fromEntries(layers.map((layer) => [layer.role, layer.alpha])),
    requested_alpha_values: Array.from(new Set(layers.map((layer) => layer.alpha))).sort((a, b) => a - b),
    two_layer: { combinations_checked: layers.length ** 2, alias_free_verified: twoLayerAliases.length === 0, aliases: twoLayerAliases },
    three_layer: { combinations_checked: layers.length ** 3, alias_free_verified: threeLayerAliases.length === 0, aliases: threeLayerAliases },
  };
}

function classifyPolicy(edge, policy, thresholds) {
  const rule = policy.kinds[edge.kind];
  if (!rule) throw new Error(`no conformance policy for derived kind: ${edge.kind}`);
  let binding = rule.binding;
  if (binding === 'only_on_control') binding = !!edge.control;
  if (binding === 'only_when_colour_only') binding = edge.color_only === true;
  const thresholdKey = edge.kind === 'text' && edge.large_text
    ? rule.large_threshold_key
    : rule.threshold_key;
  const referenceKey = rule.reference_threshold_key;
  return {
    ...edge,
    binding: binding === true,
    measure: rule.measure,
    threshold_key: thresholdKey || null,
    threshold_value: thresholdKey ? dotted(thresholds, thresholdKey) : null,
    reference_threshold_key: referenceKey || null,
    reference_threshold_value: referenceKey ? dotted(thresholds, referenceKey) : null,
  };
}

/* This function is stringified and evaluated in the browser. */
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
  const root = getComputedStyle(document.documentElement);
  return Object.fromEntries(roles.map((role) => {
    const requested = root.getPropertyValue(`--color-${role}`).trim();
    return [role, { requested, parsed: requested ? parse(requested) : null }];
  }));
}

/* This function is stringified and evaluated in the browser. */
function collectDomInPage(sentinelEntries) {
  const sentinelByRgb = new Map(sentinelEntries.map(([role, rgb]) => [rgb.join(','), role]));
  const parse = (value) => {
    const match = /rgba?\(([^)]+)\)/.exec(value || '');
    if (!match) return null;
    const parts = match[1].split(',').map((part) => Number.parseFloat(part.trim()));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length === 4 ? parts[3] : 1 };
  };
  const roleOf = (colour) => colour && sentinelByRgb.get([colour.r, colour.g, colour.b].join(','));
  const visible = (element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return box.width > 0 && box.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
  };
  const idOf = (element) => {
    const annotated = element.closest('[data-color-id]');
    if (annotated) return annotated.getAttribute('data-color-id');
    const pieces = [];
    let cursor = element;
    while (cursor && cursor.nodeType === 1) {
      let piece = cursor.tagName.toLowerCase();
      if (cursor.id) { pieces.unshift(`${piece}#${cursor.id}`); break; }
      const siblings = cursor.parentElement
        ? Array.from(cursor.parentElement.children).filter((item) => item.tagName === cursor.tagName)
        : [];
      if (siblings.length > 1) piece += `:nth-of-type(${siblings.indexOf(cursor) + 1})`;
      pieces.unshift(piece);
      cursor = cursor.parentElement;
    }
    return pieces.join('>');
  };
  const stateOf = (element) => {
    if (element.closest('[inert]')) return 'inert';
    if (element.closest('button:disabled,input:disabled,select:disabled,textarea:disabled,option:disabled,optgroup:disabled,fieldset:disabled')) return 'disabled';
    return null;
  };
  const controlOf = (element) => {
    const host = element.closest('button,input,select,textarea,a,summary,[role]');
    if (!host) return false;
    const tag = host.tagName.toLowerCase();
    const role = host.getAttribute('role');
    return ['button', 'input', 'select', 'textarea', 'a', 'summary'].includes(tag)
      || ['button', 'checkbox', 'combobox', 'link', 'listbox', 'menuitem', 'menuitemcheckbox',
        'menuitemradio', 'option', 'radio', 'scrollbar', 'searchbox', 'slider', 'spinbutton',
        'switch', 'tab', 'textbox', 'treeitem'].includes(role);
  };
  const rectOf = (box) => ({
    x: box.left + scrollX,
    y: box.top + scrollY,
    width: box.width,
    height: box.height,
  });
  const paintedBackdrop = (element, includeSelf) => {
    let cursor = includeSelf ? element : element.parentElement;
    const chain = [];
    while (cursor) {
      const colour = parse(getComputedStyle(cursor).backgroundColor);
      if (colour && colour.a > 0) {
        chain.push({ site: idOf(cursor), role: roleOf(colour) || null, rgba: colour });
        if (colour.a === 1) break;
      }
      cursor = cursor.parentElement;
    }
    return chain;
  };

  const elements = Array.from(document.querySelectorAll('body, body *')).filter(visible);
  const textSites = [];
  const exclusions = [];
  const ordinal = new Map();
  let documentOrder = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let textNode;
  while ((textNode = walker.nextNode())) {
    if (!textNode.textContent.trim()) continue;
    const element = textNode.parentElement;
    if (!element || !visible(element)) continue;
    const range = document.createRange();
    range.selectNodeContents(textNode);
    const boxes = Array.from(range.getClientRects()).filter((box) => box.width > 0 && box.height > 0);
    if (!boxes.length) continue;
    const number = ordinal.get(element) || 0;
    ordinal.set(element, number + 1);
    const baseSite = idOf(element);
    const site = number === 0 ? baseSite : `${baseSite}#text-${number}`;
    const state = stateOf(element);
    if (state) {
      exclusions.push({ kind: 'text', site: baseSite, reason: state, text: textNode.textContent.trim() });
      continue;
    }
    const style = getComputedStyle(element);
    const colour = parse(style.color);
    const markRole = roleOf(colour);
    const block = element.closest('[data-color-text-flow]')
      || (() => {
        let cursor = element;
        while (cursor && ['inline', 'contents'].includes(getComputedStyle(cursor).display)) cursor = cursor.parentElement;
        return cursor;
      })();
    for (const box of boxes) {
      textSites.push({
        kind: 'text', site, element_site: baseSite, text: textNode.textContent.trim(),
        document_order: documentOrder,
        rect: rectOf(box), declared_mark: colour, mark_role: markRole || null,
        backdrop_chain: paintedBackdrop(element, true),
        font_size: Number.parseFloat(style.fontSize),
        font_weight: Number.parseInt(style.fontWeight, 10) || 400,
        rendered_text_style: {
          decoration_line: style.textDecorationLine,
          decoration_style: style.textDecorationStyle,
          font_style: style.fontStyle,
        },
        control: controlOf(element),
        flow: block ? (block.getAttribute('data-color-text-flow') || idOf(block)) : null,
      });
      documentOrder += 1;
    }
  }

  const marks = [];
  const paintings = [];
  for (const element of elements) {
    const style = getComputedStyle(element);
    const site = idOf(element);
    const state = stateOf(element);
    const background = parse(style.backgroundColor);
    if (background && background.a > 0 && !state) {
      paintings.push({
        site, rect: rectOf(element.getBoundingClientRect()), colour: background,
        role: roleOf(background) || null, backdrop_chain: paintedBackdrop(element, false),
      });
    }

    const tag = element.tagName.toLowerCase();
    const isSvgShape = ['circle', 'ellipse', 'line', 'path', 'polygon', 'polyline', 'rect'].includes(tag);
    if (isSvgShape) {
      for (const [kind, property] of [['graphic_fill', 'fill'], ['graphic_stroke', 'stroke']]) {
        const colour = parse(style[property]);
        const width = kind === 'graphic_stroke' ? Number.parseFloat(style.strokeWidth) : 1;
        if (!colour || colour.a === 0 || width <= 0) continue;
        if (state) { exclusions.push({ kind, site, reason: state }); continue; }
        marks.push({
          kind, site, rect: rectOf(element.getBoundingClientRect()), declared_mark: colour,
          mark_role: roleOf(colour) || null, backdrop_chain: paintedBackdrop(element, false),
          control: false,
          series: element.closest('[data-color-series]')
            ? element.closest('[data-color-series]').getAttribute('data-color-series')
            : null,
          series_annotation_source: element.hasAttribute('data-color-series') ? 'direct' : 'nearest_ancestor',
        });
      }
    }

    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const width = Number.parseFloat(style[`border${side}Width`]) || 0;
      const borderStyle = style[`border${side}Style`];
      const colour = parse(style[`border${side}Color`]);
      if (width <= 0 || ['none', 'hidden'].includes(borderStyle) || !colour || colour.a === 0) continue;
      if (state) { exclusions.push({ kind: 'border', site, reason: state, side: side.toLowerCase() }); continue; }
      marks.push({
        kind: 'border', site, side: side.toLowerCase(), rect: rectOf(element.getBoundingClientRect()),
        declared_mark: colour, mark_role: roleOf(colour) || null,
        inner_chain: paintedBackdrop(element, true), outer_chain: paintedBackdrop(element, false),
        control: controlOf(element),
      });
    }
    const outlineWidth = Number.parseFloat(style.outlineWidth) || 0;
    const outline = parse(style.outlineColor);
    if (outlineWidth > 0 && style.outlineStyle !== 'none' && outline && outline.a > 0) {
      if (state) exclusions.push({ kind: 'outline', site, reason: state });
      else {
        const box = rectOf(element.getBoundingClientRect());
        const offset = Number.parseFloat(style.outlineOffset) || 0;
        const expansion = Math.max(0, outlineWidth + offset);
        marks.push({
          kind: 'outline', site,
          rect: { x: box.x - expansion, y: box.y - expansion, width: box.width + 2 * expansion, height: box.height + 2 * expansion },
          declared_mark: outline, mark_role: roleOf(outline) || null,
          inner_chain: paintedBackdrop(element, true), outer_chain: paintedBackdrop(element, false),
          control: controlOf(element),
        });
      }
    }
  }

  return { textSites, marks, paintings, exclusions };
}

/* This function is stringified and evaluated in the browser. */
async function inspectPixelsInPage(request) {
  const image = new Image();
  image.src = request.url;
  await image.decode();
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, image.width, image.height).data;
  const keyAt = (x, y) => {
    const offset = (y * image.width + x) * 4;
    return `${pixels[offset]},${pixels[offset + 1]},${pixels[offset + 2]}`;
  };
  const histograms = {};
  for (const item of request.rects) {
    const counts = new Map();
    const left = Math.max(0, Math.floor(item.rect.x));
    const top = Math.max(0, Math.floor(item.rect.y));
    const right = Math.min(image.width, Math.ceil(item.rect.x + item.rect.width));
    const bottom = Math.min(image.height, Math.ceil(item.rect.y + item.rect.height));
    for (let y = top; y < bottom; y += 1) {
      for (let x = left; x < right; x += 1) {
        const key = keyAt(x, y);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    histograms[item.id] = Array.from(counts.entries())
      .map(([rgb, count]) => ({ rgb: rgb.split(',').map(Number), count }))
      .sort((a, b) => b.count - a.count);
  }

  const sentinelKeys = new Set(request.sentinelEntries.map((entry) => entry[1].join(',')));
  const exactCounts = new Map();
  const boundaries = new Map();
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      const key = keyAt(x, y);
      if (sentinelKeys.has(key)) exactCounts.set(key, (exactCounts.get(key) || 0) + 1);
      for (const [otherX, otherY] of [[x + 1, y], [x, y + 1]]) {
        if (otherX >= image.width || otherY >= image.height) continue;
        const other = keyAt(otherX, otherY);
        if (key === other || !sentinelKeys.has(key) || !sentinelKeys.has(other)) continue;
        const pair = key < other ? `${key}|${other}` : `${other}|${key}`;
        boundaries.set(pair, (boundaries.get(pair) || 0) + 1);
      }
    }
  }
  return {
    histograms,
    exactCounts: Object.fromEntries(exactCounts),
    boundaries: Array.from(boundaries.entries()),
    image: { width: image.width, height: image.height },
  };
}

function colourLabel(rgb, sentinelByKey) {
  if (!rgb) return null;
  return sentinelByKey.get(rgb.join(',')) || `composite:${rgb.join('-')}`;
}

function firstBackdrop(chain) {
  if (!chain || !chain.length) return null;
  return chain[0].role || `declared-composite:${chain[0].rgba.r}-${chain[0].rgba.g}-${chain[0].rgba.b}-${chain[0].rgba.a}`;
}

function edgeKey(edge) {
  return [edge.kind, edge.variant || '', edge.a, edge.b, edge.site].join('|');
}

async function deriveGraph(options) {
  const htmlPath = path.resolve(options.htmlPath);
  const roles = options.roles;
  const cssText = options.cssText || '';
  const policyPath = path.resolve(options.policyPath);
  const policy = readJson(policyPath);
  const thresholdPath = path.resolve(path.dirname(policyPath), policy.threshold_source);
  const thresholds = readJson(thresholdPath);
  const viewport = options.viewport || DEFAULT_VIEWPORT;
  const sentinels = buildSentinels(roles);
  const sentinelEntries = roles.map((role) => [role, sentinels.colours[role]]);
  const sentinelByKey = new Map(sentinelEntries.map(([role, rgb]) => [rgb.join(','), role]));

  for (const rule of Object.values(policy.kinds)) {
    if (rule.threshold_key) dotted(thresholds, rule.threshold_key);
    if (rule.large_threshold_key) dotted(thresholds, rule.large_threshold_key);
    if (rule.reference_threshold_key) dotted(thresholds, rule.reference_threshold_key);
  }
  dotted(thresholds, policy.pixel_support.text_threshold_key);
  dotted(thresholds, policy.pixel_support.mark_threshold_key);

  const executablePath = path.resolve(options.executablePath || '/usr/bin/google-chrome-stable');
  const executableSha256 = await sha256File(executablePath);
  const browser = await chromium.launch({
    executablePath,
    headless: true,
  });
  const chromeVersion = browser.version();
  const pageErrors = [];
  const render = async (identity, collect) => {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(String(error)));
    await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
    if (cssText) await page.addStyleTag({ content: cssText });
    const requestedTokens = await page.evaluate(parseTokensInPage, roles);
    if (identity) await page.addStyleTag({ content: identityCss(roles, sentinels, requestedTokens) });
    await page.evaluate(() => document.fonts.ready);
    const dom = collect ? await page.evaluate(collectDomInPage, sentinelEntries) : null;
    const screenshot = await page.screenshot({ fullPage: true, type: 'png' });
    return { context, page, requestedTokens, dom, screenshot };
  };

  let first;
  let repeat;
  try {
    first = await render(true, true);
    repeat = await render(true, false);
    const rects = [];
    first.dom.textSites.forEach((site, index) => rects.push({ id: `text:${index}`, rect: site.rect }));
    first.dom.marks.forEach((site, index) => rects.push({ id: `mark:${index}`, rect: site.rect }));
    const pixelData = await first.page.evaluate(inspectPixelsInPage, {
      url: `data:image/png;base64,${first.screenshot.toString('base64')}`,
      rects,
      sentinelEntries,
    });

    const domWitnesses = [];
    const pixelWitnesses = [];
    const candidateEdges = [];
    const exclusions = [...first.dom.exclusions];
    const textSupportKey = policy.pixel_support.text_threshold_key;
    const markSupportKey = policy.pixel_support.mark_threshold_key;
    const support = dotted(thresholds, textSupportKey);
    const markSupport = dotted(thresholds, markSupportKey);

    first.dom.textSites.forEach((site, index) => {
      const histogram = pixelData.histograms[`text:${index}`] || [];
      const wanted = site.declared_mark
        ? [site.declared_mark.r, site.declared_mark.g, site.declared_mark.b]
        : null;
      const exact = wanted && histogram.find((entry) => entry.rgb.join(',') === wanted.join(',') && entry.count >= support);
      const backdrop = histogram.find((entry) => !wanted || entry.rgb.join(',') !== wanted.join(','));
      const domId = `dom-text-${domWitnesses.length}`;
      domWitnesses.push({
        id: domId, kind: 'text', site: site.element_site, text: site.text,
        declared_mark_role: site.mark_role, backdrop_chain: site.backdrop_chain,
        font_size: site.font_size, font_weight: site.font_weight,
        rendered_text_style: site.rendered_text_style,
      });
      if (!site.mark_role || !exact || !backdrop) {
        exclusions.push({ kind: 'text', site: site.element_site, reason: 'unresolved_pixel_identity' });
        return;
      }
      const pixelId = `pixel-text-${pixelWitnesses.length}`;
      pixelWitnesses.push({
        id: pixelId, kind: 'text', site: site.element_site, exact_mark_pixels: exact.count,
        backdrop_mode_rgb: backdrop.rgb, backdrop_mode_pixels: backdrop.count,
      });
      const largeText = site.font_size >= 24
        || (site.font_weight >= 700 && site.font_size >= (14 * 96 / 72));
      candidateEdges.push({
        kind: 'text', variant: null, a: site.mark_role,
        b: colourLabel(backdrop.rgb, sentinelByKey), site: site.element_site,
        control: site.control, large_text: largeText,
        dom_witness: domId, pixel_witness: pixelId,
      });
    });

    first.dom.marks.forEach((site, index) => {
      const histogram = pixelData.histograms[`mark:${index}`] || [];
      const wanted = site.declared_mark
        ? [site.declared_mark.r, site.declared_mark.g, site.declared_mark.b]
        : null;
      const exact = wanted && histogram.find((entry) => entry.rgb.join(',') === wanted.join(','));
      const domId = `dom-mark-${domWitnesses.length}`;
      domWitnesses.push({
        id: domId, kind: site.kind, site: site.site, side: site.side || null,
        declared_mark_role: site.mark_role,
        backdrop_chain: site.backdrop_chain || null,
        inner_chain: site.inner_chain || null, outer_chain: site.outer_chain || null,
      });
      if (!site.mark_role || !exact || exact.count < markSupport) {
        exclusions.push({ kind: site.kind, site: site.site, reason: 'unresolved_pixel_identity' });
        return;
      }
      const pixelId = `pixel-mark-${pixelWitnesses.length}`;
      pixelWitnesses.push({ id: pixelId, kind: site.kind, site: site.site, exact_mark_pixels: exact.count });
      if (site.kind === 'border' || site.kind === 'outline') {
        const outer = firstBackdrop(site.outer_chain);
        const inner = firstBackdrop(site.inner_chain);
        if (outer) candidateEdges.push({
          kind: site.kind, variant: 'outer', a: site.mark_role, b: outer, site: site.site,
          control: site.control, large_text: false, dom_witness: domId, pixel_witness: pixelId,
        });
        if (inner && inner !== outer) candidateEdges.push({
          kind: site.kind, variant: 'inner', a: site.mark_role, b: inner, site: site.site,
          control: site.control, large_text: false, dom_witness: domId, pixel_witness: pixelId,
        });
      } else {
        const backdrop = firstBackdrop(site.backdrop_chain);
        if (backdrop) candidateEdges.push({
          kind: site.kind, variant: null, a: site.mark_role, b: backdrop, site: site.site,
          control: false, large_text: false, dom_witness: domId, pixel_witness: pixelId,
        });
      }
    });

    for (const painting of first.dom.paintings) {
      const backdrop = firstBackdrop(painting.backdrop_chain);
      if (!painting.role || !backdrop || painting.role === backdrop) continue;
      const domId = `dom-paint-${domWitnesses.length}`;
      domWitnesses.push({
        id: domId, kind: 'containment', site: painting.site,
        declared_mark_role: painting.role, backdrop_chain: painting.backdrop_chain,
      });
      candidateEdges.push({
        kind: 'containment', variant: null, a: painting.role, b: backdrop,
        site: painting.site, control: false, large_text: false,
        dom_witness: domId, pixel_witness: null,
      });
    }

    for (let left = 0; left < first.dom.paintings.length; left += 1) {
      for (let right = left + 1; right < first.dom.paintings.length; right += 1) {
        const a = first.dom.paintings[left];
        const b = first.dom.paintings[right];
        if (!a.role || !b.role || a.role === b.role) continue;
        const overlapX = Math.min(a.rect.x + a.rect.width, b.rect.x + b.rect.width) - Math.max(a.rect.x, b.rect.x);
        const overlapY = Math.min(a.rect.y + a.rect.height, b.rect.y + b.rect.height) - Math.max(a.rect.y, b.rect.y);
        const touches = (overlapX > 0 && (Math.abs(a.rect.y + a.rect.height - b.rect.y) <= 1 || Math.abs(b.rect.y + b.rect.height - a.rect.y) <= 1))
          || (overlapY > 0 && (Math.abs(a.rect.x + a.rect.width - b.rect.x) <= 1 || Math.abs(b.rect.x + b.rect.width - a.rect.x) <= 1));
        if (!touches) continue;
        const domId = `dom-sibling-${domWitnesses.length}`;
        domWitnesses.push({ id: domId, kind: 'sibling', site: `${a.site}<->${b.site}`, rect_a: a.rect, rect_b: b.rect });
        candidateEdges.push({
          kind: 'sibling', variant: null, a: a.role, b: b.role, site: `${a.site}<->${b.site}`,
          control: false, large_text: false, dom_witness: domId, pixel_witness: null,
        });
      }
    }

    const semanticEdges = [];
    const byFlow = new Map();
    first.dom.textSites.forEach((site) => {
      if (!site.flow || !site.mark_role) return;
      if (!byFlow.has(site.flow)) byFlow.set(site.flow, []);
      byFlow.get(site.flow).push(site);
    });
    for (const [flow, sites] of byFlow) {
      sites.sort((a, b) => a.document_order - b.document_order);
      for (let index = 0; index + 1 < sites.length; index += 1) {
        const a = sites[index];
        const b = sites[index + 1];
        const sameLine = Math.min(a.rect.y + a.rect.height, b.rect.y + b.rect.height) - Math.max(a.rect.y, b.rect.y) > 0;
        if (!sameLine || a.mark_role === b.mark_role) continue;
        const comparedStyles = ['decoration_line', 'decoration_style', 'font_style'];
        const differences = comparedStyles.filter((property) =>
          a.rendered_text_style[property] !== b.rendered_text_style[property]);
        const nonColourCue = {
          present: differences.length > 0,
          differences,
          a: a.rendered_text_style,
          b: b.rendered_text_style,
        };
        semanticEdges.push({
          kind: 'text_pair', variant: null, a: a.mark_role, b: b.mark_role, site: flow,
          control: false, large_text: false, color_only: !nonColourCue.present,
          non_colour_cue: nonColourCue,
          semantic_witness: {
            type: 'consecutive_inline_text_nodes', sites: [a.element_site, b.element_site],
            rendered_non_colour_cue: nonColourCue,
          },
        });
      }
    }

    const seriesGroups = new Map();
    for (const mark of first.dom.marks) {
      if (!mark.series || !mark.mark_role || !['graphic_fill', 'graphic_stroke'].includes(mark.kind)) continue;
      if (!seriesGroups.has(mark.series)) seriesGroups.set(mark.series, new Map());
      seriesGroups.get(mark.series).set(mark.site, {
        role: mark.mark_role,
        annotation_source: mark.series_annotation_source,
      });
    }
    for (const [group, marks] of seriesGroups) {
      const entries = Array.from(marks.entries());
      for (let left = 0; left < entries.length; left += 1) {
        for (let right = left + 1; right < entries.length; right += 1) {
          const pair = [entries[left], entries[right]];
          semanticEdges.push({
            kind: 'series_distinction', variant: null, a: pair[0][1].role, b: pair[1][1].role, site: group,
            control: false, large_text: false,
            semantic_witness: {
              type: 'shared_data_color_series', marks: [pair[0][0], pair[1][0]],
              annotation_sources: [pair[0][1].annotation_source, pair[1][1].annotation_source],
            },
          });
        }
      }
    }

    const deduplicated = new Map();
    for (const edge of [...candidateEdges, ...semanticEdges]) {
      const key = edgeKey(edge);
      if (!deduplicated.has(key)) deduplicated.set(key, edge);
    }
    const edges = Array.from(deduplicated.values()).map((edge) => classifyPolicy(edge, policy, thresholds));

    const observedMap = {};
    for (const [rgb, count] of Object.entries(pixelData.exactCounts)) {
      const role = sentinelByKey.get(rgb);
      if (!role) throw new Error(`observed exact sentinel has no role: ${rgb}`);
      if (observedMap[rgb] && observedMap[rgb].role !== role) {
        throw new Error(`actual exact-pixel map is not injective at ${rgb}`);
      }
      observedMap[rgb] = { role, pixels: count };
    }
    const pixelPairs = pixelData.boundaries.map(([key, boundaryPixels]) => {
      const [left, right] = key.split('|');
      return { a: sentinelByKey.get(left), b: sentinelByKey.get(right), boundary_pixels: boundaryPixels };
    }).filter((pair) => pair.a && pair.b);

    const requestedTokens = first.requestedTokens;
    const alphaCompositeCheck = verifyAlphaCompositeAliases(roles, sentinels.colours, requestedTokens);
    if (!alphaCompositeCheck.two_layer.alias_free_verified || !alphaCompositeCheck.three_layer.alias_free_verified) {
      throw new Error('sentinel palette has an alpha composite alias to a different sentinel role');
    }
    const graph = {
      schema_version: 1,
      specimen: htmlPath,
      runtime: {
        chrome_version: chromeVersion,
        chrome_executable_path: executablePath,
        chrome_executable_sha256: executableSha256,
      },
      viewport,
      device_scale_factor: 1,
      requested_css: {
        sha256: sha256(cssText),
        byte_length: Buffer.byteLength(cssText),
        tokens: requestedTokens,
      },
      identity: {
        construction: "sha256(role + '#' + salt), first three bytes mapped with 2 + byte % 251",
        salt: sentinels.salt,
        role_count: roles.length,
        unique_verified: true,
        two_colour_alias_free_verified: true,
        alpha_composite_alias_check: alphaCompositeCheck,
        colours: sentinels.colours,
        instrument_only: true,
      },
      exact_pixel_map: {
        injective_verified_on_actual_capture: Object.keys(observedMap).length > 0,
        observed_role_count: Object.keys(observedMap).length,
        rgb: observedMap,
      },
      witnesses: { dom: domWitnesses, pixel: pixelWitnesses },
      semantic_edges: semanticEdges,
      edges,
      exclusions,
      pixel_adjacency: {
        method: 'four-neighbour adjacency between exact sentinel pixels only',
        pairs: pixelPairs,
      },
      policy: {
        file: policyPath,
        sha256: sha256(fs.readFileSync(policyPath)),
        threshold_source: thresholdPath,
        threshold_source_sha256: sha256(fs.readFileSync(thresholdPath)),
        pixel_support: {
          text_threshold_key: textSupportKey,
          mark_threshold_key: markSupportKey,
          shared_existing_threshold: textSupportKey === markSupportKey,
          decision: policy.pixel_support.decision,
        },
      },
      capture_repeat: {
        required_replicates: dotted(thresholds, 'instrument.capture_replicates'),
        screenshots_byte_identical: first.screenshot.equals(repeat.screenshot),
        screenshot_sha256: sha256(first.screenshot),
      },
      page_errors: pageErrors,
      aggregate_score: null,
    };
    return { graph, screenshot: first.screenshot, repeatScreenshot: repeat.screenshot };
  } finally {
    if (first) await first.context.close();
    if (repeat) await repeat.context.close();
    await browser.close();
  }
}

module.exports = {
  aliasFree,
  buildSentinels,
  deriveGraph,
  dotted,
  edgeKey,
  sha256,
};
