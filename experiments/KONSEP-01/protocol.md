# KONSEP-01 — praregistrasi

Ditulis 21 Agustus 2026, **sebelum** satu baris halaman ada dan **sebelum** galeri
exemplar dibuka. Jurnal pembuka `halusinasi/99.md` sha256
`71d5fc67be0f55e4a3c56eadd383e9abb3884602ccd390963e8ff8b9ad701cda`.
Brief `briefs.md` sha256
`15c68d602d4e86d31dc3963955921241a0c871daf9fc5c061b512c65626d4e9a`, ditulis
sebelum berkas ini.

## 1. Pertanyaan

**Apakah SUMBER arah desain mengubah apa yang penilai pilih — dan apakah penilai
dapat memilih sama sekali.**

Bukan "apakah 3D lebih baik". `96.md` menamai persoalan yang selama ini tercampur:
satu halaman 3D jadi melawan satu halaman lama tidak dapat memisahkan **arah
visual dari luar** dengan **keberadaan teknologi 3D**. Tiga lengan di bawah
memisahkannya.

## 2. Rancangan

Satu brief (S — garis sempadan sungai), **tiga lengan**, keyframe **diam** satu
layar, buta, dinilai lintas-hari.

| lengan | sumber arahnya | bukan |
|---|---|---|
| **K** | paket **P1–P8** (`EXPERT-PAIR-01/protocol.md`) — cara proyek ini membangun sekarang | bukan boneka jerami: K memenangi dua ronde buta terakhir (F253, F258, dibaca ulang F259) |
| **P** | **prompt-3D siap pakai** yang terbit publik, diundi (§3a), dipakai **apa adanya** | bukan prompt karangan saya |
| **E** | **exemplar eksternal** yang dipilih menurut aturan §3b, mekanismenya diekstrak, lalu **materi dibuat lebih dulu dan layout disusun mengelilinginya** | bukan penjiplakan rupa exemplar |

**Kenapa keyframe diam.** Seluruh riwayat vonis proyek ini memakai render 1:1 pada
1440×900; halaman bergerak-waktu membuat tangkapan satu-bingkai tak sah (F222,
vet kode 3). Diam juga membuat **teknologi bukan pembeda** pada tahap ini — yang
dibandingkan arah, bukan mesin. Hanya konsep pemenang yang dibangun penuh nanti.

## 3. Aturan pemilihan sumber — dikunci sebelum sumbernya dilihat

### 3a. Prompt kontrol untuk lengan P

Populasi: `sumber/prompts.json`, 12 prompt dari repositori publik
`github.com/mubbashirdevsite/3d-hero-prompts`, diunduh 21 Agustus 2026, sha256
`75bef08b030473c3878891e8b14233f3be0f58cae47cd8080641b2d05f012c30`.

**Kejujuran urutan:** saya sudah melihat 12 **judul dan tag**-nya sebelum menulis
aturan ini; saya **belum** membaca satu badan prompt pun. Yang dikunci di sini
adalah pengecualian teknisnya dan undiannya, bukan pilihannya.

- **Pengecualian teknis, satu-satunya:** prompt yang menuntut aset atau layanan
  pihak ketiga yang di-host di luar (id 8, *Embed a Spline 3D scene*) dikeluarkan,
  karena board wajib mandiri dan dapat dirender luring. Pengecualian ini teknis,
  bukan penilaian atas promptnya.
- **Undian:** `indeks = int(sha256("KONSEP-01|P|" + sha256(protocol.md)), 16) mod 11`
  atas 11 prompt tersisa, urut menaik menurut `id`. Hasil undian ditulis ke
  `sumber/undian-prompt.json` **beserta seluruh daftar kandidat**, jadi undian yang
  meleset tidak dapat disembunyikan.
- Prompt dipakai **apa adanya**. Saya tidak menyunting, memangkas, atau
  "menyesuaikannya dengan brief". Kalau ia tidak cocok dengan brief S, **itu
  hasil**, bukan alasan mengundi ulang.

### 3b. Exemplar untuk lengan E

