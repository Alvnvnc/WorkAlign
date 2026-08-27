// Structural audit: "dipaku atau dihitung?" (pinned or derived?)
//
// Rewritten to read COMPUTED styles via the browser instead of regexing source.
// The first version only parsed tag attributes, so it produced false positives on
// the reference itself (which styles via a <style> block, not utility classes) —
// and an auditor that fails on its own control cannot be trusted.
//
// Facts come from computed style + DOM; the pinned/derived judgement comes from
// comparing the MECHANISM against the reference's:
//   derived  -> section centers its content (flex/grid centering), margins ~0
//   pinned   -> content offset by a fixed margin/padding/absolute top
//
// Usage: node structural-audit.js <out.json>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const REF = 'HERO-01/ground-truth/reference.html';
const HERO = [
  ['REFERENSI (kontrol)', REF],
  ['HERO-01/D0', 'HERO-01/runs/D0/index.html'],
  ['HERO-01/D1', 'HERO-01/runs/D1/index.html'],
  ['HERO-01/D2', 'HERO-01/runs/D2/index.html'],
  ['HERO-01b/D0b', 'HERO-01b/runs/D0b/index.html'],
  ['HERO-01b/D1b', 'HERO-01b/runs/D1b/index.html'],
  ['HERO-01L/A0', 'HERO-01L/runs/A0/index.html'],
  ['HERO-01L/A1', 'HERO-01L/runs/A1/index.html'],
  ['HERO-01L/A2', 'HERO-01L/runs/A2/index.html'],
  ['HERO-01L/B0', 'HERO-01L/runs/B0/index.html'],
  ['HERO-01L/B1', 'HERO-01L/runs/B1/index.html'],
  ['HERO-01L/B2', 'HERO-01L/runs/B2/index.html'],
];

const ELS = ['section', 'container', 'heading', 'description', 'primary-cta', 'secondary-cta', 'eyebrow', 'metadata'];

