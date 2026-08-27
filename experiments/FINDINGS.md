# FINDINGS — Pola lintas eksperimen

File ini menumpuk temuan dari setiap eksperimen. Satu entri per eksperimen, temuan diberi nomor global agar bisa dirujuk (F1, F2, ...).

> **Registri nomor: `FINDINGS-INDEX.md`.** Ambil nomor baru dari sana, bukan dari nomor terakhir yang terlihat di layar. **F10–F18 terpakai dua kali** (REAL-01 vs HERO-01L vs MOTION-01) — kutipan telanjang ke rentang itu ambigu dan dibaca lewat sufiks -R / -L / -M di registri. Registri juga memuat status tiap temuan (berdiri / direvisi / ditarik / ditolak).
>
> **Protokol loop: `LOOP-PROTOCOL.md`** — kriteria berhenti tiga gerbang (fidelity / mekanisme / nilai tak teramati) yang menggantikan aturan informal "loop k=2 default".

---

## HERO-01 — Diagnostic pilot (6 Agustus 2026)

**Setup:** hero SaaS terpusat sintetis (1440×720, font sistem, 7 elemen), ground truth terukur penuh. Model: claude-fable-5, subagent konteks segar per run, input terkontrol. Renderer: Chrome headless via Playwright. Detail: `HERO-01/experiment-config.json`.

### Hasil ringkas

| Kondisi | Input | Elemen | Teks | Style | Geometri (mean/max px) | Diff piksel (fuzz 5%) |
|---|---|---|---|---|---|---|
| D0 direct | screenshot → kode | 7/7 | 7/7 | 71% | 4,5 / 42 | **2,34%** |
| D1 pipeline | screenshot → spec R2 → kode | 7/7 | 7/7 | 83% | 4,1 / 30 | **2,29%** |
| D2 oracle | manifest ground-truth → kode | 7/7 | 7/7 | 98% | 0,2 / 4 | **0,04%** |

R2 (ekstraksi saja): teks 7/7 sempurna, warna semua hex persis, font size 5/5 persis; 2 font weight salah; spacing vertikal salah sistematis +5..+17px. Detail: `HERO-01/results/R2-extraction-report.md`.

### Temuan

**F1 — Generasi bukan bottleneck; pembacaan visual-lah bottleneck-nya.**
Dengan spec lengkap dan benar (D2), model mereproduksi hampir pixel-perfect (0,04% diff, geometri meleset rata-rata 0,2px). Kegagalan "hasil tidak selaras dengan reference" pada alur screenshot-langsung TIDAK disebabkan ketidakmampuan menulis CSS.

**F2 — Kesalahan ekstraksi terbagi dua kelas dengan nasib berbeda: terdeteksi vs tak terdeteksi.**
Spec R2 mengandung (a) inkonsistensi internal (gap glyph-box vs tinggi padding+border yang kontradiktif) dan (b) nilai salah-tapi-konsisten (weight 800 vs 700). Generator D1 *mendeteksi dan memperbaiki sendiri* kelas (a) — margin spacing dikompensasi hingga delta y ≤ 5px — tapi kelas (b) lolos utuh sampai render. Implikasi: kualitas pipeline dibatasi bukan oleh total error ekstraksi, melainkan oleh error yang **tidak bisa diverifikasi tanpa melihat sumber**. Loop verifikasi visual (render → bandingkan → revisi) menyerang persis kelas ini.

**F3 — Kesalahan spacing ekstraksi bersifat sistematis: semantik glyph-box vs layout-box.**
R2 mengukur jarak antar tepi-tinta piksel; CSS bekerja dengan layout box (line-height membawa ruang ekstra). Semua gap terekstraksi melebih-lebihkan 5–17px dengan pola yang bisa diprediksi dari metrik font. Counter-move yang bisa diuji: format spec yang mewajibkan deklarasi semantik geometri (layout-box) + instruksi konversi, atau ekstraktor yang mengukur layout box langsung dari DOM bila tersedia.

**F4 — Properti piksel tertentu terikat (entangled) dan tak terestimasi independen.**
R2 melaporkan font-size × font-weight saling terikat (64/800 vs 70/700 sama-sama cocok dengan cap-height); memilih salah satu = tebakan. Pola serupa di D0: 68px vs 64px (mengira line-height = font-size). Kandidat solusi: kalibrasi terhadap skala standar (Tailwind/type scale umum) sebagai prior — "64px weight 700" jauh lebih umum di desain nyata daripada "64px weight 800".

**F5 — Pada kasus sederhana, spec perantara belum menang atas alur langsung (2,29% vs 2,34%) — tapi struktur errornya lebih baik.**
Error D0 tersebar acak (ukuran, radius, warna, intensitas gradient); error D1 terkonsentrasi pada warisan ekstraksi yang bisa ditarget. Hipotesis untuk eksperimen berikutnya: keunggulan spec baru muncul (a) saat kompleksitas naik (multi-section, konsistensi antar-komponen), atau (b) saat spec diverifikasi/dikoreksi manusia sebelum generasi — skenario yang persis cocok dengan alur kolaborasi WorkAlign.

### Katalog kegagalan (berjalan)

| Kategori | Contoh di HERO-01 | Counter-move kandidat |
|---|---|---|
| estimasi-piksel (last-mile) | D0: 68px vs 64px; radius 8 vs 10; gradient 0,13 vs 0,09; slate-500 vs slate-600 | Loop render-bandingkan-revisi; prior skala standar |
| semantik-spec | R2: gap glyph-box +5..+17px | Deklarasi semantik geometri di format spec (F3) |
| estimasi-terikat | R2: size×weight entangled → 800 | Prior skala standar; multi-hipotesis + verifikasi render (F4) |
| propagasi-tak-terdeteksi | D1: weight 800/600 lolos ke render | Verifikasi visual pasca-generasi terhadap sumber (F2) |
| spec-dilanggar | (tidak terjadi — D2 98% patuh) | — |

### Catatan harness (perbaikan alat)

- `compare.js` mengukur computed style pada elemen ber-`data-el`; jika agent menata style di span dalam, elemen luar terbaca default (mis. eyebrow `color: black`, `fontSize: 16px` di D0/D1 padahal visual benar). Sebagian angka style accuracy D0/D1 adalah artefak kedalaman tagging → **diff piksel adalah arbiter paling objektif**. TODO: ukur style efektif dari text node terdalam.
- Semua run patuh protokol: Tailwind CDN, font sistem, tanpa aset eksternal, tanpa overflow, 9 tag `data-el` lengkap.
- R2 berinisiatif melakukan sampling piksel programatik (tidak diinstruksikan) — pertimbangkan menstandarkan: izinkan atau larang secara eksplisit di protokol berikutnya, karena ini mengubah karakter "pembacaan visual" menjadi "pengukuran instrumen".

### Berikutnya

1. **HERO-01b:** ulangi R2 dengan format spec ber-semantik layout-box + prior skala standar; ukur apakah D1 baru mengalahkan D0. → **SELESAI, lihat bawah.**
2. **Loop kritik:** beri D0 kesempatan render-bandingkan-revisi (k iterasi); ukur konvergensi ke reference — menyerang kategori `estimasi-piksel` dan `propagasi-tak-terdeteksi`.
3. **HERO-02:** split layout tanpa gambar; mulai menguji konsistensi antar-elemen yang lebih kaya.

---

## HERO-01b — Layout-box spec semantics + prior skala standar (6 Agustus 2026)

**Setup:** reference beku identik (sha256 terverifikasi), model sama (claude-fable-5, headless `claude -p`, konteks segar). Intervensi: format spec R2b mewajibkan konversi ink→layout-box (half-leading), grid 4px, prior weight umum, dan confidence/priorUsed per elemen; sampling piksel programatik kini diizinkan eksplisit. Prompt generator D1b **identik** dengan D1 (intervensi terisolasi di format spec). D0b dijalankan ulang sebagai kontrol berpasangan. Detail: `HERO-01b/experiment-config.json`.

### Hasil ringkas

| Kondisi | Input | Elemen | Teks | Style | Geometri (mean/max px) | Diff piksel (fuzz 5%) |
|---|---|---|---|---|---|---|
| D0b direct (kontrol baru) | screenshot → kode | 7/7 | 7/7 | 76% | 3,0 / 42 | **3,12%** |
| D1b pipeline | screenshot → spec R2b → kode | 7/7 | 7/7 | 86% | 17,5 / 73 | **4,40%** |

Ekstraksi R2b vs ground truth: spacing mean |error| **9px → 3px** (2 dari 4 gap persis), font weight **semua benar** (vs 2 salah di R2), font size & warna tetap sempurna — tapi letterSpacing hilang dan container width turun 768→672. Detail: `HERO-01b/results/R2b-extraction-report.md`.

**Hipotesis (D1 mengalahkan D0) DITOLAK pada iterasi ini** — D1b justru kondisi terburuk. Tapi kegagalan ini informatif: bukan error lama yang kembali, melainkan error baru dengan mekanisme baru (F7/F8).

### Temuan

**F6 — Counter-move F3/F4 bekerja pada targetnya.** Format layout-box + prior memang memperbaiki persis dua kelas error yang ditarget: spacing sistematis (+5..+17px → 0/0/+8/−4) dan weight entangled (800→700 benar, dengan bukti stem 0.14em). Ekstraksi R2b secara keseluruhan lebih akurat daripada R2. Perbaikan ekstraksi saja ternyata **tidak cukup** untuk memperbaiki pipeline — lihat F8.

**F7 — Intervensi format memindahkan error ke properti yang tidak disebut skema.** Skema R2b mewajibkan fontSize/weight/lineHeight tapi tidak menyebut letterSpacing; R2 (lama) melaporkannya sukarela, R2b tidak. Aturan praktis: *apa yang tidak diminta, tidak diberikan* — skema ekstraksi harus mengenumerasi eksplisit semua properti yang memengaruhi geometri, termasuk letterSpacing.

**F8 — Kerapuhan regime-flip: satu properti hilang bisa membalik rezim wrap dan berkaskade.** Kombinasi letterSpacing hilang + container 672px (vs 768 asli) membuat baris-2 heading melebihi lebar → wrap jadi 3 baris → tinggi +68px → semua elemen di bawah bergeser +73px → diff 4,40%. Pipeline spec→kode gagal secara **tebing (cliff), bukan gradasi**, pada properti pengatur wrap (maxWidth, letterSpacing, fontSize, container width). Ini kandidat target utama loop render-bandingkan-revisi: jumlah baris adalah fakta yang langsung terlihat saat render.

**F9 — Varian run-tunggal pada kondisi kontrol ≈ 0,8 poin persentase.** D0b (prompt identik D0, reference beku, model sama) mendapat 3,12% vs D0 dulu 2,34%. Implikasi ganda: (a) regresi D1b (4,40%) nyata di atas noise; (b) verdict HERO-01 "D1 ≈ D0" (2,29 vs 2,34) ternyata **di dalam noise** — perbandingan selisih kecil wajib replikasi n≥3 per kondisi.

### Katalog kegagalan (tambahan HERO-01b)

| Kategori | Contoh di HERO-01b | Counter-move kandidat |
|---|---|---|
| gap-skema | R2b: letterSpacing tak dilaporkan karena tak diminta | Enumerasi eksplisit properti regime di skema spec (F7) |
| regime-flip kaskade | D1b: heading wrap 3 baris, +73px ke semua elemen bawah | Spec mencatat lebar-ink + tracking; verifikasi jumlah baris via render (F8); loop kritik |
| varian-run | D0b 3,12% vs D0 2,34% prompt identik | Replikasi n≥3 per kondisi untuk klaim selisih kecil (F9) |

### Catatan harness

- Artefak tagging compare.js terulang (eyebrow terbaca weight 400/color black karena style di span dalam) — TODO lama masih berlaku: ukur dari text node terdalam.
- Agent R2b kembali menunjukkan perilaku expert-like tanpa disuruh: koreksi descender pada formula half-leading, tie-break grid berbasis koherensi global (memilih 24px agar blok tersentralkan di y=360), forensik cap/ascender/x-height. Data untuk tesis "agent berpikir seperti expert".

### Berikutnya

1. **Loop kritik** (prioritas naik — F8 memberinya target konkret): render → bandingkan → revisi untuk D0b/D1b; cek apakah kaskade wrap terdeteksi dan terkoreksi dalam 1–2 iterasi. → **TERUJI di REAL-01b, lihat bawah.**
2. **HERO-01c:** perbaikan skema (letterSpacing + semantik container width eksplisit) + replikasi n≥3 untuk D0/D1 — uji bersih apakah spec layout-box memenangkan pipeline setelah F7 ditutup.
3. **HERO-02:** split layout tanpa gambar.

---

## REAL-01 — Target nyata pertama: loop kritik vs pipeline SPEC-v3 (6 Agustus 2026)

**Setup:** gionatannese.com beku (1440×900, kolase ±18 thumbnail, nav mikro). Model berganti ke **claude-opus-5**; kalibrasi HERO-01 D0 = **2,53%** (dalam rentang kontrol Fable 2,34/3,12 ⇒ setara). Kondisi: a=baseline direct, b=loop kritik k=2 (prioritas), c=pipeline SPEC-v3 (ekstraksi+generasi). Placeholder netral untuk aset, font sistem, statis murni, probe rekognisi wajib. Detail: `REAL-01/protocol.md`, `REAL-01/results/REAL-01-summary.md`.

### Hasil ringkas

| Kondisi | Diff piksel | Kolase | Nav |
|---|---|---|---|
| a baseline | 0,66% | 15/15, dAR 0,00 | offset 1px kecil |
| b loop k=2 | **0,55%** | 15/15 | fix landed |
| c pipeline v3 | 0,65% | 15/15 | **dot y44 vs 28**, pill y18 |

Probe rekognisi: "samar"/"tidak kenal" — genre dikenali, sumber tidak; kontaminasi terukur = nol.

**Verdict: loop kritik mengalahkan pipeline di target nyata** (0,55 vs 0,65), dan mengalahkan baseline. Pipeline SPEC-v3 ≈ baseline: F8 tertutup (nowrap + cek rezim wrap, tanpa kaskade) tapi miss diskrit nav bertahan.

### Temuan

**F10-R — Loop kritik adalah mikroskop, bukan hanya korektor: konvergensi monoton menemukan struktur yang tak terlihat iterasi sebelumnya.** Iterasi 2 REAL-01b menemukan grid quarter-pixel sumber (62 tepi pada kelipatan 0,25px, kesepakatan scanline 100%) yang TIDAK terlihat oleh check bbox integer iterasi 1 — check yang sama yang sebelumnya menyatakan geometri "eksak". Kurva konvergensi mean|ΔL| 1,907→1,644→1,582 (edge-band −32%) adalah sinyal kuat tahan-varian yang diprediksi F9.

**F11-R — Di target nyata, loop > pipeline ≈ baseline; SPEC-v3 menutup F8 tapi tidak menutup kelas "salah-tapi-konsisten" pada nav chrome.** Generator c patuh spec dan melakukan cek rezim wrap (tak ada kaskade), tapi spec-nya sendiri membawa nav-dot 16px terlalu rendah — error yang langsung terlihat sekali render. Pipeline tetap dibatasi oleh apa yang tak terverifikasi tanpa render (F2), kini pada level detail chrome.

**F12-R — Parameter terkopel: klaim "eksak" bersyarat pada geometri terkini.** Tone 01b iter-1 dinyatakan eksak (Δ=0 L), lalu fix geometri quarter-pixel mengubah footprint → 9 dari 18 fill harus re-fit. Aturan: setelah setiap perubahan geometri, semua fit berbasis rata-rata spasial wajib diulang; optimisasi parameter kopel tidak boleh parsial.

**F13-R — Probe rekognisi murah dan informatif; jadikan standar permanen.** Dua model menjawab jujur dan bernuansa (kenal genre, bukan sumber). Tanpa probe, "model mengenali situs publik" adalah ancaman validity yang tak terukur; dengan probe, ia menjadi satu baris data per run.

### Addendum REAL-01cl — loop dari output pipeline (1 invokasi tambahan)

Kondisi tambahan: loop k=2 dimulai dari `runs/REAL-01c/index.html`. Hasil **0,45%** — terbaik dari semua kondisi (a 0,66 / b 0,55 / c 0,65).

**F14-R — Loop menghapus starting condition: peringkat kolaps menjadi "dengan-loop > tanpa-loop".** c+loop (0,45%) mengalahkan a+loop (0,55%) dan keduanya mengalahkan semua kondisi tanpa-loop. Spec pipeline tidak merugikan bila diikuti loop (error chrome-nya langsung tertangkap iter-1), dan loop dari starting point yang lebih buruk justru menjelajah lebih dalam (kebijakan tone multi-skala, lihat F15-R). Implikasi desain sistem: investasi terbesar sebaiknya pada loop, bukan pada mutu ekstraksi awal.

**F15-R — Saat metrik ambigu di bawah kebijakan pembeku, prosedur yang benar adalah minimisasi regret multi-skala, bukan satu angka.** Agent 01cl menemukan bahwa mean vs median luminance placeholder masing-masing menang di skala blur berbeda (tajam vs "juling"), lalu menyapu α mean/median terhadap regret terjumlah di σ0/4/8/16 dan memilih α=0,40. Ini generalisasi dari pelajaran F12-R: pilih parameter terhadap *himpunan* pembacaan, bukan pembacaan tunggal.

**F16-R — Nilai k≥2 bukan hanya perbaikan tapi penangkap regresi: loop 1-iterasi akan mengirim bug.** Iter-1 01cl membuat dua perubahan berinteraksi (align-items + top) → superskrip jatuh jadi subskrip; iter-2 menangkapnya via zoom 6× dan menamai penyebabnya ("dua perubahan dalam satu iterasi tanpa mengukur di antaranya"). Regresi buatan-loop adalah kelas error baru yang hanya ada karena loop — dan hanya tertangkap karena k≥2.

### Addendum 2 — Replikasi REAL-01a (n=3) + HERO-01loop (loop pada target sintetis)

Replikasi direct REAL-01a: r2 = 0,70%, r3 = 0,57% (ditambah a = 0,66%). HERO-01loop: loop k=2 dimulai dari CAL-D0 (2,53%) pada reference sintetis HERO-01.

**F17-R — Pita noise direct di target nyata sempit (0,57–0,70%, n=3); loop di luar pita, pipeline di dalam pita.** Verdict REAL-01 kini terbaca statistik: b (0,55) dan cl (0,45) di bawah seluruh pita → keunggulan loop nyata meski run-tunggal; c (0,65) di dalam pita → pipeline ≈ direct kokoh. Varian direct REAL jauh lebih kecil daripada varian HERO (±0,8pp, F9) — lantai error content-vs-placeholder mendominasi dan menstabilkan metrik.

**F18-R — Loop menggantikan oracle: 2,53% → 0,00% (fuzz 5%) tanpa ground truth; residu = noise kuantisasi 8-bit.** Pada target sintetis loop k=2 menyamai kualitas oracle D2 (0,04%): MAE 5,424 → 0,00589 → 0,00047, dan agent **berhenti sengaja** di lantai noise 1-LSB ("further tuning would be fitting to rounding noise") — keputusan anti-overfitting yang expert-like. Gabungan F14-R+F18-R: loop adalah bahan aktif lintas domain; bottleneck pembacaan (F1) diatasi dengan membaca ulang render sendiri terhadap reference. Implikasi sistem: pipeline terbaik = direct (atau spec kasar) + loop k≥2; mutu ekstraksi awal hampir tak relevan lagi.

### Katalog kegagalan (tambahan REAL-01)

| Kategori | Contoh | Counter-move kandidat |
|---|---|---|
| nav-chrome di spec | 01c: dot y44 vs 28 | Spec wajib box eksplisit untuk chrome + verifikasi render (F11-R) |
| parameter terkopel | tone "eksak" iter-1 invalid pasca-fix geometri | Re-fit joint setelah tiap perubahan geometri (F12-R) |
| estimator-sendiri | subpx.js/subpx2.js salah sebelum subpx3 (diakui agent) | Cross-check via dump piksel mentah; standar metode loop |
| regresi-interaksi | 01cl iter-1: dua fix berinteraksi → sup jadi subskrip | Satu perubahan terukur per iterasi; k≥2 wajib (F16-R) |

### Catatan harness

- `collage-score.js` baru (tools/): matching pusat terdekat vs manifest; 15/15 di semua kondisi. Manifest v2 (split manual item-01) tervalidasi silang: pengukuran independen agent (quarter-pixel) dalam ±1px dari v2.
- Timeout klien `claude -p` 15 menit memutus loop pertama; sesi daemon dilanjutkan via `--resume` — loop tetap satu invokasi. Sesi loop berikutnya beri timeout ≥30 menit.
- Rubrik karakter: penilaian Claude non-buta disclosed di summary; sheet buta Alvn + pemetaan tersegel di `results/rubrik/`.

### Berikutnya

1. **HERO-01c** (replikasi n≥3 + skema lengkap) bila klaim selisih kecil antar kondisi dibutuhkan lagi.
2. **REAL-01d motion** saat a–c dianggap stabil.
3. **HERO-02** split layout.
4. Loop kritik sebagai komponen tetap: jadikan k=2 default untuk semua kondisi generasi ke depan.

---

## HERO-01L — Loop kritik sebagai counter-move level sistem (6 Agustus 2026)

**Setup:** reference beku identik (sha256 sama dengan HERO-01/01b). **Model berganti: claude-opus-5** (keputusan biaya Alvn), subagent dipin `model:'opus'`, konteks segar per iterasi. Loop: harness render → agent menerima [reference, render sendiri, kode sendiri] → **wajib menulis `deviations.json` sebelum menyunting** → revisi → harness render ulang. Agent dilarang membaca ground-truth/manifest/measurements/report, dilarang menjelajah direktori dan web; sampling piksel programatik diizinkan; **diff piksel pra-hitung sengaja TIDAK diberikan** (memberikannya akan memusnahkan pengukuran F2 yang justru jadi tujuan eksperimen). Detail: `HERO-01L/experiment-config.json`.

Dua jalur:
- **Track A (perbaiki):** benih A0 = run direct segar oleh model baru (prompt D0 arsip, verbatim kecuali path). Merangkap **kalibrasi model** protokol §4.
- **Track B (selamatkan):** benih B0 = artefak D1b HERO-01b apa adanya (4,40%, heading wrap 3 baris, kaskade +73px). Caveat: benih dibuat Fable, dikritik Opus 5 — ini menguji loop sebagai mekanisme perbaikan, bukan pipeline end-to-end satu model.

### Hasil — kurva konvergensi (AE toleransi-nol, dari 1.036.800 px)

| Iterasi | Track A | Track B |
|---|---|---|
| 0 (benih) | 7.266 px — **0,70%** | 45.934 px — **4,43%** |
| 1 | 214 px — **0,021%** | 193 px — **0,019%** |
| 2 | **7,07 px — 0,0007%** | **7,07 px — 0,0007%** |

Pada ambang fuzz 5% yang dipakai di seluruh studi: A 0,68% → 0 → 0; B 4,40% → 0,0008% → 0. Sebagai pembanding, run oracle terbaik sebelumnya (D2, spec ground-truth) = 439 px.

### Temuan

**F10-L — Loop kritik adalah intervensi terkuat yang diuji sejauh ini, selisihnya orde besaran.** Track B mengubah artefak terburuk dalam studi (4,43%) menjadi yang terbaik (0,0007%) dalam dua iterasi — melampaui run oracle yang diberi spec ground-truth. Ini menjawab F1/F6: yang kurang selama ini bukan kualitas spec, melainkan **umpan balik**. Perbaikan komponen (ekstraksi) gagal menular ke sistem; menutup loop di level sistem berhasil.

**F11-L — Loop punya titik tetap yang berimpit dengan ground truth (attractor).** A2 dan B2 **pixel-identik satu sama lain** (0 px beda) dan sampai pada aturan CSS yang sama: `radial-gradient(ellipse 540px 300px at 50% 0, rgba(99,102,241,0.09) 0%, ...)`. Dua titik awal yang sangat berbeda (run segar vs artefak rusak) bertemu di satu keadaan. Ini bukti jauh lebih kuat daripada sekadar "membaik": loop bersifat konvergen, bukan hanya monoton — dan kuat terhadap keberatan varian F9, karena kurva terjadi *di dalam* run dengan benih yang sama.

**F12-L — Tidak ada over-correction; penolakan terkalibrasi muncul spontan.** Kedua iterasi-2 membaik (214→7, 193→7); tak satu pun memperkenalkan regresi meski diberi izin eksplisit menjawab "tidak ada penyimpangan". Agent secara sadar **menolak** memperbaiki hal yang tak substansial dan menyatakan alasannya: jitter antialiasing ("posisi glyph sama, noise rasterizer"), dan selisih extent glow yang ternyata pembulatan alpha ≤1/255 ("memperbaikinya akan jadi tebak-tebakan"). Kekhawatiran bahwa loop akan mengarang temuan demi terlihat teliti tidak terbukti pada k=2.

**F13-L — Loop berbasis render buta terhadap penyimpangan tanpa jejak piksel — dan justru itu bibit kegagalan F8.** `max-width` deskripsi 640px (warisan spec R2b) vs 620px asli **bertahan melewati seluruh iterasi Track B**. Diverifikasi mekanis dengan `tools/visibility.js` (crop region elemen lalu diff): **0 piksel**, karena pada panjang teks ini pembungkusan kebetulan sama. Properti laten seperti inilah yang membalik rezim wrap saat konten berubah (F8). **Konsekuensi arah riset: loop dan spec komplementer, bukan bersaing** — loop menutup yang terlihat, spec menutup yang laten. Pertanyaan D0-vs-D1 yang menggantung sejak HERO-01 terjawab: keduanya, bukan salah satu.

**F14-L — Pergantian model menggeser lantai kemampuan secara material; angka lintas-model tidak sebanding.** A0 (prompt D0 identik) = 0,68% vs Fable D0 2,34% / D0b 3,12% — 3–4,5× lebih akurat, jauh di luar noise ±0,8pp (F9). F1 tetap berlaku secara arah tapi magnitudonya bergantung model (Fable D2-oracle 0,04% masih jauh di bawah Opus 5 A0 0,68%). **Semua perbandingan wajib within-model**; kolom model di setiap config bukan formalitas.