Galeri **belum dibuka saat aturan ini ditulis.**

1. **Populasi:** delapan tautan situs pertama yang terdaftar pada
   `mesh3d.gallery/websites` dan delapan pertama pada `godly.design/sites` pada
   saat akses, seluruh daftarnya disimpan apa adanya ke `exemplar/daftar.json`
   beserta tanggal akses. Bila satu galeri tidak dapat didaftar mesin, kegagalan
   itu **dicatat** dan populasi memakai galeri yang lain saja.
2. **Saringan teknis:** dapat ditangkap dengan flag **identik** EXPERT-REF-01/02 —
   1440×900, settle 4000 ms, `dcl,nobadge,nocmp`, dua replikat — dan delta
   replikatnya di bawah ambang yang **dibaca** dari `REF-01/replicate-guard.json`.
   Flag tidak diubah per-situs (F219). Yang gagal saring dicatat, tidak diganti
   flagnya.
3. **Kriterium pemilihan, terikat brief dan dapat diputuskan dari tangkapan:**
   exemplar terpilih adalah yang layar pertamanya **dikuasai satu materi menerus
   yang berupa bidang/benda ruang** (permukaan, potongan, badan) — bukan deretan
   benda terpisah, bukan foto produk. Alasannya bukan selera: materi inti brief S
   adalah **penampang melintang**, sebuah bidang menerus, dan lengan E
   dikondisikan pada exemplar yang memecahkan persoalan sejenis.
4. **Bila lebih dari satu memenuhi:** yang **jumlah peran teksnya paling sedikit**
   pada layar pertama (diukur `perananTeks`, definisi F261) menang; seri diputus
   undian berbenih `sha256("KONSEP-01|E|" + sha256(protocol.md))`.
5. **Bila nol memenuhi:** dicatat sebagai kegagalan populasi, populasi diperluas
   ke delapan berikutnya **sekali saja**, lalu bila tetap nol lengan E dibangun
   dari mekanisme M4+M5 yang sudah ada (F261) dan itu **dilaporkan sebagai
   pelemahan**, bukan disamarkan.
6. Yang diekstrak dari exemplar adalah **keputusan mekanis**: tesis layar pertama,
   materi dominan, hubungan tipe-materi, kerangka/kamera, dan asal palet.
   **Bukan** warna, font, radius, atau layoutnya — larangan yang sama dengan
   EXPERT-PAIR-01.

## 4. Kontrak isi — supaya lengan tidak menang karena bicara lebih banyak

Ketiga lengan wajib memuat **himpunan fakta yang sama**. Perbedaan hanya boleh
pada bentuk. Diperiksa mesin oleh `cek-isi.js`, dan lengan yang gagal **dibangun
ulang**, bukan diloloskan:

1. keputusan pembaca dinyatakan;
2. tabel/nilai Pasal 9 lengkap: **10 m · 15 m · 30 m** pada kedalaman ≤3 m,
   >3–20 m, >20 m, dan disebut diukur dari **tepi palung**;
3. Pasal 11 dan 12: **3 m** dan **5 m** diukur dari **tepi luar kaki tanggul**;
4. Pasal 10 disebut: **100 m** (DAS > 500 km²) dan **50 m** (≤ 500 km²);
5. Pasal 13 disebut: terpengaruh pasang, diukur dari **muka air pasang rata-rata**;
6. friksi "diukur dari palung, bukan dari air yang terlihat";
7. kata **"paling sedikit"** dan fakta bahwa garisnya **ditetapkan** pemerintah
   lewat kajian — jadi angkanya lantai, bukan angka final;
8. larangan Pasal 22 ayat (2) pada badan tanggul;
9. label **entitas fiktif** dan label **demonstrasi** pada angka operasional.

## 5. Anggaran yang sama untuk ketiga lengan

- HTML + CSS + SVG **statis**; tanpa raster, tanpa aset pihak ketiga, tanpa
  animasi, tanpa JS yang mengubah tampilan.
