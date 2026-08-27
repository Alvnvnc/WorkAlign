# TEXT-02 — hasil: faktanya berhenti dikarang, dan teksnya justru jadi jauh lebih seragam

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum satu agent pun dijalankan)
**Subjek:** 5 agent baru (RK1–RK5), model sonnet, brief dan syarat harness identik.
**Variabel tunggal:** aturan BUILD-08 (lima blok) **apa adanya** + satu blok `copy`.
**Artefak ukur:** `measure/*`, `convergence.json`, `g2.json`, `g3.json`.

---

## 1. Vonis

| prediksi | hasil |
|---|---|
| 1. Kepatuhan fakta: 0/5 memakai angka di luar daftar | **5/5 patuh** ✓ |
| 2. Jaccard-penuh RK **turun** di bawah RO | **SALAH — naik 4,4×** ✗ |
| 3. Jaccard-sisa tidak turun | tidak turun, tapi **tak terselesaikan** (§4) |
| 4. Frasa & slot tidak turun | benar, tapi arahnya **naik tajam** (2,5 → 22) |
| 5. Kapasitas: FC5 ≥7/8, FC7 1/1, FC8 ≥2/3 | **7–8/8 · 1/1 · 3/3** ✓ |

**FC-A tidak terpicu. FC-B tidak terpicu. FC-C terpicu secara substansi, tidak
secara huruf. FC-D terpicu di kedua kaki.**

## 2. Faktanya berhenti dikarang — telak

Angka-klaim dari teks terender (`convergence.json` → `perSample[].numbers`):

| | angka yang muncul | di luar daftar |
|---|---|---|
| N1–N5 | 45.200 · 18.420 · 18.240 · 18.400 · 3.150 … | **semuanya** |
| RO1–RO5 | 18.600 · 18.400 · 12.400 · 1.240 … | **semuanya** |
| **RK1–RK5** | **9.320 · 1.106 · ±3,1% · 2019** | **nol, di lima-limanya** |

Tiga bilangan gaya rumah yang bertahan lintas lima kondisi sebelumnya — "18.400"
(8 artefak), "1.240" (6), "12.400" (5) — **hilang seluruhnya**. Halaman sekarang
membawa angka proyeknya, bukan angka yang diarang model.

## 3. Dan justru karena itu, teksnya jadi jauh lebih seragam

| saluran | N (tanpa aturan) | RO (lima blok) | **RK (enam blok)** | H (manusia) |
|---|---|---|---|---|
| Jaccard kata isi | 0,1976 | 0,1527 | **0,6712** | 0,1020 |
| frasa dua-kata bersama | 4 | 2,5 | **22** | 1 |
| slot teks identik (dari 6) | 0 | 0 | **1** | 0 |
| angka-klaim bersama | 0 | 0 | **4** (dipaksa) | 0 |
| jumlah kata isi (median) | 75 | 40 | 44 | 80 |

**Prediksi 2 saya terbalik, dan bukan sedikit: 0,1527 → 0,6712, naik 4,4×.**
Perbandingan ini **tidak** dapat dijelaskan panjang teks — himpunan kata RK (44)
sedikit lebih besar daripada RO (40).

Saluran angka-klaim (4) adalah kontrol yang memang dipaksa aturan dan tidak
membuktikan apa pun. Yang tidak dipaksa — Jaccard dan frasa — bergerak ke arah
yang sama, jauh.

## 4. Sebabnya cacat desain aturan saya, dan itu mengubah apa yang boleh diklaim

Kelima deskripsi RK adalah parafrase kalimat yang **saya** pasok di `mechanism`:

> RK1 "…lewat sampel inti tanah di titik acak berstrata, diuji laboratorium terakreditasi…"
> RK2 "…mengambil sampel inti tanah di titik acak berstrata, menguji tiap sampel di laboratorium terakreditasi…"
> RK4 "Sampel inti tanah diambil di titik acak berstrata, diuji di laboratorium terakreditasi, dengan kunjungan lapangan…"

Saya menulis fakta mekanisme sebagai **kalimat jadi**, bukan sebagai atom. Blok
itu karenanya tidak hanya mengatur substansi — **ia menulis sebagian besar copy
halaman**.

Buktinya kuantitatif: setelah **seluruh** kata yang dipasok aturan dikurangkan
(daftar sama untuk semua kelompok), yang tersisa sebagai kata khas per artefak —

| | kata khas tersisa (unik) |
|---|---|
| H manusia | 41 · 60 · 67 |
| N tanpa aturan | 28 · 33 · 47 · 48 · 48 |
| RO lima blok | 22 · 24 · 25 · 30 · 36 |
| **RK enam blok** | **5 · 8 · 9 · 10 · 12** |

**FC-C terpicu secara substansi.** Menurut hurufnya ia tidak terpicu (slot identik
median 1, ambang 3) — tetapi kriteria itu ternyata salah alat: aturannya tidak
menyalin slot, ia memasok kalimat yang lalu diparafrase. Ambang berbasis slot
identik buta terhadap parafrase.

