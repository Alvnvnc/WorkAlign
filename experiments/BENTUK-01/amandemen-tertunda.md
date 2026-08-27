# Amandemen tertunda untuk `bahasa-desain.md` — aturan A5

Ditulis 13 Agustus 2026, **saat BAHASA-01 sedang berjalan**. `bahasa-desain.md`
dan `cek-bahasa.js` **tidak disunting**, karena `BAHASA-01/protocol.md` §10
melarangnya selama run itu hidup. Berkas ini mencatat apa yang harus berubah
sesudahnya, beserta bukti dan batasnya.

## Yang ditemukan

Uji yang tidak butuh penilaian manusia: **apakah bahasa desain meloloskan
exemplar yang melahirkannya?** Luminans ground diukur dari tangkapan
`EXPERT-REF-01/captures/*-full-rep1.png`, dicuplik tiap 7 piksel, memakai modus
warna sebagai proksi ground:

| exemplar | luminans rata-rata | modus warna | luminans modus | A5 (≥ 0,35) |
|---|---:|---|---:|---|
| Instrument | 0,737 | `#E1EB4B` | 0,868 | lolos |
| Pentagram | 0,831 | `#FFFFFF` | 1,000 | lolos |
| **Koto** | **0,004** | `#000000` | **0,000** | **GAGAL** |

## Yang ini BUKAN

**Bukan falsifikasi bersih.** `EXPERT-REF-01/results.md` sudah menandai kedua
potret Koto sebagai **stabil tetapi parsial**: halaman itu mencat fase film
nyaris hitam saat ditangkap, dan berkas itu menulis dengan eksplisit bahwa
tangkapan Koto **tidak dipakai untuk menyatakan bahwa ground hitam adalah resep
taste**. Jadi 0,000 mungkin sifat satu bingkai, bukan sifat halamannya.

## Yang ini adalah

**A5 tidak punya dukungan.** Ia disusun dari **satu** titik data — I2 mendarat
terakhir dari lima idiom, pada satu materi, dalam ronde terbuka — lalu
digeneralisasi menjadi larangan yang berlaku pada semua halaman. Dan satu-satunya
exemplar yang bisa mengujinya punya tangkapan yang proyek ini sendiri sudah
nyatakan tidak layak untuk pertanyaan itu.

Lebih tajam lagi: **F231 sudah menolak klaim itu sebelum saya menuliskannya.**
Disiplin proyek ini memperingatkan persis kesimpulan yang kemudian saya ambil
dari data lain. Kegagalan di sini bukan kekurangan data, melainkan saya tidak
membaca peringatan yang sudah ada.

## Amandemen yang harus dilakukan sesudah BAHASA-01 selesai

1. **A5 diturunkan dari larangan menjadi preferensi bercatatan**, dengan dasar
   buktinya ditulis apa adanya: satu ranking, satu materi, satu penilai, dan
   satu exemplar yang tidak dapat menguji.
2. `cek-bahasa.js` tetap melaporkan luminans ground tetapi **tidak
   menggagalkan** karenanya.
3. Bila ground gelap ingin diuji sungguhan, jalannya bukan aturan melainkan
   run: idiom yang identik kecuali ground-nya, buta, berlantai.

## Apakah ini mengubah BAHASA-01 yang sedang berjalan

**Tidak.** Ketiga lengan K gagal pada A1, A2, A3, dan A4 — bukan pada A5 — dan
ketiga lengan S lolos seluruh larangan. Menghapus A5 tidak membalikkan satu pun
vonis `manipulation-receipt.json`. Diperiksa sebelum berkas ini ditulis.

## Konsekuensi yang sudah terlihat pada berkas lain

`bahasa-desain.md` menyatakan dua hal yang bukan pemasangan, salah satunya
"prediksi saya yang meleset ke arah yang benar": I1-bilah yang Alvn buang
ternyata gagal A5. Bila A5 dicabut, I1 kemungkinan **lolos** seluruh aturan
sementara Alvn membuangnya — yaitu contoh ketidakcukupan yang semula saya
klaim, lalu saya cabut karena salah, dan yang kini kembali sah karena alasan
yang berbeda. Itu harus ikut diperbaiki di berkas itu pada amandemen yang sama.