- **Satu layar** 1440×900. Bukan halaman panjang.
- Huruf hanya dari keluarga yang **terbukti ada** di mesin ini (diperiksa
  `fc-match`, dicatat per lengan). Tidak ada webfont diunduh.
- **Maksimum 3 iterasi bangun per lengan**, dihitung dan dilaporkan. Tidak ada
  lengan yang dipoles lebih lama daripada lengan lain.

## 6. Sasaran bangun jarak antar-lengan

Keputusan Alvn 21 Agustus 2026: ambang SELISIH-01 berperan **target bangun, bukan
gerbang izin**. Sasaran per pasangan lengan, dibaca dari `SELISIH-01/usulan.json`:

> ink ≥ 0,06206 · edge ≥ 0,10429 · edgeVis ≥ 0,04997

Diukur `tools/visual-distance.js` atas tangkapan vet tiap lengan, dilaporkan per
pasangan dan per saluran. **Tidak tercapai ≠ batal**: penilaian tetap jalan dan
seri tetap sah. Peringatan F266 dipatuhi: **M4 tidak dikejar sebagai pembeda**,
tetapi juga tidak dilarang muncul; ia diukur dan dilaporkan apa adanya.

## 7. Pemeriksaan teknis — dan satu penyimpangan yang saya nyatakan di muka

`node tools/vet.js` dijalankan pada ketiga lengan, dan seluruh angkanya
dilaporkan. Perlakuan terhadap kode keluarnya **tidak seragam**, dan itu disengaja:

| hasil vet | perlakuan |
|---|---|
| kode **2** (halaman-galat) atau kode **3** (tak stabil antar-replikat) | **cacat sungguhan — wajib diperbaiki**, tanpa pengecualian |
| aturan **kelayakan** dan **derau** gagal | wajib diperbaiki; keduanya lantai "tidak kosong, tidak derau" |
| aturan **titik kerja** (kepadatan 0,0600) gagal | **dilaporkan, tidak dikejar.** Tidak satu halaman pun diubah untuk menaikkan kepadatan |

**Penyimpangan dari ATURAN-HARNESS §1 sebagaimana tertulis harfiah**, dinyatakan
sekarang dan bukan ditemukan belakangan: §1 berkata artefak hero belum selesai
sebelum vet keluar kode 0, tanpa pengecualian. Board ini akan saya nyatakan
selesai walaupun titik kerja gagal. Alasannya terukur, bukan selera: gerbang itu
**menolak setiap referensi yang pernah diberikan kepadanya** — ketiga exemplar
Alvn (F255) dan keempat referensi baru (F260) — sementara meloloskan hampir semua
keluaran saya sendiri. Mengejarnya akan memaksa ketiga lengan menuju kepadatan
house UI dan menghapus persoalan yang ronde ini teliti.

Ini **bukan izin yang saya berikan kepada diri sendiri secara diam-diam**. Alvn
boleh membatalkan ronde ini atas dasar itu; kalau dibatalkan, boardnya dibuang
dan tidak ada vonis diambil.

## 8. Penilaian

Instrumen **identik** F258/F262/F263/F264/F265: render 1:1 pada 1440×900, satu
pertanyaan, pilihan biner **tanpa opsi "sama"**. Pertanyaan tunggal tidak berubah:
*"mana yang lebih authored / lebih sedikit terasa generic AI?"*

| pasangan | isi | penyajian per sesi |
|---|---|---|
| **KE** | K lawan E | 3 |
| **KP** | K lawan P | 3 |
| **PE** | P lawan E | 3 |
| **I** | satu lengan lawan salinannya sendiri, lengan diundi benih `sha256("KONSEP-01|I|"+sha256(protocol.md))` | 3 |

**12 perbandingan per sesi · dua sesi pada hari kalender BERBEDA.** Sisi
bergantian antar-penyajian; dua penyajian pasangan yang sama tidak pernah
berdempetan; kartu ditambal ke ukuran bita seragam; kunci tersegel sampai
`verdict.json` sesi itu tersimpan. Skrip analisis ditulis dan di-hash **sebelum**
vonis sesi pertama masuk.