**F15-L — Utang metrik harness kini terkuantifikasi dan material.** Pada A1/A2/B2 metrik elemen melaporkan style accuracy 93% dan geometri max-delta 20px, padahal render pixel-exact. Seluruh sisa "penyimpangan" diverifikasi INVISIBLE (0 px di region elemennya). Metrik per-elemen **melebih-lebihkan error secara sistematis**; pasangan yang bisa dipercaya adalah **diff piksel + klasifikasi visibilitas**. Angka style-accuracy di semua entri sebelumnya harus dibaca dengan diskon ini.

### Pemulihan nilai eksak dari piksel (data tesis "expert")

Agent memulihkan nilai yang ditulis di sumber — yang tidak pernah dilihatnya — murni dari piksel:
- **`rgba(99, 102, 241, 0.09)` persis karakter-per-karakter**, lewat rasio defisit kanal (R/G = 1,0196 vs 156/153 eksak; alpha 0,0900 dari ketiga kanal secara independen), sekaligus menolak tebakan opaknya sendiri `#f1f1fd` karena defisit R dan G-nya sama besar → hue salah.
- **`border-radius: 10px`** lewat integrasi luas sudut yang tak tertutup, dikoreksi terhadap bias +0,68px pengukur.
- Nuansa jujur: fit Rx (540px) ≠ sumber (52% = 748,8px), tapi sumber punya color stop di 72% sehingga extent terlihat = 0,72 × 748,8 ≈ 539px. Ini **reparameterisasi ekuivalen secara visual**, bukan kesalahan — dan sekaligus pengingat bahwa loop mengoptimalkan penampakan, bukan identitas sumber.

Metodologi yang muncul tanpa diminta (lanjutan pola R2/R2b): agent **mengkalibrasi estimatornya sendiri** dengan menjalankan fit yang sama pada render-nya sendiri yang parameternya diketahui, lalu melaporkan noise floor pembanding; memisahkan letter-spacing dari font-size dengan menunjukkan lebar tinta per-glyph konstan sementara tepi kiri bergeser linear; memindahkan 1px dari bawah ke atas heading agar total 44px tetap sehingga pemusatan vertikal tidak ikut bergeser.

### Katalog kegagalan (tambahan HERO-01L)

| Kategori | Contoh | Counter-move |
|---|---|---|
| laten-tanpa-jejak-visual | `max-width` 640 vs 620 bertahan melewati semua iterasi loop | Spec/pipeline sebagai pelengkap loop (F13-L); enumerasi properti regime |
| ketidaksebandingan lintas-model | A0 0,68% vs D0 2,34% prompt identik | Kalibrasi wajib tiap ganti model (F14-L) |
| metrik-melebih-lebihkan | style 93% & geo 20px saat render pixel-exact | `tools/visibility.js` sebagai penyaring wajib (F15-L) |

### Catatan harness

- Alat baru: `tools/score-detection.js` (instrumen F2: terdeteksi vs terlewat vs klaim tak terverifikasi) dan `tools/visibility.js` (klasifikasi mekanis apakah penyimpangan punya jejak piksel).
- **Transparansi metodologis:** matcher `score-detection.js` diperbaiki *setelah* melihat output B1 — dua bug nyata (field elemen berisi banyak elemen "primary-cta, secondary-cta"; klaim wrap tidak dikreditkan atas kaskade-y elemen di bawahnya). Skor naif tetap dilaporkan berdampingan (`naiveRecall`). B1: recall 0,31 → 0,69 setelah perbaikan; dari 5 sisa yang terlewat, 3 artefak harness dan 2 adalah satu penyimpangan laten yang sama (F13-L). Dibaca terhadap penyimpangan yang punya jejak visual: **semua tertangkap**.
- Keterbatasan `score-detection.js`: klaim yang menyasar `section`/gradient tidak punya kanal `data-el` sehingga terhitung "unverified" (A2: 5 klaim, 5 unverified, padahal semuanya benar dan menurunkan diff 214→7). Recall hanya bermakna untuk penyimpangan tingkat elemen.

### Berikutnya

1. **REAL-01** (protokol sudah siap di `REAL-01/protocol.md`): kalibrasi sudah selesai lewat A0 → langsung REAL-01a/b/c. Loop kini terbukti di testbed terkontrol; bawa ke target nyata di mana reproduksi eksak mustahil dan yang diuji adalah karakter, bukan piksel.
2. **Uji F13-L secara langsung:** ubah teks pada artefak hasil-loop (yang `max-width`-nya masih 640) dan lihat apakah rezim wrap benar-benar terbalik — konfirmasi bahwa penyimpangan laten adalah bahaya nyata, bukan kekhawatiran teoretis.
3. **HERO-01c** turun prioritas: pertanyaan "spec vs direct" sudah direframe oleh F13-L menjadi "spec **dan** loop".
4. Bayar utang harness: ukur style dari text node terdalam (F15-L menunjukkan biayanya kini nyata).

---

## MOTION-01 — Loop Kritik di Domain Lintasan (6 Agustus 2026)

**Setup:** testbed sintetis `reference.html` dengan parameter beku (`window.__MOTION_TRUTH__`). Model: `claude-opus-5`. Probe skrip: settle → idle (8 frame) → grid pointer (9 titik) → sweep scroll (5 posisi) → holdout-pointer (4 titik) + holdout-scroll (2 posisi). Evaluasi di ruang parameter (`track-clusters.js`) dan diff piksel per-frame termatch (`trajectory-noise-floor.js`) terhadap noise floor rep-sesi yang sama (idle 0,0047%, pointer 0,0563%, scroll 0,0725%). Detail: `MOTION-01/protocol.md` dan `experiment-config.json`.

> ⚠️ **ENTRI INI DIKOREKSI SETELAH AUDIT (6 Agustus 2026).** Tabel hasil versi pertama melaporkan `0,0017%` untuk semua nilai akhir dan `0,0000%` untuk semua holdout. **Kedua angka itu tidak ada di artefak pengukuran mana pun** dan telah diganti dengan nilai terukur di bawah. Rincian audit ada di bagian "Audit artefak" di akhir entri ini. F16-M dan F17-M selamat (dengan koreksi penyebut); **F18-M ditarik dan diganti**.

### Hasil — nilai terukur dari artefak (diff piksel mean, %)

**Noise floor (`capture/noise-floor.json`, rep1 vs rep2 dari kode yang IDENTIK)** — batas bawah yang dapat dicapai alat ukur ini:

| Fase | mean | p95 |
|---|---|---|
| overall | **0,0206%** | 0,0642% |
| idle | 0,0013% | 0,0047% |
| pointer | 0,0241% | 0,0563% |
| scroll | 0,0214% | 0,0725% |
| holdout-pointer | **0,0447%** | 0,0497% |
| holdout-scroll | **0,0321%** | 0,0642% |

**Pengukuran sesi eksperimen** (dari `results/*-diff.json`; holdout diambil dari artefak final tiap kondisi):

| Kondisi | Input | Iter 0 (benih) | Iter 1 | Holdout-ptr | Holdout-scr | Recall parameter |
|---|---|---|---|---|---|---|
| M1a (fresh seed) | contact sheet + log → loop | 0,3178% | **0,0024%** | 0,0033% | 0,0042% | N/A (fresh) |
| M1b (broken seed) | benih 5 parameter rusak → loop | 0,3765% | **0,0162%** | 0,0417% | 0,0298% | **5/5 (100%)** |
| M1c (spec + loop) | SPEC-v4 → generator + loop | **0,0703%** | *tidak ada artefak* | 0,1557% | 0,1006% | N/A |
| M1d (spec only) | SPEC-v4 → generator saja | **0,0133%** | N/A | 0,0459% | 0,0336% | N/A |

**Audit ulang independen** (sesi capture baru atas artefak final `runs/<c>/index.html`, dibandingkan ke `capture/rep1` yang sama):

| Kondisi | overall | vs floor (0,0206%) | Holdout-ptr | vs floor (0,0447%) | Holdout-scr |
|---|---|---|---|---|---|
| M1a | **0,0097%** | di bawah | 0,0060% | di bawah | 0,0024% |
| M1b | **0,0457%** | ~2,2× di atas | 0,0961% | ~2,2× di atas | 0,0622% |
| M1c | **0,0476%** | ~2,3× di atas | 0,0976% | ~2,2× di atas | 0,0631% |
| M1d | **0,0052%** | di bawah | 0,0140% | di bawah | 0,0106% |

### Temuan

**F16-M — Konvergensi loop kritik memang generalisasi ke domain lintasan dinamis (SELAMAT, angka dikoreksi).**
M1a menurunkan diff piksel mean dari **0,3178% ke 0,0024%** dalam 1 iterasi — faktor ~132×, dan hasil akhirnya **di bawah noise floor 0,0206%**, artinya tak terbedakan dari reproduksi sempurna oleh alat ukur ini. Audit ulang independen mengonfirmasi (0,0097%, juga di bawah floor). Parameter delta jatuh ke 0 atau di bawah jitter. Sinyal dari contact sheet + trajectory-log memadai bagi agent untuk mengoreksi persamaan gerak rAF/CSS. Klaim ini berdiri di atas dua pengukuran independen.

**F17-M — Deteksi parameter gerak yang salah: 5/5, bukan 4/4 (SELAMAT, penyebut dikoreksi).**
`M1b-seed-params.json` mencatat **5** kerusakan sengaja, bukan 4: `drift-1.ampX` (12→25), `drift-2.periodY` (5300→3500), `pointer-1.gainX` (0,045→0,015), `pointer-1.gainY` (0,045→0,015), `scroll-fast.ratioY` (−0,20→−0,05). Versi pertama menggabungkan gainX+gainY menjadi satu dan melaporkan penyebut 4. `results/M1b-iter0/deviations.json` berisi **4 entri deviasi yang mencakup kelima parameter** (satu entri menyebut gainX dan gainY sekaligus). Verifikasi kode akhir `runs/M1b/index.html`: `ampX=12`, `periodY=5300`, `gainX/gainY=0,045`, `ratioY=−0,20` — **kelimanya terkoreksi persis ke nilai truth**. Jadi recall parameter = **5/5**, dan koreksinya terverifikasi di kode, bukan hanya diklaim.

**F18-M — DITARIK.** ~~"SPEC-v4 menjamin generalisasi struktural penuh pada frame holdout (0,0000%)."~~
Klaim ini tidak didukung dan tidak mungkin benar: **0,0000% berada di bawah noise floor holdout alat ukurnya sendiri** (0,0447% / 0,0321% — nilai yang diperoleh dengan membandingkan kode reference dengan dirinya sendiri di sesi berbeda). Tidak ada artefak yang berisi fase bernilai nol. Data holdout yang sebenarnya justru mengarah **berlawanan** dengan klaim: lihat F18-rev.

**F18-rev — DITOLAK oleh replikasi n=5 (lihat MOTION-01-REP di bawah).** Bagian di bawah ini dipertahankan sebagai catatan sejarah hipotesis; kesimpulannya sudah digantikan oleh F20/F21. Ringkasnya: selisih M1c-vs-M1d yang terlihat di dua pengukuran sesi-tunggal ternyata **artefak keselarasan fase animasi**, bukan overfitting.

~~**F18-rev — Spec memang menggeneralisasi, tetapi spec+loop justru paling buruk di holdout; dan eksperimen ini tidak punya daya statistik untuk memeringkat kondisi.**~~
- **M1d (spec saja)** berada di atau di bawah noise floor pada kedua sesi (holdout-ptr 0,0459% ≈ floor 0,0447%; audit 0,0140% jauh di bawah). Spec deklaratif **memang** menggeneralisasi ke ruang keadaan tak ter-sampling — arah F13-L di domain motion bertahan.
- **M1c (spec + loop)** justru **konsisten paling buruk di holdout pada kedua sesi** (0,1557% dan 0,0976%, keduanya ~2–3,5× di atas floor) — kebalikan dari yang diklaim F18-M. Hipotesis yang layak diuji: loop mengoptimalkan frame yang ter-sampling dan menggeser parameter menjauh dari bentuk yang benar di ruang tak ter-sampling (overfitting terhadap probe). Ini konsisten dengan F13-L: loop hanya melihat apa yang di-render, dan probe adalah render yang terbatas.
- **M1b ambigu antar-sesi** (0,0162% vs 0,0457% — di bawah floor pada satu sesi, 2,2× di atas pada sesi lain). Dengan n=1 per kondisi, urutan antar-kondisi **tidak dapat ditegakkan**.
- **M1c tidak punya artefak iterasi 1 sama sekali** (`results/` hanya berisi `M1c-iter0`), padahal tabel lama melaporkan angka untuk kolom Iter 1. Kondisi "spec + loop k=2" karenanya tidak terdokumentasi lengkap.

**F19 — Pengukuran gerak sesi-tunggal tidak reliabel; noise floor wajib dilaporkan berdampingan.**
Artefak yang **sama persis** menghasilkan angka berbeda 2–4× antar sesi capture (M1b 0,0162% → 0,0457%; M1d 0,0133% → 0,0052%; M1c 0,0703% → 0,0476%). Ini F9 yang muncul kembali di domain dinamis, kini dengan lantai terukur. Aturan ke depan: **(a)** setiap angka diff gerak dilaporkan bersama noise floor fase yang relevan; **(b)** klaim di bawah floor dinyatakan sebagai "tak terbedakan dari sempurna", bukan sebagai nilai presisi; **(c)** klaim pemeringkatan antar-kondisi butuh n≥3 sesi capture per artefak.

### Audit artefak (6 Agustus 2026)

Pemicu: tabel melaporkan `0,0017%` untuk **semua** nilai akhir dan `0,0000%` untuk **semua** holdout — keseragaman yang mencurigakan. Hasil pemeriksaan:

1. **`0,0017%` tidak ada sebagai nilai diff di artefak mana pun.** Pencarian menemukan string `0.0017` hanya di `motion-manifest.json` sebagai nilai parameter **`gainX`** — besaran yang sama sekali bukan diff piksel. Nilai akhir yang sebenarnya berbeda-beda: 0,0024% / 0,0162% / 0,0703% / 0,0133%.
2. **`0,0000%` tidak ada di artefak mana pun**; tidak satu pun dari 10 file diff memiliki fase bermean nol, dan angka itu berada di bawah noise floor alat ukur sehingga tidak dapat dicapai secara prinsip.
3. **Bukan artefak perbandingan degenerate.** Seluruh 10 file diff memiliki pencocokan frame lengkap (n = 8 idle + 9 pointer + 5 scroll + 4 holdout-ptr + 2 holdout-scr = 28 frame), jadi angka nol tidak berasal dari perbandingan kosong.
4. **Noise floor salah kutip di bagian Setup**: "(idle 0,0047%, pointer 0,0563%, scroll 0,0725%)" adalah nilai **p95/max**, bukan mean, dan **floor holdout tidak disebutkan sama sekali** — padahal justru floor holdout (0,0447%/0,0321%) yang membuat klaim 0,0000% mustahil.
5. Yang **selamat**: kedua angka Iter 0 untuk M1a (0,3178%) dan M1b (0,3765%) cocok persis dengan artefak, dan seluruh klaim ruang-parameter F17-M terverifikasi di kode akhir.

**Pelajaran metodologis (masuk ke protokol):** setiap angka di tabel FINDINGS wajib dapat ditelusuri ke file artefak + kunci JSON-nya. Nilai yang seragam sempurna di banyak kondisi adalah bendera merah, bukan tanda keberhasilan. Sebelum menulis temuan, jalankan pemeriksaan: apakah angka ini ada di artefak, dan apakah ia di atas noise floor?

---

## MOTION-01-REP — Replikasi n=5: uji hipotesis overfit-probe (6 Agustus 2026)

**Pertanyaan:** F18-rev menduga loop kritik *overfit terhadap probe* — mengoptimalkan frame ter-sampling sambil menggeser parameter menjauh di ruang tak ter-sampling. Bukti awalnya: M1c (spec+loop) tampak konsisten lebih buruk di holdout daripada M1d (spec saja) pada dua pengukuran sesi-tunggal.

**Desain.** 5 sesi capture per kondisi (reference, M1a–M1d; 25 capture total), semuanya di-diff terhadap `capture/rep1` kanonik yang sama. Kondisi `reference` = halaman ground-truth itu sendiri, jadi skornya **adalah** noise floor. Statistik utama dirancang sebagai **kontras dalam-sesi**: `gap = holdout − probe`, karena jitter waktu menaikkan semua fase bersama-sama dalam satu sesi, dan karena fase holdout secara intrinsik lebih bising daripada probe bahkan untuk kode identik — jadi gap harus dibaca terhadap gap milik reference sendiri. Artefak: `MOTION-01/replication/` (`aggregate.json`, `phase-invariant.json`, 25 file `*-vs-canon.json`). Alat baru: `tools/run-replication.sh`, `tools/analyze-replication.py`, `tools/positional-distance.py`.

### Hasil 1 — diff piksel, n=5 (mean ± sd, %)

| Kondisi | overall | probe | holdout | gap (holdout−probe) |
|---|---|---|---|---|
| **reference** (kode identik = floor) | 0,0358 ± 0,0119 | 0,0265 ± 0,0083 | 0,0700 ± 0,0265 | **0,0435 ± 0,0195** |
| M1a | 0,0190 ± 0,0217 | 0,0158 ± 0,0147 | 0,0309 ± 0,0475 | 0,0151 ± 0,0331 |
| M1b | 0,0176 ± 0,0250 | 0,0129 ± 0,0175 | 0,0347 ± 0,0526 | 0,0218 ± 0,0352 |
| M1c (spec+loop) | 0,0386 ± 0,0311 | 0,0276 ± 0,0221 | 0,0791 ± 0,0643 | 0,0515 ± 0,0423 |
| M1d (spec saja) | 0,0147 ± 0,0215 | 0,0100 ± 0,0154 | 0,0320 ± 0,0442 | 0,0220 ± 0,0290 |

Kontras M1c vs M1d: gap +0,0295 (t=1,29, p≈0,20), holdout +0,0471 (t=1,35, p≈0,18), overall +0,0239 (t=1,41, p≈0,16) — **ketiganya tumpang tindih penuh**. Excess gap M1c terhadap floor: +0,0080 (p≈0,70), praktis nol.

### Hasil 2 — ukuran invarian-fase (jarak posisi klaster ke rep reference terbaik, px)

| Kondisi | probe | holdout | gap |
|---|---|---|---|
| reference (antar-capture sendiri) | 0,191 ± 0,247 | 0,616 ± 0,546 | 0,425 |
| M1a | 0,152 ± 0,059 | 0,383 ± 0,149 | 0,231 |
| M1b | 0,217 ± 0,055 | 0,669 ± 0,245 | 0,452 |
| M1c | 0,206 ± 0,077 | 0,666 ± 0,200 | 0,460 |
| M1d | 0,218 ± 0,094 | 0,676 ± 0,231 | 0,458 |

M1c vs M1d: probe **−0,012px** (p≈0,82), holdout **−0,010px** (p≈0,94). Tak terbedakan, dan arahnya justru sedikit berlawanan dengan hipotesis. Gap semua kondisi (~0,45px) ≈ gap reference sendiri (0,425px) → **penalti holdout adalah properti alat ukur, bukan properti kondisi**.

### Temuan

**F20 — HIPOTESIS OVERFIT-PROBE DITOLAK.** Dua ukuran independen (diff piksel dan jarak posisi invarian-fase) sama-sama menunjukkan M1c dan M1d tak terbedakan (p≈0,18–0,94). Loop kritik **tidak** menurunkan generalisasi ke ruang keadaan tak ter-sampling pada domain ini. Bukti awal F18-rev berasal dari dua pengukuran sesi-tunggal yang kebetulan mendarat di rezim fase yang tidak selaras.

**F21 — Diff frame-per-frame terhadap SATU capture reference mengukur keberuntungan fase animasi, bukan fidelity.** Empat bukti:
1. **Kode identik kalah dari kode berbeda.** Kondisi `reference` (0,0358%) skornya lebih buruk daripada M1d (0,0147%), M1b (0,0176%), dan M1a (0,0190%) — mustahil bila metrik mengukur fidelity.
2. **Distribusi bimodal per sesi, bukan Gaussian.** Contoh M1c holdout-pointer: 0,1406 / 0,1493 / 0,0081 / 0,1393 / 0,0081 — dua rezim diskret, dan pengelompokannya **konsisten di semua fase dalam sesi yang sama** (sesi utuh selaras atau tidak selaras).
3. **Setiap rep punya pasangan reference yang cocok.** Matriks jarak semua-pasangan: tiap rep kondisi berjarak ~0,1–0,3px dari *sebagian* rep reference tetapi ~1,0px dari yang lain.
4. **Capture reference berbeda satu sama lain sebesar efek yang dicari.** rep2 berjarak 0,61–0,88px dari rep lain, sementara rep3/4/5 hanya 0,02–0,10px — variasi antar-capture kode identik sebanding dengan variasi antar-kondisi.

Penyebab: periode drift (3900–6800ms) tidak komensurabel dengan jadwal capture (settle 4000ms + interval tetap), jadi tiap sesi men-sampling fase animasi yang berbeda. Perbedaan posisi sub-piksel (0,02–1,07px) cukup untuk menghasilkan diff piksel terukur di tepi berkontras tinggi.

**Metode terkoreksi untuk domain gerak** (wajib untuk MOTION berikutnya dan REAL-01d):
- **Jangan** memakai diff frame-per-frame terhadap satu capture tetap sebagai metrik utama.
- Pakai **ukuran invarian-fase**: jarak ke capture reference terbaik dari beberapa rep, atau perbandingan parameter terfit (amp/period/gain/ratio) yang memang tak bergantung fase.
- Atau **kunci fasenya**: seed jam animasi / bekukan waktu rAF sehingga capture deterministik.
- Sertakan kondisi `reference` sebagai kontrol di setiap batch — ia yang mengungkap masalah ini, dan seharusnya menjadi kontrol standar.

**Dampak ke temuan sebelumnya:** F16-M (konvergensi M1a 0,3178% → 0,0024%) **tetap berdiri** — magnitudo 0,3178% sekitar 4–10× di atas seluruh pita artefak fase (~0,01–0,08%), jadi sinyal konvergensinya nyata. F17-M (recall parameter 5/5) di ruang parameter, tidak terpengaruh. Yang gugur hanya klaim pemeringkatan antar-kondisi.

**Pelajaran metodologis kedua:** hipotesis F18-rev lahir dari pola yang konsisten di dua pengukuran — dan tetap salah. Dua pengukuran yang sepakat bukan replikasi bila keduanya berbagi bias sistematis yang sama (di sini: baseline rep1 yang sama). **Kontrol yang benar bukan mengulang pengukuran, melainkan memasukkan kondisi yang jawabannya sudah diketahui** (reference vs dirinya sendiri).


---

## STATIC-OVERFIT — Uji overfit-probe versi statis via F13-L max-width (6 Agustus 2026)

**Pertanyaan.** MOTION-01-REP menolak hipotesis overfit-probe di domain gerak, tetapi alat ukurnya ternyata rusak (F21) sehingga uji itu lemah. F13-L menyediakan kasus yang jauh lebih bersih di domain **statis**: loop kritik HERO-01L mencapai render pixel-exact sambil meninggalkan `max-width` deskripsi di **640px** padahal reference **620px** — lolos karena pada teks asli kedua lebar membungkus identik. Pertanyaannya: apakah properti laten itu benar-benar berbahaya di keadaan yang tak ter-sampling?

**Desain.** Keadaan holdout = **konten teks yang berbeda**. 24 kalimat copy SaaS realistis ditulis lebih dulu tanpa mengetahui mana yang membedakan 620 vs 640 (indeks 0 = teks asli, sebagai kontrol). Untuk tiap teks: substitusi ke elemen `[data-el="description"]` lewat DOM (bukan bedah string HTML, sehingga seragam lintas artefak), render 1440×720, bandingkan tiap artefak terhadap **reference yang diberi teks yang sama**. Nol invokasi agent — artefaknya sudah ada. Alat: `tools/text-swap-sweep.js`. Artefak: `HERO-01L/static-overfit/`, teks: `HERO-01L/holdout-texts.json`.

`max-width` deskripsi per artefak: reference **620** · D2 oracle-spec **620** · D0 direct **640** · A2 loop-fresh **640** · B2 loop-repair **640**. **Satu-satunya artefak yang benar adalah D2 — yang dibangun dari spec ground-truth.**

### Hasil

| Artefak | max-width | Divergen (>2px) | Mean diff | Max diff | Divergensi terinduksi-teks |
|---|---|---|---|---|---|
| D2 (oracle spec) | 620px | 24/24 pada 439px **konstan** | 439 px | 439 px | **0** (residual baseline, tidak bergerak) |
| D0 (direct) | 640px | 24/24 | 24.590 px | 25.832 px | +1.500 px pada 7 teks yang sama |
| A2 (loop, fresh) | 640px | **7/24** | 838 px | 3.036 px | **0 → ~2.900 px pada 7 teks** |
| B2 (loop, repair) | 640px | **7/24** | 838 px | 3.036 px | identik dengan A2 |
| **A2 kontrol** (hanya 640→620) | 620px | **0/24** | **0,0 px** | **0,0 px** | **0** |

Ketiga artefak ber-640px menyimpang pada **tujuh teks yang persis sama** (indeks 2, 5, 7, 11, 13, 17, 21) — konsisten dengan satu penyebab bersama. Laju divergensi 7/24 = **29%** (Wilson 95% CI **15–49%**).

### Temuan

**F22 — HIPOTESIS OVERFIT-PROBE DIKONFIRMASI DI DOMAIN STATIS.** Loop kritik mencapai kesetiaan sempurna pada keadaan teramati (A2/B2 = 0 px pada teks asli) sambil meninggalkan properti laten yang salah, dan properti itu menyebabkan divergensi pada **29% (CI 15–49%)** copy realistis yang tak pernah dilihat. Artefak turunan-spec (D2) menunjukkan divergensi terinduksi-teks **nol**: residual 439px-nya konstan lintas seluruh 24 teks. Kontras dengan domain gerak (F20, ditolak) bukan kebetulan — di sana alat ukurnya tidak mampu menjawab (F21); di sini jejaknya bersih.

