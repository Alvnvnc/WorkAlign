// Baca PROVENANS sebuah halaman produksi: dengan apa ia dibangun, dan apakah
// ia memakai tema/templat siap-pakai dari pasar.
//
// SENGAJA TERPISAH dari shot.js. shot.js mengukur PIKSEL dan tak boleh menyentuh
// DOM untuk pelabelan; alat ini membaca MARKUP dan tak pernah menghasilkan angka
// yang masuk ke instrumen. Label dari markup, ukuran dari piksel — dua program.
//
// Pemakaian: node provenance.js <url> <outdir> <nama>
// Menulis: <nama>.html (mentah, untuk audit) dan <nama>.prov.json
//
// Alat ini TIDAK memvonis. Ia mengumpulkan bukti bertanda tangan; aturan
// pelabelannya dipraregistrasi terpisah supaya tidak bisa disesuaikan setelah
// melihat hasil.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

// Tanda tangan dikelompokkan menurut SEBERAPA KUAT ia menunjukkan templat pasar
// — bukan menurut merek. Pembedaan ini penting dan sering salah:
//
//   Webflow dan Framer adalah ALAT BANGUN. Situs bespoke yang bagus bisa
//   dibangun di atas keduanya. Kehadirannya BUKAN bukti templat.
//
//   Slug tema WordPress, nama tema Shopify, templat HubSpot, keluarga templat
//   Squarespace — itu barang RAK. Isinya ditukar, rangkanya sama dengan ribuan
//   situs lain. Itu baru bukti.
const TANDA = [
  // --- bukti templat pasar: identitas tema yang bisa dibeli orang lain ---
  { kelas: 'templat-pasar', builder: 'wordpress-tema', uji: (h) => (h.match(/wp-content\/themes\/([a-z0-9\-_]+)/i) || [])[1] },
  { kelas: 'templat-pasar', builder: 'shopify-tema', uji: (h) => (h.match(/Shopify\.theme\s*=\s*\{[^}]*"name"\s*:\s*"([^"]+)"/i) || [])[1] },
  { kelas: 'templat-pasar', builder: 'squarespace-templat', uji: (h) => (h.match(/"templateId"\s*:\s*"([^"]+)"/i) || [])[1] },
  { kelas: 'templat-pasar', builder: 'hubspot-templat', uji: (h) => (h.match(/hs-fs\/hub\/\d+\/templates\/([^"'\s]+)/i) || [])[1] },
  { kelas: 'templat-pasar', builder: 'wix', uji: (h) => (/wix\.com|static\.parastorage\.com/i.test(h) ? 'wix' : null) },
  { kelas: 'templat-pasar', builder: 'elementor', uji: (h) => (/elementor-page|elementor-kit-\d+/i.test(h) ? 'elementor' : null) },
  { kelas: 'templat-pasar', builder: 'divi', uji: (h) => (/et_pb_section|id="et-boc"/i.test(h) ? 'divi' : null) },
  { kelas: 'templat-pasar', builder: 'duda', uji: (h) => (/dudamobile|d\.dudamobile|window\.Parameters\s*=/i.test(h) ? 'duda' : null) },

  // --- alat bangun: AMBIGU. Bespoke maupun templat sama-sama mungkin ---
  { kelas: 'alat-bangun', builder: 'webflow', uji: (h) => (/data-wf-(site|page)/i.test(h) ? 'webflow' : null) },
  { kelas: 'alat-bangun', builder: 'framer', uji: (h) => (/framerusercontent\.com|__framer/i.test(h) ? 'framer' : null) },
  { kelas: 'alat-bangun', builder: 'squarespace-tanpa-templat', uji: (h) => (/squarespace\.com|sqsp\.net/i.test(h) ? 'squarespace' : null) },
  { kelas: 'alat-bangun', builder: 'wordpress-tanpa-tema', uji: (h) => (/wp-content|wp-includes|wp-json/i.test(h) ? 'wordpress' : null) },

  // --- kerangka aplikasi: bukan bukti apa pun tentang templat ---
  { kelas: 'kerangka', builder: 'next', uji: (h) => (/__NEXT_DATA__|\/_next\//i.test(h) ? 'next' : null) },
  { kelas: 'kerangka', builder: 'nuxt', uji: (h) => (/__NUXT__|\/_nuxt\//i.test(h) ? 'nuxt' : null) },
  { kelas: 'kerangka', builder: 'gatsby', uji: (h) => (/___gatsby|gatsby-/i.test(h) ? 'gatsby' : null) },
  { kelas: 'kerangka', builder: 'astro', uji: (h) => (/astro-island|data-astro-/i.test(h) ? 'astro' : null) },
  { kelas: 'kerangka', builder: 'sveltekit', uji: (h) => (/__sveltekit|data-sveltekit/i.test(h) ? 'sveltekit' : null) },
  { kelas: 'kerangka', builder: 'remix-react-router', uji: (h) => (/__remixContext/i.test(h) ? 'remix' : null) },
];

// Tema WordPress yang JELAS barang rak. Daftar ini dipakai hanya untuk menaikkan
// keyakinan; slug apa pun tetap dilaporkan apa adanya supaya bisa diperiksa.
const TEMA_RAK = new Set(['astra', 'divi', 'avada', 'salient', 'betheme', 'generatepress',
  'oceanwp', 'kadence', 'neve', 'hello-elementor', 'flatsome', 'enfold', 'bridge',
  'the7', 'jupiterx', 'impreza', 'porto', 'woodmart', 'twentytwentyone',
  'twentytwentytwo', 'twentytwentythree', 'twentytwentyfour']);

// Slug tema yang MENYEBUT nama situsnya sendiri bukan barang rak — itu tema
// yang dibuat untuk situs itu. boomitra.com memakai WordPress dengan tema
// "Boomitra": mesinnya WordPress, desainnya bukan beli. Membacanya sebagai
// templat pasar akan salah label, dan salah labelnya ke arah yang merusak.
const temaMilikSendiri = (slug, url) => {
  const s = String(slug).toLowerCase().replace(/[^a-z0-9]/g, '');
  const host = String(url || '').toLowerCase().replace(/^https?:\/\/(www\.)?/, '').split(/[./]/)[0].replace(/[^a-z0-9]/g, '');
  if (!s || !host) return false;
  return s.includes(host) || host.includes(s);
};

function klasifikasi(html, meta, url) {
  const bukti = [];
  for (const t of TANDA) {
    const hasil = t.uji(html);
    if (!hasil) continue;
    let kelas = t.kelas;
    const extra = {};
    if (t.builder === 'wordpress-tema') {
      const rak = TEMA_RAK.has(String(hasil).toLowerCase());
      const sendiri = temaMilikSendiri(hasil, url);
      extra.temaRakDikenal = rak;
      extra.temaMilikSendiri = sendiri;
      // urutan periksa penting: milik-sendiri menang atas apa pun
      kelas = sendiri ? 'tema-bespoke' : rak ? 'templat-pasar' : 'tema-tak-dikenal';
    }
    bukti.push({ kelas, builder: t.builder, nilai: String(hasil), ...extra });
  }
  if (meta && meta.generator) bukti.push({ kelas: 'meta', builder: 'meta-generator', nilai: meta.generator });

  const ada = new Set(bukti.map((x) => x.kelas));
  const ringkas = ada.has('templat-pasar') ? 'ADA-TEMPLAT-PASAR'
    : ada.has('tema-tak-dikenal') ? 'TEMA-TAK-DIKENAL'
      : ada.has('tema-bespoke') ? 'TEMA-BESPOKE'
        : ada.has('alat-bangun') ? 'ALAT-BANGUN-SAJA'
          : bukti.length ? 'KERANGKA-SAJA' : 'TANPA-JEJAK';
  return { bukti, ringkas };
}

// Menghitung ulang label dari HTML yang sudah tersimpan, tanpa jaringan.
// Ini yang membuat aturannya ATURAN dan bukan konstanta: kalau tanda tangannya
// diperbaiki, seluruh korpus dilabeli ulang tanpa menembak satu situs pun.
function dariBerkas(dir) {
  const berkas = fs.readdirSync(dir).filter((f) => f.endsWith('.prov.json')).sort();
  for (const f of berkas) {
    const p = path.join(dir, f);
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    const hp = path.join(dir, d.htmlPath || '');
    if (!fs.existsSync(hp)) { console.log(`${d.nama.padEnd(18)} HTML HILANG — dilewati`); continue; }
    const html = fs.readFileSync(hp, 'utf8');
    const { bukti, ringkas } = klasifikasi(html, d.meta, d.url);
    const berubah = ringkas !== d.ringkasBukti;
    d.bukti = bukti; d.ringkasBukti = ringkas;
    d.dilabeliUlang = true;
    fs.writeFileSync(p, JSON.stringify(d, null, 2));
    console.log(`${d.nama.padEnd(18)}${ringkas.padEnd(20)}${bukti.map((x) => x.builder + (x.nilai !== x.builder ? '=' + x.nilai : '')).join(' · ') || '-'}${berubah ? '   <-- BERUBAH' : ''}`);
  }
}

(async () => {
  const [, , url, outdir, nama] = process.argv;
  if (url === '--dari-berkas') { dariBerkas(outdir); return; }
  if (!url || !outdir || !nama) {
    console.error('Pemakaian: node provenance.js <url> <outdir> <nama>');
    console.error('           node provenance.js --dari-berkas <dir>   (label ulang, tanpa jaringan)');
    process.exit(1);
  }
  fs.mkdirSync(outdir, { recursive: true });

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

  let respHeaders = {};
  p.on('response', (r) => { if (r.url() === url || r.url() === url + '/') respHeaders = r.headers(); });

  let galat = null;
  try {
    const resp = await p.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    if (resp) respHeaders = { ...respHeaders, status: String(resp.status()) };
  } catch (e) {
    galat = String(e.message).split('\n')[0];
  }

  const html = galat ? '' : await p.content();
  const finalUrl = galat ? null : p.url();

  const meta = galat ? {} : await p.evaluate(() => {
    const g = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || null;
    return {
      generator: g('generator'),
      title: document.title,
      // atribut mentah pada <html> dan <body>: banyak builder menandai di sini
      htmlAttrs: [...document.documentElement.attributes].map((a) => a.name),
      bodyClass: (document.body && document.body.className) || '',
    };
  });

  const { bukti, ringkas } = klasifikasi(html, meta, url);

  const out = {
    _note: 'Bukti provenans MENTAH. Alat ini tidak memvonis; aturan pelabelan dipraregistrasi terpisah.',
    nama, url, finalUrl, galat,
    ringkasBukti: ringkas,
    bukti,
    meta,
    respHeaders: { server: respHeaders.server || null, 'x-powered-by': respHeaders['x-powered-by'] || null, status: respHeaders.status || null },
    htmlBytes: Buffer.byteLength(html),
    htmlPath: `${nama}.html`,
  };

  if (html) fs.writeFileSync(path.join(outdir, `${nama}.html`), html);
  fs.writeFileSync(path.join(outdir, `${nama}.prov.json`), JSON.stringify(out, null, 2));

  console.log(`${nama.padEnd(18)} ${ringkas.padEnd(20)} ${bukti.map((x) => x.builder + (x.nilai !== x.builder ? '=' + x.nilai : '')).join(' · ') || '-'}${galat ? '  GALAT: ' + galat : ''}`);
  await b.close();
})();
