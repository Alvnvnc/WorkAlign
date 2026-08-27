# THEME-TYPE-03 — replikasi Grove + C059 pada halaman produk

## Status dan batas

Ditulis sebelum transformasi, kandidat, capture, blind key, dan hasil ada.
Jurnal: `halusinasi/87.md`.

Target adalah `experiments/PROD-01/index.html`, halaman produk paling matang di
repo. Menurut `PROD-01/PROVENANCE.md`, perusahaannya fiktif dan angka produk
sintetis. Maka ini replikasi lintas-domain pada artefak produk, bukan peluncuran
situs nyata atau validasi klaim produk.

## Pertanyaan

Apakah pilihan proyek THEME-TYPE-02, Grove + C059 display + Adwaita Sans body/UI
+ JetBrains Mono data/code, tetap dipilih ketika diterapkan pada halaman produk
soil-carbon yang struktur dan isinya berbeda dari specimen kota?

## Lengan

- C: kontrol PROD-01 byte-identik, tidak disunting atau disalin manual.
- G: output `build-candidate.py`, dibuat dari kontrol dengan menambahkan tepat
  satu stylesheet treatment sebelum `</head>`.

Stylesheet treatment mengambil enam token `grove` dari
`THEME-TYPE-01/themes.json`. Ambang dan validasi warna tetap berasal dari sumber
COLOR-01 yang direkam di registry. Font dan SHA berasal dari TYPE-COLOR-01;
bukti bentuk berasal dari TYPE-COLOR-02.

## Batas transformasi

Yang boleh berubah:

- family display, body/UI, dan data/metadata;
- warna UI, teks, border, chart, callout, dan background section;
- radius/shadow yang semata mengikuti treatment visual tidak diubah.

Yang wajib identik:

- seluruh markup, copy, link, `chartData`, script, koordinat dan pola SVG;
- layout, spacing, ukuran font, weight, tracking, responsive rules, dan motion;
- strip horizon tanah sebagai materi domain.

Transformasi harus berupa injeksi stylesheet, bukan edit bebas. Receipt menyimpan
SHA kontrol, candidate, transformer, dan stylesheet.

## Validitas teknis

1. Vet dan responsive receipt kontrol harus segar sebelum transformasi.
2. Token Grove yang diinjeksi harus cocok `THEME-TYPE-01/themes.json` dan guard
   sumbernya lulus.
3. C059, Adwaita Sans, dan JetBrains Mono harus cocok path+SHA, computed family,
   `document.fonts.check()`, dan bukti glyph.
4. Dua PNG desktop per lengan wajib identik byte sebagai lantai capture.
5. Nol page error, failed request, missing anchor, atau overflow horizontal pada
   1440x900, 720x900, dan 375x900.
6. Geometri data chart control/candidate harus identik tepat.
7. Motion tidak diukur ulang sebagai treatment; script dan CSS motion wajib
   byte-substring identik karena stylesheet tambahan tidak menyentuh transform.
8. Kandidat final wajib lulus `vet.js` dan `vet-check.py` dengan SHA segar.

Lolos teknis bukan bukti redesign lebih baik. Angka harness tidak memilih
lengan.

## Pemilih manusia

Capture desktop control dan candidate dipetakan ke dua kode buta setelah semua
validitas lulus. Alvn memberi dua pilihan:

1. koherensi sebagai halaman produk;
2. readability/hierarki.

Kandidat dipromosikan menjadi default lintas-domain hanya bila menang koherensi
dan tidak kalah readability. Control menang atau konflik berarti pilihan Grove +
C059 tetap khusus specimen sebelumnya. Seri berarti belum ada keputusan.

Satu penilai dan dua halaman terkait hanya menghasilkan keputusan proyek, bukan
temuan taste universal.

## Prediksi sebelum build

- P1: seluruh chart geometry dan data tetap identik.
- P2: kandidat stabil dan bebas overflow pada tiga viewport.
- P3: family font kandidat berubah sesuai treatment tanpa mengubah script/motion.
- P4: tidak ada prediksi arah keputusan manusia.

## Kriteria berhenti

1. Maksimum lima iterasi kandidat sebelum lock; sesudah lock tidak ada repair.
2. Drift pada kontrol atau input THEME-TYPE membatalkan run.
3. Kegagalan teknis menutup selector dan dilaporkan apa adanya.
4. Tidak ada perubahan setelah satu capture penilaian terlihat.