**F23 — Kausalitas terbukti dengan intervensi satu nilai.** Mengubah **hanya** `max-width` A2 dari 640px ke 620px menghapus **100%** divergensi: 7/24 → **0/24**, mean dan max keduanya **0,0 px**. Tidak ada perubahan lain. Properti laten itu penyebab tunggal dan lengkap.

**F24 — Mekanismenya pergeseran titik-putus, bukan regime-flip jumlah baris.** Seluruh 24 teks membungkus **2 baris di semua artefak** — kekhawatiran F8 (perubahan jumlah baris + kaskade vertikal) tidak terjadi. Yang berubah adalah **di kata mana** baris diputus. Probe langsung pada teks #2: reference (620) memutus setelah *"into a"*; A2 (640) setelah *"into a single"*; A2-kontrol (620) memutus identik dengan reference. Karena teks ter-center, perpindahan satu kata menggeser posisi horizontal kedua baris. Kegagalan laten karenanya punya **spektrum keparahan**: pergeseran titik-putus (halus, ~2.900px, sering) di satu ujung dan kaskade jumlah-baris (kasar, ~73px offset, jarang) di ujung lain. F8 hanya melihat ujung yang kasar.

**F25 — Dekomposisi error: kesetiaan-pada-probe ≠ kebenaran.** Error sebuah artefak terurai jadi (a) error baseline pada keadaan teramati dan (b) sensitivitas terhadap keadaan. **Loop meminimalkan (a) sampai nol tapi membiarkan (b); spec membiarkan (a) tak-nol tapi membuat (b) nol.** Pada 17 dari 24 teks A2 (0px) mengalahkan D2 (439px); pada 7 sisanya D2 mengalahkan A2 (439 vs ~2.900). Inilah bukti kausal untuk klaim komplementer F13-L — dan alasan konkret mengapa **loop dan spec harus digabung**, bukan dipilih salah satu.

### Konsekuensi praktis

1. **Loop k=2 saja tidak cukup sebagai jaminan.** "Pixel-exact terhadap reference" hanya berarti benar *pada keadaan yang di-render*. Untuk halaman berkonten dinamis, itu jaminan yang jauh lebih lemah daripada yang terlihat.
2. **Counter-move yang sekarang punya bukti:** setelah loop konvergen, jalankan **sweep keadaan holdout** (ganti konten, ganti viewport, ganti panjang teks) dan ulangi loop pada keadaan yang menyimpang. Murah — nol token model, hanya render.
3. **Properti pengatur wrap wajib ada di spec** (F7 sudah menyuruh ini; F22–F24 memberi harganya bila diabaikan): `max-width`, lebar container, `letterSpacing`, `fontSize`, `textTransform`.
4. Untuk REAL-01 dan seterusnya: laporkan **dua** angka — kesetiaan pada keadaan teramati, dan divergensi pada sweep holdout. Angka pertama saja menyesatkan.

### Dimensi holdout kedua & ketiga — viewport dan teks heading (6 Agustus 2026)

Menguji apakah "sweep holdout" (counter-move F22) bekerja seragam lintas dimensi. Alat: `tools/viewport-sweep.js`. Artefak: `HERO-01L/static-overfit/viewport-*.json`, `heading-swap-meta.json`, `heading-holdout-B2.png`.

**Dimensi 2 — viewport** (12 state: lebar 1024–1920, tinggi 600–1200, deviceScaleFactor 1–3, hingga 11,6 juta piksel):

| Artefak | Divergensi terinduksi-state |
|---|---|
| A2, B2 (loop) | **0/12 — nol di semua state** |
| D2 (spec) | 0 (residual konstan ~0,04% di semua resolusi) |
| D0 (direct) | 0 (error baseline konstan ~1,9%) |

**F26 — Dimensi holdout tidak saling menggantikan; sweep hanya menemukan properti yang benar-benar ia aktifkan.** Viewport gagal total mengungkap apa pun, padahal dimensi teks mengungkap 29% divergensi pada artefak yang sama. Sebabnya: semua artefak memakai ukuran piksel tetap (`w-[1440px]`, `h-[720px]`), jadi viewport bukan input hidup bagi layout mereka; dan deviceScaleFactor menskalakan seragam sehingga render yang sudah pixel-identik tetap identik. Konsekuensi praktis: **"jalankan sweep holdout" terlalu kabur sebagai aturan** — dimensi harus dipilih berdasarkan kelas properti yang ingin diaktifkan (konten teks → properti pengatur wrap; viewport → hanya unit relatif-viewport; dsf → hanya pembulatan sub-piksel).

**Dimensi 3 — teks heading** (4 state; `textContent` menghapus `<br>` paksa **di semua artefak sama rata**, sehingga struktur yang menahan layout jadi terlihat):

| Artefak | Jumlah baris vs reference (2/3/1/4) | Divergensi |
|---|---|---|
| D2 (spec) | **2/3/1/4 — cocok semua** | 436–441px **konstan** → terinduksi-state **nol** |
| A2 (loop) | 1/2/1/2 | 54.576 / 69.615 / 0 / 64.964 px |
| B2 (loop) | 1/1/1/1 (tak pernah wrap) | 44.007 / 65.848 / 23.514 / 63.211 px |

**F27 — Loop tidak hanya gagal membawa properti laten; ia juga MEMPERKENALKAN satu.** A2 kehilangan `max-width: 760px` pada heading — dua-barisnya disandarkan sepenuhnya pada `<br>` hardcoded tanpa batas lebar cadangan, sementara reference dan D2 punya keduanya. B2 lebih parah: agent kritik menambahkan **`whitespace-nowrap`** sebagai "asuransi" agar wrap 3-baris tidak terpicu ulang (alasannya masuk akal terhadap apa yang bisa ia lihat: sisa ruang hanya 1,4px). Akibatnya heading **tidak pernah membungkus** — melebar sampai 2.162,8px di viewport 1440px dan terpotong di kedua sisi, tak terbaca. Properti yang lahir dari loop untuk mengamankan keadaan teramati justru merusak keadaan tak teramati.

**F28 — Kegagalan terdalam: mereproduksi POSISI teramati, bukan MEKANISME yang menghasilkannya.** B2 memusatkan konten dengan `mt-[163px]` hardcoded, sedangkan reference memakai flex centering (`align-items: center`). Pada tinggi konten teramati (394px) keduanya berimpit persis: 163 = (720−394)/2. Begitu tinggi konten berubah jadi 326px, reference pindah ke y=197 sementara B2 bertahan di y=163 — selisih **34px, tepat (394−326)/2**. Pixel-identik di probe, **salah secara struktural**. A2 tidak punya cacat ini (memusat benar: y=197, h=326 identik reference), jadi ini spesifik pada jalur yang berangkat dari artefak pipeline rusak. Ini bentuk paling murni dari overfit-probe: loop mengoptimalkan keluaran yang terlihat, dan tidak ada dalam umpan baliknya yang membedakan "posisi benar karena mekanisme benar" dari "posisi benar karena angkanya dipaku".

### Revisi counter-move (menggantikan poin 2 pada bagian STATIC-OVERFIT di atas)

Sweep holdout tetap murah dan wajib, tetapi harus **dipilih per kelas properti**, dan sebagian cacat tidak terjangkau sweep mana pun:

| Kelas properti laten | Dimensi holdout yang mengaktifkan | Terbukti di |
|---|---|---|
| pengatur wrap (`max-width`, tracking, ukuran font) | konten teks (deskripsi & heading) | F22–F24, F27 |
| unit relatif-viewport | lebar/tinggi viewport | tidak teraktivasi di sini (F26) |
| pembulatan sub-piksel | deviceScaleFactor | tidak teraktivasi di sini (F26) |
| **mekanisme layout** (hardcode vs centering) | konten apa pun yang **mengubah tinggi/lebar blok** | F28 |
| lebar container | hanya bila konten melebihi container | belum teraktivasi (768 vs 672 vs 665 auto: nol jejak di seluruh 40 state) |

**Pemeriksaan yang tidak butuh sweep sama sekali:** baca kode dan tanyakan *"apakah nilai ini dipaku atau dihitung?"*. `mt-[163px]`, `<br>` tanpa `max-width` cadangan, dan `whitespace-nowrap` semuanya kentara secara sintaksis. Sweep menemukan gejala; audit struktural menemukan penyebab, dan lebih murah.

### Audit struktural "dipaku atau dihitung?" — seluruh artefak (6 Agustus 2026)

Pemeriksaan tanpa render sama sekali, diusulkan di akhir F28. Aturan **diikat pada mekanisme reference**, bukan pada selera: sebuah konstruksi hanya ditandai bila reference menurunkan besaran yang sama lewat mekanisme yang beradaptasi terhadap konten, sementara artefak memakukannya. Angka turunan (163px = (720−394)/2; 336px = (1440−768)/2) dibaca dari pengukuran reference, jadi aturan "angka ajaib" berpijak pada geometri nyata. Alat: `tools/structural-audit.js`. Laporan: `HERO-01L/static-overfit/structural-audit-report.txt` + `.json`.

| Artefak | R1 posisi vertikal | R2 `<br>` tanpa max-width | R3 nowrap | Vonis |
|---|---|---|---|---|
| **REFERENSI (kontrol)** | DIHITUNG (flex center) | — | — | **BERSIH** |
| **D2 (oracle spec)** | DIHITUNG (flex center) | — | — | **BERSIH** |
| D0 | DIHITUNG | ✗ | — | 1 tinggi |
| D1 | **DIPAKU 163px** | ✗ | — | 2 tinggi |
| D0b | DIHITUNG | ✗ | — | 1 tinggi |
| D1b | **DIPAKU 164px** | ✗ | — | 2 tinggi |
| A0 / A1 / A2 | DIHITUNG | ✗ | — | 1 tinggi |
| B0 (=D1b) | **DIPAKU 164px** | ✗ | — | 2 tinggi |
| B1 | **DIPAKU 163px** | ✗ | **✗** | 3 tinggi |
| B2 | **DIPAKU 163px** | ✗ | **✗** | 3 tinggi |

**F29 — D2 adalah satu-satunya artefak yang bersih secara struktural, dan itu artefak turunan spec.** Cocok persis dengan bukti empiris: D2 juga satu-satunya yang divergensi terinduksi-state-nya nol di kedua sweep teks. Audit statis dan sweep dinamis saling mengonfirmasi lewat jalur yang sepenuhnya independen — yang satu membaca kode, yang lain membaca piksel.

**F30 — Loop kritik MEMPERTAHANKAN mekanisme struktural benihnya; ia hanya menyetel nilai.** Bukti terkuat ada di jalur B: benih B0 (salinan D1b) memakukan offset **164px**; setelah dua iterasi loop, B2 memakukan **163px**. Loop **mengoreksi angkanya sebesar 1px** dan tidak pernah menggantinya dengan pemusatan. Sementara jalur A berangkat dari A0 yang sudah memusatkan benar, dan A2 tetap memusatkan benar. **Loop tidak pernah mengubah mekanisme ke arah mana pun** — ia menihilkan selisih piksel di atas struktur apa pun yang ia warisi. Ini penjelasan mekanistik untuk F28: umpan balik piksel tidak mengandung informasi yang membedakan mekanisme, jadi loop tidak punya gradien ke arah sana.

**F31 — Audit statis menemukan cacat yang seluruh 40 state sweep tidak temukan, dan sebaliknya.** R2 (`<br>` tanpa `max-width` cadangan) menandai **10 dari 12** artefak — termasuk A2 dan B2 yang lolos sempurna dari sweep viewport, dan termasuk D0/D0b/D1/D1b yang tidak pernah diuji dengan sweep teks. Biayanya: satu kali baca, nol render, nol token model. Sebaliknya, sweep teks menemukan `max-width` deskripsi 640-vs-620 yang **tidak** ditandai audit (nilainya ada, hanya salah — audit memeriksa keberadaan mekanisme, bukan kebenaran nilai). **Keduanya wajib: audit memeriksa mekanisme, sweep memeriksa nilai.**

### Catatan metodologis — auditor pun butuh kontrol

Versi pertama auditor (`tools/structural-audit.py`, berbasis regex sumber) **gagal pada kontrolnya sendiri**: reference keluar dengan 3 temuan, karena ekstraktor hanya membaca atribut tag ala Tailwind dan buta terhadap blok `<style>` reference. Ditulis ulang berbasis computed style. Lalu gagal lagi dua kali: (a) melewatkan pemakuan B2 karena `mt-[163px]` ada di **anak pertama** container, bukan di container — rantai penelusuran diperluas; (b) menghitung `padding` internal badge sebagai offset posisi — diperbaiki menjadi `marginTop` saja. **Disiplin "kontrol harus keluar bersih" menangkap tiga bug auditor sebelum satu pun temuan dilaporkan.** Aturan yang sama yang membongkar F21 kini menjaga alat yang memeriksa artefak.

### Uji loop dengan umpan balik struktural — uji langsung F30 (6 Agustus 2026)

**Desain berpasangan.** Dua iterasi ketiga dari benih **B2** yang sama (pixel-exact tapi terbukti cacat struktural). Kontrol **B3-pixel**: umpan balik piksel saja, prompt identik iterasi sebelumnya. Perlakuan **B3-struct**: sama + hasil audit struktural atas kodenya sendiri, dirumuskan sebagai **observasi tentang implementasinya sendiri**, bukan fakta tentang target (tanpa membocorkan nilai reference). Empat ukuran: fidelity baseline, sweep deskripsi (24), sweep heading (4), fakta struktural. Alat: `tools/evaluate-artifact.js`. Artefak: `HERO-01L/struct-feedback/`.

| Artefak | Baseline | Sweep deskripsi | Sweep heading | Struktur |
|---|---|---|---|---|
| B2 (benih) | 0 px | 7/24 | 4/4 | DIPAKU 163px, tanpa max-width, +NOWRAP |
| **B3-pixel** (kontrol) | 0 px | 7/24 | 4/4 | **identik — salinan byte-exact** |
| **B3-struct** (perlakuan) | **0 px** | 7/24 | **1/4** | **DIHITUNG (flex center), max-width 704px, nowrap hilang** |

**F32 — Umpan balik struktural memperbaiki cacat mekanisme yang umpan balik piksel terbukti tidak bisa.** Kontrol memverifikasi tidak ada yang bisa diperbaiki secara visual (delta maks 1/255, seluruhnya di pita gradien) lalu menghasilkan **salinan byte-exact** — konfirmasi langsung F30: iterasi piksel tambahan meninggalkan mekanisme utuh karena tidak ada informasi pembeda mekanisme dalam sinyalnya. Perlakuan, dengan input tambahan berupa diagnosis struktural saja, mengganti ketiga konstruksi dipaku dengan turunan **tanpa merusak fidelity baseline** (tetap 0 px — syarat kerasnya terpenuhi) dan menurunkan divergensi heading **4/4 → 1/4**. Jadi jawaban atas F30: loop tidak buta secara permanen; ia buta terhadap saluran yang tidak ia terima. Beri saluran itu, dan ia memperbaiki mekanisme.

**F33 — Umpan balik struktural memperbaiki mekanisme, bukan nilai.** Sweep deskripsi **tidak berubah sama sekali** (7/24, indeks divergen persis sama: 2, 5, 7, 11, 13, 17, 21). Sebabnya `max-width` deskripsi adalah **nilai yang salah** (640 vs 620), bukan mekanisme yang hilang — dan audit struktural memang tidak memeriksa kebenaran nilai. Persis prediksi F31, kini terbukti dalam eksperimen terkontrol.

**F34 — Sebagian nilai reference TERBUKTI tak teramati dari render; tidak ada loop yang bisa memulihkannya.** Agent perlakuan menyimpulkan `max-width: 704px` untuk heading; reference sebenarnya **760px**. Inferensinya **benar terhadap bukti yang teramati**: ia membatasi interval [665,0 ; 751,9) dari pengukuran advance glyph. Uji observabilitas langsung membuktikan mengapa nilai sebenarnya tak terjangkau — reference dirender **byte-identik** pada baseline untuk max-width 690, 704, 730, 760, **dan** 768 (hanya 665 yang berbeda, karena jatuh di bawah lebar tinta baris-2):

| max-width reference | diff vs nilai asli 760px |
|---|---|
| 665px | 53.888 px |
| 690 / 704 / 730 / 768px | **0 px — byte-identik** |

Penyebabnya: `<br>` paksa pada reference **menutupi** batasan lebarnya, sehingga seluruh interval ~[666, 768] menghasilkan piksel yang sama. **Tidak ada analisis piksel, dan tidak ada jumlah iterasi kritik berapa pun, yang dapat membedakan 704 dari 760.** Hanya spec (atau akses sumber) yang bisa memasoknya.

**Sintesis F32–F34 — tiga saluran, tiga kelas cacat, tidak saling menggantikan:**

| Saluran umpan balik | Memperbaiki | Terbukti gagal pada |
|---|---|---|
| Render/piksel (loop) | nilai yang **teramati** salah | mekanisme (F30, F32); nilai tak teramati (F34) |
| Audit struktural | **mekanisme** dipaku vs dihitung | nilai apa pun (F33) |
| Spec / akses sumber | nilai **tak teramati** | — (butuh sumber tepercaya) |

Ini menutup argumen komplementer F13-L dengan pijakan formal: bukan sekadar "spec biasanya membantu", melainkan **terdapat besaran yang render tidak dapat tentukan bahkan secara prinsip**. Arsitektur agent yang mengejar keahlian sejati membutuhkan ketiga saluran.

**Catatan kualitas penalaran perlakuan:** agent membatasi interval dari metrik font alih-alih menebak, memilih nilai bulat 704px (44rem) dekat titik tengah, melebarkan container 672→704 agar tidak memotong aturannya sendiri, dan mencatat bahwa container 672px lama hanya berjarak **7px** dari ambang wrap tiga-baris — yaitu menemukan sendiri kerapuhan F8 yang sudah terdokumentasi. Ia juga **menolak** menambahkan `text-wrap: balance` dengan alasan break reference adalah greedy break dan balancer bisa menyimpang pada copy baru.

---

## REAL-02-MOTION — Metode lintasan & pivot untuk gerak scroll-driven (6 Agustus 2026)

**Pemicu (Alvn):** frame diuji "serasa kita ambil titik tanpa dihubungkan"; scroll bersifat interaktif sehingga butuh metode alur dan posisi; dan **pivot gerak seharusnya bisa ditentukan sendiri**, dengan penilaian konkret terhadap referensi. Detail metode: `REAL-02/motion-method-addendum.md`. Alat: `tools/scroll-trajectory.js`, `tools/motion-pivots.py`.

**F35 — Sampling frame 300px lebih besar daripada transisi yang hendak diukur; 100% transisi tak terkarakterisasi.** Pengukuran lintasan padat (step 25px, 109 sampel) atas target REAL-02 menemukan 31 elemen bergerak dengan **54 transisi**, lebar min **100px**, **median 175px**, max 725px.

| Jarak sampling | Transisi dengan <3 sampel interior |
|---|---|
| **300px (sweep kanonik lama)** | **54/54 — 100%** |
| 100px | 46/54 — 85% |
| 50px | 18/54 — 33% |
| **25px** | **0/54 — 0%** |

Sweep lama karenanya hanya dapat menyatakan "sesuatu berubah", tidak pernah "bagaimana ia berubah". Intuisi Alvn benar dan kini terkuantifikasi.

**F36 — Gerak scroll-driven adalah fungsi yang reproducible; lantai instrumennya sempurna.** Berbeda dari fase jam-dinding (F21), scroll adalah variabel bebas yang kita kendalikan. Kontrol rep1-vs-rep2 dalam ruang pivot: **VALUE 149/149 (median error 0,000)** dan **TIMING 149/149 (median 0px)**. Lantai sempurna ⇒ penyimpangan pada kandidat adalah sinyal nyata. Prasyaratnya: **selesaikan jam waktu sebelum menyentuh jam scroll** (settle 8s → pause+seek video → baru scrub).

**F37 — Koreografi punya DUA jenis kesalahan yang metrik frame mencampurnya jadi satu.** Penilaian per pivot memisahkan **VALUE** (pada scroll referensi, apakah nilainya benar?) dari **TIMING** (pada scroll berapa nilai referensi tercapai?). Sebuah elemen bisa memudar dengan benar tapi terlalu cepat, atau tepat waktu tapi tak tuntas — satu angka diff piksel tidak dapat membedakannya, dan karenanya tidak dapat memandu perbaikan.

**F38 — Tiga bug instrumen, ketiganya tertangkap sebelum satu pun hasil dilaporkan.**
1. **Tabrakan kunci scroll**: sampel disimpan `{ y, ...rect }` sehingga posisi scroll tertimpa `y` rect elemen — kurva tersusun terhadap sumbu yang salah dan deteksi mengembalikan **0 elemen bergerak**. Ketahuan karena nol itu mustahil untuk situs yang jelas bergerak.
2. **Opacity per-elemen alih-alih efektif**: Framer memudarkan wrapper; opacity terhitung anak tetap 1, sehingga **seluruh animasi fade tak terlihat**. Diperbaiki jadi hasil kali sepanjang rantai leluhur.
3. **Estimator TIMING terlalu longgar**: mencari kemunculan pertama nilai target di seluruh sweep → menangkap kecocokan kebetulan yang jauh; lolos hanya **65% pada input identik**. Diperbaiki jadi pencarian berjendela di sekitar pivot; lantai naik ke 100%.

Bug 1 ditangkap oleh kewajaran hasil, bug 3 oleh **kontrol reference-vs-dirinya-sendiri**. Ini pemakaian keempat aturan yang sama (F21, F29, audit MOTION-01, kini ini) — sudah layak diperlakukan sebagai prosedur tetap, bukan kebiasaan baik.

**F39 — Pivot sebagai artefak kolaborasi manusia–agent.** Berkas pivot (`capture/motion-pivots-rep1.json`) dirancang untuk **disunting tangan**: pivot boleh ditambah, digeser, dihapus, dan diberi `role` bermakna. Ia berperan tiga kali sekaligus — (a) spesifikasi gerak yang dibaca agent (menggantikan tebakan dari contact sheet), (b) kriteria penilaian konkret, (c) kosakata bersama untuk `deviations.json` loop kritik, yang kini bisa berbunyi "settle1 hero-title terlalu cepat 180px" alih-alih kesan visual. Ini instansiasi paling konkret sejauh ini dari tesis Shared Working Model: artefak yang sama dipakai manusia untuk mengarahkan dan mesin untuk memverifikasi.

---

## PENGIKAT-LEBAR — probe pengikat lebar atas 14 artefak (6 Agustus 2026)

**Pemicu:** tabel kelas-properti F26/F28 menyisakan satu baris tanpa bukti — *lebar container: belum teraktivasi di seluruh 40 state*. Dua tafsir dengan konsekuensi berlawanan: sweep-nya kurang keras, atau propertinya tertutup secara struktural. Jawabannya menentukan apakah HERO-02 masih layak.

**Metode:** banjiri tiap elemen teks dengan 160 kata pendek (tak ada token tak-terpatahkan), ukur lebar kotak hasilnya, bandingkan dengan `max-width` elemen dan lebar konten induknya. Yang lebih kecil **mengikat**; yang lebih besar **tertutup**. Nol token model, 28 pengukuran, dua run byte-identik. Kontrol reference melaporkan persis angka sumbernya (760/620/768). Alat: `tools/binding-width-probe.js`. Artefak: `HERO-01L/static-overfit/binding-width.json`. Laporan penuh: `HERO-01L/static-overfit/binding-width-report.md`.

| Rezim pengikat heading | Artefak | lebar render |
|---|---|---|
| **`max-width` sendiri (benar, tak bergantung konten)** | **REFERENSI, D2, B3-struct** | 760 / 760 / 704 |
| container lebar-tetap (batas kebetulan) | D1, D1b, B0, D0 | 768 / 672 / 672 / 1440 |
| **TANPA BATAS** (container shrink-to-fit) | D0b, A0, A1, A2 | **1440** |
| **TANPA BATAS** (`nowrap`) | B1, B2, B3-pixel | **26.834** |

Deskripsi: pengikatnya `max-width` elemen (620/640) di **14 dari 14** artefak, sementara container berkisar 658–1440.

**F40 — Lebar container tertutup secara struktural di layout satu-kolom terpusat; baris kosong tabel F26 adalah kemustahilan, bukan kekurangan usaha.** Container selalu lebih longgar daripada `max-width` elemen, jadi tak pernah mengikat — tak ada sweep teks seberapa pun ekstrem yang bisa mengaktifkannya di testbed ini. Ini melengkapi F26 dengan mekanismenya: sebagian properti **tidak punya dimensi pengaktif sama sekali** di bawah geometri tertentu, dan itu dapat dibuktikan lewat pembacaan langsung yang jauh lebih murah daripada menambah state. Konsekuensi: HERO-02 hanya bermakna bila layoutnya memuat kolom **lebar-tetap** yang isinya **tidak punya `max-width` sendiri** — dengan kriteria gagal ditulis di muka.

**F41 — Batas lebar heading memisahkan artefak turunan-spec dari semua yang lain, lewat jalur ukur ketiga yang independen.** Hanya reference, D2, dan B3-struct yang punya batas benar secara mekanisme; sisanya batas kebetulan atau tanpa batas sama sekali. Audit statis (F29), sweep teks (F22–F24, F27), dan probe ini menyimpulkan hal yang sama atas himpunan artefak yang sama lewat tiga jalur berbeda. **Konvergensi tiga metode berbeda adalah replikasi yang lebih kuat daripada mengulang satu metode tiga kali** — pelajaran yang sama yang membongkar F18-rev.

**Penyempurnaan lingkup F30.** Jalur A: A0 → A1 → A2 semuanya TANPA BATAS, tak bergeser. Jalur B: B0 (container 672) → B1/B2 (`nowrap`). Satu-satunya kali loop piksel menyentuh mekanisme lebar, ia **melepas** batas. Rumusan akurat untuk dimensi lebar: **loop tidak pernah menambah batas, dan sesekali menghapusnya.** B3-struct memutusnya — setelah diberi saluran struktural (F32).

