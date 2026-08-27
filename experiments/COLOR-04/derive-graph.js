'use strict';

// COLOR-04 — menurunkan graph adjacency warna DARI DOM yang dirender.
//
// Specimen COLOR-03 dipakai APA ADANYA: tidak disalin, tidak disunting. Paletnya
// ditimpa saat render lewat injeksi <style>, sehingga geometri lengan identitas
// dan keempat lengan nyata identik menurut konstruksi.
//
// Lengan identitas memberi tiap peran satu warna sentinel yang diverifikasi
// bebas alias, sehingga pemetaan warna -> peran tidak ambigu bahkan untuk A0
// yang memetakan 37 peran ke 6 warna.
//
// Dua penurunan yang saling memeriksa:
//   DOM    — teks, border, outline, stroke SVG, containment, sibling bersentuhan
//   piksel — 4-adjacency antar warna sentinel EKSAK pada tangkapan
//
// Alat ini tidak menghitung kontras. Ia menyerahkan warna ke analyze-graph.py
// yang memakai matematika warna COLOR-01.
//
// Pemakaian: node experiments/COLOR-04/derive-graph.js

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const COLOR03 = path.join(here, '..', 'COLOR-03');
const specimenPath = path.join(COLOR03, 'specimen.html');
const renderDir = path.join(here, 'render');
const viewport = { width: 1440, height: 900 };
const REAL_ARMS = ['a0', 'a1', 'b', 'c'];
const BAND = 12;
const GAP = 4;
const DEPTH = 6;

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha256OfFile = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// ------------------------------------------------------------------ sentinels

function aliasFree(colours, keys) {
  // Tidak boleh ada campuran DUA sentinel pada rasio k/255 yang sama persis
  // dengan sentinel ketiga: penurunan piksel memetakan warna eksak kembali ke
  // peran, jadi alias seperti itu akan berbohong tanpa ketahuan.
  for (let left = 0; left < colours.length; left += 1) {
    for (let right = left + 1; right < colours.length; right += 1) {
      const leftKey = colours[left].join(',');
      const rightKey = colours[right].join(',');
      for (let step = 1; step <= 254; step += 1) {
        const p = step / 255;
        const key = [0, 1, 2]
          .map((channel) => Math.round(colours[left][channel] * (1 - p) + colours[right][channel] * p))
          .join(',');
        if (keys.has(key) && key !== leftKey && key !== rightKey) return false;
      }
    }
  }
  return true;
}

function sentinelFor(role, salt) {
  // Konstruksi linear yang semula dideklarasikan gagal MENURUT KONSTRUKSI:
  // tiga koordinat yang semuanya linear dalam indeks membuat sentinel kolinear,
  // sehingga campuran dua di antaranya mendarat tepat di sentinel ketiga.
  // Diganti sebelum satu angka hasil pun terlihat (identity-spec.json ->
  // sentinel_construction.superseded_form).
  const digest = crypto.createHash('sha256').update(`${role}#${salt}`).digest();
  return [2 + (digest[0] % 251), 2 + (digest[1] % 251), 2 + (digest[2] % 251)];
}

function buildSentinels(roles, spec) {
  const { salt_start: start, salt_step: step, salt_maximum: limit } = spec.sentinel_construction;
  for (let salt = start; salt <= limit; salt += step) {
    const colours = roles.map((role) => sentinelFor(role, salt));
    const keys = new Set(colours.map((rgb) => rgb.join(',')));
    if (keys.size !== roles.length) continue;
    if (aliasFree(colours, keys)) return { salt, colours };
  }
  throw new Error('tidak ada salt yang menghasilkan palet sentinel bebas alias sampai salt_maximum');
}

