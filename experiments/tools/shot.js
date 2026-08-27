// Tangkap satu viewport ke PNG.
//
// Pemakaian: node shot.js <url-atau-file> <out.png> [W=1440] [H=900] [settleMs=0] [flag,flag]
//
// Flag (dipisah koma, urutan bebas):
//   nocmp  sembunyikan overlay persetujuan cookie sebelum menembak
//   hero   buang pita chrome yang menempel di puncak (announcement bar + nav)
//          sehingga PNG berisi H piksel ISI, bukan H piksel termasuk chrome
const { chromium } = require('playwright');
const path = require('path');

// Overlay persetujuan disembunyikan lewat CSS, BUKAN diklik — mengklik "Accept"
// akan mengirim persetujuan atas nama pemilik mesin ini. Kriterianya sengaja
// sempit: elemen fixed/sticky YANG teksnya menyebut cookie/consent, ditambah id
// CMP yang sudah dikenal. Yang disembunyikan dicetak supaya bisa diaudit.
const hideCmp = (p) => p.evaluate(() => {
  const known = '#onetrust-consent-sdk,#CybotCookiebotDialog,.osano-cm-window,#usercentrics-root,[id*="cookie-banner"],[class*="cookie-banner"]';
  const out = [];
  const kill = (el, why) => { out.push(why + ': ' + el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '')); el.style.setProperty('display', 'none', 'important'); };
  for (const el of document.querySelectorAll(known)) kill(el, 'cmp-dikenal');
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (s.position !== 'fixed' && s.position !== 'sticky') continue;
    if (s.display === 'none') continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 60) continue;
    if (!/\bcookie|consent\b/i.test((el.innerText || '').slice(0, 600))) continue;
    if (el.querySelector('nav, header')) continue;             // jangan telan nav
    kill(el, 'fixed+teks-cookie');
  }
  return out;
});

// Tinggi pita chrome yang menempel di puncak viewport: announcement/promo bar dan
// header/nav situs. Artefak agent adalah hero telanjang tanpa keduanya, jadi
// membandingkannya dengan halaman produksi apa adanya berarti sebagian jarak
// yang terukur adalah nav — bukan desain hero.
//
// Chrome sering BERTUMPUK: watershed memasang announcement bar `div` biasa di
// 0-40 lalu `nav` sticky di 40-108. Kriteria "menyentuh puncak" hanya melihat
// pita pertama dan melaporkan nol chrome. Karena itu pita dikumpulkan secara
// SERAKAH dari atas: mulai di 0, dan setiap pita yang mulai di tepi bawah saat
// ini memperpanjangnya.
//
// Sebuah elemen boleh jadi pita bila selebar hampir penuh (>= 90% viewport),
// tidak lebih tinggi dari 200px, seluruhnya berada di 200px teratas, DAN salah
// satu dari: bertag header/nav atau role=banner; berposisi fixed/sticky; atau
// pita tipis (<= 60px) yang memuat tautan/tombol — bentuk baku announcement bar.
// Total chrome dibatasi 200px. Yang dipotong selalu dicetak supaya bisa diaudit
// terhadap PNG hasilnya.
const chromeHeight = (p) => p.evaluate(() => {
  const VW = window.innerWidth;
  const cands = [];
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.height <= 0 || r.height > 200 || r.top < -2 || r.bottom > 200) continue;
    if (r.width < 0.9 * VW) continue;
    const structural = /^(header|nav)$/i.test(el.tagName) || el.getAttribute('role') === 'banner';
    const floating = s.position === 'fixed' || s.position === 'sticky';
    const strip = r.height <= 60 && !!el.querySelector('a,button');
    if (!structural && !floating && !strip) continue;
    cands.push({ top: r.top, bottom: r.bottom, desc: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ` ${Math.round(r.top)}-${Math.round(r.bottom)}` });
  }
  let bottom = 0; const seen = []; let grew = true;
  while (grew) {
    grew = false;
    for (const c of cands) {
      if (c.bottom <= bottom || c.top > bottom + 8) continue;
      bottom = c.bottom; seen.push(c.desc); grew = true;
    }
  }
  return { bottom: Math.round(bottom), seen };
});

