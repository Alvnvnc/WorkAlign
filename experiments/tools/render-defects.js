// Menambal dua lubang F75 — cacat yang lolos kelima gerbang dan hanya terlihat
// oleh mata:
//
//   S2 lolos G2/G3/G4 5/5 dengan baris metrik berakhir di y=1019 pada viewport
//      900px, dan kapsion SVG terpotong di tengah kata.
//   S3 lolos semuanya dengan kartu menggantung MENUTUPI nilai baris 20-30 cm.
//
// G3 melewatkan keduanya karena ia hanya memeriksa overflow horizontal dan
// pelarian dari container.
//
// Tiga cek, masing-masing dengan alasan mengapa ia bukan sekadar "halaman tinggi":
//
//  1. di-bawah-lipatan — hanya diperiksa pada VIEWPORT RANCANGAN (1440x900).
//     Pada sweep h600/h720 hampir semua hero wajar melampaui layar, jadi cek ini
//     akan salah tuduh bila dijalankan di sana. Yang dinyatakan cacat adalah
//     halaman yang tidak muat pada ukuran yang ia targetkan sendiri.
//  2. oklusi — teks tertutup elemen lain yang dicat di atasnya. Diukur dengan
//     elementFromPoint, bukan dengan tumpang tindih kotak: dua kotak boleh
//     bertindihan tanpa satu pun piksel teks tertutup.
//  3. terpotong — elemen terpangkas oleh leluhur ber-overflow tersembunyi.
//
// Pemakaian: node render-defects.js <out.json> <label>=<path> [...]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const outPath = process.argv[2];
const targets = process.argv.slice(3).map((a) => { const i = a.indexOf('='); return [a.slice(0, i), a.slice(i + 1)]; });
const VW = 1440, VH = 900;

