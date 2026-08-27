# TEXT-03 — hasil: atomisasi berhasil persis di tempat ia berlaku, dan angka halaman menyembunyikannya

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum satu agent pun dijalankan)
**Subjek:** 5 agent baru (RA1–RA5), model sonnet, brief dan harness identik.
**Variabel tunggal:** `copy.facts.mechanism` dari **satu kalimat** menjadi **daftar 4 atom**. Sisanya identik dengan TEXT-02.
**Artefak ukur:** `measure/*`, `convergence.json`, `g2.json`, `g3.json`.

---

## 1. Vonis

| prediksi | hasil |
|---|---|
| 1. Kepatuhan fakta bertahan 5/5 | **5/5** ✓ |
| 2. Jaccard-penuh turun di bawah 0,40 | **0,58** — gagal ✗ |
| 3. Kata khas tersisa naik ke median ≥20 | **13** (12–18) — gagal ✗ |
| 4. Frasa bersama turun di bawah 10 | **24** — gagal ✗ |
| 5. Kekokohan tidak diprediksi | G3 5/5 lulus, G2 1 tinggi (TEXT-02: 2/5 patah, 2 tinggi) |

**FC-A tidak terpicu. FC-B terpicu menurut hurufnya — dan §3 menunjukkan hurufnya
salah.** FC-C tidak terpicu (FC5 median 6/8, tepat di ambang).

## 2. Angka halaman: nyaris tidak bergerak

| saluran | N | RO | RK (kalimat) | **RA (atom)** | H |
|---|---|---|---|---|---|
| Jaccard kata isi | 0,1976 | 0,1527 | 0,6712 | **0,5800** | 0,1075 |
| frasa dua-kata bersama | 4 | 2,5 | 22 | **24** | 1 |
| kata khas tersisa | 28–48 | 22–36 | 5–12 | **12–18** | 41–62 |
| kata isi (median) | 68 | 36 | 39 | **44** | 76 |

Mengganti kalimat dengan atom memindahkan Jaccard 0,67 → 0,58 dan kata khas
5–12 → 12–18. Bergerak ke arah yang benar, jauh dari cukup, dan **bukan karena
teksnya lebih pendek** — artefak RA justru sedikit lebih panjang daripada RK.

Kalau berhenti di sini, kesimpulannya: penyempitan melekat pada pematokan fakta,
bukan pada bentuk pasokannya. Itulah yang FC-B nyatakan, dan itu **salah**.

## 3. Lokalisasi per slot membalikkannya

Pangsa pasangan yang teksnya identik, dan rata-rata Jaccard per slot:

| slot | N | RO | RK (kalimat) | **RA (atom)** |
|---|---|---|---|---|
| eyebrow | 1/10 · 0,50 | 3/10 · 0,60 | 1/10 · 0,78 | **4/10 · 0,85** |
| heading | 0/10 · 0,22 | 0/10 · 0,38 | 1/10 · 0,60 | 0/10 · 0,57 |
| **description** | 0/10 · **0,30** | 0/10 · **0,26** | 0/10 · **0,61** | 0/10 · **0,25** |
| primary-cta | 1/10 · 0,24 | 0/10 · 0,14 | 2/10 · 0,24 | 0/10 · 0,07 |
| secondary-cta | 1/10 · 0,38 | 1/10 · 0,22 | **6/10 · 0,73** | 4/10 · 0,55 |
| metadata | 0/10 · 0,17 | 0/10 · 0,21 | 0/10 · 0,52 | 1/10 · 0,38 |

**Deskripsi — satu-satunya slot tempat atom itu berlaku — jatuh dari 0,61 ke
0,25**, di bawah kondisi tanpa aturan (0,30) dan di bawah lima-blok (0,26).
Atomisasi tidak setengah berhasil; ia berhasil **penuh**, di tempatnya.

Mata sepakat sebelum angkanya dihitung:

> RA1 "…mengubah tanah kebun rakyat yang selama ini tak tercatat menjadi data karbon…"
> RA3 "…kami ukur langsung di lapangan — bukan ditaksir dari jauh."
> RA5 "…dari sampel di lapangan sampai laporan…"

Bandingkan RK, yang kelimanya memparafrase satu kalimat yang sama.

**Lalu kenapa angka halamannya tidak bergerak?** Karena metadata setiap artefak
memuat empat label `means` yang saya pasok **verbatim**:

> RA1 metadata: "9.320 ha LAHAN KEBUN RAKYAT TERPANTAU · 1.106 KEBUN TERDAFTAR · ±3,1% MARGIN GALAT PENGUKURAN · 2019 TAHUN MULAI BEROPERASI"
> RA2 metadata: identik, kata per kata.

