# BUILD-01 — uji kelayakan: membangun dari aturan, bukan dari screenshot

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** apakah pipeline empat-gerbang bisa **dipakai membangun**, bukan hanya menilai reproduksi?
**Status saat protokol ini ditulis:** belum ada satu baris HTML pun dibuat.

> **Catatan skala (ditambahkan 6 Agustus 2026, F62).** Angka `KHAS x/4` di dokumen ini memakai skala 4 sinyal yang berlaku saat itu. Sumbu KHAS kini punya 5 sinyal (`huruf bernama` dipromosikan) dan ambang gerbangnya 4/5. Dokumen ini sengaja **tidak** ditulis ulang — ia catatan pengukuran pada tanggalnya. Kalibrasi ulang penuh ada di F62.

---

## 1. Kenapa dummy, dan kenapa itu lebih baik di sini

Alvn memilih tidak menentukan produk nyata dulu. Untuk uji kelayakan itu justru
lebih bersih: kalau targetnya brand nyata, setiap kegagalan bisa selalu dialihkan
ke "referensinya kurang cocok" atau "brief-nya kurang lengkap". Dengan dummy,
satu-satunya yang diuji adalah **apakah pipeline-nya jalan**.

## 2. Target dummy

**Rimbun** — pemantauan karbon tanah untuk perkebunan rakyat.

Dipilih bukan sembarangan: produk data-berat dan berbasis-kepercayaan, yaitu
kelas produk yang paling dirugikan oleh template SaaS stok. Kalau pipeline ini
hanya sanggup menghasilkan hero indigo-di-atas-putih, kegagalannya akan terlihat.

## 3. Brief sengaja tipis

Keresahan awal Alvn adalah **prompt ambigu dan tidak lengkap** yang tetap
menghasilkan sesuatu yang expert. Jadi brief-nya memang tidak dilengkapi:
tidak ada warna, tidak ada tipografi, tidak ada tata letak, tidak ada panjang teks.
Lihat `brief.md`. Yang menutup kekosongan itu **bukan** brief, melainkan
`design-rules.json` yang diturunkan dari data.

## 4. Sumber data aturan

Tiga situs produksi nyata, satu domain (iklim / data lingkungan), semuanya lolos
penjaga validitas `design-rules.js`:

| referensi | KHAS | BERISISTEM | measure | rasio skala |
|---|---|---|---|---|
| alethia.earth | 4/4 | 2/4 | 42 | 1,15 |
| pachama.com | 2/4 | 3/4 | 41 | 1,15 |
| watershed.com | 4/4 | 3/4 | 42 | 1,125 |

Nilai yang **konvergen di ketiganya** diperlakukan sebagai temuan data.
Nilai yang tidak konvergen adalah **keputusan proyek** dan ditandai begitu di
`design-rules.json` — persis pemisahan yang dituntut F34.

## 5. Gerbang mana yang berlaku — dan satu yang tidak

Membangun dari nol berbeda dari mereproduksi, dan ini harus dinyatakan:

- **G1 fidelity TIDAK BERLAKU.** Tidak ada referensi yang harus disamai piksel
  per piksel. Membiarkan G1 "lulus" di sini akan menjadi gerbang kosong.
- Penggantinya: **kepatuhan aturan (FC5)** — ekstrak ulang aturan dari halaman
  yang sudah jadi, lalu bandingkan dengan `design-rules.json`. Kalau menyimpang,
  "membangun terhadap aturan" tidak benar-benar terjadi dan gerbangnya dekoratif.
- **G2 mekanisme** (`structural-audit.js`), **G3 holdout** (`evaluate-artifact.js`),
  **G4 khas + berisistem** (`design-rules.js`) berlaku penuh.

## 6. Kriteria gagal — ditulis sebelum render pertama

Pipeline dinyatakan **gagal** pada uji ini bila salah satu terjadi:

- **FC1** KHAS < 3/4 → aturannya tidak bisa dijalankan.
- **FC2** BERISISTEM < 3/4 → aturannya tidak membentuk sistem.
- **FC3** audit struktural menandai pemakuan posisi, `nowrap`, atau hilangnya
  `max-width` → kekhasan dibeli dengan mengorbankan mekanisme.
- **FC4** sweep holdout menimbulkan overflow horizontal, atau heading/deskripsi
  keluar dari container di salah satu dari 13 keadaan viewport.
- **FC5** ekstraksi ulang menyimpang dari `design-rules.json`: ada ukuran font di
  luar himpunan yang dideklarasikan, `baseUnit` terdeteksi ≠ 6, atau measure di
  luar 40–85.

## 7. Prediksi yang bisa salah

1. **`ritme spasi` akan lulus** untuk halaman ini, padahal ia gagal di **4 dari 4**
   situs produksi yang pernah kami ukur (alethia, pachama, watershed, gionatannese).
   Kalau ia gagal juga di sini — padahal unit dasarnya dideklarasikan dan dipatuhi —
   maka sinyalnya yang rusak, bukan halamannya.
2. Measure akan mendarat ~44–50 karakter/baris, lebih sempit dari HERO-01 (59),
   karena itulah yang ditunjukkan data (41/42/42).

## 8. Batas yang dinyatakan di muka

**Yang membangun halaman ini adalah saya, bukan agent yang dijalankan buta.**
Jadi uji ini menjawab: *apakah aturannya cukup dan bisa diikuti sampai lolos
empat gerbang.* Ia **tidak** menjawab apakah agent sembarang akan mematuhinya.
Kondisi itu — brief tipis diberikan ke agent tanpa aturan, lalu dengan aturan —
belum dijalankan, dan tetap menjadi langkah berikutnya yang jujur.