function identityCss(roles, colours, alphas, glassAlpha) {
  const lines = ['/* COLOR-04 lengan identitas — INSTRUMEN, bukan palet. */', ':root {'];
  roles.forEach((role, index) => {
    const [red, green, blue] = colours[index];
    const alpha = alphas[role];
    lines.push(alpha === undefined
      ? `  --color-${role}: rgb(${red}, ${green}, ${blue});`
      : `  --color-${role}: rgba(${red}, ${green}, ${blue}, ${alpha});`);
    if (role === 'surface-high' || role === 'text-primary') {
      lines.push(`  --rgb-${role}: ${red}, ${green}, ${blue};`);
    }
  });
  lines.push(`  --glass-alpha: ${glassAlpha};`);
  lines.push('}');
  return lines.join('\n');
}

// --------------------------------------------------------------- in-page work

/* eslint-disable no-undef */
function collectElements() {
  const parse = (value) => {
    const match = /rgba?\(([^)]+)\)/.exec(value || '');
    if (!match) return null;
    const parts = match[1].split(',').map((piece) => parseFloat(piece.trim()));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  };
  const hasDirectText = (node) => Array.from(node.childNodes)
    .some((child) => child.nodeType === 3 && child.textContent.trim().length > 0);

  const all = Array.from(document.querySelectorAll('*'));
  const position = new Map(all.map((node, index) => [node, index]));
  const out = [];
  for (const node of all) {
    const index = position.get(node);
    const box = node.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) continue;
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') continue;

    const borders = {};
    for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
      const width = parseFloat(style[`border${side}Width`]) || 0;
      const kind = style[`border${side}Style`];
      if (width > 0 && kind !== 'none' && kind !== 'hidden') {
        borders[side.toLowerCase()] = { width, colour: parse(style[`border${side}Color`]) };
      }
    }
    const outlineWidth = parseFloat(style.outlineWidth) || 0;
    const outline = (outlineWidth > 0 && style.outlineStyle !== 'none')
      ? { width: outlineWidth, offset: parseFloat(style.outlineOffset) || 0, colour: parse(style.outlineColor) }
      : null;
    const stroke = parse(style.stroke);
    const strokeWidth = parseFloat(style.strokeWidth) || 0;

    const parents = [];
    let cursor = node.parentElement;
    while (cursor) { parents.push(position.get(cursor)); cursor = cursor.parentElement; }

    out.push({
      index,
      tag: node.tagName.toLowerCase(),
      className: typeof node.className === 'string' ? node.className : '',
      role: node.getAttribute('role'),
      rect: { x: box.left + window.scrollX, y: box.top + window.scrollY, width: box.width, height: box.height },
      background: parse(style.backgroundColor),
      colour: parse(style.color),
      clips: style.overflow !== 'visible' || style.overflowX !== 'visible' || style.overflowY !== 'visible',
      text: hasDirectText(node),
      fontSize: parseFloat(style.fontSize) || 0,
      fontWeight: parseInt(style.fontWeight, 10) || 400,
      borders,
      outline,
      stroke: (stroke && stroke.a > 0 && strokeWidth > 0) ? stroke : null,
      isSvgShape: ['polyline', 'path', 'line', 'rect', 'circle', 'polygon'].includes(node.tagName.toLowerCase()),
      parents,
    });
  }
  return out;
}

async function sampleWindows(request) {
  const image = new Image();
  image.src = request.url;
  await image.decode();
  const canvas = new OffscreenCanvas(image.width, image.height);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const { width, height } = image;
  const data = context.getImageData(0, 0, width, height).data;

  const tally = (rect) => {
    const counts = new Map();
    const left = Math.max(0, Math.round(rect.x));
    const top = Math.max(0, Math.round(rect.y));
    const right = Math.min(width, Math.round(rect.x + rect.width));
    const bottom = Math.min(height, Math.round(rect.y + rect.height));
    for (let y = top; y < bottom; y += 1) {
      for (let x = left; x < right; x += 1) {
        const offset = (y * width + x) * 4;
        const key = (data[offset] << 16) | (data[offset + 1] << 8) | data[offset + 2];
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([key, count]) => [(key >> 16) & 255, (key >> 8) & 255, key & 255, count])
      .sort((first, second) => second[3] - first[3]);
  };

  const histograms = {};
  for (const item of request.rects) histograms[item.id] = tally(item);

  let neighbours = null;
  if (request.wantNeighbours) {
    const seen = new Map();
    const at = (x, y) => {
      const offset = (y * width + x) * 4;
      return (data[offset] << 16) | (data[offset + 1] << 8) | data[offset + 2];
    };
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const value = at(x, y);
        if (x + 1 < width) {
          const other = at(x + 1, y);
          if (other !== value) {
            const key = value < other ? `${value}|${other}` : `${other}|${value}`;
            seen.set(key, (seen.get(key) || 0) + 1);
          }
        }
        if (y + 1 < height) {
          const other = at(x, y + 1);
          if (other !== value) {
            const key = value < other ? `${value}|${other}` : `${other}|${value}`;
            seen.set(key, (seen.get(key) || 0) + 1);
          }
        }
      }
    }
    neighbours = Array.from(seen.entries()).map(([key, count]) => {
      const [left, right] = key.split('|').map(Number);
      return [[(left >> 16) & 255, (left >> 8) & 255, left & 255],
        [(right >> 16) & 255, (right >> 8) & 255, right & 255], count];
    });
  }
  return { histograms, neighbours, image: { width, height } };
}