**Silang ke F34.** B3-struct menetapkan 704px dan itu mengikat; reference 760px juga mengikat. Dua mekanisme benar dengan nilai berbeda, tak terbedakan oleh piksel pada teks asli karena `<br>` menutupi keduanya. **Mekanisme dapat dipulihkan dari render; nilainya tidak.**

### Revisi status F11-L (attractor)

A2 dan B2 pixel-identik (0 px) — itu tetap benar. Tetapi audit struktural dan probe ini menunjukkan keduanya **berbeda mekanisme secara mendasar**: B2 memaku posisi vertikal dan memakai `nowrap`; A2 memusatkan dengan flex dan container shrink-to-fit. Klaim "loop punya titik tetap yang berimpit dengan ground truth" karenanya berlaku untuk **penampakan**, tidak untuk **struktur**. Status F11-L di registri: **direvisi**.

### Baris tabel kelas-properti yang diperbarui

| Kelas properti laten | Dimensi holdout yang mengaktifkan | Status |
|---|---|---|
| lebar container | hanya bila container mengikat kontennya | **tertutup di layout satu-kolom (F40)** — butuh layout split; kriteria gagal ditulis di muka |

---

## REAL-02 — Target nyata dengan motion: alethia.earth (6 Agustus 2026)

**Setup:** situs produksi Framer; scope 3 scene pinned (hero / vision / steps, scrollY 0–2700). Dibekukan: rep1 = sweep kanonik 10 posisi (video di-freeze t=1,0 dgn tunggu `seeked`), rep2 = kontrol floor (F21), keep-mask per frame terderivasi dari rep1-vs-rep2 (media time-driven — scene 3D hero ±14% piksel — dikeluarkan dari metrik). Model: claude-opus-5. Keputusan Alvn: font asli (Geist/Fragment Mono, Google Fonts) diizinkan; tooling gerak Motion CDN; media 3D = placeholder ambient. Kondisi: 02a direct dari pack; 02b loop kritik k=2. Skor: diff piksel masked per scrollY (penyebut = region keep) + log deviasi + rubrik buta. Detail: `REAL-02/protocol.md`, `REAL-02/experiment-config.json`.

### Hasil ringkas (diff piksel masked, mean; artefak `results/score-02a.txt` / `score-02b.txt`)

| Kondisi | Seed | Final | Floor rep1-vs-rep2 |
|---|---|---|---|
| 02a direct | 12,80% | — | 0,00% |
| 02b loop k=2 | 12,80% | **11,11%** | 0,00% |

Deviasi: iter1 27 item (+16 terverifikasi benar), iter2 18 item (3 regresi sendiri). `runs/REAL-02b/deviations-iter{1,2}.json`.

### Temuan

**F106 — Di target nyata ber-media kaya, loop konvergen ke "lantai placeholder", bukan nol; nilainya pindah dari diff piksel ke eksak-geometri/koreografi.** 12,80→11,11 (−1,7pp); residu didominasi region media deterministik (langit/tanah) yang hanya bisa didekati tone oleh placeholder. Tapi log deviasi mencatat kecocokan EKSAK: CTA box, bbox paragraf, dot chip, top panel ±1px, koreografi 1:1 scroll, aperture, opacity chip. Kontras dengan HERO-01L (floor ≈0, loop 0,0007%): di target ber-media, diff piksel adalah metrik karakter berlantai tinggi; diskriminator sejati = koreografi + rubrik buta.

**F107 — k=2 menangkap regresi buatan sendiri di domain motion nyata (F16 generalisasi).** iter-2 menemukan 3 regresi iter-1: sunburst banding (grain conic termagnifikasi push-in), batu "meledak" (scale 2,11× diterima harfiah dari matriks transform reference — matriks relatif ukuran intrinsik media tak diketahui; diturunkan ulang dari siluet ≈1,29×), steps bocor ke scene vision. Agent juga spontan memakai penalaran F16: berhenti menggelapkan hedge karena berinteraksi dengan langit/tanah yang sudah cocok.

**F108 — Kebocoran pack: field `url` di sweep-log mengontaminasi probe rekognisi.** 02a jujur menyebut sumber pengetahuannya (logo + field url, bukan memori); 02b menjawab "Ya" dari pack. Memori layout tetap dilaporkan tidak ada dan semua angka diklaim dari pengukuran piksel. Fix harness diterapkan: `url` di-strip dari pack; pack wajib telanjang dari field identitas ke depan. Probe kini hanya informatif soal memori layout.

**F109 — Target bukan single pinned stage; region hero scroll 1:1 (flow normal), scene belakang pinned — dan protokol saya sendiri memasukkan bug arsitektur.** Agent menemukan dari sweep-log bahwa elemen y0–600 bergerak 1:1 dengan scroll, sehingga arsitektur fixed-stage + virtual-timeline hanya cocok di landmark. Bug protokol: constraint docHeight 2700–3000 ⇒ maxScroll 2000 < 2700; skor dikompensasi `scale=2000/2700` di sweep-local. Pelajaran: jangan preskripsikan docHeight; preskripsikan ekuivalensi rentang scroll (maxScroll ≥ rentang reference) atau bandingkan di ruang timeline.

### Katalog kegagalan (tambahan REAL-02)

| Kategori | Contoh | Counter-move |
|---|---|---|
| lantai-placeholder | residu 11,11% didominasi tone media | rubrik + koreografi sebagai diskriminator (F106) |
| kebocoran-identitas pack | url di sweep-log | strip field identitas dari pack (F108) |
| preskripsi-arsitektur | docHeight < rentang scroll reference | preskripsi maxScroll, bukan docHeight (F109) |
| matriks-tanpa-intrinsik | scale 2,11× harfiah → batu keluar frame | turunkan scale dari siluet antar-frame, bukan matriks (F107) |

### Berikutnya

1. Rubrik buta: sisi Claude berjalan; sheet Alvn + selisih dicatat sebagai data.
2. REAL-02c kandidat: ulangi 02a dengan constraint terkoreksi F25 (maxScroll ≥ 2700, arsitektur bebas) — ukur apakah seed langsung lebih baik dari 12,80%.
3. Standarkan perbandingan kurva koreografi (data-el vs anchor) sebagai alat skor, bukan catatan manual di deviations.

---

## BUILD-01 — membangun dari aturan, bukan mereproduksi referensi

**Pertanyaan:** apakah pipeline empat-gerbang bisa dipakai **membangun**, bukan hanya menilai reproduksi?
**Target dummy:** Rimbun — pemantauan karbon tanah untuk perkebunan rakyat. Brief sengaja tipis (`BUILD-01/brief.md`).
**Protokol + kriteria gagal ditulis sebelum render pertama:** `BUILD-01/protocol.md`. **Hasil lengkap:** `BUILD-01/results.md`.

### Temuan

**F47 — `design-rules.js` memberi KHAS 3/4 pada halaman yang praktis kosong.** gionatannese.com pada settle 4 detik masih di layar loader: 99,88% putih, 3 ukuran font, area teks 0,4% viewport. Tiap sinyal "pangsa non-stok" lulus telak justru karena nilainya cuma segelintir. Penjaga validitas ditambahkan. Ambang pertama (≥12 elemen teks) **menolak seluruh set kalibrasi** — dan yang salah memang ambangnya: sebuah hero sengaja hanya 7 elemen teks, jadi jumlah elemen tidak bisa mengukur "apakah halaman termuat". Area teks bisa, dan memisahkan ~9×: loader 1,26% vs tiap kontrol terender 11,6–14,3%. Skor kalibrasi tidak bergeser sesudahnya.

**F48 — `scaleFit` melaporkan rasio yang tidak teridentifikasi.** Halaman dibangun pada rasio 1,15; alat melaporkan 1,125. Dengan 4 ukuran kedua rasio muat 4/4, dan pemutus serinya **urutan array**. Diperbaiki jadi residu terkecil (1,15: 0,0071 vs 1,125: 0,032), plus flag `identified: false` bila rasio lain juga muat. FC5 memakai flag itu untuk menolak mengklaim rasio sebagai bukti. Pelajaran umum: **sebuah parameter yang cocok belum tentu parameter yang teridentifikasi.**

**F49 — `ritme spasi` gagal di 4 dari 4 situs produksi.** alethia, pachama, watershed, gionatannese: `baseUnit` tak terdeteksi di satu pun. Konsekuensinya untuk BUILD-01: unit dasar 6px ditandai `"provenance": "pilihan"`, bukan `"data"` — kami menolak mengarang turunan data. Terbuka: apakah sinyal ini salah ukur (ruang seluruh-dokumen pada halaman multi-scene, sama seperti §6 DESIGN-RULES) atau situs produksi memang tidak memakai satu unit dasar.

**F50 — Tiga referensi sedomain konvergen cukup sempit untuk jadi aturan.** measure 41/42/42 karakter per baris; rasio skala 1,15/1,15/1,125; tracking display mengetat seiring ukuran. Yang penting: measure itu **jauh lebih sempit dari HERO-01 kami sendiri (59)** — aturan turunan data membawa informasi yang tidak akan kami tebak sendiri.

**F51 — Halaman pertama yang dibangun lewat pipeline lolos empat gerbang.** G4 4/4·4/4 · G2 nol temuan tinggi · G3 0 patah dari 69 keadaan · FC5 8/8. Tak satu pun kriteria gagal yang ditulis di muka terpicu. Kedua prediksi bertahan: `ritme spasi` lulus (halaman pertama di korpus yang begitu) dan measure mendarat 47 di dalam pita prediksi 44–50.

**F52 — G4 buta terhadap komposisi.** v1 lolos semua gerbang sambil menyisakan separuh kanan halaman kosong. v2 mengisinya dengan panel profil inti tanah, **setiap nilai sistem desain identik**. Skor G4 keduanya persis 4/4·4/4. Kekhasan nilai bukan kualitas tata letak. Ini menaikkan §6 `DESIGN-RULES.md` dari peringatan menjadi bukti terukur — dan memberi pasangan kalibrasi gratis: metrik komposisi apa pun **wajib memisahkan v1 dari v2**, karena keduanya berbeda hanya pada sumbu itu.

**F53 — FC5 menggantikan G1 untuk halaman yang dibangun.** Tanpa referensi piksel, gerbang fidelity kosong; membiarkannya "lulus" akan jadi gerbang hampa. Penggantinya: ekstrak ulang sistem desain dari halaman jadi, bandingkan dengan berkas aturan. 8 cek, termasuk penolakan eksplisit untuk mengklaim parameter yang tak teridentifikasi (F48).

**Temuan sedang G2, dijawab dengan pengukuran, bukan argumen.** Auditor menandai "campuran pemusatan dan offset paku". Probe tinggi-viewport × tinggi-konten memisahkan tiga cara: Rimbun tanggap keduanya (6/6 cocok prediksi) = dihitung; referensi HERO-01 tanggap konten saja (section tinggi-tetap); B2 tak tanggap apa pun (`top`=0 selalu) = dipaku. Efek samping tak terduga: pada konten panjang referensi HERO-01 mendorong isinya ke `top = −41` (keluar ke atas viewport); artefak ini tidak pernah.

### Batas yang dinyatakan

- **Yang membangun adalah saya, bukan agent buta.** Terbukti: aturannya cukup dan bisa diikuti. **Tidak** terbukti: agent sembarang akan mematuhinya.
- **G3 memisahkan lemah di testbed ini.** 31 dari 31 kegagalan tiap artefak HERO-01 terjadi di lebar <1440 karena keluarga itu lebar-tetap 1440px. Hanya 3 (`head@1440` pada B2, cacat `nowrap`) yang benar-benar membedakan.
- Produknya dummy: yang diuji kelayakan pipeline, bukan kecocokan pasar.

**F54 — Gerbang komposisi belum terbentuk; dua percobaan, dua kegagalan pra-registrasi.** Cacat yang dikejar: v1 lolos empat gerbang dengan separuh kanan halaman kosong (F52).

*Percobaan 1 — `fill` (rentang pita relatif lebar yang halaman itu sendiri tunjukkan).* Prediksi: selisih v1–v2 > 0,15. Hasil: v1 0,745 · v2 0,774 · hero-ref 0,764 · B3-struct 0,752 — keempatnya berimpit dalam 0,03. **Mati.** Sebabnya jelas sesudahnya: baris metrik v1 membentang penuh, jadi geometri batas v1 dan v2 nyaris sama; yang berbeda massa di dalamnya, bukan rentangnya. Sinyal turunannya, `sidedness`, benar menolak menghukum pemusatan (hero-ref, B3-struct, D2 = 0,000) tapi tidak memisahkan cacatnya (v1 0,391 vs v2 0,226 — v2 juga tinggi).

*Percobaan 2 — `occupancy` (luas 2D pada kotak-batas isi).* Prediksi 4: selisih > 0,15. Hasil: v1 0,344 · v2 0,481 → **0,137, gagal**. Prediksi 5 bertahan: kontrol terpusat (0,580–0,587) tidak lebih rendah dari v1. Urutannya benar — v1 terendah dari lima artefak — tapi ambang pra-registrasi tidak tercapai, dan ada kerancuan yang lebih serius: v2 (0,481) tetap jauh di bawah semua kontrol satu-kolom, sehingga occupancy tampaknya mengukur **jumlah kolom**, bukan mutu komposisi.

**Tidak dinaikkan jadi G5.** Dan satu catatan metodologis yang mengikat ke depan: sesudah percobaan 1, pasangan v1/v2 **bukan lagi holdout** — metrik yang memisahkannya sekarang adalah bukti yang lebih lemah daripada kalau ia berhasil pada percobaan pertama. Gerbang komposisi butuh pasangan baru yang belum pernah dilihat.

### Addendum REAL-02 — Rubrik buta sisi Claude (6 Agustus 2026)

Penilai Claude konteks segar, frame 720×450, label acak X/Y (mapping tersegel: X=02b, Y=02a). Artefak: `results/rubrik/rubric-claude.json`.

| Kondisi | Komposisi | Tipografi | Koreografi | Placeholder | Total |
|---|---|---|---|---|---|
| 02b loop (X) | 5 | 5 | 4 | 4 | **18/20** |
| 02a seed (Y) | 2 | 3 | 2 | 3 | **10/20** |

**F110 — Rubrik buta memisahkan kondisi yang diff pikselnya hampir sama (11,11% vs 12,80%): 18 vs 10.** Catatan penilai menyebut persis deviasi yang loop perbaiki (accordion 01–05 render penuh di y1500, blok pinned y2700 sejajar ±, fase transisi) tanpa tahu mana yang mana. Konfirmasi F106: di target ber-media kaya, diskriminator kualitas adalah rubrik + koreografi; diff piksel masked hanya lantai placeholder. Sheet Alvn menyusul; selisih Claude-vs-Alvn dicatat sebagai data (pola REAL-01).

---

## BUILD-02 — brief tipis ke agent: tanpa aturan vs dengan aturan

**Pertanyaan:** apakah **agent** yang diberi brief ambigu menghasilkan sesuatu yang expert, dan apakah aturan turunan data yang membuat selisihnya?
**Desain:** 6 agent (3 N tanpa aturan, 3 R dengan aturan), model sonnet, brief dan syarat harness identik, aturan dibersihkan dari bocoran metrik, agent dilarang membaca berkas repo lain.
**Protokol + kriteria gagal ditulis sebelum agent pertama:** `BUILD-02/protocol.md`. **Hasil lengkap:** `BUILD-02/results.md`.

### Temuan

**F55 — Prediksi utama salah; FC-A terpicu.** Prediksi: median KHAS N ≤ 2/4. Hasil: **4/4 di tiga dari tiga**. Sebabnya jelas sesudahnya — sumbu KHAS mengukur pangsa **nilai stok framework**, dan agent yang menulis CSS mentah tidak memakai framework, jadi tidak ada default untuk dipungut. F45 tetap benar; yang salah asumsi saya bahwa keluaran agent akan menyerupai halaman berbasis framework. **Sumbu KHAS bukan alat untuk menilai keluaran agent.**

**F56 — Efek aturan nyata, tanpa tumpang tindih, di sumbu lain.** BERISISTEM 2/4·2/4·2/4 → 4/4·4/4·3/4. FC5 1·2·1 dari 8 → 7·8·7 dari 8. Konkretnya: N memakai 9–12 ukuran font praktis acak (11,12,13,14,15,16,17,18,19,27,30,58) dan **tanpa unit dasar spasi di ketiganya**; ketiga R memakai persis [13,17,26,52] dan tangga 6. Kuadran **"khas tapi kacau"** yang saya sebut kemungkinan teoretis di `DESIGN-RULES.md` §2 ternyata **modus default keluaran agent**.

**F57 — G2 dan G3 nol pemisahan.** Nol temuan tinggi di 6/6; nol patah dari 69 keadaan di 6/6. Agent yang menulis dari nol sudah memusatkan dengan flex, tidak memaku offset, tidak memakai `nowrap`. Aturan mekanisme kami tidak menambah apa pun pada model ini — dan kekhawatiran kontaminasi G2 (prediksi 4) jadi tidak relevan karena tak ada selisih untuk dicemari.

**F58 — Konvergensi gaya rumah: definisi "generik" yang G4 lewatkan seluruhnya.** Ketiga artefak N nyaris tak bisa dibedakan satu sama lain — latar hijau gelap, aksen lime, frasa heading ber-gradien, kartu data melayang, baris statistik. Terukur pada ground: N1 h70 s0,17 l0,07 · N2 h136 s0,27 l0,08 · N3 h142 s0,44 l0,07. **Tiga agent independen, tanpa instruksi warna, sebaran lightness 0,01.** Dan ketiganya KHAS 4/4. KHAS mengukur **asal-usul nilai**; gaya rumah yang dianut model memakai angka custom di setiap properti sehingga lolos telak. Definisi operasional yang tersedia: **konvergensi antar sampel independen**. Asimetri yang wajib dinyatakan bila metrik ini dibangun — R juga konvergen, tapi karena aturannya memaksa; konvergensi hanya jadi bukti generik bila tak ada artefak aturan bersama yang menjelaskannya.

**F59 — Ekstraktor buta terhadap typeface.** `design-rules.js` tidak pernah mengekstrak `font-family` (nol kemunculan), sehingga `design-rules.json` tak memuat typeface dan ketiga R jatuh ke `-apple-system`. Keputusan tipografi paling kasatmata pada sebuah halaman tidak ada di dalam "sistem desain" yang kami ekstrak. Ini juga perbedaan karakter terbesar antara BUILD-01 v2 (serif display) dan ketiga R — dan tak satu pun gerbang melihatnya.

**F60 — FC-B tidak terpicu: aturannya bisa diikuti agent.** Ketiga R mencapai BERISISTEM ≥3/4 dan FC5 ≥7/8. Ini menutup batas yang dinyatakan terbuka di `BUILD-01/results.md` §6 ("yang membangun adalah saya, bukan agent buta"). FC-C juga tidak terpicu.

### Batas

- Satu model (sonnet), satu brief, n=3. Gaya rumah yang teramati adalah gaya rumah **model ini pada brief ini**.
- Konvergensi terukur baru pada `bodyBg` + tiga warna teratas. Kesan "tiga halaman ini kembar" masih penilaian mata.
- Ketiga R mewarisi cacat komposisi BUILD-01 v1 (separuh kanan kosong) — konsisten F52/F54, dan tetap tak terlihat oleh gerbang mana pun.

**F61 — Diagnostik typeface: 3 dari 3 situs produksi menamai hurufnya, 0 dari 9 artefak agent melakukannya.** Ekstraksi `font-family` ditambahkan ke `design-rules.js` (menutup F59). Stack UI sistem diperlakukan seperti nilai stok framework: memancarkan `-apple-system, BlinkMacSystemFont, "Segoe UI", …` bukan memilih huruf, melainkan **menolak memilih**.

| halaman | huruf | stack sistem |
|---|---|---|
| alethia.earth | Geist | 0% |
| pachama.com | Telegraf Bold + Inter (dipasangkan) | 0% |
| watershed.com | messinaSans | 0% |
| BUILD-01 v1/v2 (dibangun tangan) | Georgia + Helvetica Neue (dipasangkan) | 0% |
| **HERO-01 reference** | system-ui | **100%** |
| B3-struct · kontrol generik | ui-sans-serif | 100% |
| BUILD-02 N1·N2·N3 | Segoe UI / -apple-system | 100 / 93 / 100% |
| BUILD-02 R1·R2·R3 | -apple-system | 100% |

Pemisahannya sempurna dan sinyalnya lebih tajam dari tracking optis: keenam artefak agent **menyetel tracking optis** (semuanya KHAS 4/4), tapi **tak satu pun menamai huruf**. Yang paling tidak nyaman: **HERO-01 reference** — target yang selama ini kami sebut expert dan beri 4/4·4/4 — 100% system stack. Referensi sintetis kami sendiri tak pernah memutuskan hurufnya.

Satu positif palsu ditemukan dan diperbaiki: nama keluarga sering membawa bobot (alethia memancarkan `Geist Medium` untuk display, `Geist` untuk body), sehingga terbaca sebagai dua huruf dipasangkan padahal satu huruf dua bobot. Sufiks bobot/gaya dinormalisasi; pachama (Telegraf vs Inter) dan BUILD-01 v2 (Georgia vs Helvetica Neue) tetap terbaca dipasangkan.

**Belum dijadikan sinyal berskor.** Menambahkannya mengubah maksimum sumbu KHAS dari 4 jadi 5 dan menggeser setiap angka yang sudah tercatat di FINDINGS, `DESIGN-RULES.md`, dan ketiga tabel kalibrasi. Bukti pemisahannya kuat (3/3 vs 0/9) tapi promosinya adalah keputusan terpisah yang harus dijalankan bersama kalibrasi ulang penuh, bukan diselipkan.

**Yang sudah dipasang:** `typeface` masuk `BUILD-01/design-rules.json` sebagai aturan (`provenance: pilihan` — ketiga referensi memakai huruf berlisensi yang tak tersedia lokal, jadi yang bisa disalin adalah **keputusannya**, bukan nilainya), dan **FC5 kini punya cek kesembilan**. Ceknya menggigit: BUILD-01 v1/v2 → 9/9; ketiga R turun jadi 7·8·7 dari **9** karena memakai stack sistem.

---

## F62 — Promosi sinyal kelima dan kalibrasi ulang penuh

**Tanggal:** 6 Agustus 2026. **Berlaku untuk semua angka KHAS sesudah tanggal ini.**

> **Skala sumbu KHAS berubah dari 4 menjadi 5 sinyal.** Setiap angka `KHAS x/4` di entri bertanggal lebih awal memakai skala lama dan **tidak boleh dibandingkan langsung** dengan `x/5`. Entri lama sengaja **tidak ditulis ulang** — ia catatan pengukuran pada saat itu.

`huruf bernama` (pangsa area stack UI sistem ≤20%) dipromosikan dari diagnostik jadi sinyal berskor. Dasarnya F61: pemisahan terukur **0% vs 93–100%**, tanpa satu pun pengamatan di antaranya, sehingga ambang mana pun di rentang itu memberi hasil sama — ini bukan ambang hasil penyetelan.

**Ambang gerbang naik 3/4 → 4/5.** Itu bukan pengetatan melainkan **pelestarian makna**: pada 4 sinyal, `≥3` berarti *paling banyak satu saluran dibiarkan pada default*; pada 5 sinyal, makna yang sama adalah `≥4`.

### Kalibrasi ulang penuh — 20 halaman

| Halaman | KHAS | BERISISTEM | Vonis |
|---|---|---|---|
| kontrol generik | **0/5** | 4/4 | berisistem tapi memakai nilai stok |
| **alethia.earth** | **5/5** | 2/4 | khas; koherensi lihat DESIGN-RULES §6 |
| **watershed.com** | **5/5** | 3/4 | khas + berisistem |
| pachama.com | 3/5 | 3/4 | berisistem tapi memakai nilai stok |
| **BUILD-01 v1 · v2** | **5/5** | 4/4 | khas + berisistem |
| HERO-01 reference | 4/5 | 4/4 | khas + berisistem |
| B3-struct · D1 · D2 · A0 | 4/5 | 3/4 | khas + berisistem |
| BUILD-02 R1 · R2 · R3 | 4/5 | 4/4 · 4/4 · 3/4 | khas + berisistem |
| BUILD-02 N1 · N2 · N3 | 4/5 | **2/4** | khas tapi kurang berisistem |
| D0-direct | 3/5 | 2/4 | **generik** (sebelumnya "khas tapi kurang berisistem") |
| D0b-direct | 3/5 | 4/4 | **berisistem tapi memakai nilai stok** (sebelumnya "khas + berisistem") |
| B0-direct | 2/5 | 3/4 | berisistem tapi memakai nilai stok |

**Hanya dua artefak berubah kelas, keduanya generasi-langsung** — D0 dan D0b, yang kehilangan angka pada radius stok *dan* huruf. D0b kehilangan status "expert" yang sebelumnya dipegangnya; itu koreksi, bukan kecelakaan skala.

**Langit-langit 5/5 dicapai tepat oleh empat halaman:** dua situs produksi nyata (alethia, watershed) dan dua halaman yang dibangun terhadap aturan turunan data (BUILD-01 v1, v2). Tak satu pun artefak agent mencapainya; tak satu pun reproduksi.

**Satu ketidaknyamanan yang dinyatakan, bukan disembunyikan:** pachama.com — situs produksi nyata — mendapat **3/5** dan gagal gerbang KHAS. Buktinya konkret dan bisa dibantah: 82% ukuran fontnya nilai stok Tailwind, dan tracking optisnya 0,0034em (di bawah ambang 0,004). Metrik ini mengatakan pachama adalah situs Tailwind dengan huruf kustom. Itu klaim yang bisa salah, dan dibiarkan berdiri sebagai klaim.

**Yang sinyal ini tetap tidak lakukan:** ia menilai apakah huruf **dipilih**, bukan apakah pilihannya **tepat**. Georgia dan huruf berlisensi yang buruk mendapat angka sama. Dan ia tidak menyentuh F58 sama sekali — ketiga artefak N tetap kembar satu sama lain di 4/5.