// hero2 — kriteria pita chrome v2. DITAMBAHKAN, bukan mengganti `hero`, supaya
// 107 artefak riwayat yang diukur dengan v1 tidak berubah diam-diam.
//
// v1 mensyaratkan pita SELEBAR HAMPIR PENUH (>=90% viewport) dan menempel di
// puncak (toleransi 8px). Kedua syarat itu jatuh pada idiom yang dipakai templat
// Framer: nav PIL MENGAMBANG — selebar 40% viewport, mengambang 12-32px dari
// puncak. Dari sembilan situs yang v1 laporkan "tak ada chrome", enam sebenarnya
// punya nav dan tiga di antaranya nav pil.
//
// Bahayanya bukan cuma salah potong: kegagalannya BERKORELASI DENGAN KUTUB.
// Korpus bespoke memakai nav selebar penuh (terdeteksi, dibuang); templat
// memakai nav pil (tak terdeteksi, ikut terukur). Kontras apa pun antara keduanya
// akan sebagian berisi nav.
//
// v2 mengganti kriterianya, bukan menggeser ambangnya: sebuah elemen adalah
// chrome bila ia di 200px teratas, tingginya <=200, memuat >=3 tautan, dan TIDAK
// memuat h1/h2. Syarat lebar dibuang seluruhnya. Ketiadaan judul yang menjaga
// agar blok hero tidak ikut termakan.
//
// hero3 — sama dengan hero2 kecuali satu hal: yang dihitung adalah elemen
// INTERAKTIF (`a, button, [role=link], [role=button]`), bukan `a` saja.
// agreena membangun navnya dari <button>, bukan <a> — a=1, btn=7 — sehingga
// hero2 melewatkannya dan situs itu tetap terbuang dari korpus referensi karena
// alasan yang salah. Nav adalah gugus elemen interaktif; ia tidak wajib memakai
// anchor. hero2 DIBEKUKAN apa adanya supaya angka yang sudah dikutip F205/F207
// tetap bisa direproduksi.
const bandFn = (sel) => (p) => p.evaluate((SEL) => {
  const cands = [];
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.height <= 0 || r.height > 200 || r.top < -2 || r.bottom > 200) continue;
    if (r.width < 100 || r.height < 20) continue;
    if (el.querySelectorAll(SEL).length < 3) continue;
    if (el.querySelector('h1, h2')) continue;
    cands.push({ bottom: r.bottom, desc: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')
      + ` ${Math.round(r.top)}-${Math.round(r.bottom)} w${Math.round(r.width)}` });
  }
  if (!cands.length) return { bottom: 0, seen: [] };
  const bottom = Math.max(...cands.map((c) => c.bottom));
  return { bottom: Math.round(bottom), seen: cands.map((c) => c.desc) };
}, sel);

const chromeHeight3 = bandFn('a, button, [role="link"], [role="button"]');

const chromeHeight2 = (p) => p.evaluate(() => {
  const cands = [];
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.height <= 0 || r.height > 200 || r.top < -2 || r.bottom > 200) continue;
    // penjaga bentuk: greenly memuat `ul 104-200` SELEBAR 1 PIKSEL berisi tautan
    // — dropdown tersembunyi, bukan pita. Tanpa penjaga ini ia menyeret pita ke
    // batas 200px dan memotong isi hero. Pita nav punya ukuran fisik.
    if (r.width < 100 || r.height < 20) continue;
    if (el.querySelectorAll('a').length < 3) continue;
    if (el.querySelector('h1, h2')) continue;
    cands.push({ bottom: r.bottom, desc: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')
      + ` ${Math.round(r.top)}-${Math.round(r.bottom)} w${Math.round(r.width)}` });
  }
  if (!cands.length) return { bottom: 0, seen: [] };
  // pita = dari puncak sampai tepi bawah TERJAUH di antara kandidat. Nav pil
  // yang mengambang menyisakan latar di atasnya; latar itu ikut dibuang, dan
  // memang harus — ia bagian dari pita nav, bukan isi hero.
  const bottom = Math.max(...cands.map((c) => c.bottom));
  return { bottom: Math.round(bottom), seen: cands.map((c) => c.desc) };
});

// Lencana builder ("Made in Framer", "Made in Webflow") menempel di SETIAP demo
// templat dan TIDAK PERNAH ada di situs produksi berbayar. Membiarkannya berarti
// menanam penanda kutub di dalam gambar. Disembunyikan lewat CSS, seperti CMP —
// dan yang disembunyikan dicetak supaya bisa diaudit.
const hideBadge = (p) => p.evaluate(() => {
  const out = [];
  const sel = '#__framer-badge-container,[class*="framer-badge"],.w-webflow-badge,[class*="webflow-badge"]';
  for (const el of document.querySelectorAll(sel)) {
    out.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '')
      + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : ''));
    el.style.setProperty('display', 'none', 'important');
  }
  // Lencana jual-templat: "Buy this Template $99", "Get this Template Free",
  // "Use for Free". Teksnya berbeda-beda dan ukurannya berbeda-beda, jadi
  // keduanya bukan pegangan — TUJUAN TAUTANNYA yang tak berambigu. CTA milik
  // templat sendiri tidak pernah menaut ke framer.link atau ke halaman checkout
  // templat. Yang terbesar 267x97 px = 2% bidang; itu bukan derau.
  const JUAL = /^https?:\/\/([a-z0-9-]+\.)*(framer\.com|framer\.link|webflow\.com|startfrom\.co)\//i;
  for (const el of document.querySelectorAll('body *')) {
    const s = getComputedStyle(el);
    if (s.position !== 'fixed' && s.position !== 'absolute') continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0 || r.width > 400 || r.height > 140) continue;
    const teks = (el.innerText || '').trim();
    const a = el.tagName === 'A' ? el : el.querySelector('a');
    const href = a ? a.href : '';
    const jual = JUAL.test(href)
      || (href && /\/checkout\/?$/i.test(href) && href.includes(location.host));
    const teksLencana = /^made (in|with) (framer|webflow)$/i.test(teks)
      || /create a free website/i.test(teks);
    if (!jual && !teksLencana) continue;
    if (el.parentElement && el.parentElement.closest('[data-lencana-mati]')) continue;
    el.setAttribute('data-lencana-mati', '1');
    out.push(`lencana-jual: ${el.tagName.toLowerCase()} ${Math.round(r.width)}x${Math.round(r.height)} "${teks.slice(0, 26)}"`);
    el.style.setProperty('display', 'none', 'important');
  }
  return out;
});

