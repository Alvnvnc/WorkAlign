# COLOR-01 — palet fondasi dari ribuan kandidat

## Status

Dikunci sebelum generator ditulis dan sebelum warna final diketahui. Eksperimen
ini terpisah dari harness hero; tidak menyunting gerbang, ambang, atau instrumen
operatif mana pun.

## Tujuan

Memilih satu sistem warna berbasis peran yang dapat dipakai identik pada dua
lengan eksperimen taste berikutnya. “Kuat” berarti memenuhi constraint teknis
yang dapat dihitung ulang, bukan terbukti bagus secara estetis.

## Ruang pencarian

Grid OKLCH deterministik:

- L: 12 titik dari 0,08 sampai 0,96;
- C: 10 titik dari 0 sampai 0,27;
- h: 72 titik, 0° sampai 355° per 5°;
- total masukan: **8.640** sebelum penyaringan gamut/duplikat sRGB.

Setiap titik dikonversi ke sRGB. Yang keluar gamut dibuang. Kandidat dikuantisasi
ke byte RGB dan dideduplikasi; jumlah final dilaporkan, bukan dipatok.

## Peran

- `ground`: bidang utama terang;
- `surface`: bidang sekunder;
- `ink`: body text dan garis utama;
- `muted`: teks sekunder;
- `accent`: aksi/data seri A;
- `support`: aksi/data seri B.

Target rasa hanya pemutus seri, bukan syarat lulus: warm mineral paper, carbon
blue-black, oxide accent, cobalt support. Nilai target dicetak dalam kuitansi.

## Constraint normatif

Sumber WCAG 2.2:

- body text minimum 4,5:1;
- large text minimum 3:1;
- non-text graphical object/UI minimum 3:1 terhadap warna berdampingan;
- warna bukan satu-satunya pembeda informasi.

Sumber:

- https://www.w3.org/TR/WCAG22/#contrast-minimum
- https://www.w3.org/TR/WCAG22/#non-text-contrast
- https://www.w3.org/TR/WCAG22/#use-of-color

Palet proyek memakai target lebih ketat untuk `ink`: 7:1 terhadap ground dan
surface. `muted` tetap 4,5:1. Teks `ink` di atas accent/support wajib 4,5:1;
accent/support sebagai objek grafis terhadap ground wajib 3:1.

## Constraint CVD — keputusan engineering, bukan standar

Simulasi Machado, Oliveira, Fernandes 2009 dijalankan pada linear sRGB untuk
protan, deutan, tritan, severity 0,0–1,0 per 0,1. Sumber matriks:

- https://doi.org/10.1109/TVCG.2009.113
- https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html

Jarak seri `accent`/`support` dihitung sebagai Euclidean OKLab pada skala 0–1.
Keputusan proyek:

- normal minimum 0,15;
- minimum di seluruh 30 simulasi CVD minimum 0,08.

Tidak ada sumber yang menyatakan angka itu universal. Kuitansi wajib melaporkan
jarak per jenis×severity dan minimum, sehingga keputusan dapat diganti tanpa
mengulang klaim sebagai fakta.

## Redundansi wajib

Preview grafik membedakan seri dengan **label dan solid/dashed**, bukan warna
saja. Palet tidak dapat meloloskan WCAG 1.4.1 sendirian.

## Pemilihan

Constraint keras diterapkan lebih dulu. Dari kombinasi yang lulus, pilih jarak
total terkecil terhadap target rasa. Tidak ada skor gabungan untuk menyatakan
mutu; jarak target hanya tie-breaker di antara solusi yang seluruhnya lulus.

## Artefak wajib

- `search-palette.py`: generator + validator + self-test;
- `palette.json`: token dan aturan penggunaan;
- `palette.css`: token CSS;
- `receipt.json`: jumlah kandidat, sumber, keputusan, setiap angka pemeriksaan;
- `preview.html` dan render desktop/mobile;
- pemeriksaan browser: overflow, token computed, dan cue non-warna hadir.

## Kriteria berhenti

Berhenti pada solusi constraint pertama dengan jarak target terkecil. Jangan
menyetel constraint setelah melihat preview. Bila tak ada solusi, lapor gagal;
jangan melonggarkan keputusan di dalam run.
