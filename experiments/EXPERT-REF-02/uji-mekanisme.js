// Uji enam mekanisme kandidat terhadap referensi positif dan kasus negatif.
//
// Filter dikunci di `protocol-aturan.md` §4 SEBELUM alat ini dijalankan:
// mekanisme lolos hanya bila muncul pada >=2 dari 3 referensi positif DAN
// kebalikannya muncul pada >=3 dari 4 kasus negatif. Ambang di sini menyalin
// angka dari protokol itu dan tidak boleh digeser sesudah hasilnya terlihat.
//
// M6 diukur dan dilaporkan tetapi DILARANG jadi aturan pembangun (§4).
//
// Pemakaian: node uji-mekanisme.js
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const path = require('path');

const W = 1440, H = 900;
const POSITIF = [
  ['noomo', 'https://noomoagency.com/'],
  ['dontboardme', 'https://dontboardme.com/'],
  ['chungiyoo', 'https://www.chungiyoo.com/'],
];
const NEGATIF = [
  ['A1 (L14)', 'file://' + path.resolve('../UNPIN-01/runs/A1/index.html')],
  ['N4 (L15)', 'file://' + path.resolve('../BUILD-03/runs/N4/index.html')],
  ['B5 (L16)', 'file://' + path.resolve('../UNPIN-01/runs/B5/index.html')],
  ['X1 (L18)', 'file://' + path.resolve('../BUILD-03/runs/X1/index.html')],
];

const ukur = async (p) => p.evaluate(({ W, H }) => {
  const irisan = (a, b) => !(a.right <= b.left || a.left >= b.right
                          || a.bottom <= b.top || a.top >= b.bottom);
  const dalamLayar = (b) => b.top < H && b.bottom > 0 && b.left < W && b.right > 0;

  const teks = [], materi = [];
  let minF = Infinity, maxF = 0, tembus = 0;
  const fam = new Map();

  for (const el of document.querySelectorAll('body *')) {
    const c = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    if (b.width < 2 || b.height < 2) continue;

    const bi = c.backgroundImage && c.backgroundImage !== 'none' ? c.backgroundImage : '';
    const berlatar = (c.backgroundColor && c.backgroundColor !== 'rgba(0, 0, 0, 0)')
                   || (bi && !/repeating-/.test(bi));
    const gambar = ['svg', 'img', 'canvas', 'video'].includes(el.tagName.toLowerCase());
    const punyaTeks = [...el.childNodes]
      .some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);

    if (punyaTeks) {
      const f = parseFloat(c.fontSize);
      if (f) { minF = Math.min(minF, f); maxF = Math.max(maxF, f); }
      const k = c.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      fam.set(k, (fam.get(k) || 0) + 1);
      if (dalamLayar(b)) teks.push({ b, f });
    }
    if ((berlatar || gambar) && b.width * b.height > 6000) {
      if (dalamLayar(b)) materi.push({ b, gambar });
      if (b.left < -1 || b.right > W + 1) tembus++;
    }
  }

  // M1 — blok teks berbeda-peran di layar pertama, dikelompokkan per ukuran font
  const peran = new Set(teks.map((t) => Math.round(t.f)));
  // M3 — irisan teks x materi
  let beririsan = 0;
  for (const t of teks) for (const m of materi) if (irisan(t.b, m.b)) { beririsan++; break; }

  const urutFam = [...fam.entries()].sort((a, b) => b[1] - a[1]);
  return {
    perananTeks: peran.size,
    blokTeks: teks.length,
    materiDominan: materi.length,
    teksBeririsanMateri: beririsan,
    tembusTepi: tembus,
    fontTeratas: urutFam.length ? urutFam[0][0] : null,
    rentangTipe: minF === Infinity ? null : +(maxF / minF).toFixed(2),
  };
}, { W, H });

const GENERIK = /^(Georgia|Times|Times New Roman|system-ui|-apple-system|Arial|Helvetica|sans-serif|serif)$/i;

(async () => {
  const b = await chromium.launch();
  const hasil = [];
  for (const [grup, daftar] of [['positif', POSITIF], ['negatif', NEGATIF]]) {
    for (const [nama, url] of daftar) {
      const p = await b.newPage({ viewport: { width: W, height: H } });
      try {
        await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await p.waitForTimeout(6000);
        const r = await ukur(p);
        r.M1 = r.perananTeks <= 2 && r.materiDominan <= 1;
        r.M2 = r.fontTeratas ? !GENERIK.test(r.fontTeratas) : false;
        r.M3 = r.teksBeririsanMateri >= 1;
        r.M4 = r.rentangTipe !== null && r.rentangTipe >= 10;
        r.M5 = r.tembusTepi >= 1;
        hasil.push({ grup, nama, ...r });
      } catch (e) {
        hasil.push({ grup, nama, galat: e.message.split('\n')[0] });
      }
      await p.close();
    }
  }
  await b.close();

  const kol = ['M1', 'M2', 'M3', 'M4', 'M5'];
  console.log(`${'halaman'.padEnd(16)}${'peran'.padStart(6)}${'materi'.padStart(7)}` +
              `${'iris'.padStart(6)}${'tembus'.padStart(7)}${'rentang'.padStart(9)}  ` +
              `${'font teratas'.padEnd(18)}${kol.join('  ')}`);
  for (const g of ['positif', 'negatif']) {
    console.log(`-- ${g} --`);
    for (const r of hasil.filter((x) => x.grup === g)) {
      if (r.galat) { console.log(`${r.nama.padEnd(16)}GALAT ${r.galat}`); continue; }
      console.log(`${r.nama.padEnd(16)}${String(r.perananTeks).padStart(6)}` +
        `${String(r.materiDominan).padStart(7)}${String(r.teksBeririsanMateri).padStart(6)}` +
        `${String(r.tembusTepi).padStart(7)}${String(r.rentangTipe).padStart(9)}  ` +
        `${String(r.fontTeratas).slice(0, 17).padEnd(18)}` +
        kol.map((k) => (r[k] ? ' ya' : '  -')).join('  '));
    }
  }

  console.log('\n=== FILTER §4: lolos bila >=2/3 positif DAN kebalikannya >=3/4 negatif ===');
  for (const k of kol) {
    const pos = hasil.filter((x) => x.grup === 'positif' && !x.galat && x[k]).length;
    const neg = hasil.filter((x) => x.grup === 'negatif' && !x.galat && !x[k]).length;
    const lolos = pos >= 2 && neg >= 3;
    console.log(`  ${k}  positif ${pos}/3 · kebalikan pada negatif ${neg}/4  -> ` +
                (lolos ? 'LOLOS' : 'gugur'));
  }
  console.log('\nMekanisme yang lolos adalah KANDIDAT, bukan temuan mutu (§5).');
})();