(async () => {
  const [, , target, outPath, wArg, hArg, settleArg, flagArg] = process.argv;
  const W = +(wArg || 1440), H = +(hArg || 900);
  const SETTLE = +(settleArg || 0);
  const flags = new Set((flagArg || '').split(',').filter(Boolean));

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  // URL http(s) diterima apa adanya supaya situs produksi bisa ditangkap dengan
  // viewport yang sama persis dengan artefak agent. Path file tetap seperti semula.
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  // dcl: sebagian situs produksi tak pernah mencapai `networkidle` (polling
  // analitik, video autoplay, widget obrolan). CORPUS-H01 membuang perennial,
  // charm, climeworks, dan normative karena itu — pengeluaran karena BATAS ALAT,
  // bukan karena sifat situsnya. Dengan `dcl` halaman ditunggu sampai DOM siap
  // lalu diberi waktu diam yang sama; settle-nya yang menjamin font dan animasi
  // masuk sudah selesai, bukan networkidle.
  await p.goto(url, { waitUntil: flags.has('dcl') ? 'domcontentloaded' : 'networkidle', timeout: 90000 });
  await p.waitForTimeout(SETTLE); // settle: font webfont + animasi masuk

  if (flags.has('nocmp')) {
    const hidden = await hideCmp(p);
    if (hidden.length) console.log('disembunyikan:', hidden.join(' | '));
    await p.waitForTimeout(300);
  }

  if (flags.has('nobadge')) {
    const hidden = await hideBadge(p);
    if (hidden.length) console.log('lencana disembunyikan:', hidden.join(' | '));
    await p.waitForTimeout(200);
  }

  let clip = null;
  if (flags.has('hero2') || flags.has('hero3')) {
    const v3 = flags.has('hero3');
    const ukur = v3 ? chromeHeight3 : chromeHeight2;
    const nama = v3 ? 'hero3' : 'hero2';
    const first = await ukur(p);
    if (first.bottom > 0) {
      await p.setViewportSize({ width: W, height: H + first.bottom });
      await p.waitForTimeout(Math.max(600, SETTLE / 2));
      if (flags.has('nocmp')) await hideCmp(p);
      if (flags.has('nobadge')) await hideBadge(p);
      const again = await ukur(p);
      const y = again.bottom || first.bottom;
      clip = { x: 0, y, width: W, height: H };
      console.log(`${nama}: chrome ${first.bottom}px -> ${again.bottom}px, potong y=${y}`, '|', again.seen.join(' ; '));
    } else {
      console.log(`${nama}: tak ada chrome terdeteksi, frame utuh dipakai`);
    }
  } else if (flags.has('hero')) {
    // Viewport dinaikkan setinggi chrome lalu bandnya dipotong, sehingga PNG
    // berisi W x H piksel ISI. Alternatifnya — memotong saja tanpa menaikkan —
    // menghasilkan gambar lebih pendek dari artefak agent dan tidak sebanding.
    const first = await chromeHeight(p);
    if (first.bottom > 0) {
      await p.setViewportSize({ width: W, height: H + first.bottom });
      await p.waitForTimeout(Math.max(600, SETTLE / 2));   // biarkan re-layout selesai
      if (flags.has('nocmp')) await hideCmp(p);            // CMP bisa muncul lagi
      const again = await chromeHeight(p);                 // sticky bisa berubah tinggi
      const y = again.bottom || first.bottom;
      clip = { x: 0, y, width: W, height: H };
      console.log(`hero: chrome ${first.bottom}px -> ${again.bottom}px, potong y=${y}`, '|', again.seen.join(' ; '));
    } else {
      console.log('hero: tak ada chrome terdeteksi, frame utuh dipakai');
    }
  }

  await p.screenshot({ path: outPath, ...(clip ? { clip } : {}) });
  await b.close();
})();
