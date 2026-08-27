# MOTION-RULES-01 — citarasa gerak sebagai blok aturan, dari trio H

**Tanggal:** 6 Agustus 2026 · **Status:** PRAREGISTRASI — ditulis **sebelum** situs dijalankan
**Prasyarat baca:** `SCROLL-EYES-01/protocol.md` (SPEC-v5, dua mode identitas), `LOOP-PROTOCOL.md` §G4, `DESIGN-RULES.md`, F21, F99, F110, F118, F119
**Alat baru:** `tools/scroll-eyes-hero.js` (turunan `scroll-eyes.js`, dibuat buta-situs)

---

## 1. Celah yang ditutup

Lima blok aturan yang ada (`typeScale`, `spacing`/`colour`, `composition`,
`detail`, `mechanism`) semuanya bicara tentang **halaman diam**. Satu-satunya
instrumen gerak yang kami punya, `scroll-eyes.js`, **mengukur** koreografi tapi
belum pernah diturunkan jadi aturan yang bisa diberikan ke agent.

Akibatnya sumbu KHAS/BERISISTEM hanya pernah dinilai pada rupa statis. Sebuah
halaman bisa lulus 5/5 + 4/4 dan tetap bergerak seperti template.

MOTION-RULES-01 mengekstraksi keputusan gerak dari tiga situs produksi expert
yang sudah jadi referensi statis kami (alethia · pachama · watershed — trio H di
VIS-01/BUILD-03), lalu menurunkannya jadi blok `motion`.

**Batas kepemilikan:** eksperimen ini berhenti pada **berkas aturan**. Membangun
hero terhadap aturan itu dan menilainya dengan gerbang KHAS/BERISISTEM adalah
jalur terpisah. Tidak ada agent pembangun yang dijalankan di sini.

## 2. Lingkup: hero, dan kenapa itu dinyatakan di dalam aturannya sendiri

F99 sudah mencatat kegagalannya: aturan yang ditulis "SCENE HERO …" berhenti
bekerja di scene kedua, dan cacat yang sudah hilang muncul kembali. F106/F117
menunjukkan pelingkupan halaman yang memperbaikinya untuk komposisi.

Di sini lingkup hero **dipertahankan dengan sengaja** — koreografi masuk-keluar
viewport pertama adalah hal yang berbeda secara mekanis dari koreografi scene
tengah — tetapi konsekuensinya ditulis **di dalam blok aturan itu sendiri**,
bukan hanya di protokol ini. Blok `motion` wajib memuat klausul lingkup eksplisit
plus pernyataan bahwa ia **tidak** mengatur scene non-hero.

Definisi operasional "hero": elemen yang pada `scrollY = 0` kotaknya beririsan
dengan pita `[0, 900)` pada viewport 1440×900.

## 3. Yang diukur

Per elemen terlacak, per `scrollY` (langkah 50px, rentang 0–2000):
`bbox`, `opacity`, `matrix(a,b,c,d,e,f)`, `transform-origin` (px), `visibility`.
Dekomposisi dan fit piecewise-linear persis seperti SPEC-v5 (`scroll-eyes.js`),
tanpa perubahan pada matematikanya.

Perbedaan dari `scroll-eyes.js` v1, dan alasan tiap perbedaan:

| perubahan | alasan |
|---|---|
| **jangkar teks dibuang** | v1 punya 13 jangkar hardcode berisi teks alethia. Dipakai apa adanya pada pachama/watershed ia mengukur situs A dengan kamus situs B |
| **elemen media ikut dilacak** (`img`/`video`/`svg`/`canvas`/`background-image`) | v1 hanya melacak daun berteks. Panel visual hero justru pembawa gerak utama di ketiga situs |
| **pembawa transform ikut dilacak** walau bukan daun | wrapper beranimasi tidak punya teks dan tidak akan pernah terpilih v1 |
| **langkah 50px** (v1: 100px) | resolusi breakpoint. Konsekuensinya: validasi harus **diulang** pada langkah 50 sebelum angka situs mana pun dibaca (§5) |
| **identitas = kunci stabil**, bukan ordinal | ordinal tidak selamat dari perbedaan jumlah elemen antar replikat, dan lantai replikat butuh pencocokan |

## 4. Dua confound yang khas domain gerak, dan probe untuk masing-masing

Ini yang membedakan gerak dari rupa statis: **tidak semua yang bergerak
digerakkan oleh scroll.**

- **Gerak berbasis waktu** (video autoplay, animasi masuk, carousel, loop CSS)
  akan terbaca sebagai kemiringan terhadap `scrollY` padahal `scrollY` tidak
  menyebabkannya. → **probe tahan-diam:** tiga sampel di `scrollY = 0` tanpa
  menggulir, berjarak sama dengan waktu settle. Elemen yang berubah di sana
  **dikeluarkan dari penurunan aturan** dan dilaporkan terpisah.
- **Animasi sekali-jalan** (entrance yang tidak reversibel) → **probe kembali-nol:**
  setelah sweep selesai, gulir balik ke 0 dan sampel lagi. Selisih terhadap
  sampel awal = besar histeresis per elemen.

Keduanya ditulis ke `hold.json`, dijalankan **setiap** run, bukan sekali.

