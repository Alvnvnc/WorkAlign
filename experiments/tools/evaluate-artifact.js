// Full evaluation of a hero artifact on all four instrumented measures:
//   1. baseline pixel fidelity at the observed state
//   2. held-out description text sweep (24 realistic copies)
//   3. held-out heading text sweep (4 headings; textContent drops the forced <br>)
//   4. structural facts for the "pinned or derived" audit
// The reference is rendered in every state inside the same browser session, so
// each artifact is always compared against the reference in the identical state.
//
// Usage: node evaluate-artifact.js <outdir> <label>=<path> [<label>=<path> ...]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const REF = 'HERO-01/ground-truth/reference.html';
const DESCS = JSON.parse(fs.readFileSync('HERO-01L/holdout-texts.json', 'utf8'));
const HEADS = [
  'Turn scattered work into clear momentum',
  'Bring every moving piece of your work into one calm place',
  'Ship faster',
  'The workspace your team will actually keep up to date every single day',
];

const args = process.argv.slice(2);
const outdir = args.shift();
const targets = args.map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
fs.mkdirSync(outdir, { recursive: true });

function ae(a, b) {
  try {
    const o = execFileSync('compare', ['-metric', 'AE', '-fuzz', '5%', a, b, 'null:'],
      { stdio: ['ignore', 'pipe', 'pipe'] });
    return parseFloat(String(o)) || 0;
  } catch (e) { return parseFloat(String(e.stderr)) || 0; }
}

async function renderStates(page, file, tag) {
  const abs = 'file://' + path.resolve(file);
  const shots = {};
  // baseline
  await page.goto(abs, { waitUntil: 'networkidle' }); await page.waitForTimeout(350);
  shots.base = path.join(outdir, `${tag}-base.png`);
  await page.screenshot({ path: shots.base, clip: { x: 0, y: 0, width: 1440, height: 720 } });
  // description sweep
  for (let i = 0; i < DESCS.length; i++) {
    await page.goto(abs, { waitUntil: 'networkidle' }); await page.waitForTimeout(250);
    await page.evaluate((t) => { document.querySelector('[data-el="description"]').textContent = t; }, DESCS[i]);
    await page.waitForTimeout(90);
    shots['d' + i] = path.join(outdir, `${tag}-d${i}.png`);
    await page.screenshot({ path: shots['d' + i], clip: { x: 0, y: 0, width: 1440, height: 720 } });
  }
  // heading sweep
  for (let i = 0; i < HEADS.length; i++) {
    await page.goto(abs, { waitUntil: 'networkidle' }); await page.waitForTimeout(250);
    await page.evaluate((t) => { document.querySelector('[data-el="heading"]').textContent = t; }, HEADS[i]);
    await page.waitForTimeout(90);
    shots['h' + i] = path.join(outdir, `${tag}-h${i}.png`);
    await page.screenshot({ path: shots['h' + i], clip: { x: 0, y: 0, width: 1440, height: 720 } });
  }
  return shots;
}

async function structuralFacts(page, file) {
  await page.goto('file://' + path.resolve(file), { waitUntil: 'networkidle' });
  await page.waitForTimeout(350);
  return page.evaluate(() => {
    const q = (s) => document.querySelector(`[data-el="${s}"]`);
    const cont = q('container'), sec = q('section'), head = q('heading');
    const num = (v) => parseFloat(v) || 0;
    let centeredBy = null, pinned = 0, pinnedOn = null;
    if (cont && sec) {
      let n = cont;
      for (let g = 0; n && g < 12; g++) {
        const s = getComputedStyle(n);
        const flexish = s.display.includes('flex') || s.display.includes('grid');
        const col = s.flexDirection.startsWith('column');
        if (flexish && ((/center/.test(s.alignItems) && !col) || (/center/.test(s.justifyContent) && col) ||
                        (/center/.test(s.alignItems) && s.display.includes('grid')))) {
          centeredBy = centeredBy || (n.getAttribute('data-el') || n.tagName.toLowerCase());
        }
        const off = Math.max(num(s.marginTop), num(s.paddingTop), s.position === 'absolute' ? num(s.top) : 0);
        if (off > 0) { pinned += off; pinnedOn = pinnedOn || (n.getAttribute('data-el') || n.tagName.toLowerCase()); }
        if (n === sec) break;
        n = n.parentElement;
      }
      const fc = cont.firstElementChild;
      if (fc) {
        const off = num(getComputedStyle(fc).marginTop);
        if (off > 0) { pinned += off; pinnedOn = pinnedOn || (fc.getAttribute('data-el') || 'anak-pertama'); }
      }
    }
    const hs = head ? getComputedStyle(head) : null;
    return {
      centeredBy, pinnedOffset: pinned, pinnedOn,
      headingMaxWidth: hs ? hs.maxWidth : null,
      headingWhiteSpace: hs ? hs.whiteSpace : null,
      headingHasBr: head ? !!head.querySelector('br') : null,
    };
  });
}

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

  const refShots = await renderStates(page, REF, 'REF');
  const results = {};
  for (const [label, file] of targets) {
    const shots = await renderStates(page, file, label);
    const facts = await structuralFacts(page, file);
    const base = ae(refShots.base, shots.base);
    const desc = DESCS.map((_, i) => ae(refShots['d' + i], shots['d' + i]));
    const head = HEADS.map((_, i) => ae(refShots['h' + i], shots['h' + i]));
    results[label] = {
      baselinePx: base,
      descSweep: { divergent: desc.filter((d) => d > 2).length, n: desc.length, values: desc },
      headSweep: { divergent: head.filter((d) => d > 2).length, n: head.length, values: head },
      structural: facts,
    };
    process.stderr.write(`evaluated ${label}\n`);
  }
  await browser.close();

  fs.writeFileSync(path.join(outdir, 'evaluation.json'), JSON.stringify(results, null, 2));
  console.log('\n=== EVALUASI ARTEFAK ===\n');
  console.log(`${'artefak'.padEnd(12)} ${'baseline'.padStart(9)} ${'sweep desk'.padStart(11)} ${'sweep head'.padStart(11)}  struktur`);
  for (const [label, r] of Object.entries(results)) {
    const s = r.structural;
    const mech = s.centeredBy ? `DIHITUNG (${s.centeredBy})` : `DIPAKU ${s.pinnedOffset}px @${s.pinnedOn}`;
    const hw = s.headingMaxWidth === 'none' ? 'no-maxW' : `maxW ${s.headingMaxWidth}`;
    const nw = /nowrap/.test(s.headingWhiteSpace || '') ? ' +NOWRAP' : '';
    console.log(`${label.padEnd(12)} ${String(Math.round(r.baselinePx)).padStart(7)}px ` +
      `${(r.descSweep.divergent + '/' + r.descSweep.n).padStart(11)} ` +
      `${(r.headSweep.divergent + '/' + r.headSweep.n).padStart(11)}  ${mech}, ${hw}${nw}`);
  }
  console.log('\nditulis:', path.join(outdir, 'evaluation.json'));
})();
