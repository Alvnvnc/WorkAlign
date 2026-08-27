# BUILD-06 — aturan huruf masuk berkas aturan, lalu diuji ulang

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** F80 menyimpulkan jarak dari gaya rumah hanya bisa dibeli oleh
aturan pada sumbu tempat referensi dan model **berbeda**. Huruf adalah sumbu itu:
referensi **0%** area stack sistem, artefak agent **100%** (F61). Apa yang terjadi
kalau sumbu itu ditulis jadi aturan?
**Status saat protokol ini ditulis:** berkas aturan sudah ditulis, **nol agent
dijalankan**, nol pengukuran RT diambil.

---

## 1. Satu variabel yang berubah

`design-rules-agent-huruf.json` = `BUILD-05/design-rules-agent-komposisi.json`
**apa adanya** + satu blok `typeface`. Blok komposisi, warna, tipe, spasi, radius,
dan mekanisme tidak disentuh satu nilai pun.

| | aturan | n |
|---|---|---|
| N | — | 5 (sudah ada) |
| R | v1 (nilai saja) | 5 (sudah ada) |
| RC | v1 + komposisi | 5 (sudah ada) |
| **RT** (baru) | **v1 + komposisi + huruf** | 5 |

## 2. Huruf apa, dan kenapa itu bukan sepele di harness ini

Data: **3 dari 3 referensi menamai hurufnya** (Geist · Telegraf+Inter ·
messinaSans), stack sistem 0% area. Ketiganya memakai **sans untuk body**. Satu
dari tiga memasangkan dua keluarga berbeda.

Harness melarang font jaringan, jadi aturannya hanya bermakna bila hurufnya
terpasang di mesin ini. Uji lebar pada 40px (`scratchpad/fonttest.html`):

| deklarasi | lebar | catatan |
|---|---|---|
| P052 | 250 | **identik dengan fallback `serif` (250)** |
| Nimbus Sans | 271 | **identik dengan fallback `sans-serif` (271)** |
| **C059** | **289** | berbeda dari fallback |
| URW Bookman | 309 | berbeda dari fallback |
| **Adwaita Sans** | **286** | berbeda dari fallback |
| keluarga karangan + serif | 250 | fallback |
| keluarga karangan + sans-serif | 271 | fallback |

Ini menyingkap jebakan yang berlaku untuk **seluruh** riset ini:
`getComputedStyle` memancarkan nama yang **dideklarasikan**, bukan huruf yang
**dipakai**. Halaman bisa menulis `font-family:'Iowan Old Style',serif`, tidak
punya huruf itu, dirender dengan serif bawaan sistem — dan tetap dinilai "huruf
bernama". Sinyal KHAS kelima (F62) karenanya memberi angka pada deklarasi.

Maka pilihan proyek: **display C059, body Adwaita Sans** — dinamai, terpasang,
dan terbukti berbeda dari fallback. Bahwa ia serif+grotesk (bukan grotesk saja
seperti ketiga referensi) adalah **keputusan proyek**, ditandai demikian di berkas
aturan, sejalan dengan cara `spacing.baseUnit` ditandai sejak v1.

## 3. Pemisahan gerbang

Cek huruf dipindahkan dari FC5 ke bloknya sendiri (**FC7**), alasan yang sama
seperti FC6 di BUILD-05: penyebut FC5 harus tetap x/8 supaya R, RC, dan RT
sebanding. Tanpa itu FC5 jadi x/9 hanya untuk kondisi yang punya aturan huruf.

## 4. Prediksi — ditulis sebelum agent pertama dijalankan

1. **FC7 5/5.** Aturan huruf eksplisit dan pendek; kalau ini pun tak diikuti,
   masalahnya bukan isi aturan melainkan kapasitas berkas aturan.
2. **Tidak ada regresi:** FC5 median RT ≥ 7/8 dan FC6 median RT ≥ 3/6 (angka RC).
3. **Mendarat di pita referensi:** `systemStackAreaShare` = 0 pada 5/5 RT
   (referensi 0%, artefak agent selama ini 93–100%).
4. **Uji fallback:** lebar heading RT berbeda dari lebar teks yang sama pada
   `serif` generik di ≥4 dari 5 — huruf yang dinamai benar-benar dipakai, bukan
   sekadar ditulis.
5. **Prediksi yang merugikan alat kami sendiri:** N4 dan N5 akan **gagal** uji
   fallback meski keduanya diberi KHAS 5/5, karena "Iowan Old Style" tidak
   terpasang di mesin ini. Kalau benar, sinyal "huruf bernama" mengukur deklarasi,
   bukan huruf — dan F62 perlu adendum.

## 5. Kriteria gagal — ditulis di muka

- **FC-A** FC7 < 4/5: aturan huruf tak bisa diikuti agent.
- **FC-B** FC5 median < 6/8 atau FC6 median turun di bawah RC: huruf dibeli dengan
  mengorbankan blok lain — berkas aturan melewati batas yang bisa diikuti agent
  (kapasitas, bukan desain).
- **FC-C** Uji fallback gagal di ≥3 dari 5 RT: aturan huruf kosmetik di harness
  ini, dan bloknya harus menyebut huruf terpasang atau ditulis ulang.
- **FC-D** ≥2 dari 5 RT punya temuan tinggi G2 baru, atau patah di G3.

## 6. Yang uji ini tetap tidak jawab

- **Arah jarak dari gaya rumah pada tata letak.** F74/F80 berlaku penuh: saluran
  sentroid buta terhadap elemen tak-berlabel. Yang diklaim di sini hanya sumbu
  huruf.
- **Apakah pilihan hurufnya bagus.** Yang diuji: dinamai, terpasang, terpakai.
  Penilaian mata dilaporkan terpisah dari angka.
- Konvergensi teks (F67) — masih tanpa alat ukur.
