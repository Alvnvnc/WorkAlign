# TEXT-03 — fakta sebagai atom, bukan kalimat

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** F127 menemukan bahwa memasok fakta membuat teks **4,4× lebih
seragam**, dan F128 menunjuk sebabnya: `mechanism` ditulis sebagai kalimat jadi,
lalu diparafrase kelima artefak. Apakah penyempitan itu **bentuk pasokan**, atau
melekat pada pematokan fakta itu sendiri?
**Status saat protokol ini ditulis:** berkas aturan sudah ditulis, **nol agent
dijalankan**, nol pengukuran RA diambil.

---

## 1. Satu variabel, dan hanya satu

`design-rules-agent-atom.json` = `TEXT-02/design-rules-agent-teks.json` **apa
adanya**, dengan satu perubahan:

| | TEXT-02 (RK) | **TEXT-03 (RA)** |
|---|---|---|
| `mechanism` | satu **kalimat**: "Pengambilan sampel inti tanah di titik acak berstrata, diuji di laboratorium terakreditasi, dengan kunjungan lapangan tiap kuartal." | **daftar 4 atom**: `sampel inti tanah` · `titik acak berstrata` · `laboratorium terakreditasi` · `kunjungan lapangan kuartalan` |

Angka, artinya, `coverage`, dan kelima blok lain **tidak disentuh**.

**Sengaja tidak ditambahkan:** instruksi "rangkai kalimatmu sendiri". Kalau
ditambahkan, yang berubah dua hal sekaligus — bentuk pasokan **dan** perintah
menulis — dan efeknya tidak dapat diatribusikan. Yang diuji di sini adalah apakah
**bentuk pasokan saja** cukup.

## 2. Prediksi — ditulis sebelum agent pertama dijalankan

Pembanding: RK (TEXT-02) Jaccard **0,6712** · frasa **22** · kata khas tersisa
**5–12**. RO (lima blok, tanpa aturan teks) 0,1527 · 2,5 · 22–36.

1. **Kepatuhan fakta bertahan:** 0 dari 5 memakai angka di luar daftar.
2. **Jaccard-penuh turun di bawah 0,40** (dari 0,6712).
3. **Kata khas tersisa naik ke median ≥20** (dari 5–12), yaitu masuk pita RO.
4. **Frasa dua-kata bersama turun di bawah 10** (dari 22).
5. **Kekokohan tidak diprediksi.** FC-D terpicu di TEXT-02 (G3 2/5, G2 2/5), tapi
   F84 sudah menunjukkan temuan G2/G3 bervariasi antar-batch pada aturan yang
   identik. Apa pun hasilnya, ia **tidak** diatribusikan ke bentuk pasokan tanpa
   batch ketiga.

## 3. Kriteria gagal — ditulis di muka

- **FC-A** ≥2 dari 5 memakai angka di luar daftar: bentuk atom merusak kepatuhan
  fakta yang sudah 5/5 di TEXT-02.
- **FC-B (yang paling informatif)** Jaccard-penuh **tidak** turun di bawah 0,40
  **dan** kata khas tersisa tetap di bawah 20: penyempitan **melekat pada
  pematokan fakta**, bukan pada bentuk pasokannya. Itu temuan yang jauh lebih
  penting daripada perbaikan yang berhasil, dan harus dilaporkan sekeras itu.
- **FC-C** FC5 median <6/8, atau FC7 <5/5, atau FC8 median <2/3.

## 4. Pengukuran

Alat dan daftar pengurangan **identik** dengan TEXT-02 — 34 kata yang sama, yang
merupakan superset kata yang dipasok kedua versi aturan — supaya kata khas tersisa
RA, RK, RO, N, dan H berada pada skala yang sama. Ukuran himpunan dilaporkan
berdampingan dengan setiap Jaccard (pelajaran F131).

## 5. Yang uji ini tetap tidak jawab

- **Apakah suara rumah model berubah.** F129 berlaku: kalau himpunan sisa tetap
  kecil, saluran itu tidak dapat menyelesaikannya, dan tidak diklaim.
- **Apakah copy-nya bagus.** Penilaian mata dilaporkan terpisah dari angka.
