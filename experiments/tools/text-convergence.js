// Konvergensi TEKS antar sampel independen — sumbu yang lima blok aturan kami
// tidak pernah sentuh.
//
// F67: tiga agent independen menulis label CTA sekunder yang identik
// ("Lihat Menu Minggu Ini"), dan F96: angka karangan "18.400 ha" muncul di
// delapan artefak lintas lima kondisi. Keduanya ditemukan MATA lalu dikonfirmasi
// grep. Kelima gerbang kami mengukur piksel, mekanisme, kekokohan, kekhasan
// nilai, dan kepatuhan aturan — tak satu pun membaca kalimat di halaman.
//
// Yang diukur di sini bukan "apakah teksnya mirip" (tentu mirip: briefnya sama),
// melainkan **berapa banyak yang sama SETELAH kosakata brief dikurangkan**.
// Itu sebabnya setiap kelompok wajib menyertakan teks briefnya sendiri; tanpa
// pengurangan itu, angka konvergensi hanya mengukur bahwa dua halaman menjawab
// pertanyaan yang sama.
//
// Empat saluran, dilaporkan terpisah (tidak pernah dijumlahkan — F43):
//   slotIdentik  — berapa dari enam slot data-el yang teksnya identik persis
//   jaccard      — irisan kata isi (brief dikurangkan, stopword dibuang)
//   bigram       — frasa dua-kata yang dipakai bersama (menangkap "lihat metodologi")
//   angka        — token numerik yang sama persis (menangkap "18.400", "±4%")
//
// Pemakaian: node text-convergence.js <samples.json> <out.json>
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , manifestPath, outPath] = process.argv;
if (!manifestPath || !outPath) {
  console.error('Usage: node text-convergence.js <samples.json> <out.json>');
  process.exit(1);
}
const MAN = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

const SLOTS = ['eyebrow', 'heading', 'description', 'primary-cta', 'secondary-cta', 'metadata'];

// Stopword Indonesia seadanya — bukan daftar linguistik, hanya penyaring kata
// fungsi yang kehadirannya tidak memberi tahu apa pun tentang pilihan penulisan.
const STOP = new Set(`yang dan di ke dari untuk dengan pada ini itu atau juga tanpa bisa sudah lebih agar saat
 adalah akan ada tak tidak nya para setiap oleh sebagai dalam antara serta bagi hingga sampai karena maka
 kami kita anda mereka satu dua tiga per si the a an of and to in for on with your our`.split(/\s+/).filter(Boolean));

const norm = (s) => (s || '').toLowerCase()
  .replace(/[‘’“”]/g, "'")
  .replace(/\s+/g, ' ')
  .trim()
  .replace(/[.,;:!?·—–-]+$/g, '');

// Tanda baca WAJIB dilepas dari tepi token. Tanpa ini "terakreditasi," adalah
// token yang berbeda dari "terakreditasi", sehingga ia lolos dari daftar
// pengurangan dan terhitung sebagai kata pilihan penulis padahal ia kata yang
// dipasok aturan. Titik/koma di TENGAH token dipertahankan karena itu angka
// (9.320 · 3,1%).
const words = (s) => norm(s)
  .replace(/[^\p{L}\p{N}%.,+±\s]/gu, ' ')
  .split(/\s+/)
  .map((w) => w.replace(/^[.,+±%]+/, '').replace(/[.,]+$/, ''))
  .filter(Boolean);

// token numerik: 18.400 · 4,2 · ±4% · 96,4% · 3.150+ · 27
const NUMRE = /±?\d[\d.,]*\s?%?\+?/g;
// Hanya angka yang BERBENTUK KLAIM yang dihitung. Bilangan bulat kecil (0, 6, 30)
// datang dari label sumbu, penanda kedalaman, dan viewBox SVG — kehadirannya
// bersama di dua halaman tidak memberi tahu apa pun tentang pilihan penulisan.
// Yang dihitung: ada pemisah ribuan/desimal, ATAU >=3 digit, ATAU berakhiran % / +,
// ATAU diawali ±.
const isClaim = (x) => /[.,]\d/.test(x) || /\d{3,}/.test(x) || /[%+]$/.test(x) || /^±/.test(x);
const numbersOf = (s) => (norm(s).match(NUMRE) || [])
  .map((x) => x.replace(/\s/g, ''))
  .filter((x) => /\d/.test(x) && isClaim(x));

