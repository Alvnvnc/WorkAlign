'use strict';

/* JUDGE-04 — render stimulus buta untuk 12 palet COLOR-01.
 *
 * Membaca experiments/COLOR-01/themes.json (hanya baca), menghitung urutan
 * tampil dan kartu ulangan secara deterministik dari benih praregistrasi,
 * merender stimulus.html per kartu pada dua viewport, lalu menulis:
 *
 *   buta/P##-desktop.png, buta/P##-mobile.png   stimulus buta
 *   kunci-buta.json                              kode -> palet  (JANGAN DIBUKA)
 *   render-receipt.json                          sha256 sumber + hasil cek
 *
 * Jalankan ulang bila registry berubah (mis. setelah guard band v3).
 * Pemakaian: node experiments/JUDGE-04/render-buta.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { chromium } = require('../tools/node_modules/playwright');

const here = __dirname;
const registryPath = path.join(here, '..', 'COLOR-01', 'themes.json');
const stimulusPath = path.join(here, 'stimulus.html');
const outDir = path.join(here, 'buta');
const BENIH = 'JUDGE-04-sortir-palet-buta-20260810';
const JUMLAH_ULANGAN = 4;
const JARAK_MIN = 5;
const ROLES = ['ground', 'surface', 'ink', 'muted', 'accent', 'support'];
const QUERY_KEY = { ground: 'g', surface: 's', ink: 'i', muted: 'm', accent: 'a', support: 'p' };

const sha256File = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const sha256Text = (text) => crypto.createHash('sha256').update(text).digest('hex');

function urut(ids, suffix) {
  return ids
    .map((id) => ({ id, h: sha256Text(id + BENIH + suffix) }))
    .sort((a, b) => (a.h < b.h ? -1 : a.h > b.h ? 1 : 0))
    .map((x) => x.id);
}

function bangunUrutan(ids) {
  const seq = urut(ids, '');
  const ulangan = urut(ids, '-ulang').slice(0, JUMLAH_ULANGAN);
  const sisipan = [];
  for (const id of ulangan) {
    const pertama = seq.indexOf(id);
    const d = JARAK_MIN + (parseInt(sha256Text(id + BENIH + '-jarak').slice(0, 8), 16) % 5);
    let target = pertama + d;
    let arah = 'kanan';
    if (target > seq.length) {
      target = pertama - d;
      arah = 'kiri';
      if (target < 0) {
        // Kedua slot d tidak muat: ambil ujung yang memberi jarak terbesar.
        const kananSisa = seq.length - pertama;
        const kiriSisa = pertama + 1;
        target = kananSisa >= kiriSisa ? seq.length : 0;
        arah = kananSisa >= kiriSisa ? 'ujung-kanan' : 'ujung-kiri';
      }
    }
    seq.splice(target, 0, id);
    sisipan.push({ id, d, arah });
  }
  return { seq, ulangan, sisipan };
}

function jarakPasangan(seq, ulangan) {
  return ulangan.map((id) => {
    const idx = seq.reduce((acc, cur, i) => (cur === id ? acc.concat(i) : acc), []);
    return { id, indeks: idx, jarak: idx.length === 2 ? idx[1] - idx[0] : null };
  });
}

(async () => {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const palettes = registry.theme_order.flatMap((theme) =>
    registry.themes[theme].palettes.map((p) => ({ theme, id: p.id, tokens: p.tokens })));

  for (const p of palettes) {
    for (const role of ROLES) {
      if (!/^#[0-9a-f]{6}$/.test(String(p.tokens[role]))) {
        throw new Error(`token tidak sah pada ${p.id}.${role}: ${p.tokens[role]}`);
      }
    }
  }

  const { seq, ulangan, sisipan } = bangunUrutan(palettes.map((p) => p.id));
  const pasangan = jarakPasangan(seq, ulangan);
  const jarakTerkecil = Math.min(...pasangan.map((x) => x.jarak));
  if (!(jarakTerkecil >= JARAK_MIN)) {
    throw new Error(`jarak ulangan ${jarakTerkecil} < ${JARAK_MIN} — run gagal (praregistrasi §4)`);
  }

  const byId = Object.fromEntries(palettes.map((p) => [p.id, p]));
  const kartu = seq.map((id, i) => {
    const kode = 'P' + String(i + 1).padStart(2, '0');
    const salinanKe = seq.slice(0, i).filter((x) => x === id).length + 1;
    return { kode, id, theme: byId[id].theme, tokens: byId[id].tokens, salinanKe };
  });

  fs.mkdirSync(outDir, { recursive: true });
  for (const f of fs.readdirSync(outDir)) if (f.endsWith('.png')) fs.unlinkSync(path.join(outDir, f));

  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  const viewports = [
    { id: 'desktop', width: 1440, height: 900 },
    { id: 'mobile', width: 390, height: 844 },
  ];
  const cek = [];

  for (const k of kartu) {
    const query = ROLES.map((role) => `${QUERY_KEY[role]}=${k.tokens[role].slice(1)}`).join('&');
    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`file://${stimulusPath}?${query}`, { waitUntil: 'load' });
      const diukur = await page.evaluate((rolesToRead) => {
        const style = getComputedStyle(document.documentElement);
        const norm = (c) => {
          const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          return m ? '#' + m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('') : c.trim().toLowerCase();
        };
        return {
          invalid: document.body.getAttribute('data-invalid'),
          tokens: Object.fromEntries(rolesToRead.map((r) => [r, norm(style.getPropertyValue('--color-' + r))])),
          clientWidth: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          teks: document.body.innerText,
        };
      }, ROLES);

      const file = path.join(outDir, `${k.kode}-${vp.id}.png`);
      await page.screenshot({ path: file, fullPage: true });

      const tokenCocok = ROLES.every((r) => diukur.tokens[r] === k.tokens[r]);
      const bocor = [k.id, k.theme, ...ROLES.map((r) => k.tokens[r].replace('#', ''))]
        .filter((needle) => diukur.teks.toLowerCase().includes(String(needle).toLowerCase()));

      cek.push({
        kode: k.kode,
        viewport: vp.id,
        berkas: path.relative(here, file),
        invalid: diukur.invalid,
        tokenCocok,
        overflowX: diukur.scrollWidth > diukur.clientWidth,
        clientWidth: diukur.clientWidth,
        scrollWidth: diukur.scrollWidth,
        bocorTeks: bocor,
        sha256: sha256File(file),
      });
    }
  }
  await browser.close();

  const gagal = cek.filter((c) => c.invalid !== 'false' || !c.tokenCocok || c.overflowX || c.bocorTeks.length);
  const shaPerKode = Object.fromEntries(kartu.map((k) => [k.kode, cek.find((c) => c.kode === k.kode && c.viewport === 'desktop').sha256]));
  const kembarByte = {};
  for (const k of kartu) (kembarByte[shaPerKode[k.kode]] ||= []).push(k.kode);

  const kunci = {
    _apa: 'Kunci buta JUDGE-04. DIKUNCI SEBELUM satu vonis pun masuk. JANGAN DIBUKA sebelum 16/16 sortir tersimpan.',
    _benih: BENIH,
    _aturan: 'urutan tampil = sha256(id+benih); ulangan = 4 pertama sha256(id+benih+"-ulang"); sisipan d=5+hash%5 slot setelah kemunculan pertama, ke kiri bila melewati ujung; jarak akhir wajib >= 5',
    _sumber: {
      registry: path.relative(path.join(here, '..', '..'), registryPath),
      registry_sha256: sha256File(registryPath),
      registry_algorithm_version: registry.algorithm_version,
      stimulus_sha256: sha256File(stimulusPath),
      generator_sha256: sha256File(__filename),
    },
    jumlahKartu: kartu.length,
    jumlahPalet: palettes.length,
    ulangan,
    jarakUlangan: pasangan,
    kunci: Object.fromEntries(kartu.map((k) => [k.kode, {
      palette: k.id, theme: k.theme, salinanKe: k.salinanKe, tokens: k.tokens,
    }])),
  };
  fs.writeFileSync(path.join(here, 'kunci-buta.json'), JSON.stringify(kunci, null, 1) + '\n');

  const receipt = {
    _apa: 'Kuitansi render JUDGE-04. Tidak memuat pemetaan kode->palet, TETAPI sha256 per '
      + 'gambar membocorkan pasangan kartu ulangan (dua kode dengan sha sama). Jangan dibuka '
      + 'sebelum sortir selesai (praregistrasi §4).',
    benih: BENIH,
    sumber: kunci._sumber,
    viewports,
    jumlahKartu: kartu.length,
    jumlahGambar: cek.length,
    jarakUlanganMinimum: jarakTerkecil,
    sisipan: sisipan.map((s) => ({ d: s.d, arah: s.arah })),
    pageErrors,
    ringkas: {
      invalidBukanFalse: cek.filter((c) => c.invalid !== 'false').length,
      tokenTidakCocok: cek.filter((c) => !c.tokenCocok).length,
      overflowX: cek.filter((c) => c.overflowX).length,
      kartuDenganBocorTeks: cek.filter((c) => c.bocorTeks.length).length,
      pasanganPngIdentik: Object.values(kembarByte).filter((v) => v.length > 1).length,
    },
    cek,
  };
  fs.writeFileSync(path.join(here, 'render-receipt.json'), JSON.stringify(receipt, null, 1) + '\n');

  console.log(`kartu ${kartu.length} (palet ${palettes.length} + ulangan ${ulangan.length})`);
  console.log(`gambar ${cek.length}  jarak ulangan minimum ${jarakTerkecil}`);
  console.log(`invalid!=false ${receipt.ringkas.invalidBukanFalse}  token tak cocok ${receipt.ringkas.tokenTidakCocok}`
    + `  overflowX ${receipt.ringkas.overflowX}  bocor teks ${receipt.ringkas.kartuDenganBocorTeks}`
    + `  pageError ${pageErrors.length}`);
  console.log(`pasangan PNG byte-identik ${receipt.ringkas.pasanganPngIdentik} (harus = ${JUMLAH_ULANGAN}, kanal bocor sisa praregistrasi §4)`);
  if (gagal.length) {
    console.error(`GAGAL pada ${gagal.length} render:`, gagal.slice(0, 5));
    process.exit(1);
  }
  if (kartu.length !== 16) console.error(`PERINGATAN: sortir.html menganggap 16 kartu, run ini ${kartu.length}`);
  console.log('kunci-buta.json + render-receipt.json ditulis. JANGAN buka kunci sebelum sortir selesai.');
})().catch((e) => { console.error(e); process.exit(1); });