async function probe(page, file) {
  await page.goto('file://' + path.resolve(file), { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  return page.evaluate((els) => {
    const out = {};
    for (const name of els) {
      const el = document.querySelector(`[data-el="${name}"]`);
      if (!el) { out[name] = null; continue; }
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      out[name] = {
        display: s.display,
        alignItems: s.alignItems,
        justifyContent: s.justifyContent,
        position: s.position,
        top: s.top,
        marginTop: s.marginTop,
        paddingTop: s.paddingTop,
        width: s.width,
        maxWidth: s.maxWidth,
        height: s.height,
        whiteSpace: s.whiteSpace,
        // does any matching rule set height/width explicitly (vs auto)?
        heightIsAuto: el.style.height === '' && s.height !== 'auto' ? null : true,
        hasBr: !!el.querySelector('br'),
        box: { y: +r.y.toFixed(1), h: +r.height.toFixed(1), w: +r.width.toFixed(1) },
      };
    }
    // Walk container -> section so wrappers in between cannot hide the
    // centering mechanism (or a pinned offset sitting on an intermediate node).
    const cont = document.querySelector('[data-el="container"]');
    const sec = document.querySelector('[data-el="section"]');
    const chain = [];
    if (cont && sec) {
      let n = cont;
      for (let guard = 0; n && guard < 12; guard++) {
        const s = getComputedStyle(n);
        chain.push({
          tag: n.tagName.toLowerCase(),
          dataEl: n.getAttribute('data-el') || null,
          display: s.display, alignItems: s.alignItems, justifyContent: s.justifyContent,
          flexDirection: s.flexDirection, position: s.position, top: s.top,
          marginTop: s.marginTop, paddingTop: s.paddingTop,
        });
        if (n === sec) break;
        n = n.parentElement;
      }
    }
    // A pinned top margin on the container's FIRST CHILD does the same job as
    // one on the container itself, so it must be scanned too (B2 hides it there).
    if (cont && cont.firstElementChild) {
      const c = cont.firstElementChild, s = getComputedStyle(c);
      out.__firstChild__ = {
        dataEl: c.getAttribute('data-el') || c.tagName.toLowerCase(),
        marginTop: s.marginTop, paddingTop: s.paddingTop,
      };
    }
    out.__chain__ = chain;
    return out;
  }, ELS);
}

function num(v) { const n = parseFloat(v); return Number.isFinite(n) ? n : 0; }

function judge(p, derived) {
  const f = [];
  const sec = p.section, cont = p.container;

  // R1 — how is the content block positioned vertically? Inspect the whole
  // container -> section chain, so an intermediate wrapper cannot hide either
  // the centering mechanism or a pinned offset.
  const chain = p.__chain__ || [];
  if (chain.length) {
    let centeredBy = null, pinned = 0, pinnedOn = null;
    for (const n of chain) {
      const flexish = n.display.includes('flex') || n.display.includes('grid');
      const col = !n.flexDirection || n.flexDirection.startsWith('column');
      // vertical centering: align-items on a row, justify-content on a column
      if (flexish && (/center/.test(n.alignItems) && !col || /center/.test(n.justifyContent) && col ||
                      /center/.test(n.alignItems) && n.display.includes('grid'))) {
        centeredBy = centeredBy || (n.dataEl || n.tag);
      }
      const off = Math.max(num(n.marginTop), num(n.paddingTop),
                           n.position === 'absolute' ? num(n.top) : 0);
      if (off > 0) { pinned += off; pinnedOn = pinnedOn || (n.dataEl || n.tag); }
    }
    const fc = p.__firstChild__;
    if (fc) {
      // marginTop only: an element's own padding is inside its box and does not
      // offset it from the parent (the reference badge has 6px padding).
      const off = num(fc.marginTop);
      if (off > 0) { pinned += off; pinnedOn = pinnedOn || `${fc.dataEl} (anak pertama)`; }
    }
    if (pinned > 0 && !centeredBy) {
      const why = derived[Math.round(pinned)];
      f.push(['R1', 'TINGGI', pinnedOn, `offset vertikal DIPAKU (${pinned}px), tak ada pemusatan di rantai`,
        (why ? `angka itu persis ${why}; ` : '') + 'hanya benar pada satu tinggi konten']);
    } else if (centeredBy) {
      const extra = pinned > 0 ? ` (+offset ${pinned}px pada ${pinnedOn}, saling melengkapi)` : '';
      f.push(['R1', pinned > 0 ? 'SEDANG' : 'OK', centeredBy,
        `pemusatan vertikal DIHITUNG oleh <${centeredBy}>${extra}`,
        pinned > 0 ? 'campuran pemusatan dan offset paku: periksa mana yang menentukan' : '']);
    } else {
      f.push(['R1', 'SEDANG', 'container', 'tak ada pemusatan maupun offset di rantai container→section',
        'posisi vertikal ditentukan mekanisme lain (tinggi wrapper/flow) — periksa manual']);
    }
  }

  // R2 — forced <br> without a max-width fallback
  const h = p.heading;
  if (h && h.hasBr && h.maxWidth === 'none') {
    f.push(['R2', 'TINGGI', 'heading', '<br> paksa TANPA max-width cadangan',
      'jumlah baris bergantung penuh pada teks saat ini']);
  }

  // R3 — nowrap on a text block
  for (const el of ['heading', 'description', 'metadata', 'eyebrow']) {
    if (p[el] && /nowrap/.test(p[el].whiteSpace)) {
      f.push(['R3', el === 'heading' || el === 'description' ? 'TINGGI' : 'RENDAH', el,
        'whitespace-nowrap', 'blok teks tidak akan pernah membungkus']);
    }
  }

  // R4 — width pinned instead of constrained
  for (const el of ['heading', 'description']) {
    const e = p[el];
    if (!e) continue;
    if (e.maxWidth === 'none') {
      f.push(['R4', 'SEDANG', el, 'tanpa max-width',
        'lebar mengikuti container, bukan aturan desain']);
    }
  }

  // R5 — absolute positioning of flow content
  for (const el of ['heading', 'description', 'primary-cta', 'metadata']) {
    if (p[el] && p[el].position === 'absolute') {
      f.push(['R5', 'TINGGI', el, 'absolute positioning pada konten alir',
        'posisi tidak beradaptasi terhadap perubahan konten']);
    }
  }
  return f;
}

(async () => {
  const outPath = process.argv[2];
  // Extra targets: `label=path`. The hardcoded HERO list always runs too, so the
  // reference control is audited in the same session as whatever is being added.
  const extra = process.argv.slice(3).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
  const m = JSON.parse(fs.readFileSync('HERO-01/ground-truth/reference-measurements.json', 'utf8'));
  const sec = m.section.box, cont = m.container.box;
  const derived = {
    [cont.y]: `offset pemusatan vertikal = (${sec.height} − ${cont.height}) / 2`,
    [cont.x]: `offset pemusatan horizontal = (${sec.width} − ${cont.width}) / 2`,
  };

  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const results = {};
  for (const [name, file] of [...HERO, ...extra]) {
    if (!fs.existsSync(file)) continue;
    results[name] = judge(await probe(page, file), derived);
  }
  await browser.close();

  console.log('=== AUDIT STRUKTURAL: "dipaku atau dihitung?" (berbasis computed style) ===');
  console.log('Angka turunan reference:');
  for (const [k, v] of Object.entries(derived)) console.log(`  ${k}px = ${v}`);
  console.log();
  const rank = { TINGGI: 0, SEDANG: 1, RENDAH: 2, OK: 3 };
  for (const [name, fs_] of Object.entries(results)) {
    const hi = fs_.filter((x) => x[1] === 'TINGGI').length;
    const md = fs_.filter((x) => x[1] === 'SEDANG').length;
    console.log(`--- ${name.padEnd(22)} [${hi ? `${hi} TINGGI` : 'tidak ada temuan tinggi'}${md ? `, ${md} sedang` : ''}]`);
    for (const [rule, sev, el, what, why] of fs_.sort((a, b) => rank[a[1]] - rank[b[1]])) {
      console.log(`    [${sev.padEnd(6)}] ${rule} ${el.padEnd(13)} ${what}`);
      if (why) console.log(`               -> ${why}`);
    }
    console.log();
  }
  if (outPath) {
    fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
    console.log('ditulis:', outPath);
  }
})();