// `subtractAll` (opsional, dari manifest) dikurangkan dari SEMUA kelompok secara
// identik. Gunanya memisahkan lapisan PENULISAN dari lapisan SUBSTANSI: begitu
// aturan memasok fakta proyek, kesamaan pada kata substansi menjadi "diatur" dan
// tidak membuktikan apa pun (asimetri BUILD-05). Daftar itu wajib diketahui di
// muka dan berlaku sama untuk kelompok tanpa aturan, supaya angkanya sebanding.
const contentWords = (s, briefSet, extraSet) => words(s).filter((w) => {
  if (STOP.has(w)) return false;
  if (/^\d/.test(w) || /^±/.test(w)) return false; // angka punya salurannya sendiri
  if (w.length < 3) return false;
  if (extraSet && extraSet.has(w)) return false;
  return !briefSet.has(w);
});

const bigrams = (arr) => { const out = []; for (let i = 0; i + 1 < arr.length; i++) out.push(arr[i] + ' ' + arr[i + 1]); return out; };
const jac = (A, B) => { const a = new Set(A), b = new Set(B); if (!a.size || !b.size) return null;
  let i = 0; for (const x of a) if (b.has(x)) i++; return round(i / (a.size + b.size - i)); };
const shared = (A, B) => { const b = new Set(B); let n = 0; for (const x of new Set(A)) if (b.has(x)) n++; return n; };
const round = (n, d = 4) => (n === null || Number.isNaN(n) ? null : Math.round(n * 10 ** d) / 10 ** d);

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });

  const read = async (file) => {
    const url = /^https?:/.test(file) ? file : 'file://' + path.resolve(file);
    await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(MAN.settleMs || 1500);
    return page.evaluate((SLOTS) => {
      const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();
      const slots = {};
      for (const s of SLOTS) {
        const el = document.querySelector(`[data-el="${s}"]`);
        slots[s] = el ? clean(el.innerText) : null;
      }
      // Teks dibatasi VIEWPORT PERTAMA. Situs produksi adalah halaman penuh
      // sementara artefak kami hero tunggal; memakai innerText seluruh body
      // membuat himpunan kata H jauh lebih besar dan menekan Jaccard-nya secara
      // artifisial. Untuk artefak kami ini tidak mengubah apa pun.
      const seen = new Set(); const parts = [];
      for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.top >= 900 || r.bottom <= 0 || r.width <= 0 || r.height <= 0) continue;
        const st = getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) < 0.05) continue;
        for (const n of el.childNodes) {
          if (n.nodeType !== 3) continue;
          const t = clean(n.textContent);
          if (t.length > 1 && !seen.has(t)) { seen.add(t); parts.push(t); }
        }
      }
      const all = parts.join(' ');
      return { slots, all };
    }, SLOTS);
  };

  const SUBTRACT = new Set((MAN.subtractAll || []).map((w) => w.toLowerCase()));
  const groups = {};
  for (const [name, g] of Object.entries(MAN.groups)) {
    const briefSet = new Set(words(g.brief || '').filter((w) => w.length >= 3));
    groups[name] = { briefSet, samples: [] };
    for (const s of g.samples) {
      const t = await read(s.file);
      const cw = contentWords(t.all, briefSet);
      const rw = contentWords(t.all, briefSet, SUBTRACT);
      groups[name].samples.push({
        label: s.label, slots: t.slots, all: t.all,
        contentWords: cw, bigrams: bigrams(cw),
        residualWords: rw, residualBigrams: bigrams(rw),
        numbers: numbersOf(t.all),
      });
    }
  }
  await browser.close();

  const pairMetrics = (a, b) => {
    let identical = 0, comparable = 0;
    const identicalSlots = [];
    for (const s of SLOTS) {
      if (a.slots[s] === null || b.slots[s] === null) continue;
      comparable++;
      if (norm(a.slots[s]) === norm(b.slots[s])) { identical++; identicalSlots.push(s); }
    }
    return {
      slotIdentical: identical, slotComparable: comparable, identicalSlots,
      jaccard: jac(a.contentWords, b.contentWords),
      jaccardResidual: jac(a.residualWords, b.residualWords),
      bigramShared: shared(a.bigrams, b.bigrams),
      bigramResidual: shared(a.residualBigrams, b.residualBigrams),
      numberShared: shared(a.numbers, b.numbers),
      sharedNumbers: [...new Set(a.numbers)].filter((x) => new Set(b.numbers).has(x)),
    };
  };

  const median = (v) => { const a = v.filter((x) => x !== null).sort((p, q) => p - q);
    return a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : round((a[a.length / 2 - 1] + a[a.length / 2]) / 2)) : null; };
  const summarise = (pairs) => {
    const keys = ['slotIdentical', 'jaccard', 'jaccardResidual', 'bigramShared', 'bigramResidual', 'numberShared'];
    const res = {};
    for (const k of keys) {
      const v = pairs.map((p) => p.m[k]);
      const ok = v.filter((x) => x !== null);
      res[k] = { median: median(v), min: ok.length ? Math.min(...ok) : null, max: ok.length ? Math.max(...ok) : null };
    }
    res.n = pairs.length;
    return res;
  };

  const out = { manifest: manifestPath, within: {}, between: {}, perSample: {}, evidence: {} };

  for (const [name, g] of Object.entries(groups)) {
    out.perSample[name] = g.samples.map((s) => ({
      label: s.label, slots: s.slots, numbers: [...new Set(s.numbers)],
      contentWordCount: s.contentWords.length,
      residualWordCount: new Set(s.residualWords).size,
      residualSample: [...new Set(s.residualWords)].slice(0, 14),
    }));
    const pairs = [];
    for (let i = 0; i < g.samples.length; i++) for (let j = i + 1; j < g.samples.length; j++)
      pairs.push({ a: g.samples[i].label, b: g.samples[j].label, m: pairMetrics(g.samples[i], g.samples[j]) });
    if (pairs.length) {
      out.within[name] = summarise(pairs);
      out.evidence[name] = pairs.filter((p) => p.m.slotIdentical > 0 || p.m.numberShared > 0)
        .map((p) => ({ pair: `${p.a}×${p.b}`, slot: p.m.identicalSlots, angka: p.m.sharedNumbers }));
    }
  }
  for (const [x, y] of MAN.compare || []) {
    if (!groups[x] || !groups[y]) continue;
    const pairs = [];
    for (const a of groups[x].samples) for (const b of groups[y].samples)
      pairs.push({ a: a.label, b: b.label, m: pairMetrics(a, b) });
    out.between[`${x} × ${y}`] = summarise(pairs);
  }
  // lantai instrumen: satu artefak dibandingkan dengan dirinya sendiri
  const first = Object.values(groups)[0].samples[0];
  out.noiseFloor = pairMetrics(first, first);

  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

  const pad = (s, n) => String(s).padEnd(n);
  const cols = [...Object.keys(out.within), ...Object.keys(out.between)];
  console.log('\nKONVERGENSI TEKS — median antar pasangan (tinggi = makin sama)\n');
  console.log(pad('saluran', 22) + cols.map((c) => pad(c, 16)).join(''));
  for (const k of ['slotIdentical', 'jaccard', 'jaccardResidual', 'bigramShared', 'bigramResidual', 'numberShared']) {
    console.log(pad(k, 22) + cols.map((c) => {
      const src = out.within[c] || out.between[c];
      return pad(src?.[k]?.median ?? '—', 16);
    }).join(''));
  }
  console.log(`\nlantai instrumen (artefak vs dirinya sendiri): slot ${out.noiseFloor.slotIdentical}/${out.noiseFloor.slotComparable} · jaccard ${out.noiseFloor.jaccard} · bigram ${out.noiseFloor.bigramShared} · angka ${out.noiseFloor.numberShared}`);
  for (const [g, ev] of Object.entries(out.evidence)) {
    if (!ev.length) continue;
    console.log(`\n  ${g} — pasangan yang berbagi slot identik atau angka identik:`);
    for (const e of ev) console.log(`    ${pad(e.pair, 12)} slot: ${e.slot.join(', ') || '—'}   angka: ${e.angka.join(', ') || '—'}`);
  }
  console.log('\nditulis:', outPath);
})();