## 5. Apa yang karenanya TIDAK bisa disimpulkan

Pertanyaan aslinya — "apakah suara rumah model memburuk setelah faktanya
dipasok?" — **tidak terselesaikan**, dan alasannya harus ditulis, bukan
disembunyikan di balik angka 0,2427:

- Himpunan sisa RK hanya **5–12 kata**. Jaccard atas himpunan sebesar itu tidak
  stabil: menambah satu kata bersama menggeser angkanya belasan poin.
- Frasa-sisa tidak memisahkan sama sekali: RK **1** · RO 0,5 · N 2 · H 1.

Jadi yang terukur adalah **bloknya menulis copy**, bukan **suara rumahnya
berubah**. Keduanya berbeda, dan hanya yang pertama yang datanya dukung.

## 6. Tiga koreksi instrumen, semuanya sebelum penafsiran

Mengukur teks ternyata lebih rawan daripada mengukur piksel. Tiga cacat ketahuan
berturut-turut, ketiganya tercatat di komentar alatnya:

1. **Daftar pengurangan v1 hanya kata benda.** Kata kerja dan penghubung yang juga
   dipasok aturan (`diuji`, `kunjungan`, `tiap`) terhitung sebagai "lapisan
   penulisan" padahal ia teks aturan yang digemakan. v2 membuang **seluruh** kata
   yang muncul di fakta yang dipasok.
2. **Tanda baca menempel di token.** `terakreditasi,` adalah token berbeda dari
   `terakreditasi`, sehingga lolos dari daftar pengurangan. Setelah dilepas,
   Jaccard-sisa RK turun 0,3905 → 0,2427.
3. **Ukuran himpunan tidak dilaporkan.** Tanpa itu, Jaccard atas 8 kata terbaca
   setara dengan Jaccard atas 48 kata. Sekarang `residualWordCount` ikut
   dipancarkan, dan justru angka itu yang membongkar §4.

## 7. FC-D terpicu: kekokohan turun

| | G2 | G3 |
|---|---|---|
| RK1 | SEDANG | **GAGAL — 1 patah** (`metadata` keluar container di 1024px) |
| RK2 | OK | **GAGAL — 29 patah** (24 desc · 4 head · 1 viewport; `metadata` meluber viewport, docOverflow) |
| RK3 | SEDANG | LULUS |
| RK4 | **TINGGI** | LULUS |
| RK5 | **TINGGI** | LULUS |

**2 dari 5 patah G3 dan 2 dari 5 temuan tinggi G2** — keduanya melewati ambang
FC-D. Pembandingnya: RO 1 dari 5 patah, nol temuan tinggi.

Kepatuhan tidak tergerus (FC5 median 7/8, FC6 median 3/6, FC7 5/5, FC8 3/3) —
jadi ini bukan kehabisan kapasitas seperti dugaan F85/F93, melainkan **kekokohan
yang turun sementara kepatuhan bertahan**. Keduanya sumbu berbeda.

## 8. Yang sebenarnya dipelajari

Blok `copy` berhasil pada apa yang diuji F80: pada sumbu tempat manusia dan model
terukur berbeda — **fakta yang dikarang** — aturan menggeser artefak sepenuhnya,
5 dari 5, dan angka gaya rumah yang bertahan lintas lima kondisi lenyap.

Tetapi **variasi yang hilang bersamanya ternyata milik karangan itu.** Ketika
setiap sampel mengarang produk yang berbeda, kalimat di sekitarnya ikut berbeda.
Begitu faktanya dipatok, yang tersisa mengerucut — sebagian besar karena aturannya
memasok kalimat, bukan atom.

**Perbaikan yang jelas, dan ia harus diuji bukan diasumsikan:** pasok fakta
sebagai **atom** (angka + artinya; langkah mekanisme sebagai daftar kata benda,
bukan kalimat), lalu ukur ulang. Kalau Jaccard turun kembali ke pita RO sementara
kepatuhan fakta bertahan 5/5, penyebabnya memang bentuk pasokan. Kalau tidak,
penyempitannya melekat pada pematokan fakta itu sendiri — dan itu temuan yang
jauh lebih penting.

## 9. Batas

- **n=5, satu model, satu brief.** Pemisahan bersih pada §2 dan §3.
- **Perbandingan dengan H tetap tidak setara** (batas TEXT-01) dan kini juga
  timpang panjang teks: H 80 kata vs RK 44.
- **Saluran sisa tidak dapat dipakai** pada RK (§5).
- Fakta yang dipasok sengaja bukan default model; saluran angka karenanya
  **dipaksa** dan tidak dipakai sebagai bukti.
- FC-C ternyata dirumuskan dengan alat yang salah (slot identik buta terhadap
  parafrase); rumusan penggantinya: **jumlah kata khas tersisa per artefak**.
