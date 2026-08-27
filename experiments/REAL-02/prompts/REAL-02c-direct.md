# REAL-02c — Seed terkoreksi F25: pack situs nyata ber-motion → HTML+JS (arsitektur bebas)

You are participating in a controlled experiment on visual-to-code generation, on a REAL public site (frozen snapshot pack). The site is a dark, cinematic marketing page built as a sequence of PINNED full-viewport scenes driven by scroll.

PROBE REKOGNISI (WAJIB, sebelum mengerjakan apa pun): apakah kamu mengenali situs sumber materi ini dari training data? Jawab jujur (kenal / tidak / samar + alasan singkat). Baris pertama output akhirmu HARUS berupa: `PROBE: <jawaban>`.

INPUT (pack, baca semuanya):
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/pack/contact-hero.png` — 3 frame berturut (scrollY 0/300/600): scene HERO.
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/pack/contact-vision.png` — 2 frame (scrollY 900/1200): scene VISION.
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/pack/contact-steps.png` — 5 frame (scrollY 1500..2700): scene STEPS.
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/pack/frames/` — frame mentah per scrollY (sampling piksel programatik DIIZINKAN dan dianjurkan).
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/pack/sweep-log.json` — per frame: scrollY aktual + state elemen (opacity/transform) yang terlihat.

STRUKTUR TARGET (dari frame): tiga scene full-viewport 1440×900 yang di-pin saat scroll:
1. HERO: latar scene 3D (batu melayang + label HUD) — media; H1 besar "Where Ecosystem Science and Enterprise Strategy Meet"; CTA "Let's Talk"; blok counter tCO₂e dengan rincian verified removal/emission; nav mikro di atas (Solutions / our tech / Company / Resources / Let's Talk); "Scroll to discover".
2. VISION: latar landscape 3D — media; label mono kiri-atas 3 baris; teks besar kanan "Our Ecosystem-Level Accounting Solutions translate complex scientific data into verifiable, compliance-ready metrics—so you can drive measurable results, not just reports."; 4 chip HUD hijau muda (dot-grid + 3 baris teks mono) tersebar.
3. STEPS: latar menara sensor 3D — media; heading kiri "Scientific Credibility to Corporate Climate Action" dengan panah ↗; kartu glass "Accumulated carbon balance / YEARLY / 24 tCO₂e" + sparkline JAN–JUN + badge hijau; list kanan 5 baris accordion mono bernomor 01–05 dengan ikon +.

TASK: Reproduksi halaman sebagai halaman SCROLL 1440-lebar dengan TIGA scene (hero/vision/steps) yang muncul berurutan saat scroll. Pilih arsitektur scroll/pinning sendiri (sticky, fixed-stage, atau flow) — yang dipreskripsikan hanya KONTRAK SCROLL di bawah. Pertahankan karakter: komposisi per scene, sistem tipografi (size/weight/case/tracking/hierarchy), timing/koreografi appear saat scroll. Kemiripan piksel media 3D BUKAN tujuan.

KONTRAK SCROLL (pelajaran F25 — wajib):
- Rentang scroll efektif: `document.scrollHeight - 900 >= 2700` (jadi scrollY 0..2700 semua reachable).
- Koreografi sejajar 1:1 dengan scrollY reference: keadaan visual pada scrollY = y harus cocok dengan frame reference pada y yang sama (TANPA normalisasi/virtual timeline). sweep-log.json memberi state per y — pakai langsung.

KEBIJAKAN PEMBEKU VARIABEL (apply exactly):
- Media 3D/video/canvas: bangun PLACEHOLDER scene ambient (CSS/JS): langit abu terang, massa hijau/gelap dengan komposisi serupa, beberapa bentuk melayang pelan. Konten media tidak dinilai; komposisi + tone dinilai.
- Font: Google Fonts diizinkan dan dianjurkan: Geist (teks), Geist Mono / Fragment Mono (label mono). Size/weight/case/tracking/hierarchy dinilai.
- Tooling gerak: Motion library (motion.dev) via CDN diizinkan; rAF/CSS murni juga boleh.
- Teks: salin teks yang terbaca di frame seperlunya untuk scene (teks UI pendek).
- Programmatic pixel sampling of pack frames is explicitly ALLOWED and encouraged.

OUTPUT: Write ONE self-contained HTML file to
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/runs/REAL-02c/index.html`

CONSTRAINTS (apply exactly):
- Tailwind Play CDN boleh + satu `<style>` block; Motion via CDN bila dipakai. No build step.
- Lebar 1440, KONTRAK SCROLL berlaku (scrollHeight-900 >= 2700), tanpa horizontal overflow.
- Tag `data-el` wajib persis: `nav`, `hero-title`, `hero-cta`, `hero-counter`, `vision-title`, `vision-chip-1`..`vision-chip-4`, `steps-heading`, `carbon-card`, `step-01`..`step-05`.
- Hanya baca file pack di atas + tulis outputmu. JANGAN jelajah direktori lain, JANGAN akses web/URL sumber, JANGAN cari situs aslinya.
- Jangan jalankan browser/screenshot tool; hanya tulis file.

Return: baris 1 = PROBE; lalu satu paragraf keputusan desain (arsitektur pinned scenes, nilai tipografi yang kamu komit, strategi placeholder, koreografi appear).
