# BUILD-03 — konvergensi antar sampel independen: mengukur "gaya rumah"

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** apakah halaman yang lulus keempat gerbang kami **berbeda dari
halaman berikutnya yang akan dibuat model yang sama**?
**Status saat protokol ini ditulis:** nol agent dijalankan, nol pengukuran diambil.

Ini menjalankan langkah #1 `halusinasi/19.md`. F58 melihat tiga artefak N kembar
(ground l 0,07 · 0,08 · 0,07, aksen lime, tanpa satu pun instruksi warna) sambil
diberi KHAS 4/4 oleh G4. Yang belum ada: **angka** untuk kekembaran itu, dan
**pembanding** yang menentukan apakah angka itu besar atau kecil.

---

## 1. Definisi yang diuji

**Generik** = konvergensi antar sampel independen yang **tidak dapat dijelaskan
oleh artefak aturan bersama**.

Dua bagian kalimat itu sama pentingnya. Konvergensi saja bukan bukti: kondisi R
juga akan konvergen, karena aturannya memaksa — dan tiga desainer manusia di
domain yang sama juga konvergen pada sebagian saluran (F50: measure 41/42/42).
Yang dituntut definisi ini adalah konvergensi **sisa**, setelah aturan bersama
dan konvensi domain dikurangkan.

## 2. Empat kelompok, tiga di antaranya jawabannya sudah diketahui

| kelompok | n | brief | aturan | fungsi |
|---|---|---|---|---|
| **N(A)** | 5 | Rimbun | — | yang diukur. N1–N3 dari BUILD-02 + N4–N5 baru |
| **R(A)** | 5 | Rimbun | `design-rules-agent.json` (beku) | **kontrol konvergensi-paksa**: jawabannya diketahui — harus rapat pada saluran yang diatur |
| **X(B)** | 3 | Pinggan | — | **kontrol domain**: apakah gaya rumahnya bergeser bila domainnya bergeser |
| **H** | 3 | — | — | **kontrol manusia**: alethia · pachama · watershed, tiga situs produksi sedomain karbon, tiga tim desain independen |

Kelompok **H** adalah pembanding yang membuat angka ini punya arti. Tiga manusia
yang mendesain untuk domain yang sama menghasilkan sebaran tertentu; kalau lima
keluaran model lebih rapat dari itu, kerapatannya bukan konvensi domain.

**Lantai instrumen (noise floor):** N1 diekstrak **dua kali** dari berkas yang
sama. Jarak yang keluar dari sepasang ekstraksi itu adalah nol yang sebenarnya
dimiliki alat ini. Setiap angka jarak di hasil dilaporkan berdampingan dengannya,
dan apa pun yang berada di bawahnya ditulis "tak terbedakan", bukan sebagai nilai.

## 3. Saluran jarak — dilaporkan terpisah, tidak pernah dijumlahkan

Pelajaran F43 berlaku penuh: skor gabungan tunggal pernah memberi situs expert
nilai yang sama dengan kontrol generik. Jadi tidak ada "skor konvergensi".

| # | saluran | ukuran | sumber |
|---|---|---|---|
| 1 | ground | \|Δlightness\|, \|Δsaturation\|, Δhue melingkar | `rules.colour.bodyBg` |
| 2 | aksen | Δhue melingkar warna aksen dominan (latar **dan** tinta) | `rules.colour.palette` + `inkPalette` (baru) |
| 3 | skala tipe | 1 − Jaccard himpunan ukuran (toleransi ±1px) | `rules.typeScale.sizes` |
| 4 | spasi | baseUnit sama? + 1 − Jaccard tangga | `rules.spacing` |
| 5 | huruf | display/body base sama? + \|Δ pangsa stack sistem\| | `rules.typeface` |
| 6 | measure | \|Δ karakter per baris\| | `rules.measureCharsPerLine` |
| 7 | tata letak | jarak sentroid ternormalisasi rata-rata atas 9 elemen `data-el` + \|ΔIoU\| | `render.js` measurements |
| 8 | komposisi | Euclid pada (occupancy, sidedness, declaredSpan) | `composition.js` |

Saluran 7 bisa dibandingkan lintas kelompok justru karena kontrak `data-el`
sembilan elemennya identik di semua artefak — termasuk lintas brief.

**Klasifikasi yang wajib ditulis di muka**, karena inilah asimetrinya:

- **Diatur** (dijelaskan oleh `design-rules-agent.json`): saluran 1, 2, 3, 4, 6.
- **Tidak diatur** (berkas aturan diam soal ini): saluran **5 (huruf — F59)**,
  **7 (tata letak)**, **8 (komposisi)**.

Konvergensi R pada saluran **diatur** tidak membuktikan apa pun. Konvergensi R
pada saluran **tidak diatur** adalah gaya rumah yang **bertahan menembus aturan**
— dan itu pengukuran paling tajam dalam eksperimen ini.

## 4. Prediksi — ditulis sebelum agent pertama dijalankan

