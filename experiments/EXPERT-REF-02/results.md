# EXPERT-REF-02 — deskripsi empat referensi Alvn

**Status: deskriptif. Tidak ada aturan diturunkan di ronde ini** — penurunan
aturan butuh praregistrasi tersendiri dengan aturan seleksi dikunci sebelum
perbandingan dengan kasus negatif (`halusinasi/92.md` §Urutan kerja).

Tangkapan: 1440×900, settle 4000 ms, flag `dcl,nobadge,nocmp` dan
`hero3,dcl,nobadge,nocmp`, dua replikat per kanal — **identik** dengan
EXPERT-REF-01 supaya angkanya sebanding. Flag tidak diubah per-situs (F219).

Delta replikat kedelapan kanal di bawah ambang 0,04523 dari
`REF-01/replicate-guard.json`. Fakta DOM dibaca lewat kanal terpisah dan
dilabeli begitu.

## Yang paling keras, dan ia bukan soal desain

| referensi | density penuh | hero | titik kerja 0,06 |
|---|---:|---:|---|
| abeto | 0,02132 | 0,01222 | **GAGAL** |
| noomo | 0,05495 | 0,05331 | **GAGAL** |
| dontboardme | 0,02319 | 0,02319 | **GAGAL** |
| chungiyoo | 0,05428 | 0,05826 | **GAGAL** |

**Keempatnya gagal.** Sementara halaman saya sendiri lolos dengan nyaman:
house UI 0,0841, bahasa desain 0,0737, S1 0,0819.

Ini kasus kelima sampai kedelapan setelah alethia (F218), wembi (F220), ketiga
exemplar ronde pertama (F255), dan I3 (F256). Gerbang proyek ini kini menolak
**setiap referensi yang pernah diberikan kepadanya**, sambil meloloskan hampir
semua keluaran saya sendiri.

## Rentang tipe — dan di mana halaman saya berdiri

Dibaca dari DOM langsung, bukan dari tangkapan.

| halaman | font terkecil | terbesar | rentang | jumlah ukuran |
|---|---:|---:|---:|---:|
| chungiyoo | 14,4 | **587,5** | **40,8** | 13 |
| dontboardme | 11 | **293** | **26,6** | 13 |
| noomo | 12 | 120 | 10,0 | 9 |
| — S1-bahasa (saya, "ekstrem") | — | — | 9,6 | — |
| — house UI (saya) | — | — | 3,81 | — |

Halaman saya yang paling ekstrem duduk **di bawah** referensi yang paling
konservatif. Yang saya sebut skala ekstrem, mereka pakai sebagai titik awal.

## Per situs

### noomo — agensi, biru periwinkle

**Komposisi.** Satu kalimat menguasai seluruh layar pertama:
*"DESIGN THAT ELEVATES YOUR DIGITAL PRESENCE"*, huruf besar semua, ~120 px, tiga
baris yang **memenuhi lebar penuh dari tepi ke tepi** dengan rag tidak rata —
baris kedua berakhir "YOUR" jauh di kanan, meninggalkan lubang di tengah. Tidak
ada kartu, tidak ada kolom, tidak ada tombol di layar pertama.

**Bentuk.** Balok-balok 3D krom/kaca melayang **di belakang dan menembus** huruf
— sebagian huruf menutupi balok, sebagian balok menutupi huruf. Bentuknya
bertumpuk dengan tipe, bukan berdampingan.

**Warna.** Ground `rgb(201,210,231)` periwinkle pucat, dengan **cahaya merah
muda hangat menembus dari tengah** seperti sumber di balik kain. Tinta hitam.
Palet: 4 warna, seluruhnya dingin kecuali cahaya itu.

**Tipografi.** NeueRoman (270 pemakaian) + NeueMachina (24). Nol serif, nol
`system-ui`. Rentang 12→120.

**Alur.** Satu paragraf kecil empat baris terselip di kanan bawah — ukurannya
mungkin 1/8 headline. Lalu kata **"SCROLL"** dan chevron di tengah bawah:
instruksi alur yang eksplisit. Halaman setinggi **24.350 px**, 1 canvas, 1 video,
87 gambar.

**Taste.** Kepercayaan diri yang datang dari menahan diri: satu kalimat, satu
material, satu instruksi. Klaimnya besar tetapi tidak didukung deret statistik.

### dontboardme — jasa jalan-jalan anjing, merah muda

