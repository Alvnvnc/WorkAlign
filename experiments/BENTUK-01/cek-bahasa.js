// Periksa kepatuhan halaman terhadap `bahasa-desain.md`.
//
// SYARAT PERLU, BUKAN SYARAT CUKUP. Lolos di sini hanya berarti halaman tidak
// melanggar larangan dan memenuhi salah satu register. Ia TIDAK menyatakan
// halaman itu bagus, dan DILARANG dipakai memilih best-of-n — pemilihnya
// manusia. Seluruh aturannya DITURUNKAN dari urutan Alvn, jadi kesesuaian alat
// ini dengan urutan itu adalah pemasangan, bukan bukti. Yang bukan pemasangan
// hanya kontrol negatifnya: tiga halaman house-UI lama gagal A1-A4 sekaligus.
//
// Pemakaian: node cek-bahasa.js <a.html> [b.html ...]
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const path = require('path');

const W = 1440, H = 900;

(async () => {
  const berkas = process.argv.slice(2);
  if (!berkas.length) { console.error('Pemakaian: node cek-bahasa.js <a.html> ...'); process.exit(64); }

  const b = await chromium.launch();
  const hasil = [];

  for (const f of berkas) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto('file://' + path.resolve(f), { waitUntil: 'load' });

    const r = await p.evaluate(({ W, H }) => {
      const potong = (bb) => Math.max(0, Math.min(bb.right, W) - Math.max(bb.left, 0))
                           * Math.max(0, Math.min(bb.bottom, H) - Math.max(bb.top, 0));
      const luas = W * H;
      const semua = [...document.querySelectorAll('body *')];

      let kotakMaks = 0, radiusSalah = 0, tembus = 0, penuh = 0, bidangTerpaint = 0;
      let minF = Infinity, maxF = 0;
      const keluarga = new Set();

      for (const el of semua) {
        const c = getComputedStyle(el);
        const bb = el.getBoundingClientRect();
        if (bb.width < 1 || bb.height < 1) continue;

        // Bidang materi vs tekstur kertas. Prinsip pemisahnya dinyatakan lebih
        // dulu dan berlaku terlepas dari halaman mana yang lolos: pola
        // `repeating-*` adalah TEKSTUR permukaan (kertas bergaris), gradien
        // tunggal atau warna solid adalah BIDANG. Tanpa pemisahan ini, kertas
        // bergaris I4 terhitung sebagai bidang materi dan register dokumen
        // menjadi mustahil dipenuhi oleh satu-satunya halaman yang
        // mendefinisikannya.
        const bgImg = c.backgroundImage && c.backgroundImage !== 'none' ? c.backgroundImage : '';
        const tekstur = /repeating-/.test(bgImg);
        const adaLatar = (c.backgroundColor && c.backgroundColor !== 'rgba(0, 0, 0, 0)')
                       || (bgImg && !tekstur);
        const svg = el.tagName.toLowerCase() === 'svg';
        const bw = ['Top', 'Right', 'Bottom', 'Left']
          .reduce((s, k) => s + parseFloat(c['border' + k + 'Width']), 0);

        // A1 — kotak berbingkai terbesar
        if (bw > 0 && adaLatar) kotakMaks = Math.max(kotakMaks, potong(bb) / luas);

        // A2 — radius seragam bukan-nol yang bukan lingkaran penuh
        const rad = c.borderRadius || '';
        if (rad && rad !== '0px') {
          const nilai = rad.split('/')[0].trim().split(/\s+/);
          const unik = [...new Set(nilai)];
          const lingkaran = unik.every((v) => v === '50%');
          const organik = nilai.length >= 3 && unik.length >= 3;
          if (!lingkaran && !organik) radiusSalah++;
        }

        if (bb.left < -1 || bb.right > W + 1) tembus++;
        if (bb.width >= W - 1 && (adaLatar || svg)) penuh++;


        const teks = [...el.childNodes]
          .some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
        if (teks) {
          const fs = parseFloat(c.fontSize);
          if (fs) { minF = Math.min(minF, fs); maxF = Math.max(maxF, fs); }
          keluarga.add(c.fontFamily.split(',')[0].replace(/["']/g, '').trim());
        }
      }

      // Cakupan bidang materi, dicuplik pada kisi 96x60. Menggantikan aturan
      // lama "ada satu elemen terpaint > 5% layar", yang cacat: ia menuntut
      // bidang berupa SATU elemen besar, sehingga menolak materi bertesselasi —
      // sarang lebah, anyaman, pasangan bata — yang hadir sebagai banyak bidang
      // kecil. Niat aturannya adalah "materi hadir sebagai bidang, bukan hanya
      // teks", dan itu tidak bergantung pada berapa elemen yang membentuknya.
      //
      // BATAS YANG DINYATAKAN: pencuplik memakai elementFromPoint, yang
      // menghormati `pointer-events`. Bidang berlatar dengan
      // `pointer-events:none` tetap TERPAINT tetapi tidak terlihat oleh alat
      // ini. Itu cacat alat, bukan cacat halaman.
      let kena = 0, total = 0;
      for (let gy = 0; gy < 60; gy++) {
        for (let gx = 0; gx < 96; gx++) {
          total++;
          let el = document.elementFromPoint((gx + 0.5) * (W / 96), (gy + 0.5) * (H / 60));
          while (el && el !== document.body && el !== document.documentElement) {
            const c = getComputedStyle(el);
            const bi = c.backgroundImage && c.backgroundImage !== 'none' ? c.backgroundImage : '';
            if (el.tagName.toLowerCase() === 'svg'
                || (c.backgroundColor && c.backgroundColor !== 'rgba(0, 0, 0, 0)')
                || (bi && !/repeating-/.test(bi))) { kena++; break; }
            el = el.parentElement;
          }
        }
      }

      // A5 — luminans ground
      const bg = getComputedStyle(document.body).backgroundColor;
      const m = bg.match(/\d+/g) || [255, 255, 255];
      const lum = (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;

      const css = [...document.querySelectorAll('style')].map((s) => s.textContent).join('');
      const rentang = minF === Infinity ? null : maxF / minF;
      const mono = [...keluarga].every((k) => /mono/i.test(k));

      return {
        kotakMaksPersen: +(100 * kotakMaks).toFixed(1),
        radiusSalah,
        formulaFont: /Georgia/.test(css) && /system-ui/.test(css),
        jumlahH3: document.querySelectorAll('h3').length,
        lumGround: +lum.toFixed(3),
        tembus, penuh,
        cakupanTerpaintPersen: +(100 * kena / total).toFixed(1),
        rentangTipe: rentang ? +rentang.toFixed(2) : null,
        semuaMono: mono,
        keluarga: [...keluarga],
      };
    }, { W, H });

    // --- keputusan aturan ---
    const A = {
      A1: r.kotakMaksPersen <= 10,
      A2: r.radiusSalah === 0,
      A3: !r.formulaFont,
      A4: r.jumlahH3 < 3,
      // A5 DICABUT sebagai larangan (F257, amandemen 13 Agu 2026). Ia disusun
      // dari SATU titik data — I2 terakhir dari lima idiom, satu materi, ronde
      // terbuka — lalu digeneralisasi jadi larangan universal; dan exemplar
      // Koto punya ground terukur 0,000 sehingga aturan ini akan menolak salah
      // satu sumber aturannya sendiri. Luminans tetap DILAPORKAN.
    };
    const Bmateri = (r.penuh + r.tembus) >= 1 && r.rentangTipe >= 4.0 && r.cakupanTerpaintPersen >= 8;
    const Bdokumen = r.semuaMono && r.rentangTipe <= 2.5 && r.cakupanTerpaintPersen < 8;
    const gagalA = Object.entries(A).filter(([, v]) => !v).map(([k]) => k);
    const groundGelap = r.lumGround < 0.35;   // dilaporkan, tidak menggagalkan
    const lolos = gagalA.length === 0 && (Bmateri || Bdokumen);

    hasil.push({ f, r, A, Bmateri, Bdokumen, gagalA, groundGelap, lolos });
    await p.close();
  }

  await b.close();

  for (const h of hasil) {
    const nm = h.f.split('/').slice(-2)[0];
    const reg = h.Bmateri ? 'materi' : h.Bdokumen ? 'dokumen' : '—';
    console.log(
      `${nm.padEnd(16)} ${(h.lolos ? 'LOLOS' : 'gagal').padEnd(6)} register:${reg.padEnd(8)}` +
      `kotak ${String(h.r.kotakMaksPersen).padStart(5)}%  radius ${String(h.r.radiusSalah).padStart(2)}  ` +
      `lum ${String(h.r.lumGround).padStart(5)}  rentang ${String(h.r.rentangTipe).padStart(5)}  ` +
      `bidang ${String(h.r.cakupanTerpaintPersen).padStart(5)}%  ` +
      (h.gagalA.length ? `gagal ${h.gagalA.join(',')}  ` : '') +
      (h.groundGelap ? 'ground gelap (dilaporkan, tidak menggagalkan)' : ''));
  }
  console.log('\nSYARAT PERLU, BUKAN SYARAT CUKUP. Lolos != bagus; dilarang memilih best-of-n.');
})();
