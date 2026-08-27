// Binding-width probe: which constraint actually decides where text wraps?
//
// F26 left one row of the latent-property table unactivated: "lebar container —
// hanya bila konten melebihi container". Container width differs across artifacts
// (reference 768 vs others), yet 40 holdout states produced zero trace of it.
// This probe asks WHY, without guessing: for each text element it floods the box
// with breakable filler, measures the resulting wrap width, and compares it to
// (a) the element's own max-width and (b) the parent container's content width.
// The smaller of the two is the BINDING constraint; the larger is MASKED and
// therefore invisible to any holdout sweep that only varies text.
//
// Control discipline (F21/F31): the reference is probed with the same code path,
// and its own numbers must come out as the documented 760/620/768.
//
// Usage: node binding-width-probe.js <out.json>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACTS = [
  ['REFERENSI (kontrol)', 'HERO-01/ground-truth/reference.html'],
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
  ['HERO-01L/B3-pixel', 'HERO-01L/runs/B3-pixel/index.html'],
  ['HERO-01L/B3-struct', 'HERO-01L/runs/B3-struct/index.html'],
];

const ELS = ['heading', 'description'];

// Breakable filler: many short words, no long tokens — wrapping is decided purely
// by the box width, never by an unbreakable run.
const FILLER = Array.from({ length: 160 }, (_, i) => `w${i % 7}rd`).join(' ');

const [, , outPath] = process.argv;

async function probe(page, file) {
  await page.goto('file://' + path.resolve(file), { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  return page.evaluate(({ els, filler }) => {
    const num = (v) => (v === 'none' || v == null ? null : parseFloat(v));
    const out = {};
    for (const name of els) {
      const el = document.querySelector(`[data-el="${name}"]`);
      if (!el) { out[name] = null; continue; }
      const cs = getComputedStyle(el);
      const parent = el.parentElement;
      const pcs = parent ? getComputedStyle(parent) : null;
      const parentContent = parent
        ? parent.getBoundingClientRect().width
          - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight)
          - parseFloat(pcs.borderLeftWidth) - parseFloat(pcs.borderRightWidth)
        : null;

      // innerHTML, not textContent: the heading contains a hardcoded <br> and
      // restoring via textContent would silently delete it, polluting every
      // measurement taken afterwards on an auto-width container.
      const before = el.innerHTML;
      el.textContent = filler;               // flood the box with breakable text
      const r = el.getBoundingClientRect();
      const lh = parseFloat(cs.lineHeight);
      const flooded = {
        renderedWidth: +r.width.toFixed(2),  // = the width that decides wrapping
        lines: Math.round(r.height / lh),
        overflowsViewport: r.right > window.innerWidth + 0.5 || r.left < -0.5,
      };
      el.innerHTML = before;

      out[name] = {
        ownMaxWidth: num(cs.maxWidth),
        whiteSpace: cs.whiteSpace,
        parentSelector: parent ? (parent.getAttribute('data-el') || parent.className || parent.tagName) : null,
        parentContentWidth: parentContent == null ? null : +parentContent.toFixed(2),
        ...flooded,
      };
    }
    return out;
  }, { els: ELS, filler: FILLER });
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const results = [];

  for (const [name, rel] of ARTIFACTS) {
    const r = await probe(page, rel);
    for (const el of ELS) {
      const d = r[el];
      if (!d) { results.push({ artifact: name, el, missing: true }); continue; }
      // Which constraint binds? nowrap escapes both.
      // A shrink-to-fit container is NOT a limit: it grows with its content, so
      // the flooded box escapes it. Detect that by comparing the flooded width
      // against the container width measured at the original text.
      let binding, masked;
      if (d.whiteSpace.startsWith('nowrap')) {
        binding = 'TANPA BATAS (nowrap)';
        masked = 'max-width sendiri + container';
      } else if (d.ownMaxWidth != null && d.ownMaxWidth <= d.parentContentWidth + 0.5) {
        binding = 'max-width sendiri';
        masked = 'container';
      } else if (d.renderedWidth > d.parentContentWidth + 0.5) {
        binding = 'TANPA BATAS (container shrink-to-fit)';
        masked = 'container (bukan batas)';
      } else {
        binding = 'container (lebar tetap)';
        masked = d.ownMaxWidth == null ? '(tak punya max-width sendiri)' : 'max-width sendiri';
      }
      results.push({ artifact: name, el, ...d, binding, masked });
    }
    process.stderr.write(`probed ${name}\n`);
  }

  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));

  const pad = (s, n) => String(s).padEnd(n);
  console.log(pad('artefak', 22), pad('elemen', 12), pad('maxW', 7), pad('container', 10), pad('renderW', 8), pad('nowrap', 7), 'pengikat');
  for (const r of results) {
    if (r.missing) { console.log(pad(r.artifact, 22), pad(r.el, 12), '— tidak ada elemen —'); continue; }
    console.log(
      pad(r.artifact, 22), pad(r.el, 12),
      pad(r.ownMaxWidth ?? '—', 7), pad(r.parentContentWidth, 10),
      pad(r.renderedWidth, 8), pad(r.whiteSpace.startsWith('nowrap') ? 'ya' : '-', 7), r.binding,
    );
  }
})();
