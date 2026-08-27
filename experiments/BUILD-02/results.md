# BUILD-02 — hasil: brief tipis ke agent, tanpa aturan vs dengan aturan

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum agent pertama dijalankan)
**Subjek:** 6 agent (3 N, 3 R), model **sonnet**, brief dan syarat harness identik.
**Artefak:** `runs/N1..N3`, `runs/R1..R3`

> **Catatan skala (ditambahkan 6 Agustus 2026, F62).** Angka `KHAS x/4` di dokumen ini memakai skala 4 sinyal yang berlaku saat itu. Sumbu KHAS kini punya 5 sinyal (`huruf bernama` dipromosikan) dan ambang gerbangnya 4/5. Dokumen ini sengaja **tidak** ditulis ulang — ia catatan pengukuran pada tanggalnya. Kalibrasi ulang penuh ada di F62.
>
> Skor ulang skala-5: N1·N2·N3 dan R1·R2·R3 **semuanya KHAS 4/5** — ketiganya gagal pada sinyal `huruf bernama` (stack UI sistem 93–100%). Pemisahan N vs R tetap seluruhnya di BERISISTEM dan FC5 (F62).

---

## 1. Prediksi utama saya salah, dan itu hasil terbaiknya

**Prediksi 1:** median KHAS N ≤ 2/4. **Hasil: 4/4 di tiga dari tiga.** Kriteria
gagal **FC-A terpicu** pada sumbu KHAS.

Sebabnya jelas sesudahnya dan seharusnya bisa saya duga: sumbu KHAS mengukur
**pangsa nilai stok framework**. Agent yang menulis CSS mentah tidak memakai
framework, jadi tidak ada default untuk dipungut — ia mengarang angka sendiri.
`rounded-lg` tidak pernah muncul karena Tailwind tidak pernah ada.

**Sumbu KHAS hanya membedakan halaman yang dibangun di atas framework. Ia tidak
membedakan keluaran agent sama sekali.** F45 ("default framework = 0/4 khas")
tetap benar; yang salah adalah asumsi saya bahwa keluaran agent akan mirip itu.

## 2. Aturannya tetap memberi efek besar — di sumbu yang lain

| | KHAS | BERISISTEM | FC5 kepatuhan |
|---|---|---|---|
| N1 | 4/4 | **2/4** | **1/8** |
| N2 | 4/4 | **2/4** | **2/8** |
| N3 | 4/4 | **2/4** | **1/8** |
| R1 | 4/4 | **4/4** | **7/8** |
| R2 | 4/4 | **4/4** | **8/8** |
| R3 | 4/4 | **3/4** | **7/8** |

Tanpa tumpang tindih di kedua kolom. Yang disumbangkan aturan bukan kekhasan —
melainkan **koherensi dan kepatuhan**.

Isinya konkret: N memakai **9–12 ukuran font** yang praktis acak
(11,12,13,14,15,16,17,18,19,27,30,58) dan **tidak punya unit dasar spasi sama
sekali** di ketiganya. Ketiga R memakai **persis [13, 17, 26, 52]** dan tangga 6.

Ini kuadran yang saya namai di `DESIGN-RULES.md` §2 sebagai kemungkinan teoretis —
**khas tapi kacau**. Ternyata itu **modus default keluaran agent**, bukan kasus
pinggiran.

## 3. Dua gerbang tidak memisahkan apa pun

- **G2 audit struktural:** nol temuan tinggi di **6 dari 6**.
- **G3 sweep holdout:** 0 patah dari 69 keadaan di **6 dari 6**.

Kekhawatiran prediksi 4 — bahwa bagian `mechanism` dalam berkas aturan akan
mencemari G2 — jadi tidak relevan: tak ada yang bisa dicemari karena tak ada
selisih. Agent yang menulis dari nol sudah memusatkan dengan flex, tidak memaku
offset, dan tidak memakai `nowrap`. **Aturan mekanisme kami tidak menambah apa
pun pada model ini.**