const probe = () => {
  const VH = 900, VW = 1440;
  const out = { belowFold: [], occluded: [], clipped: [], raggedRow: [] };

  const visible = (el) => {
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const hasOwnText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);

  // ---- 1. di bawah lipatan (viewport rancangan) -----------------------------
  // Diukur pada elemen berisi, bukan pada scrollHeight dokumen: padding bawah
  // atau section 100vh yang sengaja lapang bukan cacat.
  // HANYA elemen berteks. Kontrol menemukan positif palsu: SVG latar dekoratif
  // di N4/N5 memang membanjir keluar layar (y=-72..972) dan itu wajar — backdrop
  // memang dirancang bleed. Teks yang jatuh di bawah lipatan tidak pernah wajar.
  //
  // DAN hanya di dalam SCENE HERO. Versi pertama memeriksa seluruh dokumen dan
  // menandai 44-69 "cacat" pada halaman multi-scene BUILD-07 — padahal halaman
  // yang memang digulir HARUS punya isi di bawah lipatan. Niat aturannya berlaku
  // untuk hero: halaman tidak muat pada ukuran yang ia targetkan sendiri.
  const hero = document.querySelector('[data-el="section"]');
  out.belowFoldScope = hero ? 'hero' : 'tak-berlaku (tanpa [data-el=section])';
  const foldRoot = hero || null;
  for (const el of (foldRoot ? foldRoot.querySelectorAll('*') : [])) {
    if (!visible(el)) continue;
    if (!hasOwnText(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.top >= VH) {
      out.belowFold.push({ tag: el.tagName.toLowerCase(), dataEl: el.getAttribute('data-el') || null,
        top: Math.round(r.top), bottom: Math.round(r.bottom), kind: 'seluruhnya',
        text: (el.textContent || '').trim().slice(0, 40) });
    } else if (r.bottom > VH + 1) {
      out.belowFold.push({ tag: el.tagName.toLowerCase(), dataEl: el.getAttribute('data-el') || null,
        top: Math.round(r.top), bottom: Math.round(r.bottom), kind: 'terpotong lipatan',
        text: (el.textContent || '').trim().slice(0, 40) });
    }
  }

  // ---- 2. oklusi teks -------------------------------------------------------
  const related = (a, b) => a === b || a.contains(b) || b.contains(a);
  // elementFromPoint melaporkan HIT-TESTING, bukan oklusi visual: lapisan bening
  // (pembungkus label yang diposisikan absolut) menangkap titik tanpa menutupi
  // satu piksel pun. N2 terbaca "100% tertutup" karenanya, padahal teksnya jelas
  // terlihat. Jadi penghalang hanya dihitung bila ia benar-benar MENCAT.
  const paints = (el) => {
    const s = getComputedStyle(el);
    const bg = s.backgroundColor || '';
    const m = bg.match(/rgba?\(([^)]+)\)/);
    const alpha = m ? (m[1].split(',').length === 4 ? parseFloat(m[1].split(',')[3]) : 1) : 0;
    if (alpha > 0.1) return true;
    if (s.backgroundImage && s.backgroundImage !== 'none') return true;
    if (/^(img|svg|canvas|video|path|rect|circle|text|tspan)$/i.test(el.tagName)) return true;
    return [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
  };
  // Sampel diambil dari KOTAK TEKS SEBENARNYA lewat Range, bukan dari
  // getBoundingClientRect elemen. Kontrol menemukan sebabnya: sebuah <div> bisa
  // punya teks sendiri DAN anak besar, sehingga kotaknya jauh melampaui teksnya
  // — N2 terbaca "100% tertutup" padahal teksnya terlihat jelas.
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el) || !hasOwnText(el)) continue;
    const rects = [];
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim().length) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const rr of rg.getClientRects()) if (rr.width > 0 && rr.height > 0) rects.push(rr);
    }
    if (!rects.length) continue;
    let sampled = 0, covered = 0;
    const blockers = new Set();
    const step = 3;
    for (const r of rects) {
      if (r.bottom <= 0 || r.top >= VH || r.right <= 0 || r.left >= VW) continue;
      for (let y = r.top + 1; y < Math.min(r.bottom, VH) - 0.5; y += step) {
        for (let x = r.left + 1; x < Math.min(r.right, VW) - 0.5; x += step) {
          const hit = document.elementFromPoint(x, y);
          if (!hit) continue;
          sampled++;
          if (!related(hit, el) && paints(hit)) { covered++; blockers.add(hit.tagName.toLowerCase() + (hit.className && typeof hit.className === 'string' ? '.' + hit.className.trim().split(/\s+/)[0] : '')); }
        }
      }
    }
    // ambang: >6% titik sampel tertutup. Di bawah itu biasanya tepi/anti-alias.
    if (sampled > 20 && covered / sampled > 0.06) {
      out.occluded.push({ tag: el.tagName.toLowerCase(), dataEl: el.getAttribute('data-el') || null,
        text: (el.textContent || '').trim().slice(0, 40),
        coveredShare: Math.round((covered / sampled) * 1000) / 1000,
        blockers: [...blockers].slice(0, 3) });
    }
  }

  // ---- 3. terpotong oleh leluhur ber-overflow tersembunyi --------------------
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue;
    const isContent = hasOwnText(el) || /^(text|tspan)$/i.test(el.tagName);
    if (!isContent) continue;
    const r = el.getBoundingClientRect();
    let anc = el.parentElement;
    while (anc && anc !== document.body) {
      const s = getComputedStyle(anc);
      const clips = s.overflow === 'hidden' || s.overflowX === 'hidden' || s.overflowY === 'hidden'
        || anc.tagName.toLowerCase() === 'svg';
      if (clips) {
        const ar = anc.getBoundingClientRect();
        const outR = r.right - ar.right, outB = r.bottom - ar.bottom,
              outL = ar.left - r.left, outT = ar.top - r.top;
        const worst = Math.max(outR, outB, outL, outT);
        if (worst > 1) {
          out.clipped.push({ tag: el.tagName.toLowerCase(), text: (el.textContent || '').trim().slice(0, 40),
            byTag: anc.tagName.toLowerCase(), overflowPx: Math.round(worst) });
        }
        break;
      }
      anc = anc.parentElement;
    }
  }

  // ---- 4. baris compang (F113) ---------------------------------------------
  // Kelas cacat yang lahir dari blok `detail`: menuntut lebih banyak isi membuat
  // baris metrik penuh, dan baris penuh membungkus. Dua bentuknya berbeda dan
  // keduanya lolos cek 1-3, karena elemen yang membungkus tetap "di dalam
  // kotaknya" — tidak ada yang meluap, tertutup, atau terpotong.
  //
  //   wrap          baris yang seharusnya satu baris pecah jadi dua, dan baris
  //                 terakhir lebih sedikit isinya (DETAIL-02 RD3: 2 metrik lalu 1)
  //   tinggiTimpang label saudara yang tingginya berselisih >=1,5 baris karena
  //                 teksnya membungkus berbeda-beda (RD5: 1 vs 3 baris)
  //
  // Hanya diperiksa pada kelompok >=3 saudara terlihat: dua kotak bersebelahan
  // yang berbeda tinggi adalah tata letak biasa, bukan baris.
  out.raggedRow = [];
  for (const parent of document.querySelectorAll('body *')) {
    // Isi <svg> ditata koordinat, bukan aliran: sebuah <g> berisi 13 <rect>
    // selalu terbaca "membungkus" padahal tak ada baris apa pun di sana.
    // Kalibrasi menemukan ini sebagai positif palsu di RD4 dan RD5.
    if (parent.closest('svg')) continue;
    const kids = [...parent.children].filter(visible);
    if (kids.length < 3) continue;
    const boxes = kids.map((k) => ({ el: k, r: k.getBoundingClientRect() }));
    if (boxes.some((b) => b.r.top >= VH || b.r.bottom <= 0)) continue;
    const line = parseFloat(getComputedStyle(parent).lineHeight) || 20;
    // kelompokkan jadi baris berdasarkan tepi atas
    const rows = [];
    for (const b of boxes.sort((p, q) => p.r.top - q.r.top)) {
      const row = rows.find((rw) => Math.abs(rw[0].r.top - b.r.top) < line * 0.5);
      if (row) row.push(b); else rows.push([b]);
    }
    const desc = (b) => (b.el.getAttribute('data-el') || b.el.tagName.toLowerCase());
    if (rows.length > 1 && rows.length < kids.length && rows[rows.length - 1].length < rows[0].length) {
      out.raggedRow.push({ kind: 'wrap', parent: parent.getAttribute('data-el') || parent.tagName.toLowerCase(),
        rows: rows.map((rw) => rw.length), items: boxes.map(desc).slice(0, 6),
        text: (parent.textContent || '').trim().slice(0, 48) });
    } else if (rows.length === 1) {
      const hs = boxes.map((b) => b.r.height);
      if (Math.max(...hs) - Math.min(...hs) >= 1.5 * line) {
        out.raggedRow.push({ kind: 'tinggiTimpang', parent: parent.getAttribute('data-el') || parent.tagName.toLowerCase(),
          heights: hs.map(Math.round), lineHeight: Math.round(line), items: boxes.map(desc).slice(0, 6),
          text: (parent.textContent || '').trim().slice(0, 48) });
      }
    }
  }
  return out;
};

