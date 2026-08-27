# Mekanisme yang diekstrak dari exemplar — lengan E

Exemplar terpilih: **`lisa.locomotive.ca`** (galeri mesh3d, diakses 21 Agustus 2026).
Dasar pemilihan: `pilihan.json`, aturan `../protocol.md` §3b.
Tangkapan: `captures/lisa-locomotive-ca-rep1.png` dan `-rep2.png`, flag identik
EXPERT-REF-02 kanal penuh, delta replikat **0,00108** terhadap ambang **0,04523**
yang dibaca dari `REF-01/replicate-guard.json`.

**Yang diekstrak adalah KEPUTUSAN MEKANIS, bukan rupa.** Warna, huruf, radius, dan
layout exemplar **tidak** disalin — larangan yang sama dengan EXPERT-PAIR-01.
Huruf exemplar (HelveticaNowDisplay) tidak dipakai; palet exemplar tidak dipakai.

## Fakta terukur dari layar pertamanya

| besaran | nilai | definisi |
|---|---:|---|
| peran teks | **1** | F261 `perananTeks` — satu ukuran font untuk seluruh teks layar pertama |
| blok teks | 2 | dua blok saja: wordmark dan satu tautan |
| kelompok materi | **2** | satu badan, satu bidang dasar |
| rentang tipe | **1,00** | tidak ada hierarki ukuran sama sekali |
| tembus tepi | 0 | materi dipotong tepi bawah viewport, bukan meluber ke samping |
| kepadatan | 0,08153 | konteks; bukan sasaran |

Angka `rentangTipe = 1,00` itu penting justru karena ia **melawan M4**: exemplar
ini punya rentang tipe terendah yang mungkin, dan tetap menjadi satu-satunya
kandidat yang memenuhi kriterium materi. Ia konsisten dengan peringatan F266.

## Enam keputusan yang dipindahkan ke lengan E

1. **Tesis layar pertama: satu benda, tanpa klaim.** Tidak ada headline, tidak ada
   subhead, tidak ada CTA, tidak ada statistik di layar pertama. Yang pertama
   dilihat pembaca adalah **bendanya**.
2. **Materi dominan menguasai bidang tengah**, dari sekitar sepertiga atas sampai
   tepi bawah, dan **dipotong tepi bawah frame** — jadi ia terbaca berlanjut ke
   luar layar, bukan sebagai gambar yang muat di dalam kotak.
3. **Tipe diusir ke sudut, pada SATU ukuran.** Teks tidak bersaing dengan materi;
   ia melabeli. Konsekuensi keras yang saya terima: seluruh angka pasal **tidak
   boleh** menjadi paragraf — ia harus hidup **di atas gambar** sebagai anotasi
   dimensi, seperti gambar teknik.
4. **Kerangka seperti foto, bukan seperti layout.** Sudut pandang setinggi mata,
   subjek terpusat, ruang kepala longgar, tanpa kolom dan tanpa panel.
5. **Palet diturunkan DARI materi**, bukan ditempelkan padanya: bidang dasar
   gradien netral, benda membawa nilainya sendiri, satu aksen kecil saja.
6. **Nol komponen UI.** Tidak ada kartu, pil, chip, progress, atau kotak
   statistik di layar pertama.

## Konsekuensi untuk brief S — materi lebih dulu, layout sesudahnya

Materi intinya sudah ditetapkan `../briefs.md`: **penampang melintang sungai**
sebagai benda ruang — palung, muka air, tanggul, dan dua selubung sempadan.

Urutan kerja yang dipaksakan mekanisme di atas:

1. gambar penampangnya lebih dulu, dengan geometri yang diturunkan dari angka
   pasal (10/15/30 m dari tepi palung; 3 m dan 5 m dari tepi luar kaki tanggul);
2. taruh ia di bidang tengah, dipotong tepi bawah;
3. baru letakkan teks — di sudut, satu ukuran;
4. angka pasal menjadi **anotasi dimensi di atas penampang**, bukan tabel.

Kontrak isi `../protocol.md` §4 tetap wajib penuh. Yang berubah bukan **apa** yang
disampaikan, melainkan **di mana ia hidup**: pada gambar, bukan pada paragraf.
