// Ukur properti geometri halaman pada viewport rancangan 1440x900.
//
// STATUS: DESKRIPTIF. Angka di sini BUKAN ukuran mutu dan DILARANG dipakai
// memilih idiom, memeringkatnya, atau menyatakan satu lebih baik. Ia hanya
// menyatakan apa yang secara mekanis berbeda antar-halaman, supaya perbedaan
// yang selama ini hanya bisa saya klaim jadi bisa diperiksa.
//
// Alasannya keras dan sudah dibayar mahal: proyek ini pernah membangun seluruh
// gerbang mutu di atas satu angka piksel, lalu F218, F220, dan F255 menunjukkan
// angka itu menolak referensinya sendiri. Menambah angka baru tanpa label yang
// sama akan mengulang kesalahan yang sama.
//
// Pemakaian: node geometri.js <a.html> [b.html ...]
const { chromium } = require('/home/alvn/Documents/Riset/Workalign/experiments/tools/node_modules/playwright');
const path = require('path');

const W = 1440, H = 900;

(async () => {
  const berkas = process.argv.slice(2);
  if (!berkas.length) { console.error('Pemakaian: node geometri.js <a.html> ...'); process.exit(64); }

  const b = await chromium.launch();
  const hasil = [];

  for (const f of berkas) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.goto('file://' + path.resolve(f), { waitUntil: 'load' });

    const r = await p.evaluate(({ W, H }) => {
      const semua = [...document.querySelectorAll('body *')];
      const luasLayarPertama = W * H;

      const potong = (b) => {
        const x = Math.max(0, Math.min(b.right, W) - Math.max(b.left, 0));
        const y = Math.max(0, Math.min(b.bottom, H) - Math.max(b.top, 0));
        return x * y;
      };

      let bidangTerbesar = 0, tembusTepi = 0, rotasi = 0, kotakBerbingkai = 0;
      let penuhLebar = 0;
      let minFont = Infinity, maxFont = 0;
      let momen = 0, bobot = 0;

      for (const el of semua) {
        const c = getComputedStyle(el);
        const bb = el.getBoundingClientRect();
        if (bb.width < 1 || bb.height < 1) continue;

        // bidang terpaint: punya latar tak transparan, atau SVG
        // Latar mencakup gradien dan citra, bukan hanya warna solid. Versi
        // pertama alat ini hanya melihat backgroundColor, sehingga bilah I3
        // yang diisi linear-gradient terbaca sebagai TIDAK terpaint sama sekali
        // (0,5% padahal ia memenuhi lebar layar). Bias arahnya buruk: ia
        // menghukum justru halaman yang bidangnya lebih digarap.
        const adaLatar = (c.backgroundColor && c.backgroundColor !== 'rgba(0, 0, 0, 0)'
                          && c.backgroundColor !== 'transparent')
                         || (c.backgroundImage && c.backgroundImage !== 'none');
        const svg = el.tagName.toLowerCase() === 'svg';
        if ((adaLatar || svg) && el.tagName.toLowerCase() !== 'body') {
          bidangTerbesar = Math.max(bidangTerbesar, potong(bb));
        }

        // menembus tepi viewport, DAN penuh-lebar.
        // Dibedakan karena full-bleed yang berhenti persis di tepi tidak
        // "menembus" apa pun menurut definisi pertama, padahal secara visual ia
        // justru gerakan komposisi yang sedang diuji. Versi pertama alat ini
        // melaporkan tembusTepi=0 untuk halaman yang seluruh pitanya 100vw.
        if (bb.left < -1 || bb.right > W + 1) tembusTepi++;
        if (bb.width >= W - 1 && (adaLatar || svg)) penuhLebar++;

        // rotasi apa pun
        const t = c.transform;
        if (t && t !== 'none' && /matrix/.test(t)) {
          const n = t.match(/matrix\(([^)]+)\)/);
          if (n) {
            const [a, bq] = n[1].split(',').map(Number);
            if (Math.abs(Math.atan2(bq, a)) > 0.005) rotasi++;
          }
        }

        // kotak berbingkai: punya border terlihat DAN latar sendiri
        const bw = parseFloat(c.borderTopWidth) + parseFloat(c.borderRightWidth)
                 + parseFloat(c.borderBottomWidth) + parseFloat(c.borderLeftWidth);
        if (bw > 0 && adaLatar) kotakBerbingkai++;

        // skala tipe pada elemen yang benar-benar memuat teks langsung
        const teksLangsung = [...el.childNodes]
          .filter((n) => n.nodeType === 3 && n.textContent.trim().length > 1).length > 0;
        if (teksLangsung) {
          const fs = parseFloat(c.fontSize);
          if (fs) { minFont = Math.min(minFont, fs); maxFont = Math.max(maxFont, fs); }
          // asimetri: pusat massa horizontal blok teks di layar pertama
          const a = potong(bb);
          if (a > 0) { momen += ((bb.left + bb.right) / 2) * a; bobot += a; }
        }
      }

      // Cakupan terpaint: berapa persen layar pertama benar-benar tertutup
      // bidang berwarna, dicuplik pada kisi 96x60 = 5.760 titik. Ini mengganti
      // "bidang dominan" untuk halaman yang bidangnya terpecah jadi banyak
      // elemen sejenis, misalnya tumpukan pita.
      let kena = 0, total = 0;
      for (let gy = 0; gy < 60; gy++) {
        for (let gx = 0; gx < 96; gx++) {
          const x = (gx + 0.5) * (W / 96), y = (gy + 0.5) * (H / 60);
          total++;
          let el = document.elementFromPoint(x, y);
          while (el && el !== document.body && el !== document.documentElement) {
            const c = getComputedStyle(el);
            if (el.tagName.toLowerCase() === 'svg'
                || (c.backgroundColor && c.backgroundColor !== 'rgba(0, 0, 0, 0)')
                || (c.backgroundImage && c.backgroundImage !== 'none')) { kena++; break; }
            el = el.parentElement;
          }
        }
      }

      return {
        tinggiHalaman: document.documentElement.scrollHeight,
        bidangDominanPersen: +(100 * bidangTerbesar / luasLayarPertama).toFixed(1),
        cakupanTerpaintPersen: +(100 * kena / total).toFixed(1),
        penuhLebar,
        tembusTepi,
        rotasi,
        kotakBerbingkai,
        fontMin: minFont === Infinity ? null : +minFont.toFixed(1),
        fontMaks: +maxFont.toFixed(1),
        rentangTipe: minFont === Infinity ? null : +(maxFont / minFont).toFixed(2),
        pusatMassaTeksX: bobot ? Math.round(momen / bobot) : null,
        asimetriPx: bobot ? Math.round(Math.abs(momen / bobot - W / 2)) : null,
      };
    }, { W, H });

    r.berkas = f;
    hasil.push(r);
    await p.close();
  }

  await b.close();

  const kol = ['berkas', 'cakupanTerpaintPersen', 'bidangDominanPersen', 'kotakBerbingkai',
               'penuhLebar', 'tembusTepi', 'rotasi', 'rentangTipe', 'asimetriPx'];
  const judul = ['halaman', 'terpaint %', 'bidang tunggal %', 'kotak',
                 'penuh-lebar', 'tembus tepi', 'rotasi', 'rentang tipe', 'asimetri px'];
  const lebar = judul.map((h, i) => Math.max(h.length,
    ...hasil.map((r) => String(kol[i] === 'berkas' ? r.berkas.split('/')[1] || r.berkas : r[kol[i]]).length)));
  const baris = (sel) => sel.map((s, i) => String(s).padEnd(lebar[i])).join('  ');
  console.log(baris(judul));
  for (const r of hasil) {
    console.log(baris(kol.map((k) => k === 'berkas' ? (r.berkas.split('/')[1] || r.berkas) : r[k])));
  }
  console.log('\nDESKRIPTIF. Bukan ukuran mutu, dilarang dipakai memilih idiom.');
})();
