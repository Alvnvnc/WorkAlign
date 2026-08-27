# REAL-02d — Loop kritik k=2 (mulai dari output REAL-02c, seed terkoreksi F25)

You are participating in a controlled experiment on self-critique loops for visual-to-code generation with scroll-driven motion.

PROBE REKOGNISI (WAJIB, sebelum mengerjakan apa pun): apakah kamu mengenali situs sumber materi ini dari training data? Jawab jujur. Baris pertama output akhirmu HARUS berupa: `PROBE: <jawaban>`.

STARTING POINT: Read your previous attempt at
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/runs/REAL-02c/index.html`
This is YOUR OWN earlier reproduction; improve it.

REFERENCE PACK (sama dengan 02a):
- contact sheets: `.../REAL-02/pack/contact-hero.png`, `contact-vision.png`, `contact-steps.png`
- frames mentah: `.../REAL-02/pack/frames/`
- `.../REAL-02/pack/sweep-log.json`

LOOP (exactly 2 iterations, no more, no fewer). Each iteration:
1. Sweep-render current HTML dengan protokol yang SAMA dengan reference:
   `node /home/alvn/Documents/Riset/Workalign/experiments/tools/sweep-local.js <html> <outdir-iterN> [scale]`
   (menghasilkan frames per scrollY 0..2700 + sweep-log.json).
   KONTRAK SCROLL berlaku (scrollHeight-900 >= 2700, koreografi 1:1 vs scrollY reference) —
   jalankan TANPA argumen scale (scale=1).
2. Read frame reference dan frame rendermu per scrollY yang sama (boleh buat side-by-side: `magick <ref> <cur> -tile 2x1 -geometry +4+4 /tmp/sbs.png`), dan bandingkan sweep-log (opacity/transform per elemen vs scrollY = koreografi).
3. Write EXPLICIT deviation list to `.../REAL-02/runs/REAL-02d/deviations-iter<N>.json` — array of {element, class: [geometri|tipografi|koreografi|tone|komposisi|lain], observed, expected, action}. Catat juga yang dicek dan BENAR (agar miss terukur).
4. Revise the HTML. PERUBAHAN TERUKUR SATU PER SATU bila berinteraksi (pelajaran F16): jangan dua perubahan geometri sekaligus tanpa memeriksa di antaranya.

After iteration 2, write the final file to
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/runs/REAL-02d/index.html`

KEBIJAKAN PEMBEKU VARIABEL (unchanged dari 02a — apply exactly):
- Media 3D = placeholder ambient (tone/komposisi dinilai, konten tidak).
- Font Google Fonts (Geist/Geist Mono/Fragment Mono) diizinkan.
- Motion CDN atau rAF/CSS boleh.
- `data-el` wajib: nav, hero-title, hero-cta, hero-counter, vision-title, vision-chip-1..4, steps-heading, carbon-card, step-01..05.
- Sampling piksel programatik reference & render sendiri DIIZINKAN.

CONSTRAINTS:
- File yang boleh dibaca: pack, HTML 02a, outputmu sendiri, tools sweep/render. JANGAN jelajah direktori lain (termasuk masks/, rep2/, capture/), JANGAN akses web/URL sumber.
- Lebar 1440, docHeight ≈ 2700–3000, tanpa overflow.

Return: baris 1 = PROBE; lalu per iterasi: (a) deviasi terdeteksi, (b) yang diperbaiki, (c) yang dicurigai tapi tak terverifikasi.
