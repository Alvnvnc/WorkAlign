'use strict';

// COLOR-06 — tiga aturan penurunan baru, dijalankan pada DUA halaman.
//
// Berkas ini adalah SALINAN-DAN-PERLUAS dari experiments/COLOR-04/derive-graph.js.
// Berkas COLOR-04 tidak disunting (ATURAN-HARNESS §3.2). Supaya "hanya menambah"
// menjadi fakta dan bukan janji, ada guard keras: menurunkan specimen COLOR-03
// dengan deriver ini WAJIB mereproduksi seluruh pasangan COLOR-04 secara persis
// (kunci, jenis, varian, kedua label). Aturan baru hanya boleh menambah kunci.
//
// Tiga aturan baru, dikunci di rule-spec.json sebelum berkas ini ditulis:
//   containment_flush — kotak yang rata dengan tepi induknya bersebelahan juga
//                       dengan kakeknya; jenis `containment`, TIDAK mengikat
//   text_flow         — dua warna teks dalam satu aliran; jenis `text_flow`,
//                       mengikat HANYA bila tautan dibedakan warna saja (G183)
//   mark_set          — dua penanda dalam struktur berulang yang sama; jenis
//                       `mark_set`, TIDAK mengikat (1.4.1 tidak menetapkan rasio)
//
// Alat ini tidak menghitung kontras. Ia menyerahkan warna ke analyze-graph2.py.
//
// Pemakaian: node experiments/COLOR-06/derive-graph2.js

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const COLOR03 = path.join(here, '..', 'COLOR-03');
const COLOR04 = path.join(here, '..', 'COLOR-04');
const renderDir = path.join(here, 'render');
const viewport = { width: 1440, height: 900 };
const REAL_ARMS = ['a0', 'a1', 'b', 'c'];
const BAND = 12;
const GAP = 4;
const DEPTH = 6;

const SPECIMENS = [
  { id: 'p1', file: path.join(COLOR03, 'specimen.html'), label: 'specimen COLOR-03 (dasbor)', guardAgainstColor04: true, literalScan: false },
  { id: 'p2', file: path.join(here, 'specimen-2.html'), label: 'specimen kedua COLOR-06 (artikel)', guardAgainstColor04: false, literalScan: true },
];

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha256OfFile = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

// ------------------------------------------------------------------ sentinels
// Identik dengan COLOR-04. Disalin apa adanya supaya palet sentinel — dan karena
// itu seluruh pemetaan warna->peran — sama persis di kedua eksperimen.