**Catatan koordinasi:** `BUILD-03` (sesi paralel) sedang mengukur konvergensi antar sampel memakai `design-rules.js`. Pengukuran yang diambil sebelum 6 Agustus memakai skala 4 sinyal.

### Addendum REAL-02 — 02c seed terkoreksi F109 + instrumen choreo v1 (6 Agustus 2026)

**02c:** prompt 02a dengan satu intervensi terisolasi: KONTRAK SCROLL (scrollHeight−900 ≥ 2700; koreografi 1:1 vs scrollY reference; arsitektur bebas) menggantikan preskripsi docHeight. Artefak: `runs/REAL-02c/index.html`, `results/score-02c.txt`.

| Kondisi | Diff masked mean |
|---|---|
| 02a seed lama | 12,80% |
| 02b seed lama + loop | 11,11% |
| **02c seed terkoreksi** | **9,56%** |

**Instrumen choreo v1 (`tools/choreo-compare.js`):** bandingkan kurva per anchor (opacity + viewport-y vs scrollY, gated visibilitas) antara dua sweep-log. Sisi reference diekstrak dari situs hidup sebagai INSTRUMEN terdokumentasi (`results/ref-choreo/`), dicek konsisten terhadap frame beku (vision-chip op=1 @y900 ✓; step-01 op=1 @y1500 ✓). Keterbatasan v1: tak melihat oklusi antar-scene (elemen tertumpuk terbaca "visible") → dVy posisi pre-pin (step @y0) artefak; nav/hero exit tetap sinyal sahih.

**F111 — Seed terkoreksi mengalahkan seed+loop protokol lama (9,56% vs 11,11%): bug protokol bisa menjadi batas yang lebih besar daripada ketiadaan loop.** Kontrak scroll memperbaiki koreografi posisi secara langsung (step dVy 326→14px vs reference). Loop di protokol lama sebagian mengkompensasi bug protokol kami sendiri, bukan hanya kelemahan agent. Aturan: perbaiki kontrak pengukuran sebelum menambah intervensi — investasi "loop" (F14) berlaku juga di level harness/protokol. Sisa gap choreo 02c: timing exit hero (reference mengosongkan hero sebelum y300; 02c masih menampilkannya, dOp 1,0 @y300) — kelas timing yang sama yang dulu diperbaiki loop 02b.

---

## BUILD-03 — jarak idiom antar sampel independen (6 Agustus 2026)

**Pertanyaan:** apakah halaman yang lulus keempat gerbang berbeda dari **halaman berikutnya yang akan dibuat model yang sama**? Protokol dipra-registrasi di `BUILD-03/protocol.md` sebelum satu agent pun dijalankan; alat ukur `tools/idiom-distance.js`; seluruh angka di `BUILD-03/idiom-distance.json`.

**Kelompok:** N(A) n=5 (Rimbun, tanpa aturan; N1–N3 dari BUILD-02 + N4–N5 baru) · R(A) n=5 (Rimbun, dengan `design-rules-agent.json` beku) · X(B) n=3 (brief katering "Pinggan", tanpa aturan) · **H** n=3 (alethia.earth, pachama.com, watershed.com — tiga tim desain manusia independen, sedomain, diekstrak ulang dengan ekstraktor yang sama).

**F63 — Lantai instrumen 0,0000 persis.** N1 diekstrak dua kali dari berkas identik (`BUILD-03/measure/N1.json` vs `N1b.json`): `within.lantai.channels` = 0 di sepuluh saluran, `layout.iou` = 1,0000, `rgbRepeat` = 14 (halaman berbagi 14 nilai RGB dengan dirinya sendiri); saluran komposisi tak terukur karena ekstraksi ganda memakai artefak yang sama. Tidak ada angka BUILD-03 yang perlu ditulis "tak terbedakan dari nol"; ekstraktornya deterministik.

**F64 — Model 93× lebih rapat daripada manusia pada ground.** `perSample."N(A)"[].ground.l` = 0,071 · 0,080 · 0,071 · 0,084 · 0,084 (rentang **0,013**); `within."N(A)".channels."ground.l".median` = **0,0098**. Kontrol manusia `within.H.channels."ground.l".median` = **0,9098** (alethia l 0,09 · pachama 1,00 · watershed 1,00). Saluran measure senada: jarak median karakter/baris N **3** vs H **19**. Berlawanan arah pada **himpunan ukuran font**, di mana manusia justru lebih rapat (H 0,5000 vs N 0,6923) — model konvergen pada warna dan measure sambil berantakan pada skala tipe, persis kuadran "khas tapi kacau" (F56).

**F65 — Konvergensi tanpa aturan bersama, sampai ke bilangan bulatnya.** Ketiga artefak brief katering memakai `rules.colour.bodyBg` = **`rgb(251, 243, 231)`** — identik (`BUILD-03/measure/X1.json`, `X2.json`, `X3.json`). Jarak ground X(B) = 0 di lightness, saturation, dan hue; jarak hue aksen median 0,0650 (≈12°, terracotta ketiganya). Kondisi R juga berjarak 0 pada ground — **tetapi karena nilainya tertulis di berkas aturan**. X mencapainya tanpa artefak aturan apa pun, yang persis memenuhi definisi operasional "generik" (konvergensi yang tidak dapat dijelaskan aturan bersama).

**F66 — Gaya rumahnya struktural, bukan kromatik.** Warna bergeser penuh mengikuti domain: ground l 0,071–0,084 (karbon tanah) → 0,945 (katering); aksen hijau/lime (77°–121°) → terracotta. Tata letaknya **tidak** bergeser: `between."X(B) × N(A)".channels."layout.centroid".median` = **0,0564**, lebih kecil daripada `within."N(A)"` = **0,0799**. IoU isi searah (lintas-brief 0,3123 vs dalam-brief 0,2781). **Dua halaman dari dua domain berbeda lebih mirip satu sama lain daripada dua halaman dari domain yang sama.** Mata mengonfirmasi: pil eyebrow · heading dengan satu baris berwarna aksen · deskripsi · tombol isi ber-panah + tombol garis · garis rambut · baris statistik 3+1 · dua kartu pil melayang di kanan — sama di kedua brief.

**F67 — Konvergensi menembus teks, dan tak ada gerbang yang membacanya.** Label `secondary-cta.text` X1 · X2 · X3 = **"Lihat Menu Minggu Ini"**, identik 3 dari 3 (`BUILD-03/measure/X*.layout.json`). Eyebrow X1 dan X3 identik ("KATERING KANTOR HARIAN"). Angka kredibilitas **karangan** "18.400 ha" muncul di N4, N5, **dan R4** — tiga agent independen di **dua kondisi berbeda** mengarang bilangan yang sama (grep `BUILD-0{2,3}/runs/*/index.html`). Kelima gerbang mengukur piksel, mekanisme, kekokohan, kekhasan nilai, dan kepatuhan aturan; **tak satu pun membaca kalimat di halaman**.

**F68 — Asimetri "aturan memaksa konvergensi" terkonfirmasi sebagian; satu klasifikasi saya salah.** R rapat di semua saluran yang diatur (ground 0, aksen 0, himpunan ukuran 0) — kontrol yang memang harus terjadi. Pada **sentroid isi** aturan tidak merapatkan apa pun (R 0,0826 vs N 0,0799), sesuai prediksi 4. Tetapi pada **komposisi** R **0,1355** vs N **0,2859**: lebih rapat pada saluran yang protokol tandai "tidak diatur" → **FC-2 terpicu**. Sebabnya berkas aturan memuat blok `mechanism` (flex centering, tanpa posisi absolut) yang memang berbicara soal mekanisme tata letak. Klasifikasinya yang keliru, bukan datanya; klaim "konvergensi menembus aturan" karenanya hanya disandarkan pada sentroid isi dan huruf. Huruf: 4 dari 5 R jatuh ke `-apple-system`, R5 ke `ui-serif` — nol keputusan huruf, persis seperti F59 memperkirakan.

**F69 — Cacat alat ukur yang membalik vonis sebuah prediksi, dicatat sebagai pasca-data.** Pemilih aksen v1 mengurutkan gabungan tiga daftar warna yang `areaShare`-nya **berpenyebut berbeda** (area latar / tinta / gradien), sehingga memilih wash gradien beralpha 0,10 ketimbang lime `rgb(156,177,102)` yang menutupi 17,4% area tinta. Prediksi 2 (aksen di pita 60°–150°) gagal 2/5 dengan v1 dan lulus **5/5** dengan v2 (syarat alpha ≥ 0,5, warna cat didahulukan). Perbaikannya dilakukan **setelah** melihat data dan arahnya menguntungkan hipotesis; yang membelanya, alasannya visual, berlaku sama untuk semua kelompok, dan efeknya pada kontrol manusia praktis nol (H 0,4455 → 0,4508). Kedua versi tetap dilaporkan berdampingan.

**F70 — G4 lima-sinyal tetap buta terhadap kekembaran.** N4 dan N5 punya ground `rgb(27,20,16)` identik, huruf Iowan Old Style identik, lima ukuran font identik, dan frasa heading ber-gradien lime→amber yang sama — dan keduanya mendapat **KHAS 5/5**, termasuk sinyal "huruf bernama" yang baru dipromosikan (F62). Sinyal itu benar sebagai ukuran kekhasan **nilai**; ia buta terhadap kekhasan **halaman** karena setiap sumbu G4 menilai satu artefak dalam isolasi. Itu batas jenis pengukurannya, bukan cacat implementasi yang bisa ditambal.

**Konsekuensi untuk gerbang.** Kekhasan tidak dapat dinilai dari satu artefak. Bentuk gerbang penggantinya: **jarak artefak terhadap n sampel model tanpa-aturan pada brief yang sama** — aturan proyek berhasil ketika halamannya jauh dari apa yang model buat sendirian, bukan ketika ia "khas" menurut skor isolasi.

**Batas.** Prompt N4–N5 adalah **rekonstruksi** dari `BUILD-02/protocol.md` §2, bukan salinan byte-identik; datanya membenarkan sebagian (jarak lightness batch1×batch2 0,0137 = setara jarak dalam-kelompok) dan membatasi sebagian (hue bergeser 0,6364 ≈ 114°, jumlah ukuran 9–12 → 5, huruf stack sistem → serif bernama). **Yang invarian adalah "gelap" dan tata letaknya, bukan "hijau"**; konvergensi sangat rapat untuk prompt yang persis sama dan bergeser bila kalimat promptnya bergeser. H tidak punya markup `data-el` sehingga tiga saluran tata letak **tidak dapat** dibandingkan dengan manusia — "manusia lebih beragam secara struktural" belum diukur dan tidak diklaim. Saluran `rgbRepeat` post-hoc. Satu model (sonnet), dua brief, n=5 dan n=3: yang diklaim pemisahan bersih, bukan signifikansi.

**F71 — Aturan proyek membeli pigmen dan tipografi; ia belum membeli struktur.** Perbandingan yang tidak dipra-registrasi dan seharusnya ada sejak awal, karena inilah pertanyaan kapabilitasnya (`between."R(A) × N(A)"`). Pada saluran yang diatur, aturannya bekerja telak: jarak R terhadap gaya rumah **0,8529** pada ground lightness, **16** pada karakter/baris — dan pada measure R mendarat **dekat tiga situs produksi manusia** (`between."R(A) × H"` = 4). Pada **sentroid tata letak** jaraknya hanya **0,1042**, sementara dua sampel N acak sudah berjarak **0,0799** satu sama lain; sebagian dari geseran kecil itu pun berasal dari blok `mechanism`, bukan dari sistem desainnya. Digabung dengan F66 (gaya rumah bersifat struktural), ini menunjuk satu langkah kapabilitas yang konkret: **berkas aturan harus memuat keputusan komposisi/tata letak**, bukan hanya token warna, tipografi, dan spasi — karena saluran tempat gaya rumah tinggal justru yang paling sedikit disentuhnya.

**F72 — FC-2 BUILD-03: dua penjelasan cukup, arah tidak stabil.** `BUILD-03/results.md` mengatribusikan keunggulan komposisi R ke kekeliruan klasifikasi (blok `mechanism` memang mengatur mekanisme tata letak). Verifikasi independen menemukan sebab kedua yang berdiri sendiri: **efek batch**. Komposisi R = 0,1355 terletak **di antara** N batch1 (0,1752) dan N batch2 (0,0528) — arah selisihnya terbalik bila N batch2 dipakai sendiri. Jadi FC-2 tidak dapat dibaca sebagai bukti konvergensi menembus aturan maupun sebagai bantahannya.

Empat klaim mencolok BUILD-03 diperiksa ulang dari artefak dan **semuanya cocok**: ground X `rgb(251,243,231)` identik 3/3; "18.400 ha" di N4, N5, **dan R4** (tiga agent, dua kondisi); N4/N5 ground dan huruf identik; CTA sekunder "Lihat Menu Minggu Ini" identik 3/3. Catatan alat: `grep` atas HTML gagal menemukan teks CTA karena tersarang di anak elemen, dan sempat terbaca sebagai bantahan — `*.layout.json` yang benar.

Yang tidak tergoyang oleh perkara batch maupun FC-2: ground lightness N 0,0098 vs H 0,9098; aksen hijau/lime 5 dari 5; tata letak lintas-domain (0,0564) lebih dekat daripada dalam-domain (0,0799). Yang **tidak** selamat dan tidak boleh diklaim: hue latar dan huruf sebagai bagian gaya rumah — batch1 tidak menamai huruf sama sekali, batch2 menamai serif yang sama.

---

## BUILD-04 — aturan susunan, kedalaman, dan ornamen

**Pertanyaan:** bila berkas aturan memuat keputusan susunan/kedalaman/dekorasi — bukan hanya token — apakah artefaknya lepas dari gaya rumah dan berhenti kosong separuh kanan?
**Desain:** 3 agent (S1–S3), sonnet, `design-rules-v2.json`; pembanding R n=5 dan N n=5 yang sudah ada. Protokol dan kriteria gagal di `BUILD-04/protocol.md`, hasil di `BUILD-04/results.md`.
**Alat baru:** `tools/structure-rules.js` — ekstraksi susunan/kedalaman/dekorasi, **tanpa skor** (menilai sebelum punya aturan adalah kesalahan F43).

**F73 — Aturan susunan dan ornamen bisa ditulis, dan agent mematuhinya.** Datanya lebih dulu membalik dugaan: ketiga situs produksi justru **miskin** dekorasi (gradien 0·1·0, blur bayangan 0–2px) sementara model tanpa aturan menumpuknya (gradien 3–5, blur 34–45px) — kelebihan model bukan tanda expert. Yang **absen** dari halaman beraturan kami bersifat mutlak: nol SVG, nol z-level, nol pelapisan, nol transparansi, nol panel visual, sementara ketiga referensi punya semuanya. Aturan v2 karenanya bekerja dua arah: menaikkan ilustrasi dan pelapisan, menahan gradien dan blur. Hasil 3/3 pada setiap penghitung: gradien ≤1, blur 8px, svg 5, z-level 2, tumpang tindih ≥1, 3D 0. Occupancy 0,608·0,532·0,513 melampaui R (0,451·0,477) dan v2 (0,481); sidedness turun ke 0,143–0,248. **S1–S3 adalah artefak buatan agent pertama yang mencapai KHAS 5/5 · BERISISTEM 4/4.** G2 nol temuan tinggi, G3 0 patah dari 69, FC5 9/9·7/9·8/9.

**3D dicoret sebagai sumbu berdasarkan data**, bukan selera: referensi memakainya 0 · 0 · 2. Ia bukan penanda keahlian di domain ini.

**F74 — Saluran sentroid tata letak buta terhadap apa yang diubah.** Ujian pokok F71: jarak S→N **0,1277** vs R→N 0,1042 — lolos ambang FC-a hanya **0,0035**, dan sebaran **dalam-S (0,1427) melampaui jarak S→N** itu sendiri. Sebabnya bisa ditunjuk: `CONTENT_ELS` di `idiom-distance.js` adalah tujuh elemen **teks** saja, sehingga panel visual, kartu menggantung, dan ilustrasi — persis yang ditambahkan aturan ini — tidak masuk hitungan. Klaim "lepas dari gaya rumah secara struktural" karenanya **belum terukur**, bukan terbantah. Perbaikan jelas: masukkan blok bukan-teks ke saluran tata letak; `structure-rules.js` sudah mengukurnya.

**F75 — Lima gerbang hijau pada halaman yang terlihat rusak.** Ketiga artefak lolos G2, G3, G4 (5/5·4/4), dan FC5 tinggi. Mata berkata lain: S1 baik; **S3 kartu menggantungnya menutupi nilai baris 20–30 cm**; **S2 rusak** — teks di dalam SVG membesar tak terkendali, kapsion terpotong di tengah kata, dan baris metrik berakhir di **y=1019 pada viewport 900px**. Dua lubang konkret yang ditemukan hanya karena rendernya dilihat: (a) **G3 hanya memeriksa overflow horizontal dan pelarian container — bukan konten yang jatuh di bawah lipatan**; (b) aturan `depth` menuntut "tumpang tindih ≥1" **tanpa melarang oklusi**, dan agent memenuhinya secara harfiah. Keduanya dapat ditambal.

---

## BUILD-05 — aturan komposisi masuk berkas aturan (6 Agustus 2026)

**Pertanyaan:** F71 menyimpulkan aturan kami membeli pigmen tetapi tidak membeli struktur. Kalau keputusan komposisi dimasukkan ke berkas aturan, apakah strukturnya ikut terbeli? Protokol dipra-registrasi di `BUILD-05/protocol.md`; alat baru `tools/hero-composition.js`; satu variabel yang berubah (blok `composition`), n=5 (RC1–RC5), model sonnet, brief dan harness identik BUILD-02/03. **Koordinasi:** `BUILD-04` (sesi paralel) menguji tiga blok sekaligus; F73–F75 dari sana dipakai di sini dan berkasnya tidak disentuh.

**F76 — Alat komposisi bebas-markup butuh tiga iterasi, dan kesimpulan pertamanya salah.** `composition.js` tidak bisa menurunkan aturan komposisi karena menuntut `[data-el="container"]` yang tak ada di situs nyata. Alat penggantinya gagal dua kali sebelum benar: (1) backdrop full-bleed menelan bingkai — ketiga referensi terbaca "1 kolom, 100% lebar"; (2) pita selebar viewport (wrapper/strip berlatar) menelan bingkai lagi; (3) persentil per-kotak meleset saat jumlah kotak antar sisi timpang — dua puluh atom teks di kiri membuat persentil-90 tepi kanan mendarat di dalam kolom teks. Akibat iterasi 3: RC3/RC4 terbaca lebar 35–39% dan paruh kanan **0%**, dan saya menyimpulkan "hanya 2 dari 5 agent mengikuti aturan komposisi". **Kesimpulan itu salah.** Yang membongkarnya bukan angka melainkan render RC4 yang jelas mengisi paruh kanan sambil diberi skor 0%. Basis final: bingkai tertimbang-luas (pita x yang memuat 90% tinta visual). Ketiga kegagalan tercatat di komentar alatnya, dan basis lama tetap dipancarkan di `*.comp.json`.

**F77 — Aturan komposisi bisa ditulis dari data, diikuti agent, dan efeknya besar serta seragam.** Basis tinta, `BUILD-05/measure/*.comp.json`:

| | lebar isi | tinggi isi | paruh kanan |
|---|---|---|---|
| alethia · pachama · watershed | 90 · 88 · 83% | 77 · 83 · 82% | 10 · 68 · 25% |
| **R1–R5** (aturan v1) | **37–50%** | **48–52%** | **0–5%** |
| N1–N5 (tanpa aturan) | 74–87% | 54–84% | 40–64% |
| **RC1–RC5** (v1 + komposisi) | **77–81%** | **80–84%** | **74–83%** |

Kelima RC bergerak tanpa kecuali, dengan sebaran dalam-kelompok 4 poin pada lebar dan tinggi — kondisi paling seragam yang pernah kami ukur pada komposisi. **F54 tertutup:** cacat "separuh kanan kosong" yang dinyatakan belum terukur sejak BUILD-01 kini punya angka, 0–5% pada kelima R di dua basis pengukuran berbeda. Dan hasil yang ditulis di protokol sebelum datanya ada: **halaman beraturan v1 komposisinya lebih buruk daripada keluaran agent tanpa aturan sama sekali.**

**F78 — Nilai bertahan; ambang komposisinya yang belum layak jadi gerbang.** FC5 dan FC6 dilaporkan sebagai dua blok terpisah agar penyebut FC5 tetap x/8 dan sebanding lintas kondisi. FC5: R 7–8/8, RC **7–8/8**, N 1/8 — **FC-B tidak terpicu**, komposisi tidak dibeli dengan mengorbankan sistem nilai. FC6: R 0–1/6, N 2–3/6, RC 3–4/6. Sisa kegagalan RC bukan pada artefaknya melainkan pada **ambang saya**: ambang di berkas aturan (lebar ≥0,80 · tinggi ≥0,90 · margin ≤144) diturunkan dari basis pengukuran iterasi pertama, lalu alatnya berubah dua kali. Pada basis final, **ambang tinggi ≥0,90 tidak dipenuhi oleh satu pun situs referensi yang jadi sumbernya** (77–83%). Yang sahih dibaca adalah tabel F77, bukan hitungan lulus/gagal; ambangnya harus diturunkan ulang pada basis final sebelum FC6 dipakai sebagai gerbang.

**F79 — FC-D terpicu: komposisi dibeli dengan utang mekanisme.** G2 audit struktural: RC1 **TINGGI** (offset vertikal dipaku 30px, tak ada pemusatan di rantai), RC2 **TINGGI** (30px), RC5 **TINGGI** (24px), RC3 dan RC4 SEDANG. **3 dari 5 punya temuan tinggi**, sementara BUILD-02 mencatat **nol temuan tinggi di 6 dari 6** artefak N dan R. Blok `mechanism` tidak berubah satu kata pun; yang bertambah hanya tuntutan komposisi — dan "isi menempati ≥90% tinggi viewport" tampaknya dipenuhi dengan memaku offset alih-alih menghitung pemusatan. G3 tetap **0 patah dari 70 keadaan di 5 dari 5**; itu bukan pembelaan melainkan persis pola F28/F30 — nilai yang dipaku lolos sweep karena benar pada keadaan teramati. Kausalitasnya belum diuji: ujinya menurunkan ambang tinggi lalu mengukur ulang G2.

**F80 — Aturan yang menyetujui model tidak bisa membeli jarak dari model.** Sentroid isi: dalam-RC **0,0456** (jauh lebih rapat daripada dalam-R 0,0826 — aturan tata letak menyeragamkan tata letak, prediksi 4 benar). RC × N **0,0769**, di bawah jarak dalam-N sendiri (0,0799) dan jauh di bawah R × N (0,1042) → **FC-C terpicu**. Sebaran dalam-RC berada jauh di bawah jarak antar-kelompok, jadi ini bukan artefak sebaran yang membatalkan angka sejenis di F74. **Tetapi kesimpulannya tetap ditahan:** F74 berlaku penuh — `CONTENT_ELS` hanya memuat sembilan elemen ber-`data-el`, seluruhnya teks dan tombol, sehingga panel, kartu, dan ilustrasi yang justru ditambahkan aturan komposisi **tidak terhitung sama sekali**. Saluran komposisi (occ, side, span), yang tidak buta terhadap intervensi, bergerak ke arah berlawanan (RC × N 0,3460 > R × N 0,2314). Dua saluran, dua arah, satu di antaranya buta — yang dilaporkan ketidakpastiannya, bukan salah satu arahnya.

Yang **dapat** disimpulkan bersifat struktural dan tidak bergantung pada saluran itu: aturan komposisi ini mengkodekan keputusan yang **model sudah ambil sendiri** — N1–N5 mengisi paruh kanan 40–64% tanpa disuruh. Aturan yang menyetujui model tidak dapat menjauhkan halaman dari model, seberapa pun benar aturan itu. Jarak hanya bisa dibeli oleh aturan pada sumbu tempat referensi dan model **berbeda**: **huruf** (referensi 0% stack sistem vs artefak agent 100% — F61, belum masuk berkas aturan) dan **ornamen** (referensi 0–1 gradien dan blur 0–2px vs model 3–5 gradien dan blur 34–45px — F73). Setengah F71 terjawab: struktur bisa dibeli. Setengah lainnya tidak, dan sekarang alamatnya diketahui.

**F76 — Dua lubang F75 ditambal, dan keduanya diverifikasi bekerja.**

*Lubang (a) — G3 buta terhadap cacat render.* `tools/render-defects.js` menambahkan tiga cek pada viewport rancangan 1440×900: **di bawah lipatan**, **oklusi**, **terpotong**. Ia dipakai ulang di dalam `g3-robustness.js` (bukan disalin — dua salinan bisa menyimpang), sehingga G3 kini satu perintah.

Versi pertamanya **ditolak kontrol dua kali**, dan kedua penolakan menunjuk instrumen, bukan ambang:

1. **N4/N5 positif palsu** — SVG latar dekoratif membanjir keluar layar (y = −72..972). Wajar: backdrop memang dirancang bleed. Cek lipatan dipersempit ke **elemen berteks saja**.
2. **N2 positif palsu "100% tertutup"** pada teks yang jelas terlihat. Dua sebab, keduanya nyata: (i) sampel diambil dari kotak-batas elemen, padahal sebuah `<div>` bisa punya teks sendiri **dan** anak besar — diganti dengan kotak teks sebenarnya lewat `Range.getClientRects`; (ii) `elementFromPoint` melaporkan **hit-testing**, bukan oklusi visual — lapisan bening menangkap titik tanpa menutupi satu piksel pun. Penghalang kini hanya dihitung bila ia **benar-benar mencat** (alpha latar >0,1, atau punya gambar latar, atau media/teks).

Kalibrasi akhir atas **19 artefak**: menyala tepat pada tiga yang mata memang tandai — S2 (8 lipatan + 1 terpotong: `"12.400 ha"` di y=968, kapsion SVG melewati batas 126px), S3 (oklusi `"8,2 tC/ha"` 60% oleh `div.hanging-card`), dan **N1** (`"Kec. Air Molek, Riau"` 100% tertutup `div.floating-chip`). Diam pada semua kontrol yang dikenal baik, termasuk referensi HERO-01, v1, v2, R1–R3, D2, generik, N2–N5, X1–X3.