function readTokenVariables(roles) {
  const style = window.getComputedStyle(document.documentElement);
  const out = {};
  for (const role of roles) out[role] = style.getPropertyValue(`--color-${role}`).trim();
  return out;
}
/* eslint-enable no-undef */

// ------------------------------------------------------------------ geometry

function sideRects(rect, side, width) {
  const midX = rect.x + rect.width / 2 - BAND / 2;
  const midY = rect.y + rect.height / 2 - BAND / 2;
  if (side === 'top') {
    return {
      band: { x: midX, y: rect.y, width: BAND, height: Math.max(1, Math.min(width, rect.height)) },
      inside: { x: midX, y: rect.y + width + GAP, width: BAND, height: DEPTH },
      outside: { x: midX, y: rect.y - GAP - DEPTH, width: BAND, height: DEPTH },
    };
  }
  if (side === 'bottom') {
    return {
      band: { x: midX, y: rect.y + rect.height - width, width: BAND, height: Math.max(1, width) },
      inside: { x: midX, y: rect.y + rect.height - width - GAP - DEPTH, width: BAND, height: DEPTH },
      outside: { x: midX, y: rect.y + rect.height + GAP, width: BAND, height: DEPTH },
    };
  }
  if (side === 'left') {
    return {
      band: { x: rect.x, y: midY, width: Math.max(1, width), height: BAND },
      inside: { x: rect.x + width + GAP, y: midY, width: DEPTH, height: BAND },
      outside: { x: rect.x - GAP - DEPTH, y: midY, width: DEPTH, height: BAND },
    };
  }
  return {
    band: { x: rect.x + rect.width - width, y: midY, width: Math.max(1, width), height: BAND },
    inside: { x: rect.x + rect.width - width - GAP - DEPTH, y: midY, width: DEPTH, height: BAND },
    outside: { x: rect.x + rect.width + GAP, y: midY, width: DEPTH, height: BAND },
  };
}

function outlineRects(rect, width, offset) {
  const midX = rect.x + rect.width / 2 - BAND / 2;
  const start = rect.y - offset - width;
  return {
    band: { x: midX, y: start, width: BAND, height: Math.max(1, width) },
    inside: { x: midX, y: rect.y + GAP, width: BAND, height: DEPTH },
    outside: { x: midX, y: start - GAP - DEPTH, width: BAND, height: DEPTH },
  };
}

function touching(first, second) {
  const overlapX = Math.min(first.x + first.width, second.x + second.width) - Math.max(first.x, second.x);
  const overlapY = Math.min(first.y + first.height, second.y + second.height) - Math.max(first.y, second.y);
  if (overlapX > 0 && Math.abs((first.y + first.height) - second.y) <= 1) return true;
  if (overlapX > 0 && Math.abs((second.y + second.height) - first.y) <= 1) return true;
  if (overlapY > 0 && Math.abs((first.x + first.width) - second.x) <= 1) return true;
  if (overlapY > 0 && Math.abs((second.x + second.width) - first.x) <= 1) return true;
  return false;
}