**Aturan vonis (F265), tidak dilonggarkan:** sebuah pasangan punya arah **hanya
bila modusnya sama pada kedua sesi**. Bila tidak: **SERI**. Unanimitas tidak
dituntut. Menambah penyajian tidak diizinkan sebagai obat.

## 9. Sel tafsir — dikunci sebelum satu halaman ada

Kontras primer **E lawan K**; sekunder **E lawan P**; tersier **P lawan K**.

| pola | tafsir |
|---|---|
| **E menang KE dan menang PE** | sumber arah dari luar membeli sesuatu yang **tidak** dibeli house UI maupun prompt-3D generik. Status: **kandidat**, bukan temuan mutu — dan **bukti lemah**, karena §10 menyatakan pembangunnya mengharapkan hasil ini |
| **E menang KE, seri/kalah PE** | yang membeli kemenangan itu **bukan** pengkondisian exemplar melainkan kehadiran materi/3D secara umum. Hipotesis F259 **tidak** didukung; yang didukung hanya "materi mengalahkan house UI" |
| **E seri KE** | pengkondisian exemplar tidak terbukti pada rancangan ini. Tidak boleh disebut "arah menuju" atau "menang tipis" |
| **K menang KE** | house UI menang **ketiga kalinya** setelah F253 dan F258. Ini hasil kuat: ia menang melawan seluruh bias §10 yang memihak E, dan wajib dilaporkan sebagai pola berulang, bukan kejadian tunggal |
| **P menang KP dan PE** | prompt-3D siap pakai mengalahkan keduanya. Konsekuensi: sumber termurah menang, dan seluruh argumen "art direction dari exemplar" di `96.md` melemah |
| **ketiga pasangan seri** | **hasil yang sah dan mahal**: tiga sumber arah yang berbeda menghasilkan konsep yang penilai ini tidak dapat bedakan. Itu menempatkan langit-langit pada seluruh pipeline, dan langkah berikutnya adalah mengganti alat penilaian, bukan menambah lengan |
| **pasangan identik ≥ 5 dari 6** pada satu sisi (dua sesi) | tanda bias posisi; peluang dua-sisi bila koin adil **0,2188** — lemah, dan dinyatakan lemah sekarang |

Kekuatan bukti dinyatakan di muka: **satu penilai, dua sesi, 24 penyajian** —
studi kasus, tanpa p, tanpa CI. Kesepakatan modus dua sesi berpeluang kebetulan
**0,5** per pasangan.

## 10. Deklarasi arah kontaminasi

1. **Ketiga lengan dibangun tangan yang sama, dan tangan itu berpihak.** Saya
   merekomendasikan arah asset-first di `96.md`. Maka **E menang = bukti lemah**;
   **E kalah = bukti kuat**.
2. **Alvn sudah berkali-kali menamai house UI "generic"**, jadi lengan yang
   *terlihat* seperti house UI dirugikan sebelum dinilai. Arah bias ini melawan K.
3. **Saya tahu pemetaan lengan**; Alvn tidak. Board berkode, dan pemetaan tidak
   pernah dicetak ke percakapan sebelum vonis tersimpan.
4. Ketiga bias di atas **tidak saling meniadakan** dan tidak dihitung sebagai
   koreksi. Mereka dinyatakan supaya arah pembacaan hasil sudah tetap sebelum
   hasilnya ada.

## 11. Larangan

- Mengubah pertanyaan, opsi, ukuran render, atau menambah penyajian.
- Mengundi ulang prompt kontrol, atau menyuntingnya agar cocok dengan brief.
- Menyunting berkas gerbang, ambang, atau instrumen (ATURAN-HARNESS §3).
- Mengubah halaman untuk menaikkan kepadatan (§7).
- Menunjukkan brief, exemplar, prompt, atau pemetaan lengan kepada Alvn sebelum
  vonis kedua sesi tersimpan.
- Memakai hasil ronde ini untuk mengklaim mutu, taste, atau "layak kirim".