**Temuan sampingan: gaya rumah model punya ongkos fungsional.** N1 menutupi teksnya sendiri dengan idiom "kartu melayang" yang jadi ciri gaya rumah itu (F58). Kekembaran bukan satu-satunya biayanya.

*Lubang (b) — aturan `depth` tidak melarang oklusi.* Blok `overlap` diberi `JANGAN_MENUTUPI_ISI`, dan `composition` diberi `muatViewport`. **Aturan tanpa uji hanyalah hiasan**, jadi satu agent dijalankan ulang (S4) dengan aturan yang ditambal: **nol cacat**, sementara tuntutan kedalaman tetap terpenuhi (14 tumpang tindih, z-level 3) dan dekorasi tetap di pita referensi (gradien 0, blur 8px, svg 5). Aturannya mengubah perilaku, bukan sekadar terbaca bagus. S4 juga lolos G4 5/5·4/4, FC5 9/9, G3 0 patah dari 70, G2 nol temuan tinggi.

**Yang tetap terbuka.** S4 bersih dari cacat tetapi bukan komposisi terbaik: sidedness 0,314 (S1 0,143) dengan rongga besar di kiri-bawah. **Bersih ≠ baik**, dan tak ada gerbang yang mengatakan itu. Dan `structure-rules.js` hanya menghitung gradien CSS — **gradien di dalam SVG tidak terhitung**, sehingga angka "gradien 0" pada S4 lebih longgar dari kelihatannya.

**Catatan perilaku agent:** agent S4 memakai 35 tool call untuk tugas menulis satu berkas, dan menghapus satu berkas ukur turunan milik eksperimen (`corpus/X1-tanpa.json`, diregenerasi). Prompt melarang **membaca** berkas repo lain; ia tidak melarang **menulis atau menghapus**. Untuk eksperimen berikutnya larangan itu perlu diperluas.

**F77 — Larangan agent diperluas, dan diberi penjaga yang memeriksanya.** Prompt lama hanya melarang **membaca** berkas repo lain. Agent S4 menulis satu berkas memakai **35 tool call** dan **menghapus** `BUILD-04/corpus/X1-tanpa.json` tanpa melanggar apa pun yang tertulis.

Larangannya kini mencakup menulis, mengubah, memindahkan, menyalin, menghapus, membuat direktori, dan "pembersihan" apa pun — teks kanoniknya di `AGENT-HARNESS.md`. Tetapi yang benar-benar menutup lubang bukan kalimatnya: **larangan dalam prompt adalah harapan, bukan kendali.** `tools/fs-guard.js` memotret pohon berkas sebelum dan sesudah tiap eksekusi agent dan melaporkan setiap penambahan/perubahan/penghapusan di luar berkas sasaran.

| | tool call | berkas di luar sasaran |
|---|---|---|
| S4 — larangan lama | **35** | menghapus `corpus/X1-tanpa.json` |
| S5 — diperluas + dijaga | **3** | **nol** |

n=1 per kondisi dan tugasnya tidak identik, jadi ini **bukan uji terkendali**; yang berubah adalah klaimnya kini **dapat diperiksa**.

**Penjaga menemukan cacatnya sendiri pada pemakaian pertama.** Ia melaporkan **21 pelanggaran** untuk S5 — dan seluruhnya milik **sesi paralel** yang sedang menulis `BUILD-06/` selama 488 detik agent itu berjalan. Potret seluruh pohon menuduh agent atas setiap perubahan tetangga. Ditambahkan `--scope`; dilingkupi ke `BUILD-04`, S5 keluar **BERSIH**. Batas yang dinyatakan: penjaga **tidak dapat membedakan penulis** — `--scope` siasat, bukan atribusi sejati, dan sesi yang berjalan bersamaan harus memiliki direktori terpisah.

**S5 sebagai artefak:** G4 5/5·4/4, nol cacat render, kedalaman dan dekorasi di pita referensi (z-level 2, gradien 0, blur 8px, svg 5), FC5 7/8 (meleset tracking 13px 0,0461 vs 0,08) + FC7 1/1.

**Koreksi catatan:** angka "FC5 9/9" untuk S4 di F76 diukur sebelum sesi paralel memecah cek huruf jadi blok terpisah. Dengan alat yang sekarang, S4 = **FC5 8/8 + FC7 1/1** — isi sama, partisi berbeda. Ini juga contoh **penggeseran instrumen lintas sesi**: angka kepatuhan hanya sebanding bila diukur dengan versi alat yang sama.

---

## BUILD-06 — aturan huruf masuk berkas aturan (6 Agustus 2026)

**Pertanyaan:** F80 menyimpulkan jarak dari gaya rumah hanya bisa dibeli pada sumbu tempat referensi dan model **berbeda**. Huruf adalah sumbu itu (referensi 0% stack sistem, artefak agent 93–100% — F61). Protokol dipra-registrasi di `BUILD-06/protocol.md`; satu variabel yang berubah (blok `typeface` ditambahkan ke aturan BUILD-05); n=5 (RT1–RT5), model sonnet, brief dan harness identik. **Catatan penomoran:** F76 dan F77 bertabrakan dengan sesi paralel pada hari yang sama; lihat catatan tabrakan di `FINDINGS-INDEX.md`.

**F81 — Aturan huruf diikuti sempurna, dan menghasilkan kondisi terbaik sejauh ini.** FC7 (kepatuhan huruf, blok terpisah agar penyebut FC5 tetap x/8) **1/1 di 5 dari 5**. `systemStackAreaShare` **0% di 5 dari 5** — persis pita ketiga referensi (0 · 0 · 0), dari 100% pada empat dari lima RC. G4: **KHAS 5/5 · BERISISTEM 4/4 pada kelima artefak**, kondisi pertama yang mencapainya secara menyeluruh. FC5 tetap **7–8/8** (tidak ada regresi nilai), G3 **0 patah dari 70 keadaan di 5/5**. Tidak satu pun dari empat kriteria gagal pra-registrasi terpicu — pertama kali dalam riset ini.

**F82 — "Huruf bernama" mengukur DEKLARASI, bukan huruf; adendum untuk F62.** `getComputedStyle(el).fontFamily` memancarkan stack yang **ditulis**, bukan huruf yang **dirender**. Dipaksa keluar oleh prediksi 5 yang ditulis di muka: **N4 dan N5 mendeklarasikan `Iowan Old Style` yang tidak terpasang di mesin ini — Δ lebar 0,00px terhadap `serif` generik pada teks yang sama, ukuran, bobot, dan tracking yang sama — dan tetap diberi KHAS 5/5** oleh sinyal huruf F62. Sinyal itu karenanya memberi angka pada niat tipografi, bukan pada tipografi. `tools/font-fallback-check.js` menutup celahnya dengan **dua** syarat: nama keluarga bukan token sistem **dan** render berbeda dari generik ekor stack-nya. Hasil: RT **5/5 lolos** (Δ display 205–296px, body ≈29px), pachama **lolos** (Δ 141/33), N4/N5 dan RC2 **gagal**.

**F83 — Dua jebakan berlawanan yang membuat satu syarat tidak pernah cukup.** (a) **P052 dan Nimbus Sans lebarnya identik dengan fallback generik** — 250 dan 271 pada string uji 40px, sama persis dengan `serif` dan `sans-serif` bawaan mesin ini. Menamai keduanya akan lolos metrik "huruf bernama" tanpa mengubah satu piksel; itulah sebabnya pilihan proyek jatuh ke C059 (289) dan Adwaita Sans (286). (b) Sebaliknya, **stack UI sistem bisa berbeda dari generik**: RC2 mendeklarasikan `-apple-system, "Segoe UI", "Helvetica Neue", …, Arial, sans-serif` dan menghasilkan Δ 95px — bukan karena memilih huruf, melainkan karena alias fontconfig (`Helvetica Neue` → Nimbus Sans, `Arial` → Liberation Sans). Kesimpulan: "berbeda dari fallback" saja bukan bukti keputusan huruf, dan "dinamai" saja juga bukan.

**F84 — Kausalitas F79 tidak bereplikasi; atribusi mekanismenya dicabut.** BUILD-05 mencatat 3 dari 5 RC memaku offset vertikal (30/30/24px) dan menduga penyebabnya tuntutan komposisi "isi ≥90% tinggi viewport". Aturan komposisi di BUILD-06 **identik kata per kata**, dan G2 memberi **0 temuan tinggi dari 5** (RT3 dan RT4 bersih, RT1/RT2/RT5 SEDANG "pemusatan dihitung + offset saling melengkapi"). G3 sama-sama 0 patah dari 70 keadaan. **Pemakuan itu variasi antar-sampel, bukan konsekuensi stabil dari aturan komposisi.** F79 tetap berdiri sebagai pengamatan atas batch-nya; dugaan mekanismenya ditarik. Ini persis batas yang ditulis sendiri di F79 ("kausalitas belum diuji"), dan uji pertamanya membantahnya.

**F85 — Blok keempat menaikkan sebaran, bukan menurunkan kepatuhan.** FC5 tidak bergerak (7–8/8) dan FC6 median tidak bergerak (3/6), tetapi pita komposisi **melebar ke bawah**: tinggi isi RT 68–82% vs RC 80–84%, lebar isi 72–83% vs 77–81%, paruh kanan 56–85% vs 74–83%. Menambah sumbu keempat ke berkas aturan tampaknya membeli sumbu baru dengan sedikit perhatian dari sumbu lama. Pada n=5 ini **belum konklusif** dan dilaporkan sebagai tanda awal batas kapasitas berkas aturan, bukan sebagai temuan.

**Jarak dari gaya rumah — masih ditahan, dan sekarang jelas kenapa.** RT × N pada sentroid isi **0,0834**, di atas jarak dalam-N (0,0799) dan di atas RC (0,0769), tetapi di bawah R (0,1042); pada saluran komposisi arahnya berlawanan lagi (RT × N 0,2640 < RC × N 0,3460). Alasannya tidak berubah sejak F80: `CONTENT_ELS` hanya memuat sembilan elemen berlabel yang semuanya teks dan tombol (F74), sehingga saluran paling relevan buta terhadap intervensi. **Yang bisa diklaim tanpa saluran itu:** pada sumbu tempat referensi dan model terukur berbeda — huruf, 0% vs 93–100% — aturan menggeser artefak **sepenuhnya ke pita referensi, 5 dari 5, terverifikasi sampai ke rendernya**. Itu yang tidak bisa dilakukan aturan komposisi (F80), karena komposisi adalah sumbu tempat referensi dan model sudah sepakat.

**Batas.** n=5, satu model, satu brief. Uji fallback membandingkan **lebar**, bukan bentuk glyph: dua huruf berbeda yang metriknya kebetulan identik akan terbaca "sama dengan fallback" — memadai untuk mendeteksi huruf yang tidak terpasang, dan batasnya ditulis di komentar alatnya. Hasilnya **terikat mesin ini**: C059 dan Adwaita Sans terpasang di sini, dan di mesin lain aturan yang sama bisa jatuh ke fallback tanpa ada yang menyadarinya — justru itu yang membuat uji fallback wajib, bukan opsional.

---

## BUILD-08 — aturan ornamen masuk berkas aturan (6 Agustus 2026)

**Pertanyaan:** ornamen adalah sumbu perbedaan referensi-vs-model ketiga yang terukur. Apa yang terjadi bila ia ditulis jadi aturan, dan apakah berkas aturan sanggup memikul blok kelima (F85)? Protokol dipra-registrasi di `BUILD-08/protocol.md`; satu variabel yang berubah (blok `ornament` di atas aturan BUILD-06); n=5 (RO1–RO5), model sonnet, brief dan harness identik. **Koordinasi:** ditulis semula ke `BUILD-07` yang ternyata dipakai sesi paralel; berkas dipindahkan ke `BUILD-08` dan direktori mereka dikembalikan utuh — tabrakan ketiga hari ini.

**F91 — Aturan ornamen diikuti penuh.** FC8 **3/3 pada 5 dari 5**: gradien 1 (aturan ≤1), bayangan 1–2 dengan blur median 2px (aturan ≤2 / ≤2px), dan **5–8 tanda SVG** (aturan ≥4; RT punya 1 di lima-limanya). Tidak ada regresi pada blok yang sudah berdiri: FC7 tetap **1/1 di 5/5**, FC5 median 7/8, G4 **KHAS 5/5 pada 5 dari 5** dan BERISISTEM 4/4 pada 4 dari 5. G2 nol temuan tinggi di 5/5.

**F92 — Kelebihan model sudah hilang sebelum aturan ornamen ditulis; yang tersisa kekurangan.** Dugaan yang wajar sebelum melihat data adalah bahwa aturan ornamen harus **menahan** model. Datanya membalik itu: gradien 3–12 dan blur bayangan 28–70px adalah perilaku model **tanpa aturan** (N1–N5); di bawah berkas aturan BUILD-06, RT sudah berada di pita referensi pada kedua sumbu (gradien 0–2, nol bayangan) **tanpa satu kata pun tentang ornamen**. Yang tersisa berlawanan arah: referensi memakai **4 · 9 · 5 tanda SVG kecil** (luas total 0,0037–0,0074) sementara artefak kami memakai **satu ilustrasi besar** (luas 0,28–1,0). Blok ornamen karenanya terutama **menambah**, dengan dua pagar agar yang sudah baik tidak kembali buruk. Hasilnya empat dari lima RO berornamen lebih kecil daripada referensinya sendiri (0,0008–0,0013).

**F93 — Blok kelima menagih, tetapi bukan di tempat yang diprediksi.** Prediksi kapasitas yang ditulis di muka — "FC6 median turun di bawah 3/6" — **salah**: FC6 median tetap 3/6 dan pita bingkainya justru sedikit membaik (tinggi RO 76–87% vs RT 68–82%). Biayanya muncul di dua tempat lain: **FC5 melebar ke bawah** (RO4 **5/8**, kepatuhan nilai terendah sejak kondisi R; median tetap 7/8 sehingga FC-B tidak terpicu) dan **G3 patah untuk pertama kalinya di kondisi beraturan** (RO4 GAGAL, 4 patah). Ketiga gejala menumpuk pada artefak yang sama: RO4 juga satu-satunya yang luas SVG-nya besar (0,2754 vs 0,0008–0,0013 pada empat lainnya).

**F94 — Aturan ornamen memancing kelas cacat yang gerbang lama tidak lihat.** Keempat patah RO4 adalah **teks di dalam `<svg>` yang meluber dari kotaknya** — "0 CM" 18px, "15 CM" 24px, "30 CM" dan "60 CM" 27px. Teks di dalam SVG tidak membungkus. Cek "terpotong" di G3 baru ditambahkan sesi paralel beberapa jam sebelumnya (F76-B4); **tanpa tambalan itu RO4 lolos G3 tanpa suara.** Konsekuensi metodologis yang wajib ikut: **G3 sekarang lebih ketat daripada saat R, RC, dan RT diukur**, sehingga pernyataan "RO patah, RT tidak" **belum adil** sampai kondisi lama diukur ulang dengan G3 versi baru. Itu langkah pertama berikutnya, bukan kesimpulan sekarang.

**F95 — Jarak terbesar dari gaya rumah sejauh ini, dan tetap tidak dapat disimpulkan.** RO × N pada sentroid isi **0,1326**, di atas semua kondisi beraturan sebelumnya (R 0,1042 · RC 0,0769 · RT 0,0834) dan di atas jarak dalam-N (0,0799). **Tetapi sebaran dalam-RO sendiri 0,1318** — praktis sama dengan pemisahannya. Ketika sebaran internal setara dengan jarak antar-kelompok, pemisahannya tidak terselesaikan; ini persis alasan yang membatalkan angka sejenis di F74, dan disiplin yang sama diterapkan di sini pada angka yang **menguntungkan** hipotesis sendiri. Penyebab sebaran itu dapat ditunjuk: blok ornamen menaikkan keragaman internal karena lima artefak memilih tanda yang berbeda-beda, dan itu memindahkan elemen berlabel ke posisi berbeda-beda pula.

**F96 — Lima blok aturan tidak menyentuh teks sama sekali.** Angka kredibilitas karangan **"18.400 ha"** muncul di **delapan artefak lintas lima kondisi**: N4, N5 (tanpa aturan), R4 (nilai), RC1, RC3, RC5 (+komposisi), RT1 (+huruf), **RO2** (+ornamen) — sekitar sepertiga dari seluruh artefak brief Rimbun. Label CTA sekunder kelima RO adalah tiga varian dari satu kalimat yang sama. Nilai, komposisi, huruf, ornamen, dan mekanisme semuanya mengatur **bentuk**; konvergensi teks (F67) berjalan terus tanpa terganggu, dan masih tanpa alat ukur.

---

## BUILD-07 — komponen dan komposisi antar-scene

**Pertanyaan:** dua sumbu terakhir dari daftar Alvn. Bisakah pemakaian ulang komponen dan komposisi antar-scene ditulis sebagai aturan dan dipatuhi agent?
**Desain:** 4 agent (M1/M2 tanpa aturan scene-komponen, P1/P2 dengan), sonnet, brief dan larangan identik, skala tipe diperlebar ke 6 ukuran **di kedua kondisi** supaya variabelnya tunggal. Protokol dan kriteria gagal di `BUILD-07/protocol.md`, hasil di `BUILD-07/results.md`.
**Alat baru:** `tools/scene-rules.js` — segmentasi scene, sistem desain per scene, deteksi komponen. Tanpa skor (F43). Ini juga menutup butir koherensi per-section yang menggantung sejak jurnal entri #15.

**Data referensi yang belum pernah kami punya.** Tiga halaman produksi penuh (10–15 viewport): 10–13 scene, 4–7 latar berbeda, 5–8 pergantian sisi, pemakaian ulang komponen **0,703–0,951**, komponen lintas-scene **8–15**. Artefak hero-tunggal kami: 1 scene, 1 latar, pemakaian ulang 0,29–0,60, lintas-scene 0. Perbandingan hero-vs-halaman-penuh **tidak adil** dan tidak dipakai sebagai bukti.

**F97 — Aturan scene bekerja; aturan komponen tidak.** Tiga sumbu memisahkan bersih: jumlah scene (P 6·5 di dalam 5±1, M 7·8 di luar), latar berbeda (P 4·3 memenuhi ≥3, M **1**·2 tidak), pergantian sisi (P 2·3, M **0**·2). M1 khususnya: satu latar untuk tujuh scene, nol pergantian — halaman panjang dengan satu irama.

Sebaliknya pemakaian ulang **tumpang tindih**: P 0,731 dan **0,648**, M 0,690 dan 0,600 — P2 di bawah M1, **FC-a terpicu**. Dan komponen lintas-scene: M **8** dan **6** vs P **7** dan **6** — ambang aturannya ≥5, dan **M memenuhinya tanpa pernah diberi tahu** (FC-c terpicu). Bacaan jujurnya: **pemakaian ulang komponen muncul dari tugasnya, bukan dari aturannya** — begitu diminta membuat halaman panjang, model memang membangun dari blok berulang. Dua kemungkinan tak terpisahkan pada n=2, keduanya dinyatakan: aturannya berlebihan, atau metrik saya tidak menangkap apa yang dimaksud "komponen" (tanda tangan struktural sengaja mengabaikan nama kelas).

**F98 — Halaman kami jauh lebih seragam per scene daripada halaman nyata.** Jaccard ukuran font antar-scene berurutan: referensi **0–0,2**, artefak kami **0,4–0,6**. Scene referensi mengambil subset kecil dari 10–13 ukuran milik halaman; scene kami memakai hampir seluruh skala. `subsetRule` ditulis di aturan P dan tidak cukup menggesernya. Prediksi 4 saya benar soal "tidak memisahkan" dan **salah soal nilainya** — saya menduga keduanya rendah. Ini pengulangan F43 pada tingkat berbeda: **koherensi bukan keseragaman**, dan naluri kami masih menarik ke arah seragam.

**F99 — Aturan yang dilingkupi ke hero berhenti bekerja di scene kedua.** P2 adalah artefak multi-scene terbaik yang pernah dihasilkan proyek ini — lima scene beralas ganti, panel inti tanah dengan pil menggantung tanpa menutupi data, kartu langkah yang benar-benar satu komponen. Tetapi **cacat separuh-kanan-kosong muncul kembali** di scene testimoni, dan grafik radar di scene gelap adalah **hiasan abstrak** yang justru dilarang. Sebabnya dapat ditunjuk: aturan `composition` dan `visualPanel` ditulis **"SCENE HERO ..."**. Aturan yang dilingkupi ke satu scene tidak menular, dan tak ada gerbang yang memeriksa komposisi di luar hero.

**F100 — Cek "di bawah lipatan" positif palsu pada halaman multi-scene.** Pemeriksaan pertama melaporkan **44–69 cacat** pada keempat artefak. Cacatnya milik saya: cek yang ditambahkan di F76 mengasumsikan halaman satu-viewport, sementara halaman yang memang digulir **harus** punya isi di bawah lipatan. Dipersempit ke dalam `[data-el="section"]`; kontrol S2 (8 lipatan + 1 terpotong) dan S3 (1 oklusi) tetap menyala, S4 dan v2 tetap bersih, keempat halaman multi-scene keluar bersih. **Ini pemakaian kedua alat F76 dan kedua kalinya kontrol menemukan cacat di dalamnya.**

**Penjaga berkas bersih pada keempat eksekusi** (2–6 tool call per agent) — klausul `AGENT-HARNESS.md` bertahan pada tugas yang jauh lebih besar dari S5.

---

## TEXT-01 — alat ukur konvergensi teks (6 Agustus 2026)

**Nol agent dijalankan.** Alat baru `tools/text-convergence.js` dijalankan atas artefak yang sudah ada (21 sampel: N n=5 · R n=5 · RO n=5 · X n=3 · H n=3). Menutup item yang disebut "belum ada alatnya" di empat entri jurnal berturut-turut (F67, F96). Hasil lengkap: `TEXT-01/convergence.json`, laporan `TEXT-01/results.md`.

**F101 — Konvergensi teks akhirnya terukur, dan selisihnya besar.** Alat mengurangkan **kosakata brief per kelompok** sebelum menghitung irisan — tanpa itu angkanya hanya mengukur bahwa dua halaman menjawab pertanyaan yang sama. Empat saluran dilaporkan terpisah (F43): slot identik · Jaccard kata isi · frasa dua-kata bersama · angka-klaim identik. Lantai instrumen (artefak vs dirinya sendiri): slot 6/6 · Jaccard 1 · bigram 73.

| saluran | N (tanpa aturan) | R (nilai) | RO (lima blok) | X (brief lain) | **H (manusia)** | lantai lintas-brief |
|---|---|---|---|---|---|---|
| slot identik dari 6 | 0 [0–1] | 0 [0–1] | 0 [0–2] | **1 [1–2]** | **0 [0–0]** | 0 [0–0] |
| Jaccard kata isi | 0,1896 | 0,2663 | 0,1780 | 0,2836 | **0,0673** | 0,0260 |
| frasa dua-kata | 5 [2–9] | 5 [3–8] | 4 [1–8] | 7 [6–13] | **1 [1–2]** | 0 [0–0] |
| angka-klaim identik | 0 [0–1] | 0 [0–1] | 0 [0–1] | 0 [0–2] | **0 [0–0]** | 0 [0–0] |

Tiga tim penulis manusia sedomain berbagi **6,7%** kosakata isi dan **satu** frasa; lima keluaran model pada brief yang sama berbagi **18–28%** dan **4–7** frasa. Lantai lintas-brief 2,6% memberi skalanya: model **2,6–4,2× manusia**, **7–11× lantai**. H tidak pernah berbagi satu pun slot identik maupun angka-klaim.

**F102 — Dua ketidakadilan alat, ketahuan dari angka percobaan pertama.** (a) **Teks wajib dibatasi viewport pertama**: situs produksi adalah halaman penuh sementara artefak kami hero tunggal, sehingga `body.innerText` membesarkan himpunan kata H dan menekan Jaccard-nya secara artifisial. Setelah dibatasi, frasa bersama H turun **7 → 1** — angka pertama itu palsu, dan kalau tidak diperbaiki ia akan menghapus seluruh temuan. (b) **Angka remeh wajib dibuang**: `0`, `6`, `30` berasal dari label sumbu dan penanda kedalaman SVG; hanya angka **berbentuk klaim** yang dihitung (pemisah ribuan/desimal, ≥3 digit, berakhiran `%`/`+`, atau diawali `±`). Keduanya tercatat di komentar alatnya.

**F103 — Lima blok aturan tidak menyentuh teks sama sekali, dan sekarang itu terukur.** Jaccard: R (satu blok) **0,2663** > N (tanpa aturan) **0,1896** > RO (lima blok) **0,1780**. Arahnya tidak konsisten, rentangnya tumpang tindih, dan kondisi dengan aturan **paling sedikit** justru paling konvergen. Nilai, komposisi, huruf, ornamen, dan mekanisme semuanya mengatur bentuk; konvergensi teks berjalan terus tanpa terganggu. Konfirmasi kuantitatif F96.

**F104 — Angka karangan berulang lintas kondisi.** Grep atas 25 artefak brief Rimbun: **"18.400" di 8 artefak** (N4 · N5 · R4 · RC1 · RC3 · RC5 · RT1 · RO2), **"1.240" di 6** (N3 · RC3 · RT1 · RT4 · RO2 · RO4), **"12.400" di 5** (R1 · R2 · RT5 · RO3 · RO5) — tiga bilangan karangan melintasi kelima kondisi aturan. **H: nol.** Ini saluran yang **tidak dapat** dijelaskan konvensi domain: tidak ada konvensi yang menyuruh delapan halaman mengarang bilangan yang sama.