**Komposisi.** Layar pertama memuat **satu instruksi dan satu benda**:
*"BOUNCE A BALL TO GET TO THE SITE"* dengan bola tenis kuning. Situsnya
**digerbangi permainan** — Anda memantulkan bola untuk masuk. Di bawah, dua baris
kecil: *"YOU'VE LANDED ON A DOG WALKING SITE. FOLLOW OUR RULES TO KEEP YOUR DOG
HAPPY"*.

**Bentuk.** Nyaris tidak ada bentuk sama sekali — satu lingkaran kuning dengan
garis bola. 69 elemen SVG di seluruh halaman, tetapi layar pertama nyaris kosong.

**Warna.** Ground merah muda `rgb(244,206,211)`, tipe merah tomat. Palet
lanjutannya: merah muda lebih dalam, **biru langit** `rgb(175,216,251)`, krem
`rgb(246,246,237)`. Berani, mainan, tanpa gradien.

**Tipografi.** Bayon — grotesk ultra-condensed sangat berat — untuk display,
Neue Montreal untuk sisanya. Rentang **26,6** (11→293), 13 ukuran berbeda.

**Alur.** Interaksi mendahului konten. Anda tidak membaca dulu, Anda bermain
dulu. Ini kebalikan penuh dari outcome→bukti→tindakan.

**Taste.** Humor sebagai posisi, bukan hiasan. Density **0,023** — salah satu
halaman paling lapang yang pernah masuk repo ini, dan justru itu yang membuatnya
bekerja.

### chungiyoo — portofolio art director, krem

**Komposisi.** Tipe display **bertumpuk dan saling tembus**: *"Welcome to the
playground of chungi yoo"* disusun berlapis di tengah, dengan huruf raksasa
merah muda **"Art"** duduk di belakangnya dan **menembus tepi bawah**. Paragraf
perkenalan kecil diletakkan **di dalam** tumpukan tipe itu, diapit **tanda kurung
gambar tangan**.

**Bentuk.** Stempel bundar gambar tangan (*"CHUNGI's STUDIO"* dengan wajah
tersenyum), panah tulisan tangan, tanda bintang di kanan atas. Bentuknya organik
dan digambar, bukan geometris.

**Warna.** Ground krem `rgb(243,238,232)`, tinta hitam, merah muda pucat sebagai
bidang besar, kuning `rgb(255,230,153)` sebagai aksen. Lembut tetapi bukan pucat.

**Tipografi.** **Voyage** — serif fashion berkontras tinggi — sampai **587,5 px**.
Ditemani KobeWeb dan Staff. Rentang **40,8**, tertinggi dari keempatnya.

**Alur.** Sapaan lebih dulu, bukan klaim jasa: *"Hi! I'm Chung-Yun Yoo, Art
director and Illustrator from Germany. But you can call me Chungi."* Orangnya
mendahului pekerjaannya. 9 video dan 28 gambar menyusul.

**Taste.** Keriangan yang dikendalikan tipografi yang sangat disiplin. Tumpang
tindih dipakai sebagai komposisi, bukan kecelakaan.

### abeto — POTRET PARSIAL, tidak dapat dideskripsikan

Tangkapan menangkap **fase transisi**: bidang putih menyapu diagonal membuka
bidang teal dengan bola dunia berilustrasi kecil di tengah bawah. Replikat kedua
bahkan lebih kosong (7 KB lawan 72 KB).

Pembacaan DOM juga kosong: tinggi halaman 900 px, nol simpul teks terukur, nol
canvas, satu SVG, dan `WebFetch` mengembalikan **HTTP 403**. Isinya kemungkinan
dirender belakangan atau di luar DOM.

**Saya tidak menunggu lebih lama khusus untuk situs ini**, karena mengubah flag
per-situs persis yang F219 larang. Statusnya sama dengan Koto di ronde pertama:
stabil menurut penjaga, tetapi **bukan ringkasan halamannya**. Deskripsi abeto
ditahan sampai ada kanal yang sah.

## Tiga hal yang berlaku pada ketiga situs yang terbaca

Ditulis sebagai pengamatan, bukan aturan.

1. **Layar pertama memuat satu kalimat dan satu benda.** Bukan headline plus
   subhead plus dua CTA plus empat statistik.
2. **Tidak satu pun memakai serif-display-plus-sans-netral.** Semuanya memakai
   huruf yang dibeli atau dibuat khusus — NeueMachina, Bayon, Voyage, Neue
   Montreal.
3. **Tipe menembus, menutupi, atau ditutupi bendanya.** Pada ketiganya tipe dan
   materi berbagi ruang yang sama, bukan bersebelahan dalam kotak masing-masing.