Label-label itu **sengaja tidak saya ubah**, demi disiplin variabel tunggal. Jadi
saya mengatomisasi satu dari **dua** teks yang dipasok, lalu mengukur keduanya
sebagai satu angka.

**FC-B terpicu karena metrik halaman didominasi string yang tidak saya sentuh —
bukan karena hipotesisnya salah.** Kesalahan atribusi ini milik desain saya, dan
yang membongkarnya saluran per-slot, bukan agregat.

## 4. Yang justru memburuk: slot pendek

Memasok fakta **menaikkan** konvergensi di slot terpendek, dan efeknya bertahan di
kedua bentuk pasokan:

- **secondary-cta identik 6/10 (RK) dan 4/10 (RA)** — lawan **1/10** pada N dan RO.
- **eyebrow Jaccard 0,85 (RA)**, tertinggi dari semua kondisi, lawan 0,50 pada N.

Begitu substansinya dipatok, slot yang ruang geraknya paling sempit mengerucut
lebih dulu. Ini efek yang tidak diprediksi dan tidak diatur blok mana pun.

## 5. Kepatuhan dan kekokohan

| | FC5 | FC6 | FC7 | FC8 | G2 | G3 |
|---|---|---|---|---|---|---|
| RK (TEXT-02) | 7/8 | 3/6 | 5/5 | 3/3 | 2 tinggi | **2 dari 5 patah** |
| **RA (TEXT-03)** | **6/8** | 3/6 | **5/5** | 3/3 | 1 tinggi | **0 dari 5 patah** |

Patah G3 TEXT-02 **tidak bereplikasi** — 5 dari 5 lulus 70 keadaan. Sesuai
prediksi 5 dan pelajaran F84, ini **tidak** diatribusikan ke bentuk pasokan;
temuan G2/G3 bervariasi antar-batch pada aturan yang identik.

FC5 median turun ke **6/8**, terendah dari semua kondisi beraturan (R, RC, RT, RO,
RK semuanya 7–8). Tepat di ambang FC-C, jadi tidak terpicu — tetapi arahnya
konsisten dengan tanda kapasitas F85/F93 dan layak diawasi.

## 6. Yang sebenarnya dipelajari

Pertanyaan TEXT-03: apakah penyempitan teks datang dari **bentuk pasokan** atau
dari **pematokan fakta**? Jawabannya, setelah dilokalisasi: **dari bentuk pasokan
— pada bagian yang bentuknya diubah.** Di slot deskripsi, mengganti kalimat dengan
atom mengembalikan keragaman sepenuhnya.

Tetapi pematokan fakta **juga** menyempitkan, di tempat lain: slot pendek
(eyebrow, CTA) mengerucut justru ketika substansinya ditentukan.

Jadi keduanya nyata, dan keduanya berlaku di wilayah yang berbeda. Rumusan yang
bertahan dari data: **setiap string yang dipasok berkas aturan akan muncul apa
adanya di halaman.** Kalau ia kalimat, halamannya memakai kalimat itu. Kalau ia
label, halamannya memakai label itu. Aturan tidak mengatur teks; **aturan
menyumbang teks**, dan yang disumbang akan terlihat.

## 7. Langkah yang ditunjuk datanya

- **TEXT-04:** atomisasi `means` juga — pasok `{value, key}` dengan `key` berupa
  satu kata benda (`lahan`, `kebun`, `galat`, `sejak`), bukan frasa jadi. Prediksi
  yang bisa ditulis sekarang: metadata Jaccard turun dari 0,38 ke pita 0,17–0,21,
  dan Jaccard halaman turun mendekati pita RO.
- **Ukur per slot sebagai standar**, bukan hanya agregat. Agregat menyembunyikan
  keberhasilan **dan** kegagalan yang saling menutupi (§3).
- FC5 6/8 diawasi; kalau kondisi berikutnya turun lagi, itu batas kapasitas, bukan
  kebetulan.

## 8. Batas

- **n=5, satu model, satu brief.**
- **Pengekstrak angka menyimpan titik akhir kalimat** — RA5 memancarkan `2019.`
  sebagai token terpisah dari `2019`. Itu artefak ekstraksi, bukan pelanggaran
  aturan; kepatuhan fakta tetap 5/5. Perlu ditambal sebelum saluran angka dipakai
  sebagai gerbang.
- Perbandingan dengan H tetap tidak setara (batas TEXT-01) dan timpang panjang.
- Saluran kata-khas-tersisa RA (12–18) masih kecil; ia dipakai sebagai indikator
  arah, bukan sebagai angka presisi (F129).
