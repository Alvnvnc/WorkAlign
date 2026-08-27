# BUILD-08 — aturan ornamen masuk berkas aturan, lalu diuji ulang

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** ornamen adalah sumbu perbedaan referensi-vs-model ketiga yang
terukur. Apa yang terjadi bila ia ditulis jadi aturan — dan apakah berkas aturan
masih sanggup memikul blok kelima (F85)?
**Status saat protokol ini ditulis:** berkas aturan sudah ditulis, **nol agent
dijalankan**, nol pengukuran RO diambil.

**Koordinasi (ketiga kalinya hari ini).** `BUILD-04` sesi paralel sudah menguji
ornamen dalam blok **gabungan** (susunan+kedalaman+ornamen, kondisi S, F73), dan
`BUILD-07` sedang mereka pakai untuk komponen & komposisi antar-scene. Eksperimen
ini menambahkan **satu** blok di atas berkas aturan BUILD-06 yang sudah memuat
komposisi dan huruf, sehingga efeknya bisa diatribusikan dan biaya kapasitasnya
terukur. Angka referensi diekstrak ulang sendiri dengan `tools/structure-rules.js`
(alat mereka, dipakai apa adanya) ke `BUILD-08/measure/`.

---

## 1. Satu variabel yang berubah

`design-rules-agent-ornamen.json` = `BUILD-06/design-rules-agent-huruf.json`
**apa adanya** + satu blok `ornament`. Blok kelima; nilai, komposisi, huruf, dan
mekanisme tidak disentuh satu kata pun.

| | aturan | n |
|---|---|---|
| N | — | 5 (sudah ada) |
| RC | nilai + komposisi | 5 (sudah ada) |
| RT | nilai + komposisi + huruf | 5 (sudah ada) |
| **RO** (baru) | **+ ornamen** | 5 |

## 2. Datanya membalik dugaan yang wajar

`BUILD-08/measure/*.struct.json`:

| | gradien | bayangan (blur median) | svg | luas svg |
|---|---|---|---|---|
| alethia | 0 | 0 | 5 | 0,0053 |
| pachama | 0 | 1 (0px) | 9 | 0,0074 |
| watershed | 1 | 2 (2px) | 4 | 0,0037 |
| **N1–N5** (tanpa aturan) | **3–12** | **1–5 (28–70px)** | 1–7 | 0,017–1,93 |
| **RT1–RT5** (aturan sekarang) | **0–2** | **0** | **1** | 0,28–1,0 |

Dugaan yang wajar sebelum melihat data: aturan ornamen harus **menahan** model
yang berlebihan. Datanya bilang sebaliknya — **kelebihan itu sudah hilang**.
Gradien menumpuk dan blur 28–70px adalah perilaku model **tanpa aturan**; di bawah
berkas aturan sekarang RT sudah berada di pita referensi pada kedua sumbu itu
tanpa satu kata pun tentang ornamen.

Yang tersisa justru kekurangan, dan arahnya berlawanan: **referensi memakai 4–9
tanda SVG kecil; RT memakai satu ilustrasi besar.** Jadi blok ornamen ini
terutama **menambah**, dengan dua pagar supaya yang sudah baik tidak kembali buruk.

Baseline FC8 untuk RT3: **2/3** — gradien dan bayangan lolos, jumlah tanda gagal
(1 vs min 4). Itulah satu-satunya celah yang tersisa.

## 3. Prediksi — ditulis sebelum agent pertama dijalankan

1. **`svg.count` ≥ 4 pada ≥4 dari 5 RO** (RT: 1 di lima-limanya). Ini satu-satunya
   sumbu yang benar-benar diuji blok ini.
2. **Pagar bertahan:** gradien ≤1 dan blur bayangan ≤2px pada 5 dari 5.
3. **FC8 3/3 pada ≥4 dari 5.**
4. **Uji kapasitas (lanjutan F85), ditulis sebagai prediksi yang merugikan:**
   dengan blok kelima saya memperkirakan **FC6 median turun di bawah 3/6** dan
   pita bingkai melebar lagi, sementara FC5 (≥7/8) dan FC7 (1/1) bertahan karena
   keduanya aturan pendek dan crisp. Kalau FC7 ikut jatuh, batas kapasitasnya
   lebih dekat daripada dugaan saya.

## 4. Kriteria gagal — ditulis di muka

- **FC-A** `svg.count` < 4 pada ≥3 dari 5: aturan ornamen tak bisa diikuti.
- **FC-B** FC5 median < 6/8 **atau** FC7 < 5/5: ornamen dibeli dengan mengorbankan
  blok yang sudah berdiri — batas kapasitas berkas aturan tercapai, dan itu temuan
  tentang **kapasitas**, bukan tentang desain.
- **FC-C** Gradien >1 atau blur >2px pada ≥2 dari 5: pagarnya tidak menahan dan
  kelebihan model kembali.
- **FC-D** ≥2 dari 5 punya temuan tinggi G2, atau patah di G3.

## 5. Yang uji ini tetap tidak jawab

- **Ukuran tanda.** `structure-rules.js` memancarkan jumlah dan luas **total** SVG,
  bukan luas per-SVG, sehingga "4 tanda kecil" tidak dapat dibedakan dari "4 gambar
  besar" oleh gerbang. Aturannya menyebut ukuran dalam prosa; FC8 hanya memeriksa
  jumlah, dan luas total dilaporkan berdampingan sebagai deskripsi.
- **Arah jarak tata letak** — masih menunggu saluran yang menghitung elemen
  tak-berlabel (F74/F80).
- **Mutu.** Halaman berornamen bisa saja jelek; penilaian mata dilaporkan terpisah
  dari angka (F52, F54).