function aliasFree(colours, keys) {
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
  // String CSS dipertahankan byte-setara dengan COLOR-04, termasuk komentarnya,
  // supaya render lengan identitas kedua eksperimen tidak bisa berbeda.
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

// -------------------------------------------------------- pagar specimen baru

const CSS_NAMED_COLOURS = [
  'aliceblue', 'antiquewhite', 'aqua', 'aquamarine', 'azure', 'beige', 'bisque', 'black',
  'blanchedalmond', 'blue', 'blueviolet', 'brown', 'burlywood', 'cadetblue', 'chartreuse',
  'chocolate', 'coral', 'cornflowerblue', 'cornsilk', 'crimson', 'cyan', 'darkblue', 'darkcyan',
  'darkgoldenrod', 'darkgray', 'darkgreen', 'darkgrey', 'darkkhaki', 'darkmagenta',
  'darkolivegreen', 'darkorange', 'darkorchid', 'darkred', 'darksalmon', 'darkseagreen',
  'darkslateblue', 'darkslategray', 'darkslategrey', 'darkturquoise', 'darkviolet', 'deeppink',
  'deepskyblue', 'dimgray', 'dimgrey', 'dodgerblue', 'firebrick', 'floralwhite', 'forestgreen',
  'fuchsia', 'gainsboro', 'ghostwhite', 'gold', 'goldenrod', 'gray', 'green', 'greenyellow',
  'grey', 'honeydew', 'hotpink', 'indianred', 'indigo', 'ivory', 'khaki', 'lavender',
  'lavenderblush', 'lawngreen', 'lemonchiffon', 'lightblue', 'lightcoral', 'lightcyan',
  'lightgoldenrodyellow', 'lightgray', 'lightgreen', 'lightgrey', 'lightpink', 'lightsalmon',
  'lightseagreen', 'lightskyblue', 'lightslategray', 'lightslategrey', 'lightsteelblue',
  'lightyellow', 'lime', 'limegreen', 'linen', 'magenta', 'maroon', 'mediumaquamarine',
  'mediumblue', 'mediumorchid', 'mediumpurple', 'mediumseagreen', 'mediumslateblue',
  'mediumspringgreen', 'mediumturquoise', 'mediumvioletred', 'midnightblue', 'mintcream',
  'mistyrose', 'moccasin', 'navajowhite', 'navy', 'oldlace', 'olive', 'olivedrab', 'orange',
  'orangered', 'orchid', 'palegoldenrod', 'palegreen', 'paleturquoise', 'palevioletred',
  'papayawhip', 'peachpuff', 'peru', 'pink', 'plum', 'powderblue', 'purple', 'rebeccapurple',
  'red', 'rosybrown', 'royalblue', 'saddlebrown', 'salmon', 'sandybrown', 'seagreen',
  'seashell', 'sienna', 'silver', 'skyblue', 'slateblue', 'slategray', 'slategrey', 'snow',
  'springgreen', 'steelblue', 'tan', 'teal', 'thistle', 'tomato', 'transparent', 'turquoise',
  'violet', 'wheat', 'white', 'whitesmoke', 'yellow', 'yellowgreen', 'currentcolor',
];

// Pagar yang diperiksa MESIN, bukan dijanjikan (protocol.md, bagian halaman
// kedua). Bila berkas mengandung satu saja notasi warna literal, deriver berhenti.
function scanForColourLiterals(file) {
  const source = fs.readFileSync(file, 'utf8');
  const findings = [];
  const push = (kind, value) => findings.push({ kind, value });

  for (const value of source.match(/#[0-9a-fA-F]{3,8}\b/g) || []) push('heksadesimal', value);

  // Bentuk fungsional. rgb()/rgba() DIIZINKAN hanya dalam bentuk yang seluruh
  // komponen warnanya datang dari var(--rgb-...). Posisi diambil dari exec,
  // bukan indexOf, supaya kemunculan kedua dan seterusnya tidak salah dibaca.
  const functional = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\s*\(/gi;
  let hit = functional.exec(source);
  while (hit) {
    const window = source.slice(hit.index, hit.index + 80);
    if (!/^rgba?\s*\(\s*var\(--rgb-/.test(window)) push('fungsional', window.split('\n')[0].trim());
    hit = functional.exec(source);
  }

  // Nama warna CSS hanya dicari di dalam nilai properti yang benar-benar bisa
  // membawa warna. Mencarinya di seluruh berkas akan menandai prosa Indonesia.
  const colourProperty = /^(?:[a-z-]*colou?r|background[a-z-]*|border[a-z-]*|outline[a-z-]*|fill|stroke|box-shadow|text-shadow)$/;
  const declaration = /([a-z-]+)\s*:\s*([^;{}\n]+)/g;
  let found = declaration.exec(source);
  while (found) {
    const property = found[1].toLowerCase();
    const value = found[2].trim().toLowerCase();
    if (colourProperty.test(property)) {
      for (const name of CSS_NAMED_COLOURS) {
        if (new RegExp(`\\b${name}\\b`).test(value)) push('nama warna CSS', `${property}: ${value}`);
      }
    }
    found = declaration.exec(source);
  }
  return findings;
}

function rolesUsedIn(file) {
  const source = fs.readFileSync(file, 'utf8');
  const used = new Set();
  for (const hit of source.match(/var\(--color-([a-z0-9-]+)\)/g) || []) {
    used.add(/var\(--color-([a-z0-9-]+)\)/.exec(hit)[1]);
  }
  return used;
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
  const directText = (node) => Array.from(node.childNodes)
    .filter((child) => child.nodeType === 3)
    .map((child) => child.textContent.trim())
    .join(' ')
    .slice(0, 60);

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
    const fill = parse(style.fill);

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

      // --- medan BARU di COLOR-06; tidak satu pun dipakai oleh keenam aturan
      // lama, jadi guard reproduksi tidak bisa terpengaruh olehnya.
      display: style.display,
      fontStyle: style.fontStyle,
      fontFamily: style.fontFamily,
      textDecorationLine: style.textDecorationLine,
      href: node.tagName.toLowerCase() === 'a' ? node.getAttribute('href') : null,
      ariaLabel: node.getAttribute('aria-label'),
      strokeDasharray: style.strokeDasharray,
      fill: (fill && fill.a > 0) ? fill : null,
      directText: directText(node),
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

function clippedRect(element, byIndex) {
  let box = element.rect;
  for (const parentIndex of element.parents) {
    const parent = byIndex.get(parentIndex);
    if (parent && parent.clips) box = intersect(box, parent.rect);
  }
  return box;
}

// -------------------------------------------- geometri untuk aturan BARU

// Aturan containment_flush: tepi border-box `inner` berimpit dengan tepi
// border-box `outer` pada sisi yang sama, dalam toleransi eps. Bila berimpit,
// `outer` tidak menyisakan bidang catnya sendiri di seberang `inner` pada sisi
// itu, sehingga `inner` bersebelahan secara visual dengan apa pun yang ada di
// luar `outer`.
function flushOnSide(inner, outer, side, eps) {
  if (side === 'left') return Math.abs(inner.x - outer.x) <= eps;
  if (side === 'top') return Math.abs(inner.y - outer.y) <= eps;
  if (side === 'right') return Math.abs((inner.x + inner.width) - (outer.x + outer.width)) <= eps;
  return Math.abs((inner.y + inner.height) - (outer.y + outer.height)) <= eps;
}

function nearestCommonAncestor(first, second) {
  const others = new Set(second.parents);
  return first.parents.find((index) => others.has(index));
}

function pathTagsFrom(element, ancestorIndex, byIndex) {
  const tags = [];
  for (const parentIndex of element.parents) {
    if (parentIndex === ancestorIndex) {
      tags.reverse();
      tags.push(element.tag);
      return tags;
    }
    const parent = byIndex.get(parentIndex);
    if (!parent) return null;
    tags.push(parent.tag);
  }
  return null;
}

function markColourOf(element) {
  if (element.background && element.background.a > 0) {
    return { rgb: [element.background.r, element.background.g, element.background.b], via: 'background' };
  }
  if (element.isSvgShape && element.stroke) {
    return { rgb: [element.stroke.r, element.stroke.g, element.stroke.b], via: 'stroke' };
  }
  if (element.isSvgShape && element.fill) {
    return { rgb: [element.fill.r, element.fill.g, element.fill.b], via: 'fill' };
  }
  return null;
}

// ---------------------------------------------------------------------- main

(async () => {
  const identitySpec = readJson(path.join(COLOR04, 'identity-spec.json'));
  const policy = readJson(path.join(COLOR04, 'pair-policy.json'));
  const thresholds = readJson(path.join(here, 'thresholds.json'));
  const ruleSpec = readJson(path.join(here, 'rule-spec.json'));
  const system03 = readJson(path.join(COLOR03, 'system.json'));
  const roleSpec03 = readJson(path.join(COLOR03, 'role-spec-v1-resolved.json'));
  const receipt03 = readJson(path.join(COLOR03, 'receipt.json'));
  const graph04 = readJson(path.join(COLOR04, 'graph.json'));

  // --- pagar 0: jenis lama harus persis jenis COLOR-04
  const inheritedKinds = ruleSpec.inherits_all_rules_from.kinds;
  const policyKinds = Object.keys(policy.kinds);
  if (JSON.stringify([...inheritedKinds].sort()) !== JSON.stringify([...policyKinds].sort())) {
    throw new Error('jenis pasangan COLOR-04 tidak cocok dengan yang dideklarasikan rule-spec.json');
  }

  const roles = system03.roles;
  const alphas = {};
  for (const entry of roleSpec03.roles) if (entry.alpha !== undefined) alphas[entry.role] = entry.alpha;
  const glassAlpha = receipt03.shared_specimen_structure.glass_alpha;

  const eps = thresholds.instrument.flush_epsilon_px;
  const walkMax = thresholds.instrument.ancestor_walk_maximum;
  const weightCue = thresholds.instrument.text_flow_weight_cue_minimum_delta;
  const support = thresholds.instrument.text_probe_minimum_pixel_support;
  const markSupport = thresholds.instrument.mark_minimum_pixel_support;

  const sentinels = buildSentinels(roles, identitySpec);
  const sentinelByKey = new Map();
  roles.forEach((role, index) => sentinelByKey.set(sentinels.colours[index].join(','), role));
  const css = identityCss(roles, sentinels.colours, alphas, glassAlpha);

  const controlOf = (element) => policy.control_rule.tags.includes(element.tag)
    || (policy.control_rule.any_role_attribute && !!element.role)
    || (policy.control_rule.focus_outline_counts_as_control && !!element.outline);

  fs.mkdirSync(renderDir, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });

  const summaries = [];

  for (const specimen of SPECIMENS) {
    const pageErrors = [];

    // --- pagar 1: specimen baru tidak boleh punya literal warna, dan hanya
    // boleh memakai peran yang sudah ada.
    const literalScan = specimen.literalScan ? scanForColourLiterals(specimen.file) : [];
    if (literalScan.length) {
      throw new Error(`literal warna ditemukan di ${specimen.file}:\n${JSON.stringify(literalScan, null, 2)}`);
    }
    if (specimen.literalScan) {
      const used = rolesUsedIn(specimen.file);
      const unknown = [...used].filter((role) => !roles.includes(role));
      if (unknown.length) throw new Error(`peran yang tidak ada dipakai di ${specimen.file}: ${unknown.join(', ')}`);
    }

    async function render(armParam, name, injected) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.on('pageerror', (error) => pageErrors.push(`${name}: ${String(error)}`));
      await page.goto(`file://${specimen.file}?arm=${armParam}`, { waitUntil: 'load' });
      if (injected) await page.addStyleTag({ content: injected });
      await page.evaluate(() => document.fonts.ready);
      const elements = await page.evaluate(collectElements);
      const tokens = await page.evaluate(readTokenVariables, roles);
      const shot = await page.screenshot({ fullPage: true, type: 'png' });
      if (name) fs.writeFileSync(path.join(renderDir, `${specimen.id}-${name}.png`), shot);
      return { page, context, elements, tokens, shot };
    }

    // ---- 1. lengan identitas memberi strukturnya
    const identity = await render('c', 'identity', css);
    const elements = identity.elements;
    const byIndex = new Map(elements.map((item) => [item.index, item]));

    // ---- 2. situs kandidat
    const sites = [];
    const addSite = (site) => { sites.push({ rule: 'base', ...site, id: `s${sites.length}` }); };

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
      const chain = element.parents
        .map((index) => byIndex.get(index))
        .filter((parent) => parent && parent.background && parent.background.a > 0);
      if (!chain.length) continue;
      const backdrop = chain[0];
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

      // --- ATURAN BARU 1: containment_flush
      for (const side of ['top', 'right', 'bottom', 'left']) {
        let inner = element;
        for (let step = 0; step < chain.length - 1 && step < walkMax; step += 1) {
          if (!flushOnSide(inner.rect, chain[step].rect, side, eps)) break;
          const outer = chain[step + 1];
          addSite({
            rule: 'containment_flush',
            kind: 'containment',
            element: element.index,
            other: outer.index,
            tag: element.tag,
            className: element.className,
            side,
            depth: step + 2,
            control: false,
            declared: {
              mark: [element.background.r, element.background.g, element.background.b],
              backdrop: [outer.background.r, outer.background.g, outer.background.b],
            },
            rects: {},
          });
          inner = chain[step];
        }
      }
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

    // --- ATURAN BARU 2: text_flow
    const blockDisplays = ['block', 'flow-root', 'list-item', 'table-cell', 'table-caption'];
    for (const element of elements) {
      if (!element.display || !element.display.startsWith('inline')) continue;
      if (!element.text || !element.colour || element.colour.a === 0) continue;
      const block = element.parents
        .map((index) => byIndex.get(index))
        .find((parent) => parent && blockDisplays.includes(parent.display));
      if (!block || !block.text || !block.colour || block.colour.a === 0) continue;
      const inlineRgb = [element.colour.r, element.colour.g, element.colour.b];
      const blockRgb = [block.colour.r, block.colour.g, block.colour.b];
      if (inlineRgb.join(',') === blockRgb.join(',')) continue;

      const cues = [];
      if (element.textDecorationLine !== block.textDecorationLine) cues.push(`text-decoration-line: ${element.textDecorationLine} vs ${block.textDecorationLine}`);
      if (Math.abs(element.fontWeight - block.fontWeight) >= weightCue) cues.push(`font-weight: ${element.fontWeight} vs ${block.fontWeight}`);
      if (element.fontSize !== block.fontSize) cues.push(`font-size: ${element.fontSize} vs ${block.fontSize}`);
      if (element.fontStyle !== block.fontStyle) cues.push(`font-style: ${element.fontStyle} vs ${block.fontStyle}`);
      if (element.fontFamily !== block.fontFamily) cues.push('font-family berbeda');

      const isLink = element.tag === 'a' && !!element.href;
      addSite({
        rule: 'text_flow',
        kind: 'text_flow',
        variant: (isLink && cues.length === 0) ? 'colour_only_link' : 'cued_or_not_link',
        element: element.index,
        other: block.index,
        tag: element.tag,
        className: element.className,
        control: controlOf(element),
        isLink,
        cues,
        // sensitivitas yang WAJIB dilaporkan: apakah isyaratnya HANYA selisih bobot
        weight_only_cue: cues.length === 1 && cues[0].startsWith('font-weight'),
        fontSize: element.fontSize,
        fontWeight: element.fontWeight,
        blockFontWeight: block.fontWeight,
        declaredColour: inlineRgb,
        declaredOther: blockRgb,
        rects: {
          inlinebox: clippedRect(element, byIndex),
          blockbox: clippedRect(block, byIndex),
        },
      });
    }

    // --- ATURAN BARU 3: mark_set
    const marks = [];
    for (const element of elements) {
      const mark = markColourOf(element);
      if (mark) marks.push({ element, mark });
    }
    for (let left = 0; left < marks.length; left += 1) {
      for (let right = left + 1; right < marks.length; right += 1) {
        const first = marks[left];
        const second = marks[right];
        if (first.element.tag !== second.element.tag) continue;
        if (first.mark.rgb.join(',') === second.mark.rgb.join(',')) continue;
        if (first.element.parents.includes(second.element.index)) continue;
        if (second.element.parents.includes(first.element.index)) continue;
        const ancestor = nearestCommonAncestor(first.element, second.element);
        if (ancestor === undefined) continue;
        const firstPath = pathTagsFrom(first.element, ancestor, byIndex);
        const secondPath = pathTagsFrom(second.element, ancestor, byIndex);
        if (!firstPath || !secondPath) continue;
        if (firstPath.length > walkMax || secondPath.length > walkMax) continue;
        if (firstPath.join('>') !== secondPath.join('>')) continue;

        const cues = [];
        if (first.element.strokeDasharray !== second.element.strokeDasharray) cues.push('stroke-dasharray berbeda');
        if (first.element.directText !== second.element.directText) cues.push('teks langsung berbeda');
        if ((first.element.ariaLabel || '') !== (second.element.ariaLabel || '')) cues.push('aria-label berbeda');
        if (JSON.stringify(Object.keys(first.element.borders).sort()) !== JSON.stringify(Object.keys(second.element.borders).sort())) cues.push('bentuk garis berbeda');

        addSite({
          rule: 'mark_set',
          kind: 'mark_set',
          element: first.element.index,
          other: second.element.index,
          tag: first.element.tag,
          className: first.element.className,
          otherClassName: second.element.className,
          structural_path: firstPath.join('>'),
          via: `${first.mark.via}/${second.mark.via}`,
          control: false,
          non_colour_cues: cues,
          declared: { mark: first.mark.rgb, backdrop: second.mark.rgb },
          rects: {},
        });
      }
    }

    // ---- 3. piksel lengan identitas
    const rectList = [];
    for (const site of sites) {
      for (const [name, rect] of Object.entries(site.rects || {})) {
        if (rect.width > 0 && rect.height > 0) rectList.push({ id: `${site.id}:${name}`, ...rect });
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

    // ---- 5. label + cara membaca warnanya di lengan mana pun
    const modeOf = (histogram) => (histogram && histogram.length ? histogram[0].slice(0, 3) : null);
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
    const paintedExact = (histogram, wanted, minimum) => (wanted && (histogram || []).find((entry) =>
      entry[0] === wanted[0] && entry[1] === wanted[1] && entry[2] === wanted[2] && entry[3] >= minimum)) || null;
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
        rule: site.rule,
        element: site.element,
        other: site.other,
        tag: site.tag,
        className: site.className,
        otherClassName: site.otherClassName,
        structural_path: site.structural_path,
        fontSize: site.fontSize,
        fontWeight: site.fontWeight,
        blockFontWeight: site.blockFontWeight,
        control: site.control,
        side: site.side,
        depth: site.depth,
        isLink: site.isLink,
        cues: site.cues,
        weight_only_cue: site.weight_only_cue,
        non_colour_cues: site.non_colour_cues,
        via: site.via,
      });
    };

    for (const site of sites) {
      if (site.kind === 'containment' || site.kind === 'sibling' || site.kind === 'mark_set') {
        const mark = describe(site.declared.mark, null, 'declared');
        const backdrop = describe(site.declared.backdrop, null, 'declared');
        if (!mark || !backdrop) {
          unresolved.push({ site: site.id, kind: site.kind, rule: site.rule, reason: 'warna deklaratif bukan sentinel' });
          continue;
        }
        record(mark, backdrop, site.kind, site);
        continue;
      }

      if (site.kind === 'text_flow') {
        // Kedua sisi adalah warna TEKS, dan keduanya wajib benar-benar tercat
        // sebagai piksel eksak — perlakuan yang sama seperti penanda.
        const inlineHistogram = identityPixels.histograms[`${site.id}:inlinebox`];
        const blockHistogram = identityPixels.histograms[`${site.id}:blockbox`];
        const inlinePainted = paintedExact(inlineHistogram, site.declaredColour, support);
        const blockPainted = paintedExact(blockHistogram, site.declaredOther, support);
        if (!inlinePainted || !blockPainted) {
          unresolved.push({
            site: site.id,
            kind: site.kind,
            rule: site.rule,
            tag: site.tag,
            className: site.className,
            reason: `warna teks aliran tidak tercat >= ${support} piksel eksak (inline: ${!!inlinePainted}, blok: ${!!blockPainted})`,
          });
          continue;
        }
        const mark = describe(site.declaredColour, `${site.id}:inlinebox`, 'declared');
        const backdrop = describe(site.declaredOther, `${site.id}:blockbox`, 'declared');
        if (!mark || !backdrop) { unresolved.push({ site: site.id, kind: site.kind, reason: 'label tidak terselesaikan' }); continue; }
        record(mark, backdrop, site.kind, site, site.variant);
        continue;
      }

      if (site.kind === 'text') {
        if (site.clippedAway) {
          unresolved.push({ site: site.id, kind: site.kind, tag: site.tag, className: site.className,
            reason: 'kotak teks terpotong habis oleh nenek moyang yang memotong isinya' });
          continue;
        }
        const histogram = identityPixels.histograms[`${site.id}:textbox`];
        const declaredExact = paintedExact(histogram, site.declaredColour, support);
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
        const found = paintedExact(histogram, site.declaredMark, markSupport);
        if (!found) {
          unresolved.push({ site: site.id, kind: site.kind, tag: site.tag, className: site.className,
            reason: `warna penanda tidak muncul >= ${markSupport} piksel eksak di kotak induknya` });
          continue;
        }
        const mark = describe(site.declaredMark, `${site.id}:host`, 'declared');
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

    // ---- 6. penurunan piksel
    const pixelPairs = new Map();
    let blendBoundary = 0;
    for (const [left, right, count] of identityPixels.neighbours) {
      const leftLabel = sentinelByKey.get(left.join(','));
      const rightLabel = sentinelByKey.get(right.join(','));
      if (!leftLabel || !rightLabel) { blendBoundary += count; continue; }
      const key = leftLabel < rightLabel ? `${leftLabel}|${rightLabel}` : `${rightLabel}|${leftLabel}`;
      pixelPairs.set(key, (pixelPairs.get(key) || 0) + count);
    }

    const pairList = Array.from(pairs.values()).map((entry) => ({
      key: entry.key,
      kind: entry.kind,
      variant: entry.variant,
      a: entry.a,
      b: entry.b,
      read_a: entry.read_a,
      read_b: entry.read_b,
      rules: Array.from(new Set(entry.sites.map((site) => site.rule))).sort(),
      site_count: entry.sites.length,
      sites: entry.sites,
    }));

    // --- pagar 2: aturan baru HANYA menambah
    let guard = null;
    if (specimen.guardAgainstColor04) {
      const mine = new Map(pairList.map((entry) => [entry.key, entry]));
      const missing = [];
      const altered = [];
      for (const old of graph04.pairs) {
        const found = mine.get(old.key);
        if (!found) { missing.push(old.key); continue; }
        if (found.a !== old.a || found.b !== old.b || found.kind !== old.kind || (found.variant || null) !== (old.variant || null)) {
          altered.push({ key: old.key, was: { a: old.a, b: old.b }, now: { a: found.a, b: found.b } });
        }
      }
      const tokenMismatch = [];
      for (const arm of REAL_ARMS) {
        for (const role of roles) {
          if (armData[arm].tokens[role] !== graph04.arms[arm].tokens[role]) {
            tokenMismatch.push({ arm, role, was: graph04.arms[arm].tokens[role], now: armData[arm].tokens[role] });
          }
        }
      }
      guard = {
        color04_pairs: graph04.pairs.length,
        reproduced: graph04.pairs.length - missing.length,
        missing,
        altered,
        token_mismatch: tokenMismatch,
        added_keys: pairList.filter((entry) => !graph04.pairs.some((old) => old.key === entry.key)).map((entry) => entry.key),
      };
      if (missing.length || altered.length || tokenMismatch.length) {
        throw new Error(`guard reproduksi COLOR-04 GAGAL:\n${JSON.stringify({ missing, altered, tokenMismatch }, null, 2)}`);
      }
    }

    const graph = {
      schema_version: 1,
      command: 'node experiments/COLOR-06/derive-graph2.js',
      specimen_id: specimen.id,
      specimen_label: specimen.label,
      viewport,
      device_scale_factor: 1,
      specimen: path.relative(path.join(here, '..', '..'), specimen.file),
      specimen_edited: false,
      specimen_copied: false,
      colour_literal_scan: specimen.literalScan
        ? { performed: true, findings: literalScan, verdict: 'nol literal warna' }
        : { performed: false, reason: 'specimen COLOR-03 dikunci di eksperimen lain dan tidak diklaim bebas literal' },
      inputs_sha256: {
        specimen_html: sha256OfFile(specimen.file),
        rule_spec_json: sha256OfFile(path.join(here, 'rule-spec.json')),
        thresholds_json: sha256OfFile(path.join(here, 'thresholds.json')),
        deriver_js: sha256OfFile(__filename),
        color04_identity_spec_json: sha256OfFile(path.join(COLOR04, 'identity-spec.json')),
        color04_pair_policy_json: sha256OfFile(path.join(COLOR04, 'pair-policy.json')),
        color04_graph_json: sha256OfFile(path.join(COLOR04, 'graph.json')),
        color03_system_json: sha256OfFile(path.join(COLOR03, 'system.json')),
      },
      identity_arm: {
        salt: sentinels.salt,
        alias_free_verified: true,
        role_count: roles.length,
        colours: Object.fromEntries(roles.map((role, index) => [role, sentinels.colours[index]])),
        note: 'INSTRUMEN, bukan palet — tidak pernah dinilai atau dibandingkan sebagai desain',
      },
      new_rules_applied: ruleSpec.new_rules.map((rule) => rule.id),
      elements_considered: elements.length,
      sites_total: sites.length,
      sites_by_rule: sites.reduce((into, site) => { into[site.rule] = (into[site.rule] || 0) + 1; return into; }, {}),
      unresolved,
      foreground_cross_check: {
        note: 'silang-periksa: warna glif yang DITURUNKAN dari piksel dibandingkan dengan warna yang DIDEKLARASIKAN computed style. Selisih hanya sah bila ada lapisan beralpha di atas teksnya.',
        total: foregroundChecks.total,
        matches_declared: foregroundChecks.matches_declared,
        differs: foregroundChecks.differs,
      },
      reproduction_guard: guard,
      pairs: pairList,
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

    fs.writeFileSync(path.join(here, `graph-${specimen.id}.json`), `${JSON.stringify(graph)}\n`);

    const byKind = {};
    for (const entry of pairList) byKind[entry.kind] = (byKind[entry.kind] || 0) + 1;
    summaries.push({ id: specimen.id, elements: elements.length, sites: sites.length, byKind, unresolved: unresolved.length, guard, pageErrors });
  }

  await browser.close();

  for (const summary of summaries) {
    console.log(`[${summary.id}] elemen: ${summary.elements} · situs: ${summary.sites} · tak terselesaikan: ${summary.unresolved}`);
    console.log(`[${summary.id}] pasangan label unik per jenis: ${JSON.stringify(summary.byKind)}`);
    if (summary.guard) {
      console.log(`[${summary.id}] guard reproduksi COLOR-04: ${summary.guard.reproduced}/${summary.guard.color04_pairs} pasangan lama direproduksi persis · ${summary.guard.added_keys.length} kunci baru ditambahkan`);
    }
    if (summary.pageErrors.length) { console.error(summary.pageErrors); process.exitCode = 1; }
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
