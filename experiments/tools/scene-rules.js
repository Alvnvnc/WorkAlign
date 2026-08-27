// Ekstraksi KOMPONEN dan KOMPOSISI ANTAR-SCENE — dua sumbu terakhir dari daftar
// Alvn yang belum pernah tersentuh, dan langkah pertama yang keluar dari hero
// tunggal.
//
// Dua hal yang selama ini menggantung sekaligus:
//   - Koherensi per-section, terbuka sejak jurnal entri #15. DESIGN-RULES.md §6
//     menyatakan koherensi TIDAK VALID untuk halaman multi-scene karena alatnya
//     mengukur seluruh dokumen sekaligus. Di sini ia diukur per scene.
//   - "Penggunaan komponen": repo ini tidak punya kosakata komponen sama sekali.
//
// Tidak memberi skor. Ia memancarkan fakta; aturannya belum ada, dan menilai
// sebelum punya aturan adalah kegagalan kalibrasi F43.
//
// Pemakaian: node scene-rules.js <url-atau-file> <out.json> [label] [settleMs]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const [, , target, outPath, label, settleArg] = process.argv;
if (!target || !outPath) {
  console.error('Usage: node scene-rules.js <url-or-file> <out.json> [label] [settleMs]');
  process.exit(1);
}
const SETTLE = parseInt(settleArg || '2500', 10);
const VW = 1440, VH = 900;

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome-stable', headless: true });
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(SETTLE);

  // Gulir seluruh halaman agar isi yang dimuat-malas ikut terender, lalu kembali
  // ke atas. Tanpa ini scene bawah bisa kosong dan terbaca sebagai "jarang".
  await page.evaluate(async () => {
    const H = document.documentElement.scrollHeight;
    for (let y = 0; y < H; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 90)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(900);

  const raw = await page.evaluate(() => {
    const VW = 1440, VH = 900;
    const SY = window.scrollY;
    const docH = document.documentElement.scrollHeight;
    const abs = (el) => { const r = el.getBoundingClientRect();
      return { l: r.left, t: r.top + SY, w: r.width, h: r.height, r: r.right, b: r.bottom + SY }; };

    // ---- segmentasi scene ---------------------------------------------------
    // Situs nyata tidak punya kontrak data-el. Cari simpul yang anak-anaknya
    // MEMBAGI HABIS tinggi dokumen: itulah pembungkus halaman, dan anak-anaknya
    // adalah scene. Kalau tak ketemu, jatuh ke elemen <section>.
    // Versi pertama mencari SATU pembungkus yang anak-anaknya adalah scene. Itu
    // asumsi yang salah: di alethia (Framer) kandidat terbaik pun hanya punya 1
    // anak yang lolos, dan hasilnya 0 scene. Struktur DOM tidak dapat diandalkan.
    //
    // Yang dapat diandalkan: GEOMETRI. Scene adalah blok selebar halaman yang
    // menguasai sebuah pita vertikal. Jadi dokumen diubin langsung — ambil
    // kandidat selebar halaman, urutkan dari atas dan dari yang terluar, lalu
    // serakah pilih yang belum tertutupi pilihan sebelumnya.
    const all = [...document.querySelectorAll('body *')].filter((el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return false;
      if (st.position === 'fixed') return false; // nav melayang bukan scene
      const r = el.getBoundingClientRect();
      // Batas atas 40% dokumen: sebuah scene menurut definisi adalah BAGIAN, bukan
      // hampir seluruh halaman. Dengan batas 95% sebelumnya, satu blok raksasa
      // pachama (10,28 dari 10,93vh) menelan semuanya dan hasilnya 2 scene.
      return r.width >= 0.85 * VW && r.height >= 0.25 * VH && r.height <= 0.4 * docH;
    }).map((el) => ({ el, r: el.getBoundingClientRect() }));
    all.sort((a, b) => (a.r.top + SY) - (b.r.top + SY) || b.r.height - a.r.height);
    const taken = [];
    for (const c of all) {
      const t = c.r.top + SY, bm = c.r.bottom + SY;
      const clash = taken.some((k) => {
        const ov = Math.min(bm, k.b) - Math.max(t, k.t);
        return ov > 0.5 * Math.min(bm - t, k.b - k.t);
      });
      if (!clash) taken.push({ el: c.el, t, b: bm });
    }
    taken.sort((a, b) => a.t - b.t);
    let sceneEls = taken.map((x) => x.el);
    const wrapper = sceneEls.length ? sceneEls[0].parentElement : null;
    if (sceneEls.length < 2) sceneEls = [...document.querySelectorAll('section')].filter((c) => {
      const r = c.getBoundingClientRect(); return r.width > 0.5 * VW && r.height > 0.15 * VH; });

    const inside = (el, sc) => sc.contains(el);
    const styleOf = (el) => getComputedStyle(el);
    const isVisible = (el) => { const s = styleOf(el);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
      const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);

    // ---- per scene ----------------------------------------------------------
    const scenes = sceneEls.map((sc, i) => {
      const box = abs(sc);
      const els = [...sc.querySelectorAll('*')].filter(isVisible);
      const texts = els.filter(ownText);
      const sizeArea = {};
      for (const t of texts) { const s = styleOf(t); const k = Math.round(parseFloat(s.fontSize));
        const r = t.getBoundingClientRect(); sizeArea[k] = (sizeArea[k] || 0) + r.width * r.height; }
      const spacings = [];
      for (const e of els) { const s = styleOf(e);
        for (const v of [s.marginTop, s.marginBottom, s.paddingTop, s.paddingBottom, s.rowGap]) {
          const n = Math.round(parseFloat(v) || 0); if (n > 0) spacings.push(n); } }
      const bgCount = {};
      for (const e of els) { const s = styleOf(e);
        if (!/rgba?\(0, 0, 0, 0\)/.test(s.backgroundColor)) {
          const r = e.getBoundingClientRect(); bgCount[s.backgroundColor] = (bgCount[s.backgroundColor] || 0) + r.width * r.height; } }
      const topBg = Object.entries(bgCount).sort((a, b) => b[1] - a[1])[0];
      const tb = texts.length ? {
        l: Math.min(...texts.map((t) => t.getBoundingClientRect().left)),
        r: Math.max(...texts.map((t) => t.getBoundingClientRect().right)) } : null;
      const side = tb === null ? null
        : ((tb.l + tb.r) / 2 < VW / 3 ? 'kiri' : (tb.l + tb.r) / 2 > 2 * VW / 3 ? 'kanan' : 'tengah');
      const media = els.filter((e) => /^(img|svg|canvas|video)$/i.test(e.tagName) &&
        e.getBoundingClientRect().width * e.getBoundingClientRect().height > 0.02 * VW * VH);

      // ---- komposisi PER SCENE (ditambahkan untuk F99) ----------------------
      // occupancy dan sidedness dihitung ulang di dalam kotak scene, bukan atas
      // seluruh dokumen. Definisinya sama persis dengan composition.js supaya
      // angkanya sebanding: occupancy = pangsa sel terisi pada kotak-batas isi;
      // sidedness = rata-rata |celah kiri - celah kanan| / lebar isi scene.
      const content = els.filter((e) => {
        const st = styleOf(e);
        const hasFill = !/rgba?\(0, 0, 0, 0\)|transparent/.test(st.backgroundColor);
        const isMedia = /^(img|svg|canvas|video|picture)$/i.test(e.tagName);
        return ownText(e) || hasFill || isMedia;
      }).map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
      let occupancy = null, sidedness = null, contentWidthShare = null;
      if (content.length) {
        const L = Math.min(...content.map((r) => r.left)), R = Math.max(...content.map((r) => r.right));
        const T = Math.min(...content.map((r) => r.top)), B = Math.max(...content.map((r) => r.bottom));
        const GX = 64, GY = 48, cw = (R - L) / GX, ch = (B - T) / GY;
        let filled = 0;
        for (let gx = 0; gx < GX; gx++) for (let gy = 0; gy < GY; gy++) {
          const cx = L + (gx + 0.5) * cw, cy = T + (gy + 0.5) * ch;
          if (content.some((r) => r.left <= cx && r.right >= cx && r.top <= cy && r.bottom >= cy)) filled++;
        }
        occupancy = Math.round((filled / (GX * GY)) * 1000) / 1000;
        contentWidthShare = Math.round(((R - L) / VW) * 1000) / 1000;
        // pita horizontal, celah kiri vs kanan relatif lebar isi scene
        // Celah diukur terhadap LEBAR SCENE, bukan lebar isi. Versi pertama
        // menormalkan terhadap (R-L) — kotak isi itu sendiri — sehingga blok
        // sempit di satu sisi punya celah ~0 terhadap dirinya sendiri dan
        // one-sidedness-nya tak terlihat: scene testimoni P2 terbaca 0,169,
        // LEBIH RENDAH dari hero 0,186, padahal mata jelas melihat sebaliknya.
        // "Sidedness" berarti celah relatif bidang yang TERSEDIA.
        const sceneL = sc.getBoundingClientRect().left;
        const sceneW = Math.max(1, sc.getBoundingClientRect().width);
        const sceneR = sceneL + sceneW;
        const STEP = 6; let sum = 0, n = 0;
        for (let y = T; y < B; y += STEP) {
          const hit = content.filter((r) => r.top < y + STEP && r.bottom > y);
          if (!hit.length) continue;
          const minX = Math.min(...hit.map((r) => r.left)), maxX = Math.max(...hit.map((r) => r.right));
          sum += Math.abs((minX - sceneL) - (sceneR - maxX)) / sceneW; n++;
        }
        sidedness = n ? Math.round((sum / n) * 1000) / 1000 : null;
      }
      return {
        index: i, tag: sc.tagName.toLowerCase(),
        top: Math.round(box.t), height: Math.round(box.h),
        heightViewports: Math.round((box.h / VH) * 100) / 100,
        sceneBg: getComputedStyle(sc).backgroundColor,
        dominantBg: topBg ? topBg[0] : null,
        sizes: Object.keys(sizeArea).map(Number).sort((a, b) => a - b),
        spacingUnique: [...new Set(spacings)].sort((a, b) => a - b),
        textCount: texts.length,
        mediaBlocks: media.length,
        textSide: side,
        // Sisi VISUAL, bukan sisi teks. textSide melacak pusat kotak teks, dan itu
        // selalu 'tengah' begitu isi membentang lebar — sehingga halaman dua-kolom
        // penuh terbaca 0 pergantian padahal visualnya berpindah 3-4 kali. Irama
        // sebuah halaman ditentukan letak visualnya.
        visualSide: (() => {
          const big = els.filter((e) => /^(img|svg|canvas|video)$/i.test(e.tagName))
            .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 200);
          if (!big.length) return null;
          const cx = big.reduce((a, r) => a + (r.left + r.width / 2) * r.width, 0)
                   / big.reduce((a, r) => a + r.width, 0);
          return cx < 560 ? 'kiri' : cx > 880 ? 'kanan' : 'tengah';
        })(),
        textWidthShare: tb ? Math.round(((tb.r - tb.l) / VW) * 100) / 100 : null,
        occupancy, sidedness, contentWidthShare,
      };
    });

    // ---- komponen: unit struktural yang berulang ----------------------------
    // Tanda tangan = tag + urutan tag anak + vektor gaya dibulatkan. Dua elemen
    // bertanda tangan sama diperlakukan sebagai dua instans komponen yang sama.
    // Nama kelas SENGAJA tidak dipakai: ia khas per halaman, jadi memakainya
    // akan mengukur konvensi penamaan, bukan pemakaian ulang struktur.
    const sig = (el) => {
      const s = styleOf(el);
      const kids = [...el.children].map((c) => c.tagName.toLowerCase()).join('>');
      const r6 = (v) => Math.round((parseFloat(v) || 0) / 6) * 6;
      return [
        el.tagName.toLowerCase(), kids,
        Math.round(parseFloat(s.fontSize)),
        r6(s.paddingTop), r6(s.paddingLeft),
        Math.round(parseFloat(s.borderTopLeftRadius) || 0),
        /rgba?\(0, 0, 0, 0\)/.test(s.backgroundColor) ? 'nobg' : 'bg',
        s.borderTopWidth === '0px' ? 'nb' : 'b',
        s.boxShadow === 'none' ? 'ns' : 'sh',
        s.display,
      ].join('|');
    };
    const cand = [...document.querySelectorAll('body *')].filter((el) => {
      if (!isVisible(el)) return false;
      const r = el.getBoundingClientRect();
      const a = r.width * r.height;
      return a > 0.002 * VW * VH && a < 0.35 * VW * VH && el.children.length > 0;
    });
    const bySig = {};
    for (const el of cand) { const k = sig(el); (bySig[k] = bySig[k] || []).push(el); }
    const repeated = Object.entries(bySig).filter(([, v]) => v.length >= 2);
    const sceneOf = (el) => { const i = sceneEls.findIndex((sc) => inside(el, sc)); return i; };
    const components = repeated.map(([k, v]) => ({
      signature: k.slice(0, 90),
      instances: v.length,
      scenes: [...new Set(v.map(sceneOf).filter((i) => i >= 0))],
    })).sort((a, b) => b.instances - a.instances);

    return {
      docHeight: docH, docHeightViewports: Math.round((docH / VH) * 100) / 100,
      wrapperTag: wrapper ? wrapper.tagName.toLowerCase() : null,
      sceneCount: scenes.length, scenes,
      componentCandidates: cand.length,
      distinctSignatures: Object.keys(bySig).length,
      components: components.slice(0, 40),
    };
  });
  await browser.close();

  // ---- turunan lintas-scene -------------------------------------------------
  const S = raw.scenes;
  const jac = (a, b) => { const A = new Set(a), B = new Set(b);
    const inter = [...A].filter((x) => B.has(x)).length;
    const uni = new Set([...a, ...b]).size;
    return uni ? Math.round((inter / uni) * 1000) / 1000 : null; };
  const consecutiveTypeJaccard = S.slice(1).map((s, i) => jac(S[i].sizes, s.sizes));
  const allSizes = [...new Set(S.flatMap((s) => s.sizes))].sort((a, b) => a - b);
  const sideSeq = S.map((s) => s.textSide);
  const alternations = sideSeq.slice(1).filter((v, i) => v !== sideSeq[i]).length;
  const vSeq = S.map((s) => s.visualSide).filter(Boolean);
  const visualAlternations = vSeq.slice(1).filter((v, i) => v !== vSeq[i]).length;
  const bgs = [...new Set(S.map((s) => s.dominantBg).filter(Boolean))];
  const heights = S.map((s) => s.heightViewports);
  const inst = raw.components.reduce((a, c) => a + c.instances, 0);
  const multiScene = raw.components.filter((c) => c.scenes.length >= 2);

  const out = {
    label: label || target, source: url,
    page: { docHeightViewports: raw.docHeightViewports, sceneCount: raw.sceneCount, wrapperTag: raw.wrapperTag },
    scenes: S,
    crossScene: {
      allSizes,
      consecutiveTypeJaccard,
      medianConsecutiveJaccard: consecutiveTypeJaccard.length
        ? consecutiveTypeJaccard.slice().sort((a, b) => a - b)[Math.floor(consecutiveTypeJaccard.length / 2)] : null,
      distinctBackgrounds: bgs.length, backgrounds: bgs.slice(0, 6),
      sideSequence: sideSeq, alternations,
      visualSideSequence: vSeq, visualAlternations,
      sceneHeights: heights,
      heightSpread: heights.length ? Math.round((Math.max(...heights) - Math.min(...heights)) * 100) / 100 : null,
    },
    components: {
      candidates: raw.componentCandidates,
      distinctSignatures: raw.distinctSignatures,
      repeatedComponents: raw.components.length,
      repeatedInstances: inst,
      reuseRate: raw.componentCandidates ? Math.round((inst / raw.componentCandidates) * 1000) / 1000 : null,
      spanningMultipleScenes: multiScene.length,
      top: raw.components.slice(0, 6),
    },
  };
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));

  console.log(`\n${out.label}`);
  console.log(`  HALAMAN   ${out.page.docHeightViewports}vh · ${out.page.sceneCount} scene (pembungkus <${out.page.wrapperTag}>)`);
  console.log(`  SCENE     tinggi ${out.crossScene.sceneHeights.join(' · ')} vh`);
  console.log(`  SISI      ${out.crossScene.sideSequence.join(' → ')}   (${out.crossScene.alternations} pergantian)`);
  console.log(`  TIPE      ${out.crossScene.allSizes.length} ukuran seluruh halaman · Jaccard antar-scene berurutan median ${out.crossScene.medianConsecutiveJaccard}`);
  console.log(`  LATAR     ${out.crossScene.distinctBackgrounds} latar berbeda`);
  console.log(`  KOMPONEN  ${out.components.repeatedComponents} berulang / ${out.components.distinctSignatures} tanda tangan · ${out.components.repeatedInstances} instans · pemakaian ulang ${out.components.reuseRate} · lintas-scene ${out.components.spanningMultipleScenes}`);
  console.log('ditulis:', outPath);
})();
