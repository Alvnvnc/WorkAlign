# MOTION-01 — Protokol: Loop Kritik di Domain Lintasan

**Target:** `reference.html` — testbed sintetis dengan parameter gerak DIKETAHUI (drift otonom, kopling pointer, parallax scroll)
**Status:** INSTRUMEN TERBANGUN & TVALIDASI 6 Agustus 2026 ✅ — eksekusi run agent menunggu
**Prasyarat baca:** `experiments/FINDINGS.md` (F1–F15). Protokol ini generalisasi HERO-01L ke domain gerak.

---

## 1. Mengapa sintetis dulu

Alasan yang persis sama dengan HERO-01L tidak langsung ke REAL-01 (tertulis di `HERO-01L/experiment-config.json`): membawa loop yang belum tervalidasi ke target nyata mencampur "loop mujarab?" dengan "target sulit?". HERO-01L membuktikan loop di domain statis dengan ground truth penuh; MOTION-01 membuktikan loop di domain lintasan dengan ground truth penuh, SEBELUM REAL-01d menyentuh situs hidup di mana parameter hanya bisa diekstrak, bukan diketahui.

Tiga kelas gerak, masing-masing satu derajat kebebasan yang diuji:

| Kelas | Elemen | Parameter truth | Analogi di situs nyata |
|---|---|---|---|
| Drift otonom | drift-1..3 | amplitudo, periode, fase per sumbu | drift kolase gionatannese.com |
| Kopling pointer | pointer-1..2 | gain x/y relatif pusat viewport | respons hover/parallax 3D |
| Parallax scroll | scroll-slow, scroll-fast | rasio translate vs scrollY | scroll-driven motion |

Plus kontrol: static-1 (diam di dokumen), nav (fixed).

## 2. Ground truth beku & validasi instrumen

**Sumber kebenaran tunggal:** `window.__MOTION_TRUTH__` di `reference.html` — harness men-dump-nya saat capture (`motion-truth-dump.json`). Jangan menduplikasi angka truth ke tempat lain.

**Hasil validasi hari ini (2 rep independen, 60 pemeriksaan):**

| Besaran | Akurasi tracker vs truth |
|---|---|
| Amplitudo drift | ≤ 0,21 px |
| Periode drift | ≤ 200 ms (≤ 3,8%) |
| Gain pointer (elemen terkopling) | ≤ 0,0005 |
| Rasio parallax | ≤ 0,0004 |
| Klasifikasi statis vs bergerak | 100% benar |

**Noise floor lintasan (F9-nya motion), rep1 vs rep2, sesi yang sama:**

| Lapisan | Angka | Interpretasi |
|---|---|---|
| Diff piksel idle | maks 0,0047% | lantai raster |
| Diff piksel pointer/scroll/holdout | maks 0,05–0,07% | **didominasi jitter fase drift antar-rep**, bukan noise piksel |
| Jitter parameter: amplitudo | ≤ 0,09 px | stabil |
| Jitter parameter: periode | ≤ 125 ms | stabil |
| Jitter parameter: gain | ≤ 0,0016 | stabil |
| Jitter parameter: rasio | 0 | eksak |

**Konsekuensi desain (temuan instrumen):** diff piksel antar-lintasan punya lantai yang bergantung fase; **ruang parameter adalah lapisan pembanding yang stabil**. Kurva konvergensi diukur di ruang parameter; diff piksel per-frame termatch dilaporkan berdampingan terhadap noise floor sesi yang sama (ukur ulang tiap sesi, bukan pakai konstanta).

**Batas diskriminasi gain:** regresi gain pada osilator tak-berkopling menghasilkan korelasi spuria ≤ 0,017 di sampling ini; gain riil testbed 0,03–0,045. Klasifikasi "terkopling vs tidak" aman; angka gain di bawah 0,02 jangan dibaca sebagai kopling.

### Keterbatasan instrumen (diketahui, dicatat)

- Identitas track per fase, bukan lintas fase (untuk holdout, matching via anchor terdekat dalam fase).
- Tinta bersentuhan = satu komponen (teramati: border nav menyatu dengan scroll-slow saat keduanya di layar) — kelas keterbatasan yang sama dengan kluster kolase REAL-01 yang bertumpukan.
- Titik ter-clip (menyentuh tepi frame) dikeluarkan dari fit; track dengan <3 titik valid tidak difit (lebih baik tidak ada angka daripada angka sampah).
- Fase hanya 1 siklus-parsial per elemen (8 sampel idle ≈ 1–2 periode) — periode terukur baik, fase absolut tidak dibandingkan lintas rep (offset jam halaman).

## 3. Tangga kondisi

Pelajaran F9: sinyal kuat = kurva konvergensi dalam-run. Pelajaran F13: loop menutup yang terlihat, spec menutup yang laten — di domain motion, uji prediksi itu lewat **holdout** dan **benih rusak**.

### M1a — Loop saja, benih segar (Track-A style; 1 run + 2 iterasi)
Input: pack lintasan reference. Output awal: HTML+JS dari pack. Loop k=2 identik HERO-01L: harness capture lintasan output agent dengan skrip yang sama → agent menerima [pack reference | pack render sendiri | kode sendiri] → tulis `deviations.json` (kategori penyimpangan kini DINAMIS: amplitudo/periode/fase/gain/rasio/easing) → revisi. Pertanyaan: apakah konvergensi HERO-01L generalisasi ke lintasan?

### M1b — Loop saja, benih rusak sengaja (Track-B style; instrumen F2 untuk motion)
Benih = artefak dengan parameter salah yang DITULIS di run log sebelum loop (mis. periode drift-2 6800→4000, gain pointer-1 0,045→0,02, rasio scroll-fast −0,2→−0,05). Loop harus MENDETEKSI penyimpangan parameter dari perbandingan lintasan. Ini pengukuran terdeteksi-vs-terlewat (F2) pertama di domain dinamis.