## 4. Temuan terpenting datang dari mata, lalu dikonfirmasi angka

Ketiga artefak N **nyaris tak bisa dibedakan satu sama lain**: latar hijau gelap,
aksen lime, satu frasa heading ber-gradien, kartu data melayang di kanan atas,
baris statistik di kiri bawah.

| | ground (HSL) |
|---|---|
| N1 | h70 s0,17 **l0,07** |
| N2 | h136 s0,27 **l0,08** |
| N3 | h142 s0,44 **l0,07** |

Tiga agent independen, tanpa satu pun instruksi warna, memilih latar
hijau-nyaris-hitam dengan aksen lime. **Sebaran lightness 0,01.**

Dan ketiganya diberi **KHAS 4/4** oleh alat kami.

**Inilah "generik" dalam arti yang Alvn maksud, dan G4 sepenuhnya melewatkannya.**
KHAS mengukur **asal-usul nilai**, bukan **kekhasan visual**. Sebuah gaya rumah
yang dianut model — dark mode hijau, aksen lime, kartu kaca — memakai angka
custom di setiap propertinya, jadi lolos telak.

### Definisi operasional yang tersedia sekarang

Yang membongkar ini bukan penilaian satu halaman, melainkan **konvergensi antar
sampel independen**. Itu bisa diukur: jalankan brief yang sama n kali, ukur jarak
palet/idiom antar keluaran. Konvergensi tinggi **tanpa aturan bersama** = gaya
rumah = generik.

Asimetri yang wajib dinyatakan bila metrik ini dibangun: **R juga konvergen —
tetapi karena aturannya memaksa.** Konvergensi hanya jadi bukti generik bila
tidak ada artefak aturan bersama yang menjelaskannya.

## 5. Ekstraktornya buta terhadap typeface

`design-rules.js` tidak pernah mengekstrak `font-family` — **nol kemunculan**.
Akibatnya `design-rules.json` tidak memuat typeface sama sekali, dan ketiga R
jatuh ke `-apple-system, BlinkMacSystemFont, …`.

Keputusan tipografi yang paling kasatmata pada sebuah halaman **tidak ada di
dalam "sistem desain" yang kami ekstrak**. Bandingkan BUILD-01 v2 yang memakai
serif untuk display — perbedaan karakter terbesar antara v2 dan ketiga R, dan
tak satu pun gerbang melihatnya.

## 6. Komposisi: ketiga R mewarisi cacat v1

Ketiga artefak R menyisakan **separuh kanan halaman kosong**, persis seperti
BUILD-01 v1. Konsisten dengan F52/F54: tak satu pun dari empat gerbang melihat
ini, dan belum ada G5.

## 7. Vonis terhadap kriteria gagal

- **FC-A terpicu** pada sumbu KHAS — tapi bukan berarti aturan tak berguna;
  berarti **sumbu KHAS salah alat** untuk menilai keluaran agent.
- **FC-B tidak terpicu:** ketiga R mencapai BERISISTEM ≥3/4 dan FC5 ≥7/8.
  **Aturannya bisa diikuti agent, bukan hanya oleh saya.** Ini menutup batas
  yang dinyatakan terbuka di `BUILD-01/results.md` §6.
- **FC-C tidak terpicu:** tidak ada yang runtuh di G2/G3.

## 8. Batas

- **Satu model (sonnet), satu brief, n=3.** Gaya rumah yang teramati adalah gaya
  rumah *model ini pada brief ini*. Model atau domain lain bisa berbeda.
- Konvergensi palet diukur dari `bodyBg` dan tiga warna teratas, bukan dari
  keseluruhan idiom. Kesan "tiga halaman ini kembar" masih penilaian mata; yang
  terukur baru groundnya.
- Aturan yang diberikan sudah dibersihkan dari bocoran metrik, tapi ia tetap
  **aturan yang saya tulis untuk halaman yang saya bangun sendiri**. Aturan dari
  domain berbeda belum diuji.