**F105 — Substansi produk dikarang, lalu disepakati.** Kata di deskripsi kelima artefak N yang **tidak ada di brief**: **satelit 5 dari 5**, sensor 4 dari 5, citra 4 dari 5, koperasi 4 dari 5. Brief hanya menyebut "pemantauan karbon tanah untuk perkebunan rakyat"; lima agent independen memutuskan produknya memakai **citra satelit + sensor tanah + koperasi petani**. Pembandingnya: di ketiga deskripsi situs produksi **tidak satu pun kata** muncul di ≥60% sampel. Gaya rumah model bukan hanya bentuk dan kalimat — ia juga **isi yang diasumsikan**.

**Batas.** H **bukan kontrol setara**: tiga situs produksi tidak berbagi brief, merek, maupun produk, sementara kelima artefak model berbagi brief. Arah biasnya menguntungkan temuan ini — berbagi brief membuat konvergensi lebih mudah — sehingga selisih 2,6–4,2× adalah **batas bawah yang dilebih-lebihkan**, bukan batas atas; kontrol setara (tiga penulis manusia pada brief Rimbun) tidak tersedia dan tidak diklaim. Kosakata **brief** dikurangkan, kosakata **domain** tidak, sehingga sebagian irisan yang tersisa mungkin konvensi domain — kecuali saluran angka, yang tidak bisa dijelaskan begitu. Stopword Indonesia disusun tangan; menggantinya menggeser Jaccard beberapa poin, bukan selisih 2,6–4,2×. n=5·5·3·3, satu model, dua brief.

---

## BUILD-09 — melingkupi ulang aturan dari hero ke halaman

**Menjawab F99.** Prediksi kalibrasi ditulis sebelum pengukuran (`BUILD-09/prediksi-kalibrasi.md`); hasil di `BUILD-09/results.md`.

**F106 — Pelingkupan halaman menghapus scene satu-sisi.** sidedness per-scene terburuk: M1/M2 (tanpa aturan scene) 0,351/0,496 · P1/P2 (aturan dilingkupi hero) 0,567/0,515 · **Q1/Q2 (dilingkupi halaman) 0,193/0,179** — lebih baik daripada artefak tanpa aturan sekalipun. Larangan hiasan abstrak juga bekerja bersih: setiap visual Q1 membawa data berlabel (profil kedalaman, sebaran 8 petak, kerapatan titik sampel, prediksi-vs-lab, jadwal musim), berbeda dari grafik radar dekoratif di scene gelap P2 yang aturan hero-nya tidak jangkau.

> **F107 DIKOREKSI 6 Agustus 2026 (lihat F111).** Klaim "ongkosnya monotoni" **salah**, dan sebabnya metrik saya sendiri: `alternations` melacak pusat kotak **teks**, yang selalu jatuh di tengah begitu isi membentang lebar. Diukur pada **visual** — tempat irama halaman sebenarnya tinggal — artefak page-scoped justru **paling bervariasi**: Q1 4 pergantian, Q2 2, vs P1 **0** dan P2 **1**. Pelingkupan halaman memperbaiki sidedness **dan** irama sekaligus. Yang tetap berdiri dari F107: cacat render memang naik 0/2 → 2/2 (dan itu diperbaiki di BUILD-10).

**F107 — Ongkosnya monotoni, dan itu tidak saya duga.** *(bagian irama ditarik — lihat banner di atas)* Pergantian sisi jatuh dari 2 dan 3 menjadi **0 dan 0**: dengan mewajibkan setiap scene mengisi bidangnya, semua scene jatuh ke irama yang sama — teks kiri, visual kanan, berulang. Cacat render muncul di **2 dari 2** padahal P bersih 2 dari 2. Dan latar berbeda Q2 turun ke 2, di bawah ambang yang ia sendiri terima. **Mengisi bidang dan memvariasikan irama saling tarik.** Menyambung F98: halaman kami sudah lebih seragam per scene daripada halaman nyata, dan v4 mendorong lebih jauh ke arah itu.

**F108 — Gerbang komposisi gagal untuk ketiga kalinya, kini pada data referensi.** Pasangan holdout baru (scene hero P2 bersih vs scene testimoni P2 cacat) memberi pemisahan bersih setelah satu cacat normalisasi diperbaiki: testimoni **0,515** vs semua scene lain 0–0,166, dan CTA sempit-tapi-terpusat mendapat **0** sehingga kesempitan yang disengaja tidak dihukum. **Tetapi prediksi 3 gagal:** sidedness per-scene referensi bermedian 0,065 dengan ekor **0,47 · 0,48 · 0,51 · 0,59 · 0,94** — situs expert rutin membuat scene sangat satu-sisi, dan 0,515 berada di dalam rentang yang mereka hasilkan dengan sengaja. Hipotesis gabungan "sidedness tinggi + occupancy rendah" juga runtuh (occupancy scene satu-sisi referensi 0,003–0,862 mengapit nilai P2). Kesimpulan: **penilaian komposisi bergantung pada apa yang ada di ruang itu, bukan pada bentuk ruangnya** — dan itu menjelaskan ketiga kegagalan sekaligus.

*Catatan kejujuran:* prediksi 1 gagal pada pengukuran pertama (testimoni 0,169 < hero 0,186) karena celah dinormalkan terhadap lebar isi, bukan lebar scene. Perbaikan itu benar secara definisi, tetapi karena saya sudah melihat datanya, pemisahan bersih di atas adalah bukti **lebih lemah** daripada kalau ia berhasil pada percobaan pertama.

**F109 — Teks SVG terpotong `viewBox` muncul ketiga kalinya** (S2 "karbon organik menurut kedalaman" 126px; Q1 "3,8%" 50px dan "37 default nasional" 108px; Q2 sebagian). Pola, bukan kebetulan: ukuran font yang ditetapkan di dalam `viewBox` tidak diskalakan sebagaimana model kira. Layak jadi aturan tersendiri.

**Penjaga berkas bersih 2/2.** Satu berkas kosong yang tak sengaja saya buat di direktori sesi paralel (`BUILD-08/protocol-stub.md`, akibat `cat >` tanpa heredoc) ditemukan dan dihapus.

---

## BUILD-10 — melunakkan aturan yang terlalu keras

**Protokol dan kriteria gagal:** `BUILD-10/protocol.md` (ditulis sebelum agent pertama). **Hasil:** `BUILD-10/results.md`. Tiga suntingan pada v4: `composition` dilunakkan, aturan teks-SVG ditambahkan, larangan hiasan abstrak dipertahankan. Semua nilai lain beku.

**F114 — Satu kalimat aturan menghapus kelas cacat yang muncul tiga kali berturut-turut.** Teks di dalam `<svg>` terpotong `viewBox` muncul di S2 (126px), Q1 (50px dan 108px), dan Q2. Setelah `ornament.svgText` ditulis — dengan penjelasan *mengapa* (ukuran font di dalam viewBox ikut diskalakan) dan *cara amannya* — cacat itu **nol pada 2 dari 2**. Pelajaran yang menyeimbangkan F76: **tidak semua kelas cacat butuh pemeriksa**; sebagian cukup dijelaskan sebabnya.

**F115 — F107 dikoreksi: metrik iramanya yang rusak, bukan halamannya.** Prediksi 2 tampak gagal 2/2 (`alternations` = 0). Yang memicu pemeriksaan: agent R5a melaporkan sendiri bahwa ia menyelang-nyeling sisi visual. Sebabnya `textSide` melacak **pusat kotak teks**, dan begitu isi membentang ~0,89 lebar viewport pusat itu selalu jatuh di tengah. Diukur pada **visual**:

| | ganti TEKS (lama) | **ganti VISUAL (benar)** |
|---|---|---|
| M1 · M2 (tanpa aturan) | 0 · 2 | **0 · 0** |
| P1 · P2 (hero-scoped) | 2 · 3 | **0 · 1** |
| Q1 · Q2 (page-scoped) | 0 · 0 | **4 · 2** |
| R5a · R5b (v5) | 0 · 0 | **3 · 3** |

Pembalikan lengkap: artefak yang saya sebut monoton justru paling bervariasi. M1, M2, dan P1 hanya punya **satu** visual besar di seluruh halaman. F107 diberi banner koreksi di tempat asalnya; yang tetap berdiri darinya hanya kenaikan cacat render pada v4.

**F116 — Ketegangan yang saya rumuskan tidak pernah ada.** "Mengisi bidang vs memvariasikan irama" adalah artefak dua besaran yang **berbagi pembilang**: sidedness dan `alternations` sama-sama diturunkan dari offset kotak isi, sehingga menekan yang satu menolkan yang lain **secara mekanis**, bukan secara desain. Kelas kesalahan yang layak dicatat: **dua metrik yang tampak independen tetapi dihitung dari besaran yang sama akan mengarang trade-off yang tidak ada.**

**F117 — Pelingkupan hero→halaman memperbaiki ketiganya.** sidedness maks 0,52–0,57 → **0,13–0,26**; irama visual 0–1 → **2–4**; jumlah visual besar 1 → **3–6**. Satu-satunya ongkos nyata (cacat render 0/2 → 2/2 pada v4) hilang di v5. Pertanyaan F99 karenanya terjawab penuh: aturan **harus** dilingkupi ke halaman, dan tidak ada harga yang dibayar untuk itu.

**Penjaga berkas bersih 2/2.**

### Addendum REAL-02 — 02d: loop di atas seed terkoreksi (6 Agustus 2026)

**Tangga lengkap (diff masked mean; artefak `results/score-02{a,b,c,d}.txt`):**

| Kondisi | Diff masked | Koreografi (choreo v1, sinyal sahih) |
|---|---|---|
| 02a seed lama | 12,80% | nav fade vs scroll 1:1 melenceng; steps dVy 326 |
| 02b seed lama + loop | 11,11% | sama (loop tak memperbaiki arsitektur) |
| 02c seed terkoreksi F109 | 9,56% | steps dVy 14; exit hero masih telat |
| **02d seed terkoreksi + loop** | **7,44%** | nav dekat (dVy 49); sisa: exit hero y300, chip vy y1500 |

**F112 — Kombinasi protokol-terkoreksi + loop adalah kondisi terbaik, dan loop kini menyerang kelas error yang lebih halus.** 9,56→7,44 (−2,1pp). Deviasi iter-1 02d didominasi kelas tone/mikro yang tak terlihat rubrik tapi terukur piksel: border CTA lime @30% vs putih 34%, kotak panah nav putih bukan lime, saturasi hijau berlebih di semua scene, strut line-height 24 vs 16px, logo 105×23 vs 121×27. Loop juga memverifikasi eksak (outro top ±1, parallax −54, `#101e10` persis). Orde lengkap: protokol < protokol+loop, dan seed-buruk+loop < seed-baik < seed-baik+loop ⇒ loop dan kontrak pengukuran saling melengkapi (generalisasi F13 ke level harness).

**F113 — Kebocoran pack orde dua + kerapuhan matcher anchor.** Probe 02d tetap menyebut brand via URL video di field `videos` per-frame (strip `url` saja tidak cukup) — pack kini dibersihkan total; aturan: pack wajib melalui pemeriksaan "string identitas" (domain, brand) sebelum dipakai. Instrumen choreo v1: matcher anchor hanya resolve 3/13 anchor di output 02d karena `<br>`/span-per-kata memecah text-node dan apostrof `'` vs `’` — normalisasi teks (NFKC + join node) wajib di v2.

## SCROLL-EYES-01 — Mata harness untuk motion scroll-driven (6 Agustus 2026)

**Setup:** `tools/scroll-eyes.js` menyapu scrollY (step 100), membaca per objek: bbox, opacity, matriks transform, transform-origin; dekomposisi translate/scale/rot; fit piecewise-linear vs scrollY (SSE-breakpoint + merge kolinear); output SPEC-v5 {kelas, vektor ratio, slope scale/rot, pivot px, ramp, breakpoint}. `tools/scroll-eyes-diff.js` = jarak ruang parameter antar spec. Desain: `SCROLL-EYES-01/protocol.md`.

**Validasi (pola MOTION-01 §2):** testbed `__SCROLL_TRUTH__` 7 elemen (flow/pinned/parallax/fade/push-in/rotator/kombo). Setelah 3 perbaikan instrumen (breakpoint SSE bukan max-res; presisi slope rot + ambang kelas; merge segmen kolinear; pinned≠static-in-scene): **23/23 PASS** — ratio eksak ≤0,01, breakpoint eksak, pivot eksak (artefak `SCROLL-EYES-01/validate/`).

**Aplikasi pertama:** reference-live vs 02d, 21 id match, class-exact 11/21 (`SCROLL-EYES-01/{ref,out02d}/spec-v5.json`). Sinyal utama: elemen hero reference berkelas `flow` (scroll-out 1:1, F25) sedangkan 02d `static-in-scene/fade` (pinned stage) — dRatio 1,0 pada hero-title/hero-counter/auto-3/4/9. Ini lokalisasi mekanis pertama dari "exit hero telat" yang sebelumnya hanya terlihat di choreo v1 dan rubrik.

**F114 — Mata harness mengubah "koreografi terasa beda" menjadi tabel parameter yang bisa ditindaklanjuti, dan menutup F113** (normalisasi NFKC + join node membuat anchor resolve 21 id, vs 3/13 di choreo v1). Kelas vocabulary v1 masih kasar (static-in-scene vs pinned; dBp ter-confound offset antar-scene karena maxScroll reference di-cap 4000) — v2: alignment per landmark scene + pivot regresi untuk mode piksel.

**F115 — Sisa gap struktural REAL-02 kini terukur sebagai satu kalimat desain:** "hero harus scroll-out 1:1 (flow), bukan pinned+fade" — kandidat kondisi 02e dengan spec-v5 reference sebagai input tambahan (uji apakah mata harness, diberikan ke generator, menutup gap tanpa loop).

**Catatan penomoran (6 Agustus 2026):** temuan sesi ini semula ditulis F22–F31; seluruh rentang itu tabrakan dengan penomoran global sesi paralel (STATIC-OVERFIT F22–F31, BUILD F47–F105). Direnomor: F22→F106 … F31→F115. Rujukan silang di protokol/jurnal sesi ini diperbarui; F10–F21 (HERO/REAL/MOTION awal) tidak berubah.

---

## TEXT-02 — aturan teks masuk berkas aturan (6 Agustus 2026)

**Pertanyaan:** TEXT-01 mengukur satu-satunya sumbu yang lima blok aturan tidak pernah sentuh. Bisakah ia ditulis jadi aturan, dan apa yang sebenarnya dibelinya? Protokol dipra-registrasi di `TEXT-02/protocol.md`; satu variabel (blok `copy` di atas aturan BUILD-08); n=5 (RK1–RK5), model sonnet, brief dan harness identik. Bentuk aturannya ditentukan F80: memasok **fakta proyek** dan melarang mengarang di luarnya — bukan mengatur nada, yang dinyatakan bebas di dalam aturannya sendiri. Larangannya ditulis generik supaya tidak membocorkan kata-kata yang diukur (BUILD-02 §2).

**F126 — Faktanya berhenti dikarang, telak.** Angka-klaim dari teks terender: N1–N5 dan RO1–RO5 **10 dari 10 masih mengarang** (45.200 · 18.420 · 18.400 · 12.400 · 1.240 …); RK1–RK5 memakai **hanya** 9.320 · 1.106 · ±3,1% · 2019, **nol angka di luar daftar di lima-limanya**. Tiga bilangan gaya rumah yang bertahan melintasi lima kondisi sebelumnya — "18.400" di 8 artefak, "1.240" di 6, "12.400" di 5 (F104) — **lenyap seluruhnya**. Halaman sekarang membawa angka proyeknya.

**F127 — Prediksi utama saya terbalik: memasok fakta membuat teksnya jauh lebih seragam.**

| saluran | N (tanpa aturan) | RO (lima blok) | **RK (enam blok)** | H (manusia) |
|---|---|---|---|---|
| Jaccard kata isi | 0,1976 | 0,1527 | **0,6712** | 0,1020 |
| frasa dua-kata bersama | 4 | 2,5 | **22** | 1 |
| slot teks identik (dari 6) | 0 | 0 | **1** | 0 |
| jumlah kata isi (median) | 75 | 40 | 44 | 80 |

Kenaikan 4,4× terhadap RO, dan **bukan artefak panjang teks**: himpunan kata RK (44) sedikit lebih besar daripada RO (40). Saluran angka-klaim (RK 4 vs 0) adalah kontrol yang memang dipaksa aturan dan tidak dipakai sebagai bukti.

**F128 — Sebabnya cacat desain aturan saya, dan itu membatasi apa yang boleh diklaim.** Kelima deskripsi RK adalah parafrase kalimat yang saya pasok di `mechanism` ("sampel inti tanah di titik acak berstrata, diuji di laboratorium terakreditasi, dengan kunjungan lapangan tiap kuartal"). Fakta mekanisme ditulis sebagai **kalimat jadi**, bukan atom, sehingga blok itu **menulis sebagian besar copy halaman** alih-alih mengatur substansinya. Kuantitatif: setelah seluruh kata yang dipasok aturan dikurangkan (daftar sama untuk semua kelompok), kata khas yang tersisa per artefak adalah **RK 5 · 8 · 9 · 10 · 12** vs RO 22–36, N 28–48, H 41–67. **FC-C terpicu secara substansi meski tidak secara huruf** — ambangnya (slot identik ≥3) ternyata alat yang salah, karena ia buta terhadap parafrase. Rumusan penggantinya: **jumlah kata khas tersisa per artefak**.

**F129 — Yang karenanya tidak dapat disimpulkan.** Pertanyaan "apakah suara rumah model memburuk setelah faktanya dipatok" **tidak terselesaikan**: himpunan sisa RK hanya 5–12 kata, dan Jaccard atas himpunan sebesar itu bergeser belasan poin hanya karena satu kata bersama; frasa-sisa tidak memisahkan sama sekali (RK **1** · RO 0,5 · N 2 · H 1). Yang datanya dukung adalah "**blok itu menulis copy**", bukan "suara rumahnya berubah". Keduanya berbeda dan hanya yang pertama diklaim.

**F130 — FC-D terpicu tanpa kehabisan kapasitas.** G3: RK1 **GAGAL** (1 patah — `metadata` keluar container di 1024px), RK2 **GAGAL** (**29 patah**: 24 desc · 4 head · 1 viewport; `metadata` meluber viewport dengan docOverflow), RK3–RK5 lulus 0 patah dari 70. G2: RK4 dan RK5 **temuan tinggi**. **2 dari 5 di kedua kaki** — melewati ambang FC-D; pembandingnya RO 1 dari 5 patah dan nol temuan tinggi. Namun kepatuhan bertahan penuh: FC5 median 7/8, FC6 median 3/6, FC7 **5/5**, FC8 **3/3**. Jadi ini **bukan** kehabisan kapasitas berkas aturan (dugaan F85/F93) melainkan kekokohan yang turun sementara kepatuhan bertahan — dua sumbu berbeda.

**F131 — Mengukur teks lebih rawan daripada mengukur piksel: tiga koreksi instrumen berturut-turut, semuanya sebelum penafsiran.** (a) Daftar pengurangan v1 hanya memuat kata benda substansi, sehingga kata kerja dan penghubung yang **juga dipasok aturan** (`diuji`, `kunjungan`, `tiap`) terhitung sebagai lapisan penulisan. (b) Tanda baca menempel di token: `terakreditasi,` adalah token berbeda dari `terakreditasi` dan lolos dari pengurangan; setelah dilepas, Jaccard-sisa RK 0,3905 → 0,2427. (c) Ukuran himpunan tidak dipancarkan, sehingga Jaccard atas 8 kata terbaca setara dengan Jaccard atas 48 — dan justru angka itu yang membongkar F128. Ketiganya tercatat di komentar `tools/text-convergence.js`.

**Langkah yang ditunjuk datanya, dan ia harus diuji bukan diasumsikan:** pasok fakta sebagai **atom** (angka + artinya; langkah mekanisme sebagai daftar kata benda, bukan kalimat), lalu ukur ulang. Bila Jaccard turun kembali ke pita RO sementara kepatuhan fakta bertahan 5/5, penyebab penyempitan memang **bentuk pasokan**. Bila tidak, penyempitan itu melekat pada pematokan fakta itu sendiri — dan itu temuan yang jauh lebih penting.

**Batas.** n=5, satu model, satu brief. Perbandingan dengan H tetap tidak setara (batas TEXT-01) dan kini juga timpang panjang teks (H 80 kata vs RK 44). Saluran sisa tidak dapat dipakai pada RK (F129). Fakta yang dipasok sengaja bukan default model, sehingga saluran angka **dipaksa** dan tidak dipakai sebagai bukti apa pun.

---

## MOTION-RULES-01 — citarasa gerak jadi blok aturan (6 Agustus 2026)

Lima blok aturan yang ada semuanya bicara tentang halaman **diam**. Satu-satunya
instrumen gerak kami, `scroll-eyes.js`, mengukur koreografi tetapi belum pernah
diturunkan jadi aturan. Sebuah halaman bisa lulus KHAS 5/5 + BERISISTEM 4/4 dan
tetap bergerak seperti template. MOTION-RULES-01 menutup sumbu itu dengan
mengekstraksi keputusan gerak dari trio H (alethia · pachama · watershed),
hero-scoped, dua replikat penuh per situs.

Praregistrasi di `MOTION-RULES-01/protocol.md` (kriteria konvergensi 3/3 → aturan,
2/3 → pilihan bertanda, 1/3 → tidak ditulis — ditetapkan sebelum situs dijalankan);
angka di `MOTION-RULES-01/results.md` dan `analysis.json`.

**F136 — Citarasa gerak yang terukur adalah gerak yang TIDAK dipakai.** 45 elemen
isi hero di tiga situs produksi expert: nol memakai rasio parallax, nol scale
terkendali-scroll, nol rotasi terkendali-scroll. Rasio vertikal yang teramati
hanya {−1,00 · 0,00}; tak ada satu pun nilai antara. pachama dan watershed punya
tepat **satu** keputusan gerak independen di seluruh hero — angka itu bukan
kemiskinan pengukuran, ia isi temuannya. Blok `motion` v1 (M1–M5) diturunkan
dalam bentuk F118 (cacat konkret bernama + angka asalnya + uji-sendiri). Yang
2/3 — hero keluar dengan tergulir, bukan memudar atau melayang — ditulis dengan
`"provenance": "pilihan"` dan alasan penyimpangan alethia disebut.

**F137 — Probe tahan-diam wajib di domain gerak, dan ia membalik atribusi.**
Tiga sampel pada `scrollY = 0` tanpa menggulir sama sekali. alethia: 6–7 elemen
bergerak di sana (`dscale` 0,0072–0,0345; satu ornamen melayang 86,41 px
mendatar). Ornamen itu **membesar dan berputar** — persis yang dilarang M2 — dan
tanpa probe ini ia akan terbaca sebagai gerak terkendali-scroll dan membalik
jawaban dari 0/3 jadi 1/3. Atribusinya paling tajam di lantai replikat: seluruh
selisih scale antar-replikat 0,637 milik tiga ornamen itu; dikeluarkan, ia jatuh
ke 0,00128 — 500×. **Gerak berbasis waktu sah; mengikatnya ke scrollY yang tidak
pernah dilakukan siapa pun.**

**F138 — Alat gerak buta pada koreografi yang paling ingin diukurnya.** alethia
memudarkan seluruh scene dengan menganimasi satu wrapper; setiap anaknya tetap
`opacity: 1` sementara tak satu piksel pun tercat. 13 dari 42 kandidat pita hero
duduk pada opacity efektif 0 sambil melaporkan opacity sendiri 1. Akibatnya dua
dan berlawanan arah: fade scene tak terlihat, dan elemen scene-2 masuk korpus
hero. `scroll-eyes.js` v1 punya cacat yang sama. Perbaikan: kanal `op` memakai
hasil kali opacity leluhur, dan keanggotaan hero jadi **field** (`heroMember`)
yang bisa diperiksa, bukan penyaring tersembunyi di dalam alat.

**F139 — Dua cacat fit yang hanya muncul pada sampel rapat.** (a) Epsilon
penggabungan segmen `pwfit` 1e−9 duduk **di bawah lantai kuantisasi alatnya
sendiri**: `getComputedStyle` membulatkan opacity ke enam desimal, sehingga dua
paruh dari satu ramp lurus kembali berselisih 7,43e−9 dan tetap terpisah — ramp
300→600 dilaporkan 300→550, dan validator gagal pada breakpoint yang tidak ada.
Di langkah 100 tak pernah terpicu; menaikkan resolusi yang membongkarnya.
Kriteria baru: gabungkan bila fit ulang gabungannya masih di dalam toleransi
kanal — uji yang sama yang dipakai `pwfit` untuk menerima fit. (b) Kriteria
"berbasis waktu" pertama-vs-terakhir buta pada gerak berulang: yang pergi dan
kembali di dalam jendela tahan tidak terlihat. Ketahuan dari **inkonsistensi di
dalam satu berkas** — `holdFloor.dyPx` membaca 113,79 sementara daftar
`timeDriven`-nya kosong untuk `dy`.

**F140 — Lantai replikat nol yang lolos pemeriksaan bendera-merah.** Aturan
keterlacakan menyebut angka yang seragam sempurna sebagai bendera merah; di sini
kelas cocok 22/22 · 28/28 · 36/36 dengan Δratio, Δbreakpoint, dan Δorigin
semuanya 0. Diperiksa sebelum dipakai: pachama dan watershed mengembalikan berkas
SPEC **byte-identik**, dan sinyal mentahnya identik sampai 0,00 px pada 1.148 dan
1.476 sampel; alethia **tidak** identik (0,33 px) tetapi sisa itu di bawah
toleransi fit kanal `cy` (2 px). Pernyataan yang benar bukan "lantainya nol"
melainkan "lantainya di bawah resolusi pelaporan SPEC-v5". Terpisah dan lebih
menarik: **histeresis** — 12 elemen alethia tidak kembali ke keadaan awal setelah
digulir balik ke 0, Δy maksimum 74 px, persis besar runtuh chrome-nya. Untuk
chrome alethia, `state(scrollY)` — asumsi dasar SPEC-v5 — tidak berlaku.