function intersect(first, second) {
  const x = Math.max(first.x, second.x);
  const y = Math.max(first.y, second.y);
  const right = Math.min(first.x + first.width, second.x + second.width);
  const bottom = Math.min(first.y + first.height, second.y + second.height);
  return { x, y, width: right - x, height: bottom - y };
}

// Kotak sampel teks WAJIB dipotong oleh setiap nenek moyang yang memotong isinya.
// Tanpa ini, teks yang meluap dari wadah ber-overflow:hidden membawa piksel yang
// secara visual tidak ada (mis. label badge yang membungkus dua baris: baris
// kedua terpotong di layar, tetapi getBoundingClientRect tetap memuatnya, dan
// jendela sampel jadi berisi warna kartu di belakangnya).
function clippedRect(element, byIndex) {
  let box = element.rect;
  for (const parentIndex of element.parents) {
    const parent = byIndex.get(parentIndex);
    if (parent && parent.clips) box = intersect(box, parent.rect);
  }
  return box;
}

// ---------------------------------------------------------------------- main

(async () => {
  const identitySpec = readJson(path.join(here, 'identity-spec.json'));
  const policy = readJson(path.join(here, 'pair-policy.json'));
  const thresholds = readJson(path.join(here, 'thresholds.json'));
  const system03 = readJson(path.join(COLOR03, 'system.json'));
  const roleSpec03 = readJson(path.join(COLOR03, 'role-spec-v1-resolved.json'));
  const receipt03 = readJson(path.join(COLOR03, 'receipt.json'));

  const roles = system03.roles;
  const alphas = {};
  for (const entry of roleSpec03.roles) if (entry.alpha !== undefined) alphas[entry.role] = entry.alpha;
  const glassAlpha = receipt03.shared_specimen_structure.glass_alpha;

  const sentinels = buildSentinels(roles, identitySpec);
  const sentinelByKey = new Map();
  roles.forEach((role, index) => sentinelByKey.set(sentinels.colours[index].join(','), role));
  const css = identityCss(roles, sentinels.colours, alphas, glassAlpha);

  const controlOf = (element) => policy.control_rule.tags.includes(element.tag)
    || (policy.control_rule.any_role_attribute && !!element.role)
    || (policy.control_rule.focus_outline_counts_as_control && !!element.outline);

  fs.mkdirSync(renderDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const pageErrors = [];

  async function render(armParam, name, injected) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (error) => pageErrors.push(`${name}: ${String(error)}`));
    await page.goto(`file://${specimenPath}?arm=${armParam}`, { waitUntil: 'load' });
    if (injected) await page.addStyleTag({ content: injected });
    await page.evaluate(() => document.fonts.ready);
    const elements = await page.evaluate(collectElements);
    const tokens = await page.evaluate(readTokenVariables, roles);
    const shot = await page.screenshot({ fullPage: true, type: 'png' });
    if (name) fs.writeFileSync(path.join(renderDir, `${name}.png`), shot);
    return { page, context, elements, tokens, shot };
  }

  // ---- 1. lengan identitas memberi strukturnya.
  // Ia dimuat dengan ?arm=c lalu paletnya DITIMPA lewat injeksi: geometrinya
  // karena itu identik dengan lengan nyata menurut konstruksi.
  const identity = await render('c', 'identity', css);
  const elements = identity.elements;
  const byIndex = new Map(elements.map((item) => [item.index, item]));

  // ---- 2. situs kandidat + kotak sampel, menurut aturan penurunan yang dikunci
  const sites = [];
  const addSite = (site) => { sites.push({ ...site, id: `s${sites.length}` }); };

  for (const element of elements) {
    if (element.text && element.colour && element.colour.a > 0) {
      const box = clippedRect(element, byIndex);
      if (box.width <= 0 || box.height <= 0) {
        addSite({ kind: 'text', element: element.index, tag: element.tag, className: element.className, clippedAway: true, rects: {} });
        continue;
      }
      addSite({
        kind: 'text',
        element: element.index,
        tag: element.tag,
        className: element.className,
        fontSize: element.fontSize,
        fontWeight: element.fontWeight,
        control: controlOf(element),
        declaredColour: [element.colour.r, element.colour.g, element.colour.b],
        rects: { textbox: box },
      });
    }
    for (const [side, border] of Object.entries(element.borders)) {
      if (!border.colour || border.colour.a === 0) continue;
      addSite({
        kind: 'border',
        element: element.index,
        tag: element.tag,
        className: element.className,
        side,
        control: controlOf(element),
        declaredMark: [border.colour.r, border.colour.g, border.colour.b],
        rects: sideRects(element.rect, side, border.width),
      });
    }
    if (element.outline && element.outline.colour && element.outline.colour.a > 0) {
      addSite({
        kind: 'outline',
        element: element.index,
        tag: element.tag,
        className: element.className,
        control: controlOf(element),
        declaredMark: [element.outline.colour.r, element.outline.colour.g, element.outline.colour.b],
        rects: outlineRects(element.rect, element.outline.width, element.outline.offset),
      });
    }
    if (element.isSvgShape && element.stroke) {
      const host = element.parents.map((index) => byIndex.get(index)).find((item) => item && item.tag === 'svg');
      addSite({
        kind: 'graphic',
        element: element.index,
        tag: element.tag,
        className: element.className,
        control: false,
        declaredMark: [element.stroke.r, element.stroke.g, element.stroke.b],
        rects: { host: (host || element).rect },
      });
    }
  }

  const painting = elements.filter((item) => item.background && item.background.a > 0);
  for (const element of painting) {
    const backdrop = element.parents
      .map((index) => byIndex.get(index))
      .find((parent) => parent && parent.background && parent.background.a > 0);
    if (!backdrop) continue;
    addSite({
      kind: 'containment',
      element: element.index,
      other: backdrop.index,
      tag: element.tag,
      className: element.className,
      control: false,
      declared: {
        mark: [element.background.r, element.background.g, element.background.b],
        backdrop: [backdrop.background.r, backdrop.background.g, backdrop.background.b],
      },
      rects: {},
    });
  }
  for (let left = 0; left < painting.length; left += 1) {
    for (let right = left + 1; right < painting.length; right += 1) {
      const first = painting[left];
      const second = painting[right];
      if (first.parents.includes(second.index) || second.parents.includes(first.index)) continue;
      if (!touching(first.rect, second.rect)) continue;
      addSite({
        kind: 'sibling',
        element: first.index,
        other: second.index,
        tag: first.tag,
        className: first.className,
        control: false,
        declared: {
          mark: [first.background.r, first.background.g, first.background.b],
          backdrop: [second.background.r, second.background.g, second.background.b],
        },
        rects: {},
      });
    }
  }

  // ---- 3. piksel lengan identitas
  const rectList = [];
  for (const site of sites) {
    for (const [name, rect] of Object.entries(site.rects || {})) {
      rectList.push({ id: `${site.id}:${name}`, ...rect });
    }
  }
  const identityPixels = await identity.page.evaluate(sampleWindows, {
    url: `data:image/png;base64,${identity.shot.toString('base64')}`,
    rects: rectList,
    wantNeighbours: true,
  });

  // ---- 4. keempat lengan nyata pada kotak yang sama
  const armData = {};
  const captureFloor = {};
  for (const arm of REAL_ARMS) {
    const rendered = await render(arm, arm, null);
    const pixels = await rendered.page.evaluate(sampleWindows, {
      url: `data:image/png;base64,${rendered.shot.toString('base64')}`,
      rects: rectList,
      wantNeighbours: false,
    });
    armData[arm] = { tokens: rendered.tokens, histograms: pixels.histograms };
    await rendered.context.close();

    // Replikat kedua hanya untuk lantai tangkapan: dua render berturut-turut
    // yang identik byte berarti lantainya nol.
    const replicate = await render(arm, null, null);
    captureFloor[arm] = {
      screenshots_byte_identical:
        crypto.createHash('sha256').update(rendered.shot).digest('hex')
        === crypto.createHash('sha256').update(replicate.shot).digest('hex'),
      screenshot_sha256: crypto.createHash('sha256').update(rendered.shot).digest('hex'),
    };
    await replicate.context.close();
  }
  await identity.context.close();
  await browser.close();

  // ---- 5. label + cara membaca warnanya di lengan mana pun
  const support = thresholds.instrument.text_probe_minimum_pixel_support;
  const markSupport = thresholds.instrument.mark_minimum_pixel_support;
  const modeOf = (histogram) => (histogram && histogram.length ? histogram[0].slice(0, 3) : null);
  // Warna glif = warna berdukungan cukup yang PALING JAUH dari modus dalam jarak
  // RGB Euclidean. Ini benar menurut konstruksi: setiap piksel antialias adalah
  // kombinasi konveks glif dan latar, jadi ia selalu lebih dekat ke latar
  // daripada glif itu sendiri. Aturan lama memakai jarak LUMINANS dan itu keliru
  // untuk palet sentinel — luminans tidak monoton sepanjang campuran RGB, jadi
  // sebuah piksel antialias bisa tampak "lebih jauh" daripada warna glif aslinya.
  // Cacat ini ditemukan sebelum satu angka utama pun dihasilkan.
  const farthest = (histogram) => {
    if (!histogram || !histogram.length) return null;
    const base = histogram[0].slice(0, 3);
    let best = null;
    for (const entry of histogram) {
      if (entry[3] < support) continue;
      const rgb = entry.slice(0, 3);
      const separation = (rgb[0] - base[0]) ** 2 + (rgb[1] - base[1]) ** 2 + (rgb[2] - base[2]) ** 2;
      if (!best || separation > best.separation) best = { rgb, separation };
    }
    return best && best.separation > 0 ? best.rgb : null;
  };
  const describe = (rgb, rectId, how) => {
    if (!rgb) return null;
    const role = sentinelByKey.get(rgb.join(','));
    if (role) return { label: role, read: { type: 'token', role } };
    return { label: `composite:${rgb.join('-')}`, read: { type: 'pixel', rect: rectId, how } };
  };

  const pairs = new Map();
  const unresolved = [];
  const foregroundChecks = { total: 0, matches_declared: 0, differs: [] };

  const record = (mark, backdrop, kind, site, variant) => {
    const key = `${kind}${variant ? `/${variant}` : ''}|${mark.label}|${backdrop.label}`;
    if (!pairs.has(key)) {
      pairs.set(key, {
        key,
        kind,
        variant: variant || null,
        a: mark.label,
        b: backdrop.label,
        read_a: mark.read,
        read_b: backdrop.read,
        sites: [],
      });
    }
    pairs.get(key).sites.push({
      site: site.id,
      element: site.element,
      tag: site.tag,
      className: site.className,
      fontSize: site.fontSize,
      fontWeight: site.fontWeight,
      control: site.control,
      side: site.side,
    });
  };

  for (const site of sites) {
    if (site.kind === 'containment' || site.kind === 'sibling') {
      const mark = describe(site.declared.mark, null, 'declared');
      const backdrop = describe(site.declared.backdrop, null, 'declared');
      if (!mark || !backdrop) { unresolved.push({ site: site.id, kind: site.kind, reason: 'warna deklaratif bukan sentinel' }); continue; }
      record(mark, backdrop, site.kind, site);
      continue;
    }

    if (site.kind === 'text') {
      if (site.clippedAway) {
        unresolved.push({ site: site.id, kind: site.kind, tag: site.tag, className: site.className,
          reason: 'kotak teks terpotong habis oleh nenek moyang yang memotong isinya' });
        continue;
      }
      const histogram = identityPixels.histograms[`${site.id}:textbox`];
      // Warna glif diambil dari warna yang DIDEKLARASIKAN bila warna itu memang
      // tercat cukup banyak sebagai piksel eksak — perlakuan yang sama persis
      // dengan border, outline, dan stroke. Aturan "paling jauh dari modus"
      // hanya dipakai sebagai cadangan untuk kasus nyata di mana glif tertutup
      // lapisan beralpha, sehingga warna deklaratifnya memang tidak pernah
      // tercat. Cadangan itu perlu karena pencampuran teks di browser TIDAK
      // sepenuhnya kombinasi konveks sRGB: sebagian piksel antialias mendarat
      // di luar segmen glif-latar, sehingga bisa tampak lebih jauh daripada
      // glifnya sendiri. Cacat itu ditemukan sebelum satu angka utama pun ada.
      const declaredExact = site.declaredColour && (histogram || []).find((entry) =>
        entry[0] === site.declaredColour[0] && entry[1] === site.declaredColour[1]
        && entry[2] === site.declaredColour[2] && entry[3] >= support);
      const foreground = declaredExact ? site.declaredColour : farthest(histogram);
      const foregroundVia = declaredExact ? 'declared' : 'farthest-rgb';
      const background = modeOf(histogram);
      if (!foreground || !background) {
        unresolved.push({ site: site.id, kind: site.kind, tag: site.tag, className: site.className,
          reason: `warna teks tidak terselesaikan (butuh >= ${support} piksel eksak yang berbeda dari modus)` });
        continue;
      }
      const mark = describe(foreground, `${site.id}:textbox`, foregroundVia);
      const backdrop = describe(background, `${site.id}:textbox`, 'mode');
      foregroundChecks.total += 1;
      if (foregroundVia === 'declared') {
        foregroundChecks.matches_declared += 1;
      } else {
        foregroundChecks.differs.push({ site: site.id, tag: site.tag, className: site.className,
          declared: site.declaredColour, painted: foreground,
          note: 'warna deklaratif tidak tercat sebagai piksel eksak; glif diambil lewat cadangan paling-jauh-RGB — sah hanya bila ada lapisan beralpha di atasnya' });
      }
      record(mark, backdrop, site.kind, site);
      continue;
    }

    if (site.kind === 'graphic') {
      const histogram = identityPixels.histograms[`${site.id}:host`] || [];
      const wanted = site.declaredMark;
      const found = histogram.find((entry) => entry[0] === wanted[0] && entry[1] === wanted[1] && entry[2] === wanted[2]);
      if (!found || found[3] < markSupport) {
        unresolved.push({ site: site.id, kind: site.kind, tag: site.tag, className: site.className,
          reason: `warna penanda tidak muncul >= ${markSupport} piksel eksak di kotak induknya` });
        continue;
      }
      const mark = describe(wanted, `${site.id}:host`, 'declared');
      const backdrop = describe(modeOf(histogram), `${site.id}:host`, 'mode');
      if (!mark || !backdrop) { unresolved.push({ site: site.id, kind: site.kind, reason: 'label tidak terselesaikan' }); continue; }
      record(mark, backdrop, site.kind, site);
      continue;
    }

    // border / outline
    const band = identityPixels.histograms[`${site.id}:band`] || [];
    const wanted = site.declaredMark;
    const painted = band.find((entry) => entry[0] === wanted[0] && entry[1] === wanted[1] && entry[2] === wanted[2]);
    if (!painted) {
      unresolved.push({ site: site.id, kind: site.kind, tag: site.tag, className: site.className, side: site.side,
        reason: 'warna penanda tidak tercat di pita yang dihitung' });
      continue;
    }
    const mark = describe(wanted, `${site.id}:band`, 'declared');
    const outside = describe(modeOf(identityPixels.histograms[`${site.id}:outside`]), `${site.id}:outside`, 'mode');
    const inside = describe(modeOf(identityPixels.histograms[`${site.id}:inside`]), `${site.id}:inside`, 'mode');
    if (outside) record(mark, outside, site.kind, site, 'outer');
    else unresolved.push({ site: site.id, kind: site.kind, reason: 'latar di luar penanda tidak terselesaikan' });
    if (inside && (!outside || inside.label !== outside.label)) record(mark, inside, site.kind, site, 'inner');
  }

  // ---- 6. penurunan piksel: 4-adjacency antar sentinel eksak
  const pixelPairs = new Map();
  let blendBoundary = 0;
  for (const [left, right, count] of identityPixels.neighbours) {
    const leftLabel = sentinelByKey.get(left.join(','));
    const rightLabel = sentinelByKey.get(right.join(','));
    if (!leftLabel || !rightLabel) { blendBoundary += count; continue; }
    const key = leftLabel < rightLabel ? `${leftLabel}|${rightLabel}` : `${rightLabel}|${leftLabel}`;
    pixelPairs.set(key, (pixelPairs.get(key) || 0) + count);
  }

  const graph = {
    schema_version: 1,
    command: 'node experiments/COLOR-04/derive-graph.js',
    viewport,
    device_scale_factor: 1,
    specimen: 'experiments/COLOR-03/specimen.html',
    specimen_edited: false,
    specimen_copied: false,
    inputs_sha256: {
      specimen_html: sha256OfFile(specimenPath),
      identity_spec_json: sha256OfFile(path.join(here, 'identity-spec.json')),
      pair_policy_json: sha256OfFile(path.join(here, 'pair-policy.json')),
      thresholds_json: sha256OfFile(path.join(here, 'thresholds.json')),
      deriver_js: sha256OfFile(__filename),
      color03_system_json: sha256OfFile(path.join(COLOR03, 'system.json')),
      color03_arm_b_css: sha256OfFile(path.join(COLOR03, 'arm-b.css')),
      color03_arm_c_css: sha256OfFile(path.join(COLOR03, 'arm-c.css')),
    },
    identity_arm: {
      salt: sentinels.salt,
      alias_free_verified: true,
      role_count: roles.length,
      colours: Object.fromEntries(roles.map((role, index) => [role, sentinels.colours[index]])),
      note: 'INSTRUMEN, bukan palet — tidak pernah dinilai atau dibandingkan sebagai desain',
    },
    elements_considered: elements.length,
    sites_total: sites.length,
    unresolved,
    foreground_cross_check: {
      note: 'silang-periksa: warna glif yang DITURUNKAN dari piksel dibandingkan dengan warna yang DIDEKLARASIKAN computed style. Selisih hanya sah bila ada lapisan beralpha di atas teksnya.',
      total: foregroundChecks.total,
      matches_declared: foregroundChecks.matches_declared,
      differs: foregroundChecks.differs,
    },
    pairs: Array.from(pairs.values()).map((entry) => ({
      key: entry.key,
      kind: entry.kind,
      variant: entry.variant,
      a: entry.a,
      b: entry.b,
      read_a: entry.read_a,
      read_b: entry.read_b,
      site_count: entry.sites.length,
      sites: entry.sites,
    })),
    pixel_derivation: {
      method: '4-adjacency antar warna sentinel EKSAK; piksel campuran tidak diberi peran dan dilewati (konservatif menurut konstruksi)',
      pairs: Array.from(pixelPairs.entries())
        .map(([key, count]) => { const [a, b] = key.split('|'); return { a, b, boundary_pixels: count }; })
        .sort((first, second) => second.boundary_pixels - first.boundary_pixels),
      blend_boundary_pixels_skipped: blendBoundary,
    },
    capture_floor: captureFloor,
    arms: Object.fromEntries(REAL_ARMS.map((arm) => [arm, armData[arm]])),
    identity_histograms: identityPixels.histograms,
    page_errors: pageErrors,
  };

  fs.writeFileSync(path.join(here, 'graph.json'), `${JSON.stringify(graph)}\n`);

  const byKind = {};
  for (const entry of graph.pairs) byKind[entry.kind] = (byKind[entry.kind] || 0) + 1;
  console.log(`salt sentinel: ${sentinels.salt} · bebas alias: ya · elemen: ${elements.length} · situs: ${sites.length}`);
  console.log(`pasangan label unik per jenis: ${JSON.stringify(byKind)}`);
  console.log(`penurunan piksel: ${graph.pixel_derivation.pairs.length} pasangan sentinel eksak · tak terselesaikan: ${unresolved.length}`);
  if (pageErrors.length) { console.error(pageErrors); process.exitCode = 1; }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