### M1c — Spec + loop (uji komplementaritas F13)
SPEC-v4 = spec dengan field gerak: per elemen enumerasi eksplisit {jenis, amplitudo, periode, fase, gain, rasio} + confidence + basis pengukuran — diekstrak dari pack (fase ekstraksi terpisah, seperti R2). Generator menerima spec saja; lalu loop k=2. Prediksi F13: M1c ≥ M1a terutama pada parameter yang kurang-terconstraint oleh sampling.

### M1d — Spec saja (opsional, murah; melengkapi segitiga)
Tanpa loop. Jika F10 tetap berlaku di domain motion, M1d < M1a.

### Holdout — berlaku untuk SEMUA kondisi
Frame `holdout-pointer` dan `holdout-scroll` ditangkap tapi **tidak pernah diberikan ke agent**; hanya untuk penilaian. Ini operasionalisasi F13 di domain motion: loop-only bisa overfit ke keadaan yang di-sampling; spec yang benar memaksa generalisasi struktural. Metrik holdout: delta posisi per elemen per frame vs reference + pixel diff.

**Total: 4–5 invokasi agent** (kalibrasi model sudah dibayar oleh A0 HERO-01L).

## 4. Pack input agent & kontrol kontaminasi

Isi pack reference (per kondisi yang menerima pack):
- contact sheet per fase (montage frame, mis. `magick montage frames/idle-*.png -tile 4x2 -geometry 360x225+2+2 -background white contact-idle.png`) — hemat token;
- file frame mentah di direktori — sampling piksel programatik DIIZINKAN (standar sejak HERO-01b);
- `trajectory-log.json` (t, pointer, scrollY per frame).

Kontrol (warisan HERO-01L, wajib identik):
- Agent hanya membaca pack reference, pack render sendiri, kode sendiri.
- Dilarang: ground-truth/manifest/measurements/report/noise-floor, jelajah direktori, web.
- **Frame holdout dan file bernama holdout-* dilarang keras masuk pack.**
- Diff piksel pra-hitung TIDAK diberikan (memusnahkan pengukuran F2).
- Kolom `model` wajib di config/run log; semua perbandingan within-model (F14).

## 5. Metrik

| Metrik | Alat | Status |
|---|---|---|
| Kurva konvergensi parameter per iterasi (Δamp/Δperiod/Δgain/Δratio vs truth) | `track-clusters.js` pada lintasan output | utama |
| Diff piksel per frame termatch vs noise floor sesi | `trajectory-noise-floor.js` | utama |
| Terdeteksi vs terlewat (deviations.json vs parameter salah sebenarnya) | `score-detection.js` diperluas ke kelas dinamis, atau skor manual tercatat | instrumen F2 |
| Generalisasi holdout | delta posisi + pixel diff frame holdout | uji F13 |
| Validitas teknis | render + inspeksi | standar |

## 6. Kebijakan pembeku variabel

1. Output: satu file HTML self-contained dengan JS (animasi boleh rAF/CSS); Tailwind Play CDN boleh; font sistem; tanpa aset eksternal.
2. Konten teks TIDAK dinilai; yang dinilai: geometri tile + parameter gerak.
3. Tile boleh placeholder abu-abu meniru tone reference (kebijakan REAL-01 §3.1 diperluas ke gerak).
4. Tag `data-el` wajib: `nav`, `drift-1..3`, `pointer-1..2`, `static-1`, `scroll-slow`, `scroll-fast`.
5. Model: claude-opus-5. Kalibrasi lintas-model sudah selesai (A0 = 0,68%).

## 7. Artefak wajib per kondisi

`runs/<kondisi>/index.html` · `results/<kondisi>-iter<k>/` (frames + trajectory-log + motion-manifest) · `deviations.json` per iterasi · kurva konvergensi `results/<kondisi>-convergence.json` · run log · entri FINDINGS (F16+) · jurnal `halusinasi/8.md`.

## 8. Checklist sesi eksekusi

- [ ] Buat contact sheet reference (`magick montage` per fase) + pack; verifikasi manual: TIDAK ada file holdout-* di pack.
- [ ] M1a: run segar → loop k=2.
- [ ] M1b: konstruksi benih rusak (catat parameter yang dirusak SEBELUM loop).
- [ ] Tulis SPEC-v4 (fase ekstraksi dari pack).
- [ ] M1c (dan M1d jika budget ada).
- [ ] Skor semua kondisi: parameter + piksel + holdout; tulis FINDINGS + jurnal.
- [ ] Verdict sebelum REAL-01d: (a) loop konvergen di domain lintasan? (b) benih-rusak terdeteksi? (c) spec menambah generalisasi holdout?

## 9. Temuan instrumen saat pembangunan (6 Agustus 2026)

- **I1 — Lantai piksel lintasan didominasi offset fase drift antar-rep** (0,02–0,15% antar sesi; idle 0,005%), bukan noise raster. Ruang parameter adalah lapisan pembanding yang stabil. Sama karakternya dengan diff 0,24% antar-load REAL-01: itu fase, bukan noise.
- **I2 — Dua bug nyata ditemukan dan diperbaiki SELAMA validasi** (dispatch fase berdasarkan nama menimpa frame holdout ke file fase asli; holdout mewarisi scrollY=900 dari fase sebelumnya). Pola: instrumen divalidasi terhadap truth SEBELUM dipakai menilai agent — utang harness F15 dibayar di muka kali ini.
- **I3 — Gain spuria osilator ≤ 0,017** → batas diskriminasi kopling ≈ 0,02 pada sampling ini.