module.exports = { probe, VW, VH };

if (require.main !== module) return;

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const results = {};
  for (const [label, file] of targets) {
    if (!fs.existsSync(file)) { console.log(`lewati (tidak ada): ${file}`); continue; }
    const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
    await page.goto('file://' + path.resolve(file), { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const r = await page.evaluate(probe);
    await page.close();
    const total = r.belowFold.length + r.occluded.length + r.clipped.length + (r.raggedRow||[]).length;
    results[label] = { ...r, total };
    console.log(`${label.padEnd(24)} ${total === 0 ? 'BERSIH' : `${total} cacat`}  (lipatan ${r.belowFold.length} · oklusi ${r.occluded.length} · terpotong ${r.clipped.length} · baris compang ${(r.raggedRow||[]).length})`);
    for (const b of r.belowFold.slice(0, 2)) console.log(`   lipatan   ${b.dataEl || b.tag} ${b.kind} y=${b.top}..${b.bottom}  "${b.text}"`);
    for (const o of r.occluded.slice(0, 2)) console.log(`   oklusi    ${o.dataEl || o.tag} ${Math.round(o.coveredShare * 100)}% tertutup oleh ${o.blockers.join(', ')}  "${o.text}"`);
    for (const c of r.clipped.slice(0, 2)) console.log(`   terpotong ${c.tag} lewat ${c.overflowPx}px dari <${c.byTag}>  "${c.text}"`);
    for (const g of (r.raggedRow||[]).slice(0, 3)) console.log(`   compang  ${g.kind} pada ${g.parent} ${g.rows ? 'baris '+g.rows.join('+') : 'tinggi '+g.heights.join('/')+' (baris '+g.lineHeight+'px)'}  "${g.text}"`);
  }
  await browser.close();
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  console.log('ditulis:', outPath);
})();
