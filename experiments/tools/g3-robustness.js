// G3 untuk halaman yang DIBANGUN, bukan yang mereproduksi referensi.
//
// text-swap-sweep.js dan viewport-sweep.js keduanya memaku daftar artefaknya di
// kode dan membandingkan piksel terhadap HERO-01. Untuk BUILD-01 tidak ada
// referensi yang harus disamai (protocol.md §5), jadi yang diukur bukan
// "seberapa mirip" melainkan "apakah ada yang PATAH":
//
//   - overflow horizontal pada dokumen
//   - elemen keluar dari kotak container-nya
//   - deskripsi/heading kehilangan batas lebarnya sendiri
//
// 24 teks deskripsi holdout x 4 heading holdout x 13 keadaan viewport.
//
// Pemakaian: node g3-robustness.js <out.json> <label>=<path> [...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

// Cacat render yang lolos sweep: konten di bawah lipatan, teks tertutup, teks
// terpotong (F75). Probe-nya dipakai ulang dari render-defects.js — disalin
// berarti dua salinan yang bisa menyimpang.
const { probe: defectProbe } = require('./render-defects.js');
const DESCS = JSON.parse(fs.readFileSync('HERO-01L/holdout-texts.json', 'utf8'));
const HEADS = [
  'Turn scattered work into clear momentum',
  'Bring every moving piece of your work into one calm place',
  'Ship faster',
  'The workspace your team will actually keep up to date every single day',
];
const STATES = [
  { id: 'base', w: 1440, h: 900, dsf: 1 },
  { id: 'w1024', w: 1024, h: 900, dsf: 1 },
  { id: 'w1280', w: 1280, h: 900, dsf: 1 },
  { id: 'w1366', w: 1366, h: 900, dsf: 1 },
  { id: 'w1600', w: 1600, h: 900, dsf: 1 },
  { id: 'w1920', w: 1920, h: 900, dsf: 1 },
  { id: 'h600', w: 1440, h: 600, dsf: 1 },
  { id: 'h720', w: 1440, h: 720, dsf: 1 },
  { id: 'h1200', w: 1440, h: 1200, dsf: 1 },
  { id: 'dsf125', w: 1440, h: 900, dsf: 1.25 },
  { id: 'dsf150', w: 1440, h: 900, dsf: 1.5 },
  { id: 'dsf200', w: 1440, h: 900, dsf: 2 },
  { id: 'dsf300', w: 1440, h: 900, dsf: 3 },
];

const outPath = process.argv[2];
const targets = process.argv.slice(3).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });

const probe = () => {
  const q = (s) => document.querySelector(`[data-el="${s}"]`);
  const cont = q('container');
  const cr = cont.getBoundingClientRect();
  const cs = getComputedStyle(cont);
  const padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight);
  const inner = { left: cr.left + padL, right: cr.right - padR };
  const out = { escapes: [], docOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  for (const name of ['eyebrow', 'heading', 'description', 'button-group', 'metadata']) {
    const el = q(name);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    // 0.5px toleransi pembulatan sub-piksel
    if (r.left < inner.left - 0.5 || r.right > inner.right + 0.5) {
      out.escapes.push({ el: name, left: Math.round(r.left), right: Math.round(r.right),
                         innerLeft: Math.round(inner.left), innerRight: Math.round(inner.right) });
    }
    if (name === 'heading' || name === 'description') {
      const mw = getComputedStyle(el).maxWidth;
      out[`${name}MaxWidth`] = mw;
      out[`${name}Lines`] = Math.round(r.height / parseFloat(getComputedStyle(el).lineHeight));
      out[`${name}Width`] = Math.round(r.width);
    }
  }
  return out;
};

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const results = {};

  for (const [label, file] of targets) {
    if (!fs.existsSync(file)) { console.log(`lewati (tidak ada): ${file}`); continue; }
    const url = 'file://' + path.resolve(file);
    const rec = { failures: [], states: 0 };

    // 1. sweep deskripsi x 2 lebar ekstrem
    for (const w of [1024, 1440]) {
      const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
      await page.goto(url, { waitUntil: 'networkidle' });
      for (let i = 0; i < DESCS.length; i++) {
        await page.evaluate((t) => { document.querySelector('[data-el="description"]').textContent = t; }, DESCS[i]);
        const r = await page.evaluate(probe);
        rec.states++;
        if (r.docOverflow || r.escapes.length) rec.failures.push({ kind: 'desc', i, w, ...r });
      }
      await page.close();
    }

    // 2. sweep heading x 2 lebar ekstrem
    for (const w of [1024, 1440]) {
      const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
      await page.goto(url, { waitUntil: 'networkidle' });
      for (let i = 0; i < HEADS.length; i++) {
        await page.evaluate((t) => { document.querySelector('[data-el="heading"]').textContent = t; }, HEADS[i]);
        const r = await page.evaluate(probe);
        rec.states++;
        if (r.docOverflow || r.escapes.length) rec.failures.push({ kind: 'head', i, w, ...r });
      }
      await page.close();
    }

    // 3. sweep viewport pada konten asli
    for (const s of STATES) {
      const page = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dsf });
      await page.goto(url, { waitUntil: 'networkidle' });
      const r = await page.evaluate(probe);
      rec.states++;
      if (r.docOverflow || r.escapes.length) rec.failures.push({ kind: 'viewport', id: s.id, ...r });
      await page.close();
    }

    // 4. cacat render pada viewport rancangan (F75/F76)
    {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const d = await page.evaluate(defectProbe);
      await page.close();
      rec.states++;
      rec.defects = d;
      for (const b of d.belowFold) rec.failures.push({ kind: 'lipatan', el: b.dataEl || b.tag, detail: `y=${b.top}..${b.bottom} "${b.text}"`, escapes: [], docOverflow: false });
      for (const o of d.occluded) rec.failures.push({ kind: 'oklusi', el: o.dataEl || o.tag, detail: `${Math.round(o.coveredShare * 100)}% oleh ${o.blockers.join(', ')} "${o.text}"`, escapes: [], docOverflow: false });
      for (const c of d.clipped) rec.failures.push({ kind: 'terpotong', el: c.tag, detail: `${c.overflowPx}px dari <${c.byTag}> "${c.text}"`, escapes: [], docOverflow: false });
    }

    results[label] = rec;
    const bad = rec.failures.length;
    console.log(`${label.padEnd(26)} ${rec.states} keadaan -> ${bad === 0 ? 'LULUS (0 patah)' : `GAGAL (${bad} patah)`}`);
    for (const f of rec.failures.slice(0, 6)) {
      if (f.detail) console.log(`   ${f.kind.padEnd(10)} ${String(f.el).padEnd(14)} ${f.detail}`);
      else console.log(`   ${f.kind}${f.id ? ':' + f.id : '#' + f.i}${f.w ? '@' + f.w : ''}  overflowDok=${f.docOverflow}  keluar=${f.escapes.map((e) => `${e.el}[${e.left}..${e.right}] vs [${e.innerLeft}..${e.innerRight}]`).join(' ')}`);
    }
    if (bad > 6) console.log(`   ... dan ${bad - 6} lagi`);
  }

  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log('ditulis:', outPath);
})();