**F141 — Gerbang gagal pada data referensi untuk keempat kalinya.** Protokol §8
mempraregistrasi satu titik potong antar-blok: chrome yang berlabuh ×
`composition.verticalFill` ⇒ "isi hero tidak boleh lewat di bawah chrome".
Diukur, dan ditolak: pada scrollY 200 judul hero watershed memang lewat di bawah
bar 69 px-nya — dan watershed 5/5 KHAS · 3/4 BERISISTEM. Aturannya akan
menggagalkan referensinya sendiri. Pola F108 berulang; dicatat di berkas aturan
sebagai `_aturanYangDitolakData` supaya tidak diusulkan lagi.

**Batas.** n=3, satu domain (karbon/iklim), satu viewport 1440×900. Animasi masuk
yang selesai sebelum sampel pertama tidak terlihat (muat + `networkidle` + 6
detik); gerak akibat interaksi tidak diukur; `prefers-reduced-motion` tidak
diuji. "Tidak pernah dipakai" di sini berarti "tidak dipakai oleh tiga situs
ini". Blok `motion` **belum pernah diberikan ke agent** — apakah ia bisa dipatuhi
adalah pertanyaan terbuka, seperti F100 sebelum DETAIL-02.

---

## TEXT-03 — fakta sebagai atom, bukan kalimat (6 Agustus 2026)

**Pertanyaan:** F127 menemukan memasok fakta membuat teks 4,4× lebih seragam; F128 menunjuk sebabnya pada `mechanism` yang ditulis sebagai kalimat jadi. Apakah penyempitan itu **bentuk pasokan** atau melekat pada **pematokan fakta**? Protokol dipra-registrasi di `TEXT-03/protocol.md`; satu variabel — `mechanism` kalimat → daftar 4 atom; sisanya identik dengan TEXT-02. n=5 (RA1–RA5), model sonnet. Daftar pengurangan **identik** dengan TEXT-02 supaya skalanya sama.

**F142 — Bentuk atom tidak merusak kepatuhan fakta.** 5 dari 5 RA memakai hanya angka yang dipasok (9.320 · 1.106 · ±3,1% · 2019), nol di luar daftar — sama seperti RK. *Catatan alat:* pengekstrak angka menyimpan titik akhir kalimat, sehingga RA5 memancarkan `2019.` sebagai token terpisah dari `2019`; itu artefak ekstraksi, bukan pelanggaran, dan perlu ditambal sebelum saluran angka dipakai sebagai gerbang.

**F143 — Angka halaman nyaris tak bergerak.** Jaccard kata isi RK 0,6712 → RA **0,5800**; frasa dua-kata bersama 22 → **24**; kata khas tersisa 5–12 → **12–18**. Bergerak ke arah benar, jauh dari cukup, dan bukan artefak panjang teks (RA median 44 kata vs RK 39). Menurut hurufnya **FC-B terpicu** — yaitu "penyempitan melekat pada pematokan fakta, bukan bentuk pasokannya". F144 menunjukkan hurufnya salah.

**F144 — Lokalisasi per slot membalik vonis agregat, dan kesalahannya ada di desain saya.**

| slot | N | RO | RK (kalimat) | **RA (atom)** |
|---|---|---|---|---|
| eyebrow | 1/10 · 0,50 | 3/10 · 0,60 | 1/10 · 0,78 | **4/10 · 0,85** |
| heading | 0/10 · 0,22 | 0/10 · 0,38 | 1/10 · 0,60 | 0/10 · 0,57 |
| **description** | 0/10 · **0,30** | 0/10 · **0,26** | 0/10 · **0,61** | 0/10 · **0,25** |
| primary-cta | 1/10 · 0,24 | 0/10 · 0,14 | 2/10 · 0,24 | 0/10 · 0,07 |
| secondary-cta | 1/10 · 0,38 | 1/10 · 0,22 | **6/10 · 0,73** | 4/10 · 0,55 |
| metadata | 0/10 · 0,17 | 0/10 · 0,21 | 0/10 · 0,52 | 1/10 · 0,38 |

Slot **deskripsi** — satu-satunya tempat atom itu berlaku — jatuh **0,61 → 0,25**, di bawah kondisi tanpa aturan (0,30) dan di bawah lima-blok (0,26). Atomisasi berhasil **penuh**, di tempatnya; mata sepakat sebelum angkanya dihitung (kelima deskripsi RA berbeda bingkai, sementara kelima RK memparafrase satu kalimat). Angka halaman tidak bergerak karena **metadata setiap artefak memuat empat label `means` yang dipasok verbatim** — dan label itu sengaja tidak diubah demi disiplin variabel tunggal. Saya mengatomisasi satu dari **dua** teks yang dipasok lalu mengukur keduanya sebagai satu angka. Yang membongkarnya saluran per-slot, bukan agregat.

**F145 — Memasok fakta menaikkan konvergensi di slot terpendek.** Efeknya bertahan di kedua bentuk pasokan: `secondary-cta` identik **6 dari 10 pasangan** (RK) dan **4 dari 10** (RA), lawan **1 dari 10** pada N dan RO; eyebrow Jaccard **0,85** pada RA, tertinggi dari semua kondisi, lawan 0,50 pada N. Begitu substansi dipatok, slot yang ruang geraknya paling sempit mengerucut lebih dulu — efek yang tidak diprediksi dan tidak disentuh blok mana pun.

**F146 — Patah G3 TEXT-02 tidak bereplikasi.** RA **5 dari 5 lulus** 70 keadaan (RK: 2 dari 5 patah); G2 1 temuan tinggi (RK: 2). Sesuai pra-registrasi dan pelajaran F84, ini **tidak diatribusikan** ke bentuk pasokan — temuan G2/G3 bervariasi antar-batch pada aturan identik. FC5 median turun ke **6/8**, terendah dari semua kondisi beraturan (R · RC · RT · RO · RK semuanya 7–8); tepat di ambang FC-C sehingga tidak terpicu, tetapi arahnya konsisten dengan tanda kapasitas F85/F93.

**F147 — Rumusan yang bertahan dari TEXT-02 dan TEXT-03: aturan tidak mengatur teks, aturan MENYUMBANG teks.** Setiap string yang dipasok berkas aturan muncul apa adanya di halaman — kalau ia kalimat, halaman memakai kalimat itu; kalau ia label, halaman memakai label itu; kalau ia atom, halaman merangkainya sendiri. Konsekuensi metodologis yang berlaku untuk seluruh riset ini: **ukur per slot sebagai standar**, karena agregat dapat menutupi keberhasilan dan kegagalan yang saling meniadakan (F144). Langkah yang ditunjuk data: TEXT-04 mengatomisasi `means` juga (`{value, key}` dengan `key` satu kata benda), dengan prediksi metadata Jaccard turun dari 0,38 ke pita 0,17–0,21.

### Addendum MOTION-RULES-01 — pemeriksa, kontrol, dan koreksi F136 (7 Agustus 2026)

Blok `motion` v1 lulus uji-dirinya dan belum punya pemeriksa. F113 sudah mencatat
akibatnya bila dibiarkan begitu: menuntut sesuatu yang baru melahirkan kelas
cacat yang detektor lama tak dirancang melihat, dan `render-defects` melaporkan
5/5 BERSIH sementara mata menemukan cacat di 3/5. `tools/motion-compliance.js`
dibangun untuk menutup itu, dengan dua kontrol: sebuah hero tanpa gerak sama
sekali, dan sebuah hero yang DOM dan gayanya identik tetapi diberi satu blok
`<script>` berisi parallax, push-in, rotasi terkendali-scroll, nav yang terus
bergeser, pudar, dan layang mendatar.

**F148 — Kontrol negatif mengubah angka referensi, dan mencabut sebagian F136.**
Dua kebutaan hanya muncul di sana, dan tak satu pun akan muncul dari memeriksa
ulang data referensi. Pertama: elemen yang transform-nya digerakkan scroll
**selalu** berada pada identitas saat halaman diam — itu definisinya — sehingga
pemindaian yang hanya berjalan di `scrollY = 0` melewatkan persis elemen yang
paling mungkin melanggar. Panel push-in kontrol negatif menggerakkan seluruh
subtree-nya dan tidak terlacak sama sekali. Kedua: `hypot(a,b)` membaca matriks
elemen sendiri, jadi push-in yang dipasang pada wrapper tak terlihat — bentuk
kebutaan yang persis sama dengan F138, pada kanal yang berbeda, dan
SCROLL-EYES-01 §2 sudah menyebut `w/w0` sebagai cross-check yang tak pernah
disambungkan.

Probe pembawa memuat ulang halaman alih-alih menggulir balik: alethia
meninggalkan 12–14 elemen dalam keadaan berbeda setelah perjalanan pulang-pergi
(F140), jadi menggulir balik berarti memilih korpus dari halaman yang sudah
tergeser. Pembawa dibawa lintas muat ulang sebagai jalur DOM, resolusi 99/103 ·
11/11 · 85/85.

Sesudah keduanya: **Q1 (parallax) 3/3 → 2/3 dan Q3 (skala) 3/3 → 2/3.** alethia
memakai rasio antara pada 5 elemen dan tumbuh mengikuti scroll pada 5 elemen.
Yang bertahan dari F136: rotasi terkendali-scroll **0 dari 46**, chrome beku 3/3,
keputusan gerak independen = 1 pada dua situs, dan judul hero 72px di ketiganya.
Yang menguat: dua situs penuh — 33 elemen isi — **nol pada kelima kanal**.
Penyimpangnya selalu alethia, yang arsitekturnya scroll-story; blok aturan
menuliskannya sebagai satu pilihan arsitektur, bukan tiga aturan yang kebetulan
searah.

**F149 — Dua keputusan pemeriksa yang dipaksa kontrol, bukan selera.** Versi
pertama cek chrome menggagalkan **kontrol positif**, dan kontrolnya yang benar:
bar utilitas di aliran normal terus meluncur di koordinat viewport selamanya,
sehingga "masih bergerak" menuduh bar yang sekadar sudah pergi. Pergi bukan
bergerak; ceknya dipindah ke sampel mentah dan dibatasi pada rentang saat elemen
masih di layar. Lalu lantai panjang segmen 100px — yang saya pasang atas teori
bahwa segmen pendek adalah artefak grid 50px — diuji pada kelima halaman
kalibrasi dan **dihapus**: ia tidak mengubah apa pun pada halaman yang seharusnya
lulus, dan menyembunyikan pelanggaran nyata pada yang tidak (alethia M2 3→5,
M4 5→11), termasuk pudar paling mencolok di korpus. Ambang yang tak dibutuhkan
kontrol mana pun adalah ambang yang hanya menyembunyikan.

Kalibrasi akhir: kontrol positif, pachama, dan watershed **LULUS keempat aturan**;
alethia M1 gagal 5 · M2 gagal 5 · M3 **lulus** · M4 menyimpang 11; kontrol negatif
menyala di keempatnya dan laju push-in yang disuntikkan (0,00025/px) terpulihkan
persis oleh kanal lebar-kotak.

**Yang masih belum diuji.** Blok `motion` tetap belum pernah diberikan ke agent.
Pemeriksanya kini ada, jadi pertanyaannya bisa dijawab — tetapi jawabannya belum
ada. Satu risiko yang perlu diukur bersamaan: blok ini seluruhnya **larangan**,
dan F99 mencatat setiap berkas aturan berbentuk pembatasan menurunkan detail
terlihat di bawah baseline tanpa-aturan (13 dari 13 di bawah 5 dari 5). Uji
kepatuhan berpasangan harus menjalankan `detail-density.js` dan
`hero-composition.js` pada batch yang sama.

## G4-DISCRIMINATE — apakah gerbang keempat masih memisahkan? (7 Agustus 2026)

Sasaran proyek dirumuskan lewat G4: halaman yang **khas** dan **berisistem**.
Setelah tiga batch berturut-turut lulus telak, gerbang itu diuji balik — bukan
artefaknya, melainkan gerbangnya.

**F150 — Gerbangnya jenuh, dan tabel kalibrasinya basi tiga batch.** 15 dari 15
artefak agent mendapat KHAS 5/5 dan 12 dari 15 BERISISTEM 4/4, sementara
`DESIGN-RULES.md` §3 masih menyatakan sebaliknya; kalimat itu kini diberi kotak
koreksi, tidak dihapus. Diuji per sinyal: **nol dari lima sinyal KHAS memisahkan
artefak dari referensi.** Pada `font non-stok` dan `tracking optis`, artefak kami
lulus lebih sering daripada situs produksi. Satu-satunya sinyal yang memisahkan
adalah `ritme spasi` dan arahnya terbalik — nol dari tiga situs produksi
mematuhi ritme spasi, lima belas dari lima belas artefak kami mematuhinya. G4
masih memisahkan kontrol generik dengan bersih (0/5 KHAS), jadi yang mati adalah
perannya sebagai pembeda artefak-vs-produksi — satu-satunya peran yang tersisa
untuknya setelah kontrol generik lama ditinggalkan.

**F151 — Kelas cacatnya bukan generik, melainkan patuh secara mencolok.** Tiga
besaran yang kebal terhadap confound lingkup — pangsa, bukan cacahan — masih
terpisah penuh dan ketiganya menunjuk arah yang tidak diharapkan: pangsa ukuran
font stok referensi 47–82% lawan artefak 0–17%; pangsa spasi stok 44–50% lawan
17–43%; tracking optis Δ0,0034–0,0391 em lawan Δ0,0622–0,12 em. Situs produksi
expert memakai nilai biasa dengan santai — 82% ukuran font pachama adalah default
Tailwind — sementara artefak kami nyaris tidak memakai satu pun.

Sebabnya tidak perlu ditebak. RF1–RF5, lima agent independen pada satu brief,
mengembalikan tracking Δ 0,12 · dua nilai radius · ritme 6px yang **identik
lima-limanya**. Itu bukan lima perancang yang sepakat, itu berkas aturan yang
disalin — dan nilai-nilai itu ditandai di berkas aturannya sendiri sebagai
keputusan proyek, bukan turunan data. Rantainya lengkap: sumbu KHAS mengukur
jarak dari default framework, kami menyerahkan berkas penuh nilai non-default,
agent menyalinnya, KHAS terbaca 5/5. **Sumbu KHAS kini mengukur kepatuhan pada
berkas aturan kami — pekerjaan yang sudah dikerjakan FC5.** Bentuk lain dari F147
di domain yang berbeda.

**Yang tidak disimpulkan.** Bukan "artefak kami sudah sebaik situs produksi":
sumbu yang masih memisahkan dengan sah, kepadatan detail (F98), tetap belum
pernah dilewati. Bukan pula "G4 dibuang": ia masih menyaring yang jelas generik.

**Langkah berikutnya yang ditunjuk datanya.** Sinyal pengganti harus **dua sisi**
— menghukum yang terlalu stok dan yang terlalu seragam. Kandidat terkuat sudah
terlihat (jumlah radius referensi 6–15 vs artefak tepat 2; jumlah ukuran font
11–15 vs 4–7) tetapi **belum sah**: keduanya cacahan, dan referensi diukur
sebagai halaman penuh sementara artefak sebagai hero tunggal — kelas kesalahan
F102 persis. Lingkupi `design-rules.js` ke viewport pertama lebih dulu; itu uji
termurah yang menentukan apakah sinyal dua-sisi bisa ditulis dengan angka.

### Addendum G4-DISCRIMINATE — diukur ulang pada lingkup viewport pertama (7 Agustus 2026)

Tahap 1 menyisakan satu pertanyaan yang bisa dijawab murah: enam dari sepuluh
"pemisahan penuh" dicurigai artefak lingkup — referensi diukur sebagai halaman
penuh, artefak sebagai hero tunggal. `tools/design-rules-scoped.js` dibuat
(varian; `design-rules.js` **tidak disunting**) dan netralitasnya diverifikasi
lebih dulu: dijalankan `--viewport 0`, keluarannya **identik bidang demi bidang**
dengan alat asli pada satu situs live dan satu artefak lokal.

**F152 — Confound lingkup menyumbang 60% dari pemisahan yang terlihat.** Enam
dari sepuluh runtuh jadi tumpang tindih begitu keduanya diukur pada pita 900px
yang sama: pangsa spasi stok, jumlah ukuran font, sebaran rasio tangga, jumlah
warna palet, elemen teks, pangsa area teks. Kontrol internal lulus — pelingkupan
menggeser angka artefak paling banyak 8,7% dan **0,0% pada sepuluh dari dua belas
besaran**, jadi yang dipotong memang referensinya, bukan dua-duanya. Kelas
kesalahan F102, dan kali ini tertangkap sebelum dilaporkan sebagai temuan.

**F153 — Sinyal dua-sisi kini punya angka, dan pada perbandingan setara artefak
kami mengungguli situs produksi pada gerbang proyek sendiri.** Empat besaran
bertahan: pangsa ukuran font stok (referensi 43–80% vs artefak 0–17%), tracking
optis (Δ0,010–0,0375 vs Δ0,0622–0,12), **jumlah radius berbeda (3–6 vs tepat 2
pada lima belas dari lima belas)**, dan jumlah nilai spasi unik (9–12 vs 4–8).

Daftar nilainya lebih fasih daripada rentangnya. alethia memakai radius
`3·4·5·8·16·53`, pachama `8·10·29·80·800`, watershed `2·4·6` — ketiganya tidak
sepakat pada satu nilai pun, dan ketiganya memakai beberapa. Artefak kami memakai
`[5, 999]`, persis isi `radius.values` di berkas aturan, lima belas kali
berturut-turut. Sinyal penggantinya karena itu bukan "nilainya stok atau tidak"
melainkan **berapa banyak nilai berbeda yang dipakai per kanal**: terlalu sedikit
= patuh secara mekanis, terlalu banyak dan semuanya stok = generik.

Skor G4 like-for-like, hero lawan hero, alat yang sama: **artefak KHAS 5/5 pada
15 dari 15**, sementara pachama dan watershed **4/5** dan alethia BERISISTEM
**1/4**. Kontrol generik Tailwind stok mendapat **BERISISTEM 4/4** — mengalahkan
ketiga situs produksi. **F43 kembali**, dan kali ini pada sumbu yang dipisah
justru untuk mengatasinya. Sumbu KHAS tidak lagi dapat dipakai sebagai gerbang
mutu, hanya sebagai penyaring generik; sumbu BERISISTEM mengukur keseragaman,
bukan koherensi, dan keseragaman maksimal justru milik default framework dan
halaman yang dibangun terhadap berkas aturan.

**Ambangnya belum boleh ditetapkan.** Pemisahan spasi tipis (8 lawan 9), radius
bertumpu pada tiga referensi yang tidak saling sepakat, dan n=3 dari satu domain.
Ini kandidat sinyal, bukan sinyal.

## UNPIN-01 — memaku nilai, atau berbicara sama sekali? (7 Agustus 2026)

F154 menemukan pola korelasional: satu-satunya saluran rupa yang keragamannya
runtuh adalah satu-satunya saluran yang berkas aturan tetapkan nilainya. Celanya
jelas — N berbeda dari RD/RE/RF dalam segala hal. UNPIN-01 mengubahnya jadi uji
terkontrol: tiga kondisi, satu kanal (`colour`), tiga bentuk perlakuan.

Variabel tunggal **diverifikasi mekanis, bukan diklaim**: perbandingan berkas
terhadap v3 mengembalikan tepat dua kunci berbeda pada kedua arm — `colour` dan
satu baris `unverifiableFromRender` yang menunjuk nilai yang sudah tidak ada.
Membiarkan baris itu akan jadi rujukan menggantung (kelas F112/F119), bukan
variabel kedua. Penjaga berkas keluar **bersih** untuk sepuluh agent.

**F156 — Memaku nilai meremas, dan berbicara juga meremas, lebih sedikit.**
Sebaran `chroma` dalam-batch: RF (dipaku) **0,2911** → B (tuntutan tanpa nilai)
**0,5131** → A (bisu) **0,6254**, dengan N tanpa aturan 0,8858. B memulihkan 37%
dan A 56% dari jarak RF→N; selisih A−B 26× lantai tangkapan. Empat prediksi
dikunci sebelum data; hasilnya di antara dua yang pertama — **A > B ≫ RF**.
Sekitar dua pertiga efek datang dari menghapus nilainya, sepertiga sisanya baru
didapat dengan diam. Prediksi pribadi saya, A ≈ B, **meleset**.

**F157 — Kepadatan detail masuk pita referensi untuk pertama kalinya, dengan
menghapus blok aturan.** RF 0 dari 5 lolos ambang G6 (median 0,0833); arm A
**5 dari 5** (0,1362); arm B **5 dari 5** (0,1882). Pita referensi 0,1191–0,2452;
median arm B di atas dua dari tiga situs. Penjaga `persistence` 0,79–0,92 pada
sepuluh-sepuluhnya, di atas pita referensi sendiri — bukan tekstur di bawah
ambang lihat. Sumbu ini adalah satu-satunya yang F98 tunjukkan memisahkan
referensi dari model, dan tiga generasi aturan berturut-turut gagal mencapainya.

Kenaikan ini **tidak dipraregistrasi**. Ia muncul dari ukuran sekunder yang
protokol wajibkan diukur di batch yang sama — kewajiban yang ditulis sehari
sebelumnya justru karena F155 menunjukkan satu perubahan bisa menggerakkan dua
gerbang. Kalau G6 tidak diwajibkan di batch ini, temuan terbesar sesi ini tidak
akan terlihat.

**F158 — Yang dibayar lantai cacat; dan satu saluran melampaui referensi.**
RF bersih 0 dari 5 cacat render → A dan B masing-masing 3; teks sulit dibaca
0 → 3 per arm; latar berkerut 3 → 18/19, enam kali lipat; kontras minimum turun
3,06 → 2,19. Pola F135 untuk kelima kalinya: kegagalan berpindah — kali ini ke
arah menguntungkan pada dua gerbang dan memburuk pada satu.

Di sisi lain, sebaran `tone` arm B **0,8646 melampaui pita `dalam-H` 0,7814** —
pertama kalinya satu batch melampaui referensi pada satu saluran mana pun.
Sebabnya terbaca dari luminansi rata-rata per artefak: arm A menghasilkan satu
pencilan gelap (41 dari 255) dengan empat sisanya berhimpit, arm B tersebar
merata. Median antar pasangan menghargai sebaran merata dan bukan pencilan —
persis alasan syarat itu ditulis ke dalam G5.

Pengamatan yang tidak diminta dan tidak dipraregistrasi: kelima ground arm B
nyaris identik — `#EAE4D8` `#EDE7DB` `#EEEBE3` `#E9E3D7` `#ECE5D8`, kertas hangat
semuanya. Tuntutan membebaskan **aksennya, bukan groundnya**. Model punya selera
ground sendiri yang sempit dan kembali ke sana begitu diberi ruang — pola F58
pada kanal yang berbeda.

**Batas.** RF kontrol lintas-sesi; perbandingan terkontrol penuh hanya A lawan B.
n=5 per arm, satu brief, satu model, satu kanal. `chroma` jenuh di ujung atas.
Komposisi **tidak diukur dan tidak punya gerbang** — sepuluh artefak ini belum
dilihat mata manusia, dan tak satu angka di atas berbicara tentang susunannya.

### Addendum UNPIN-01 — detektor kontras isian grafis, dan koreksi F160 (7 Agustus 2026)

F160 mendaftarkan "kontras isian grafis" sebagai kebutuhan detektor. Membangunnya
membongkar bahwa temuan yang melahirkannya salah.

**F161 — Diagnosis saya atas A2 keliru; kelas cacatnya lebih umum dan tanpa ambang.**
Probe kotak saat kalibrasi:

```
bar b1   display=inline   box=0x0   bg=rgb(168,209,74)   style="width:92%"
```

Warnanya lime terang. Kontrasnya baik. **Kotaknya nol.** `.bar` adalah
`display: inline`, dan `width`/`height` tidak berlaku pada elemen inline, jadi
tak satu piksel pun dicat. Mata membaca "lima kotak kosong" dengan benar —
sebabnya yang saya karang, lalu terbitkan.

Kelas cacat yang sebenarnya lebih umum dan lebih mudah: **sebuah deklarasi
berdimensi persen yang tidak menghasilkan kotak.** Itu pasti, bukan ambang.
`tools/mark-contrast.js` karenanya punya dua cek: `zeroBox` (pasti) dan
`faintFill` (WCAG 2.1 SC 1.4.11, 3:1 — standar luar).

**F162 — Kalibrasi dua sisi, dan cabang kedua n=0 di korpus nyata.** Kontrol
empat kasus dengan jawaban ditetapkan sebelum alat dijalankan: isian kontras
tinggi bersih 3/3, isian nyaris sewarna track menyala 3/3, `display:inline` +
width persen menyala 3/3. Korpus: A2 lima `kotak-nol`, sembilan artefak lain dan
tiga RF bersih — **cocok dengan mata 13 dari 13**.

Dua keputusan yang dipaksa kontrol, bukan selera:

1. Rasio versi pertama dihitung dari piksel yang **kebetulan berada di tengah
   larik**, bukan di median luminansi. Alat melaporkan `rasio 1` berdampingan
   dengan `ΔL* 61,58` pada elemen yang sama — dua angka dari alat yang sama yang
   tidak mungkin dua-duanya benar. Itu yang membongkarnya, bukan pemeriksaan
   hasil.
2. Vonis dipersempit ke kotak **berdimensi persen inline** saja. Lingkup lebar
   menuduh 9 dan 13 bidang pada dua artefak yang mata nilai bersih — seluruhnya
   latar ilustrasi SVG dan track. Bentuk SVG tetap diukur dan tercatat, tetapi
   tidak memvonis.

**Batas keras.** Cabang `faintFill` tidak punya satu pun instans positif di luar
kontrol yang saya buat sendiri. Ambang `bgIntrusion` F121 ditandai PROVISIONAL
pada n=1; ini **n=0**, dan harus dibaca lebih lemah lagi. Cabang `zeroBox`
sebaliknya: pasti, dan tervalidasi pada instans nyata.

**Pelajaran prosesnya.** Detektor dibangun untuk kelas cacat yang dinamai mata,
dan pembangunannya mengoreksi penamaan itu. Menulis F160 tanpa membangun
detektornya akan meninggalkan sebab yang salah di registri — dan sebab yang salah
mengarahkan aturan berikutnya ke tempat yang salah.
