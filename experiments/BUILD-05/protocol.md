# BUILD-05 — aturan komposisi masuk berkas aturan, lalu diuji ulang

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** F71 menunjukkan aturan kami membeli pigmen tetapi **tidak membeli
struktur** (jarak R→N 0,8529 pada ground, hanya 0,1042 pada sentroid tata letak).
Kalau keputusan komposisi dimasukkan ke berkas aturan, apakah strukturnya ikut
terbeli?
**Status saat protokol ini ditulis:** berkas aturan sudah ditulis, **nol agent
dijalankan**, nol pengukuran RC diambil.

**Koordinasi:** `BUILD-04` dikerjakan sesi paralel pada pertanyaan bertetangga
(kedalaman + ornamen + komposisi, kondisi S, n=3). Eksperimen ini **tidak**
menggantikannya dan tidak menyentuh berkasnya. Bedanya: BUILD-04 mengubah tiga
blok sekaligus, BUILD-05 mengubah **satu** — dan §7 protokol BUILD-04 menyatakan
data komposisi sisi-referensinya tidak valid karena alatnya menuntut
`[data-el="container"]` yang tidak ada di situs nyata. `tools/hero-composition.js`
mengukur tanpa markup apa pun, jadi angka referensi di sini valid dan bisa dipakai
kedua eksperimen (`BUILD-05/measure/H-*.comp.json`).

---

## 1. Satu variabel yang berubah

`design-rules-agent-komposisi.json` = `BUILD-02/design-rules-agent.json` **apa
adanya**, ditambah satu blok `composition`. Tidak ada nilai lain yang disentuh;
typeface sengaja tetap absen (langkah terpisah) supaya kalau ada selisih,
penyebabnya tunggal.

| | brief | aturan | n |
|---|---|---|---|
| **N** | Rimbun | — | 5 (sudah ada) |
| **R** | Rimbun | v1, tanpa komposisi | 5 (sudah ada) |
| **RC** (baru) | Rimbun | **v1 + blok komposisi** | 5 |

Brief, syarat harness, dan model (sonnet) identik dengan BUILD-02/03.

## 2. Cacat yang akhirnya terukur — dan aturannya turunan angka ini

`tools/hero-composition.js` memisahkan **atom isi** dari **backdrop full-bleed**
dan **pita selebar viewport**, sehingga situs produksi dan artefak agent masuk
satu tabel. Dua percobaan pertama gagal (ketiga referensi terbaca "1 kolom, 100%
lebar") dan sebabnya ditulis di komentar alatnya, bukan disembunyikan.

| | lebar isi | margin kiri/kanan | **paruh kanan** | tinggi isi |
|---|---|---|---|---|
| alethia | 95% | 0/66 | 34% | 100% |
| pachama | 94% | 40/40 | 31% | 97% |
| watershed | 81% | 132/144 | 53% | 98% |
| **R1–R5** | **33–50%** | 78–340 / 584–881 | **0–5%** | **49–59%** |
| N1–N3 | 79–82% | 64–128 / 181–207 | 40–53% | 68–90% |
| N4–N5 | 51% | 96–120 / 592–616 | 1–2% | 83–88% |
| X1–X3 | 75–81% | 96–148 / 156–271 | 53–59% | 76–82% |

**F54 tertutup.** Cacat "separuh kanan kosong" yang dinyatakan belum terukur sejak
BUILD-01 sekarang punya angka: **0–5% pada kelima artefak R**, lawan 31–53% pada
ketiga referensi.

Dan hasil yang tidak nyaman, ditulis di muka supaya tidak terbaca sebagai
pembelaan setelahnya: **artefak beraturan kami komposisinya lebih buruk daripada
keluaran agent tanpa aturan sama sekali.**

Blok `composition` diturunkan dari baris referensi di tabel ini: lebar ≥0,80 ·
tinggi ≥0,90 · paruh kanan ≥0,30 · heading maks 760px · backdrop ≥0,30 viewport.

## 3. Prediksi — ditulis sebelum agent pertama dijalankan

1. **Komposisi RC masuk pita referensi:** lebar ≥0,80 pada ≥4 dari 5; tinggi
   ≥0,90 pada ≥4 dari 5; paruh kanan ≥0,30 pada ≥4 dari 5. (R: **0 dari 5** di
   ketiganya.)
2. **Kepatuhan nilai tidak runtuh:** FC5 median RC ≥ 7/8, sama seperti R.
3. **Jarak tata letak RC × N tidak naik, dan mungkin turun di bawah 0,1042.**
   Prediksi ini merugikan hipotesis saya sendiri dan ditulis justru karena itu:
   aturan komposisi ini **turunan data dari referensi sedomain**, dan model pun
   sudah menempatkan isi di kedua paruh (N1–N3 paruh kanan 40–53%). Bila desainer
   manusia dan model sepakat pada keputusan yang sama, aturan yang jujur akan
   **mendekatkan**, bukan menjauhkan.
4. **Konvergensi dalam-RC lebih rapat dari dalam-R** pada sentroid isi (R 0,0826):
   aturan yang berbicara tata letak akan menyeragamkan tata letak.

## 4. Kriteria gagal — ditulis di muka

- **FC-A (aturan tak terikuti).** RC gagal masuk pita referensi pada ≥2 dari 3
  ukuran bingkai → blok komposisi ditulis ulang atau dibuang, bukan dipertahankan
  karena terdengar benar.
- **FC-B (pertukaran, bukan kemajuan).** FC5 median RC < 6/8 → komposisi dibeli
  dengan mengorbankan sistem nilai.
- **FC-C (aturan mengimpor gaya rumah).** Jarak RC × N turun di bawah jarak
  dalam-N (0,0799) → halaman jadi lebih dekat ke keluaran model default daripada
  dua keluaran default satu sama lain. Wajib dilaporkan sekeras temuan yang
  menyenangkan.
- **FC-D (komposisi dibayar dengan pemakuan).** ≥2 dari 5 RC punya temuan tinggi
  G2 atau patah G3 → "isi 30% paruh kanan" dipenuhi dengan `position: absolute`.

## 5. Yang uji ini tetap tidak jawab

- Apakah komposisinya **bagus**. Yang diuji: apakah ia masuk pita referensi dan
  apakah ia bergeser dari gaya rumah. Penilaian mata dilaporkan terpisah dari
  angka, tidak dicampur (F52, F54).
- Konvergensi teks (F67) — belum ada alatnya.
- Typeface — sengaja tetap absen.
