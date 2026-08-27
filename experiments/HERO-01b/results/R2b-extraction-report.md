# R2b — Penilaian ekstraksi visual (format layout-box + prior) terhadap ground truth

Metode: sampling piksel programatik (luminance-threshold scan) — kini **diizinkan eksplisit** oleh protokol (standarisasi dari inisiatif sendiri R2 di HERO-01). ~9 tool call, satu sesi claude-fable-5 konteks segar.

## Skor per kategori (perbandingan dengan R2)

| Kategori | R2 (HERO-01) | R2b | Perubahan |
|---|---|---|---|
| Konten teks | 7/7 sempurna | **7/7 sempurna** | = (aksen "New", middle-dot, line break semua benar) |
| Warna | semua hex persis | **semua hex persis** | = |
| Font size | 5/5 persis | **5/5 persis** | = (64px dipertahankan melawan saran skala 60/72, dengan bukti cap-height — keputusan yang benar) |
| Font weight | 2 salah (heading 800, tombol 600) | **semua benar** (700, 500, 500; aksen 600) | ✅ target F4 tercapai |
| Spacing vertikal | semua salah, +5..+17px (34/37/36/29 vs asli 24/20/32/24) | **2 persis, 2 meleset kecil** (32/16/32/24; error +8/−4/0/0) | ✅ mean |error| 9px → 3px |
| Border radius | tombol 10 persis | tombol **12** (asli 10), pill badge benar (9999) | ⚠️ regresi kecil |
| Gradient | opacity benar, extent kurang | peak ≈5% (asli 9%), extent 520×300 (asli ≈749×418) | = kelas error sama |
| letterSpacing | −0.02em (asli −0.025em) | **TIDAK DILAPORKAN** | ❌ gap skema |
| Container width | 768 (benar) | **672** (asli 768; R2b mengambil minimum dari bukti tinta) | ❌ regresi |
| Padding badge | 7px 18px | **6px 16px persis** | ✅ |
| maxWidth paragraf | 640 (asli 620) | 640 (asli 620) | = |

## Perilaku metodologis baru (data untuk tesis)

1. **Konversi half-leading dipakai, lalu disempurnakan sendiri.** Agent menemukan kasus yang membuat formula naif gagal: baris terakhir heading ("into clear momentum") tidak punya descender, sehingga line-box memanjang melewati tinta; konversi disesuaikan (36px ink → 15 → 16px, bukan 29px hasil formula naif).
2. **Forensik font untuk weight:** stem 'T' ≈9px ≈ 0.14em → 700, bukan 800 — persis counter-move prior yang dihipotesiskan F4, dan kali ini dieksekusi dengan bukti kuantitatif.
3. **Grid-snap dengan koherensi global sebagai tie-break:** nilai 25.5–26px dibulatkan ke 24px karena membuat seluruh blok konten tersentralkan tepat di y=360 — penalaran konsistensi tingkat halaman, bukan per-elemen.
4. ** baseline-to-baseline = lineHeight** diukur langsung (68px) untuk mengunci lineHeight heading.

## Dua regresi yang menentukan hasil akhir

- **letterSpacing hilang** dari spec (tidak disebut di skema R2b; R2 dulu melaporkannya sukarela). Heading dirender dengan tracking normal → lebih lebar dari bukti tinta.
- **Container 672px** (minimum yang dibutuhkan bukti tinta) padahal asli 768px.

Keduanya independen dan kecil — tapi kombinasi keduanya membalik rezim wrap heading (lihat FINDINGS F8).
