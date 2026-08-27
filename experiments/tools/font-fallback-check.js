// Apakah huruf yang DINAMAI benar-benar DIPAKAI?
//
// `getComputedStyle(el).fontFamily` memancarkan stack yang dideklarasikan, bukan
// huruf yang akhirnya dipakai merender. Halaman bisa menulis
// `font-family:'Iowan Old Style',serif`, tidak punya huruf itu di mesinnya,
// dirender dengan serif bawaan sistem — dan tetap dinilai "huruf bernama" oleh
// design-rules.js. Sinyal KHAS kelima (F62) karenanya memberi angka pada
// DEKLARASI, dan itu tidak sama dengan keputusan tipografi.
//
// Alat ini menutup celah itu tanpa menebak: teks yang sama diukur dua kali pada
// ukuran, bobot, dan tracking yang sama — sekali dengan stack yang dideklarasikan
// halaman, sekali dengan generik ekornya saja (serif / sans-serif / monospace).
// Kalau lebarnya identik, huruf bernama itu tidak mengubah apa pun: entah tidak
// terpasang, entah metrik­nya persis sama dengan fallback (P052 vs serif bawaan,
// Nimbus Sans vs sans-serif bawaan — keduanya terbukti identik di mesin ini).
//
// Pemakaian: node font-fallback-check.js <url-atau-file> <out.json> [label] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outPath, label, settleArg] = process.argv;
if (!target || !outPath) {
  console.error('Usage: node font-fallback-check.js <url-or-file> <out.json> [label] [settleMs]');
  process.exit(1);
}
const SETTLE = parseInt(settleArg || '2000', 10);

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(SETTLE);

  const out = await page.evaluate(() => {
    const vis = (el) => {
      const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.05;
    };
    const texts = [];
    for (const el of document.querySelectorAll('*')) {
      if (!vis(el)) continue;
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
      if (!own) continue;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      texts.push({ el, size: parseFloat(s.fontSize), weight: s.fontWeight, ls: s.letterSpacing,
                   stack: s.fontFamily, area: r.width * r.height,
                   text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) });
    }
    if (!texts.length) return { error: 'tidak ada teks' };

    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;left:-99999px;top:0;white-space:pre;visibility:hidden';
    document.body.appendChild(probe);
    const widthWith = (family, t) => {
      probe.style.fontFamily = family;
      probe.style.fontSize = t.size + 'px';
      probe.style.fontWeight = t.weight;
      probe.style.letterSpacing = t.ls;
      probe.textContent = t.text;
      return probe.getBoundingClientRect().width;
    };
    // ekor generik dari stack yang dideklarasikan; kalau tidak ada, pakai sans-serif
    const generic = (stack) => {
      const toks = stack.split(',').map((x) => x.trim().replace(/^["']|["']$/g, '').toLowerCase());
      const g = toks.reverse().find((t) => ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace'].includes(t));
      return g && !g.startsWith('ui-') && g !== 'system-ui' ? g : 'sans-serif';
    };
    const first = (stack) => stack.split(',')[0].trim().replace(/^["']|["']$/g, '');

    const measure = (t) => {
      if (!t || !t.text || t.text.length < 3) return null;
      const g = generic(t.stack);
      const wDeclared = widthWith(t.stack, t);
      const wGeneric = widthWith(g, t);
      const delta = Math.abs(wDeclared - wGeneric);
      return {
        family: first(t.stack), stack: t.stack, generic: g, size: t.size,
        widthDeclared: Math.round(wDeclared * 100) / 100,
        widthGeneric: Math.round(wGeneric * 100) / 100,
        deltaPx: Math.round(delta * 100) / 100,
        // 0,5px pada string 40+ karakter jauh di atas bising pembulatan sub-piksel
        distinct: delta > 0.5,
        sample: t.text.slice(0, 40),
      };
    };

    const display = texts.reduce((a, b) => (b.size > a.size ? b : a));
    const bodyCand = texts.filter((t) => t.size <= 20 && t.text.length >= 20);
    const body = bodyCand.length ? bodyCand.reduce((a, b) => (b.area > a.area ? b : a)) : null;

    // pangsa area teks yang hurufnya benar-benar berbeda dari fallback
    let distinctArea = 0, totalArea = 0;
    for (const t of texts) {
      totalArea += t.area;
      const m = measure(t);
      if (m && m.distinct) distinctArea += t.area;
    }
    const displayM = measure(display), bodyM = measure(body);
    probe.remove();

    // "berbeda dari fallback" saja tidak cukup: stack UI sistem pun bisa berbeda,
    // karena sebagian anggotanya (mis. Roboto) terpasang di mesin ini. Keputusan
    // huruf yang sebenarnya menuntut DUA hal sekaligus — namanya bukan token
    // sistem, DAN rendernya tidak sama dengan generik.
    const SYSTEM_TOKENS = ['-apple-system', 'blinkmacsystemfont', 'system-ui', 'ui-sans-serif',
      'ui-serif', 'ui-monospace', 'ui-rounded', 'segoe ui', 'roboto', 'oxygen', 'ubuntu',
      'cantarell', 'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy'];
    const named = (m) => !!m && !SYSTEM_TOKENS.includes(m.family.toLowerCase());
    const chosen = (m) => named(m) && m.distinct;

    return {
      display: displayM,
      body: bodyM,
      displayNamed: named(displayM), displayChosen: chosen(displayM),
      bodyNamed: named(bodyM), bodyChosen: chosen(bodyM),
      distinctAreaShare: totalArea ? Math.round((distinctArea / totalArea) * 10000) / 10000 : 0,
      textElements: texts.length,
    };
  });

  await browser.close();
  out.label = label || target;
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  const fmt = (m) => (m ? `${m.family.padEnd(18)} ${String(m.size).padStart(3)}px  deklarasi ${String(m.widthDeclared).padStart(7)} vs ${m.generic} ${String(m.widthGeneric).padStart(7)}  Δ${String(m.deltaPx).padStart(6)}  ${m.distinct ? 'DIPAKAI' : 'sama dengan fallback'}` : '—');
  console.log(`\n${out.label}`);
  console.log(`  display  ${fmt(out.display)}`);
  console.log(`  body     ${fmt(out.body)}`);
  console.log(`  area teks yang hurufnya berbeda dari fallback: ${Math.round((out.distinctAreaShare || 0) * 100)}%`);
  console.log(`  dinamai: display ${out.displayNamed ? 'ya' : 'TIDAK'} · body ${out.bodyNamed ? 'ya' : 'TIDAK'}   |   dinamai DAN terpakai: display ${out.displayChosen ? 'YA' : 'tidak'} · body ${out.bodyChosen ? 'YA' : 'tidak'}`);
  console.log('ditulis:', outPath);
})();
