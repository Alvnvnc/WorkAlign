// Cek manipulasi EXPERT-PAIR-03 — apakah lengan E benar-benar membawa M4 dan M5,
// dan lengan K benar-benar tidak.
//
// Fungsi ukur() di bawah adalah SALINAN VERBATIM dari
// `../EXPERT-REF-02/uji-mekanisme.js` baris 27-77 (disalin oleh skrip, bukan
// diketik ulang). Instrumen lama TIDAK disunting (ATURAN-HARNESS §3.2); alat ini
// milik run ini, ditulis sebelum satu halaman ada.
//
// Ambang M4 (>=10) dan M5 (>=1) tidak ditetapkan di sini melainkan diwarisi dari
// definisi yang sudah dikunci di `EXPERT-REF-02/protocol-aturan.md` §4.
//
// Alat ini TIDAK dipakai memilih pemenang (protocol.md §3).
//
// Pemakaian: node cek-mekanisme.js
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');

const W = 1440, H = 900;
const BRIEF = ['T', 'G', 'K'];
const LENGAN = ['K', 'E'];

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

(async () => {
  const b = await chromium.launch();
  const hasil = [];
  for (const brief of BRIEF) {
    for (const lengan of LENGAN) {
      const nama = `${brief}-${lengan}`;
      const f = path.resolve(__dirname, 'runs', nama, 'index.html');
      const p = await b.newPage({ viewport: { width: W, height: H } });
      await p.goto('file://' + f, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await p.waitForTimeout(6000);
      const r = await ukur(p);
      r.M4 = r.rentangTipe !== null && r.rentangTipe >= 10;
      r.M5 = r.tembusTepi >= 1;
      // harapan terpraregistrasi: E membawa keduanya, K tidak membawa satu pun
      r.mendarat = lengan === 'E' ? (r.M4 && r.M5) : (!r.M4 && !r.M5);
      hasil.push({ halaman: nama, brief, lengan, ...r });
      await p.close();
    }
  }
  await b.close();

  console.log(`${'halaman'.padEnd(10)}${'rentang'.padStart(9)}${'tembus'.padStart(8)}` +
              `${'M4'.padStart(5)}${'M5'.padStart(5)}   mendarat`);
  for (const r of hasil) {
    console.log(`${r.halaman.padEnd(10)}${String(r.rentangTipe).padStart(9)}` +
      `${String(r.tembusTepi).padStart(8)}${(r.M4 ? 'ya' : '-').padStart(5)}` +
      `${(r.M5 ? 'ya' : '-').padStart(5)}   ${r.mendarat ? 'YA' : 'TIDAK'}`);
  }

  const semua = hasil.every((r) => r.mendarat);
  fs.writeFileSync(path.resolve(__dirname, 'manipulation-receipt.json'),
    JSON.stringify({
      alat: 'cek-mekanisme.js',
      ukur_disalin_dari: '../EXPERT-REF-02/uji-mekanisme.js baris 27-77',
      viewport: { W, H },
      settle_ms: 6000,
      ambang: { M4: '>=10 (rentang tipe)', M5: '>=1 (tembus tepi)' },
      harapan: 'E membawa M4 dan M5; K tidak membawa keduanya',
      hasil,
      seluruh_manipulasi_mendarat: semua,
    }, null, 2) + '\n');
  console.log('\nseluruh manipulasi mendarat: ' + (semua ? 'YA' : 'TIDAK'));
  console.log('Alat ini tidak memilih pemenang (protocol.md §3).');
  process.exit(semua ? 0 : 1);
})();