## 5. Gerbang instrumen — dijalankan sebelum situs, dan mengikat

Testbed `SCROLL-EYES-01/scroll-eyes-testbed.html` (7 kasus bertruth) dijalankan
ulang dengan alat baru pada **langkah 50**. Toleransi diambil apa adanya dari
SCROLL-EYES-01 §5:

`ratio ≤ 0,01` · `breakpoint ≤ ±20px` · `pivot ≤ ±2px` · `ramp ≤ ±15px` · `kelas 100%`

**Bila gerbang ini gagal, tidak ada satu pun angka situs yang dilaporkan.**
Tidak ada opsi "dilaporkan dengan catatan".

## 5b. ADENDUM — perubahan instrumen SELAMA eksekusi

Ditulis **setelah** §1–§9, saat perubahannya dilakukan. §3 menjanjikan matematika
fit disalin verbatim dari `scroll-eyes.js`; janji itu dilanggar sekali, dan
inilah catatannya. Tiga perubahan, semuanya dipicu kontrol yang gagal, bukan oleh
hasil yang tidak disukai. **Gerbang §5 dijalankan ulang setelah masing-masing**,
dan seluruh angka di `results.md` berasal dari eksekusi setelah yang terakhir.

1. **Kriteria penggabungan segmen `pwfit`.** v1: `|m₁−m₂| ≤ 1e−9` — di bawah
   lantai kuantisasi opacity `getComputedStyle` (6 desimal), sehingga satu ramp
   lurus terbelah jadi dua dan melahirkan breakpoint palsu. Sekarang: gabungkan
   bila fit ulang gabungannya masih di dalam toleransi kanal.
2. **Kanal `op` memakai opacity efektif** (hasil kali leluhur), bukan opacity
   elemen; keanggotaan hero jadi field `heroMember`, bukan penyaring tersembunyi.
3. **Probe tahan-diam memakai pasangan berurutan**, bukan sampel pertama-vs-terakhir,
   supaya gerak berulang tidak lolos.

Rincian sebab dan angkanya di `results.md` §2. Nomor 1 juga cacat laten di
`scroll-eyes.js` v1; berkas itu **tidak disunting** dari sesi ini.

## 6. Dua lantai, keduanya wajib sebelum klaim lintas-situs (F21)

1. **Lantai tahan-diam** — §4, per situs. Satuan sama dengan besaran yang
   diklaim (px pergeseran, Δopacity, Δscale).
2. **Lantai replikat** — tiap situs dijalankan **dua kali dengan muat ulang
   penuh**; jarak parameter rep1↔rep2 (`tools/scroll-eyes-diff.js`) adalah lantai
   pengukuran situs itu.

Perbedaan antar-situs yang **tidak melampaui lantai replikat situs mana pun**
dilaporkan sebagai "tak terbedakan", bukan sebagai temuan.

## 7. Kriteria konvergensi → aturan (ditetapkan sekarang, bukan setelah melihat data)

| kesepakatan | jadi apa di berkas aturan |
|---|---|
| **3 dari 3 situs** | `"provenance": "data"` — ditulis sebagai aturan |
| **2 dari 3** | `"provenance": "pilihan"` — ditulis, tapi ditandai keputusan proyek dan alasannya disebut |
| **1 dari 3** | **tidak ditulis** |

Aturan §115 LOOP-PROTOCOL berlaku penuh: jangan pernah menyamarkan pilihan
sebagai temuan data. Nilai yang tak dapat ditentukan dari render mana pun
didaftar terpisah sebagai kebutuhan spec, bukan ditebak.

## 8. Bentuk blok aturan — mengikuti F118, bukan gaya lama

F118 terkontrol: blok `mechanism` ditulis ulang **tanpa mengubah sepatah kata
isinya**, dari prinsip abstrak jadi cacat konkret bernama + angka aslinya +
uji-sendiri, dan temuan tinggi G2 turun 4/5 → 1/5. Bentuk mengalahkan isi.

Karena itu blok `motion` ditulis dalam bentuk itu sejak awal:
setiap aturan = **cacat bernama** + **angka terukur asalnya** + **uji-sendiri**
yang bisa dijalankan agent atas kodenya sendiri.

Peringatan F119 dicatat di muka: memperbaiki satu kontradiksi berkas aturan
pernah membuat artefaknya lebih buruk karena kontradiksinya sedang jadi
pengaman. Blok `motion` karenanya diperiksa terhadap kelima blok yang ada untuk
titik potong (khususnya `mechanism`: "pemusatan vertikal dihitung, tidak pernah
dipaku" × gerak yang menuntut `transform` dan `position: sticky`), dan titik
potong yang ditemukan **ditulis di berkas aturan**, bukan didiamkan.

## 9. Aturan main

- Setiap angka di `results.md` dan FINDINGS tertaut berkas + kunci JSON (F21).
- Angka yang seragam sempurna di banyak kondisi adalah bendera merah.
- Nomor temuan diambil dari `FINDINGS-INDEX.md` saat menulis, bukan dikira-kira.
- Sesi paralel sedang berjalan: eksperimen ini hanya menulis di
  `MOTION-RULES-01/` dan **satu berkas alat baru** `tools/scroll-eyes-hero.js`.
  Tidak ada berkas milik eksperimen lain yang disunting.
