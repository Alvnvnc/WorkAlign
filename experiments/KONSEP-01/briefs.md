# KONSEP-01 — brief tunggal dan materi publik yang menopangnya

Ditulis 21 Agustus 2026, **sebelum** `protocol.md` dan sebelum satu baris halaman
mana pun ada. Jurnal pembuka `halusinasi/99.md` sha256
`71d5fc67be0f55e4a3c56eadd383e9abb3884602ccd390963e8ff8b9ad701cda`.

Aturan materi sama seperti `BAHASA-01/briefs.md` dan `EXPERT-PAIR-03/briefs.md`:
domain, proses, kosakata, dan angka acuan **nyata dan terbit**; entitas
pengoperasi **fiktif dan dilabeli**; angka operasional **fiktif berlabel
demonstrasi** di tempat ia muncul; **tanpa foto**.

**Satu brief, tiga lengan.** Berbeda dari EXPERT-PAIR-02/03 yang memakai tiga
brief satu lengan: di sini yang menjadi variabel adalah **sumber arah desain**,
jadi brief wajib konstan.

## Brief wajib belum pernah Alvn lihat

Sepuluh brief terdahulu terbakar untuk keperluan kebutaan: Rimbun, rantai dingin
ikan, celup batik warna alam, konservasi lontar, sortasi kopi, mutu madu,
sertifikasi benih padi, pengawetan bambu, tera ulang timbangan (T), pendugaan
gambut (G), dan pemilihan kayu kapal (K). **Sempadan sungai tidak ada di
antaranya.**

## Kekuatan sumber, dinyatakan di muka

| dokumen | asal unduhan | lapisan teks | kekuatan |
|---|---|---|---|
| PP No. 38 Tahun 2011 tentang Sungai | `peraturan.bpk.go.id/Download/35546/…` — basis hukum resmi BPK | **ada** — diekstraksi sendiri `pdftotext -layout` | **terkuat**: primer, dari basis resmi negara, angka dibaca dari pasalnya |

sha256 berkas yang benar-benar saya baca:

- `sumber/pp38-2011.pdf` — `0f9af37f173260682c200499c21ef1c7e6cc643df81bab663c5f41200ffdde22`
  (223 038 bita, 61 halaman, PDF 1.4)
- `sumber/pp38-2011.txt` — hasil `pdftotext -layout`, 90 846 bita

Berkasnya **ikut disimpan** di `sumber/`, berbeda dari EXPERT-PAIR-03 yang tidak
menyimpan pindaian SNI. Alasannya: ini peraturan perundang-undangan yang
diterbitkan basis hukum negara sendiri, dan menyimpannya membuat setiap angka di
bawah dapat diperiksa ulang tanpa jaringan.

## Brief S — garis sempadan sungai di atas tanah sendiri

Entitas fiktif: **unit penetapan sempadan** pada sebuah balai wilayah sungai yang
melayani permintaan pemilik lahan. Keputusan pembaca: **mengetahui di mana garis
sempadan jatuh di atas petaknya sendiri sebelum menggambar rencana bangunan** —
dan mengerti kenapa garis itu tidak diukur dari air yang ia lihat.

Geometri buktinya: **penampang melintang sungai beserta selubung sempadan.**
Bukan daftar angka, bukan peta. Sebuah potongan tegak lurus alur: palung, tepi
palung, bantaran, kaki tanggul bila ada, lalu dua garis maya di kiri dan kanan.
Yang membuatnya bukan grafik biasa: **titik nol pengukurannya berpindah**
menurut jenis sungainya, dan lebarnya melangkah menurut kedalaman.

### Angka acuan nyata, seluruhnya dari PP 38/2011

**Sungai tidak bertanggul di dalam kawasan perkotaan** (Pasal 9), diukur dari
**tepi kiri dan kanan palung sungai**:

| kedalaman sungai | garis sempadan, paling sedikit |
|---|---|
| ≤ 3 m | **10 m** |
| > 3 m sampai dengan 20 m | **15 m** |
| > 20 m | **30 m** |

**Sungai tidak bertanggul di luar kawasan perkotaan** (Pasal 10), diukur dari
tepi palung:

| kelas | luas DAS | garis sempadan, paling sedikit |
|---|---|---|
| sungai besar | > 500 km² | **100 m** |
| sungai kecil | ≤ 500 km² | **50 m** |

**Sungai bertanggul**, diukur dari **tepi luar kaki tanggul** — bukan dari palung:

| letak | garis sempadan, paling sedikit |
|---|---|
| di dalam kawasan perkotaan (Pasal 11) | **3 m** |
| di luar kawasan perkotaan (Pasal 12) | **5 m** |

**Sungai yang terpengaruh pasang air laut** (Pasal 13): cara yang sama dengan
Pasal 9–12, tetapi **diukur dari tepi muka air pasang rata-rata**.

**Larangan di badan tanggul** (Pasal 22 ayat 2), bila di dalam sempadan terdapat
tanggul pengendali banjir: menanam tanaman selain rumput, mendirikan bangunan,
dan mengurangi dimensi tanggul.

Pemanfaatan sempadan sungai (Pasal 22 ayat 1 dan 3) dibatasi dan **hanya dapat
dilakukan untuk keperluan tertentu**.

### Kosakata nyata, dari Pasal 1

- **garis sempadan** — "garis maya di kiri dan kanan palung sungai yang
  ditetapkan sebagai batas perlindungan sungai" (angka 9).
- **bantaran sungai** — "ruang antara tepi palung sungai dan kaki tanggul sebelah
  dalam" (angka 8).
- **sungai** — dibatasi kanan dan kiri **oleh garis sempadan** (angka 1).
- **daerah aliran sungai (DAS)** (angka 5) · **dataran banjir** (angka 3) ·
  **danau paparan banjir** (angka 2) · **banjir**: meluapnya air melebihi palung
  sungai (angka 7).

Perhatikan angka 1: menurut peraturannya, **sungai itu sendiri dibatasi oleh
garis sempadan** — jadi garis itu bukan penyangga di luar sungai, ia adalah
tepi sungai menurut hukum. Itu fakta dari dokumennya, bukan tafsir saya.

### Friksi nyata yang dibawa dari sumber

Empat, dan tidak satu pun boleh disembunyikan halaman:

1. **Garis diukur dari palung, bukan dari air.** Pada kemarau, air menyusut jauh
   ke tengah dan garisnya tetap di tempatnya. Yang terlihat menipu.
2. **Titik nolnya berpindah kalau ada tanggul.** Sungai bertanggul diukur dari
   **tepi luar kaki tanggul** dan hanya 3 m (perkotaan) — angka yang jauh lebih
   kecil daripada 10/15/30 m, tetapi dari titik awal yang sama sekali lain.
   Membandingkan 3 m dengan 30 m tanpa menyebut titik nolnya adalah salah baca.
3. **Kelasnya melangkah, tidak menanjak halus.** Kedalaman 3,0 m dan 3,1 m
   berbeda satu kelas penuh: 10 m menjadi 15 m.
4. **Ini lantai, bukan angka pasti.** Seluruh pasal berbunyi *"paling sedikit"*,
   dan garis sempadan tetap **ditetapkan** oleh Menteri/gubernur/bupati atau
   walikota lewat kajian. Halaman yang menyajikannya sebagai angka final salah.

### Yang fiktif dan wajib berlabel di halaman

Nama balai, nama sungai, nomor petak, tanggal survei, angka kedalaman dan lebar
palung pada penampang contoh, serta luas DAS contoh — **seluruhnya fiktif** dan
diberi label demonstrasi di tempat ia muncul. Yang nyata hanya angka pasal,
kosakata, dan aturannya.

### Materi yang harus ada lebih dulu (lengan asset-first)

Untuk lengan yang membangun materi sebelum layout, materi intinya adalah
**penampang melintang itu sendiri sebagai benda**: geometri palung, muka air,
tanggul, dan dua selubung sempadan — diturunkan dari angka pasal, digambar
sebagai bidang, bukan sebagai kartu. Tanpa foto, tanpa raster, tanpa aset pihak
ketiga.