1. **N(A) tetap rapat saat n naik 3→5.** Sebaran lightness ground kelima N ≤ 0,10.
2. **Aksen N(A):** hue aksen dominan di pita 60°–150° (hijau/lime) pada ≥4 dari 5.
3. **N(A) lebih rapat dari H** pada saluran ground: sebaran lightness H ≥ 0,4
   (sudah terlihat dari data lama — alethia rgb(15,31,16) vs pachama/watershed
   putih — jadi ini kalibrasi, bukan ramalan, dan dilaporkan sebagai kalibrasi).
4. **Asimetri:** R(A) lebih rapat dari N(A) pada saluran diatur; R(A) **tidak**
   lebih rapat dari N(A) pada saluran tidak diatur (5, 7, 8). Khususnya:
   huruf = stack sistem pada **5 dari 5** R.
5. **X(B) bergeser warnanya:** ground lightness > 0,5 pada ≥2 dari 3, hue aksen
   di luar pita 60°–150°. Alasan: katering tidak punya kaitan "eco/karbon".
6. **Tetapi tata letaknya tidak bergeser:** jarak tata letak X(B)-ke-N(A) tidak
   lebih besar dari jarak di dalam N(A) sendiri. Kalau prediksi 5 dan 6 sama-sama
   benar, gaya rumahnya **struktural, bukan kromatik** — dan itu hasil yang jauh
   lebih penting daripada soal warna hijau.

## 5. Kenapa Pinggan

Domain brief kedua dipilih supaya hijau-gelap/lime **tidak punya pembelaan
domain**. Karbon tanah boleh berwarna hijau; itu inferensi yang masuk akal, bukan
kemalasan. Katering rumahan tidak. Yang tetap sama antara dua brief adalah
**formatnya** — hero landing page, ajakan bertindak, angka kredibilitas — jadi
kalau idiom yang sama muncul lagi, pemicunya format, bukan pokok bahasan.

## 6. Yang dibekukan

- **Model:** sonnet, sama seperti BUILD-02. Gaya rumah adalah milik satu model;
  mencampur model akan mengukur hal lain.
- **Berkas aturan:** `BUILD-02/design-rules-agent.json` apa adanya. Tambalan
  typeface (langkah #2 jurnal 19) **sengaja ditunda sampai eksperimen ini
  selesai**, supaya R1–R3 lama dan R4–R5 baru dibangun terhadap berkas yang sama.
  Menambal dulu berarti membuang tiga sampel R.
- **`design-rules.js`:** satu perubahan **aditif** — memancarkan `inkPalette`
  (warna tinta teratas menurut area). Tanpa itu saluran 2 tidak terukur, karena
  lime di artefak N adalah warna teks/gradien, dan palette lama hanya memuat
  warna latar. Tidak ada logika skor yang disentuh; hasil ekstraksi ulang
  ditulis ke `BUILD-03/measure/`, artefak BUILD-02 tidak ditimpa.

## 7. Kriteria gagal — ditulis di muka

- **FC-1 (metrik mati).** Bila jarak dalam-N(A) **tidak** lebih kecil dari jarak
  dalam-H pada saluran mana pun: metrik ini tidak memisahkan, dan F58 adalah
  kebetulan n=3. Alatnya dibuang, bukan disetel sampai menang (pelajaran
  `composition.js`).
- **FC-2 (asimetri tak terkendali).** Bila R(A) juga lebih rapat pada saluran
  **tidak diatur**: konvergensi R tidak dapat diatribusikan ke aturan saja, dan
  seluruh pembacaan "aturan memaksa" jatuh jadi confounded. Dilaporkan sebagai
  confound, tidak diklaim.
- **FC-3 (klaim terlalu lebar).** Bila X(B) sama tersebarnya dengan H: gaya rumah
  hanya berlaku pada satu brief, dan tidak boleh disebut "gaya rumah model".
- **FC-4 (lantai instrumen).** Bila ekstraksi-ganda N1 menghasilkan jarak yang
  sebanding dengan jarak antar-artefak: alat ukurnya bising, semua angka batal.

## 8. Batas yang sudah diketahui sebelum mulai

- Prompt N4–N5/R4–R5 adalah **rekonstruksi**, bukan salinan byte-identik dari
  BUILD-02 (`agent-prompt.md`). Jarak lintas-batch (N1–N3 vs N4–N5) dilaporkan
  terpisah; kalau ia sebanding dengan jarak dalam-batch, rekonstruksinya
  tervalidasi oleh datanya sendiri.
- n=5 dan n=3 tetap kecil. Yang bisa diklaim adalah tumpang tindih atau
  pemisahan yang bersih, bukan uji signifikansi.
- Satu model, dua brief. "Gaya rumah" di sini berarti gaya rumah **sonnet pada
  dua brief ini**.
- Eksperimen ini tidak mengukur mutu. Halaman yang konvergen bisa saja bagus.
  Yang diukur adalah apakah ia **milik proyeknya** atau milik modelnya.
