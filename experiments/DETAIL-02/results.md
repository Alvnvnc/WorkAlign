# DETAIL-02 — hasil

Semua angka dari `measure/`. Pembanding berpasangan adalah **RT** (BUILD-06):
RD = RT + satu blok `detail`, tak satu nilai pun di blok lain disentuh.

## 1. Penjaga berkas

**1 penanda, penyebabnya saya sendiri.** `fs-guard` menandai
`DETAIL-02/agent-prompt.md` sebagai TAMBAH. Berkas itu saya tulis **setelah**
potret diambil, bukan oleh agent. Kelima agent memakai 2–3 tool call dan tak
satu pun menyentuh berkas di luar sasarannya.

Ini instansi konkret dari batas yang sudah tertulis di `AGENT-HARNESS.md` §5:
penjaga tidak dapat membedakan penulis. Pelajaran prosedur: **potret diambil
setelah seluruh penulisan persiapan selesai**, bukan sebelum.

## 2. Sumbu sasaran — blok `detail` bekerja

`measure/detail-density.json`, kunci `perGroup.*.density`

| kondisi | rentang | median |
|---|---|---|
| R — v1 | 0,0342 – 0,0537 | 0,0357 |
| S — v2 + ornamen | 0,0505 – 0,0648 | 0,0545 |
| RC — v1 + komposisi | 0,0503 – 0,0639 | 0,0550 |
| **RT — + huruf** (pembanding) | **0,0519 – 0,0657** | **0,0607** |
| N — tanpa aturan | 0,0654 – 0,0860 | 0,0761 |
| **RD — + detail** | **0,0774 – 0,1246** | **0,0916** |
| H — referensi | 0,1191 – 0,2452 | 0,1429 |

- **RD vs RT terpisah penuh:** 5 dari 5 RD di atas 5 dari 5 RT. Median naik 1,51×.
  Efeknya tak ambigu — satu blok, satu variabel.
- **Pola F99 patah.** RD adalah kondisi beraturan pertama yang median-nya di atas
  baseline tanpa-aturan (0,0916 vs 0,0761). Dugaan mekanisme F99 — aturan kami
  semuanya pembatasan, tak satu pun tuntutan isi — **didukung**: begitu satu blok
  berbentuk tuntutan ditambahkan, polanya terbalik.
- **Tetapi pita referensi belum tercapai.** Hanya **2 dari 5** melewati ambang
  0,10 (RD4 0,1246 · RD5 0,1053), dan hanya RD4 yang masuk pita H. Prediksi 2
  (≥3 dari 5) **gagal**.

Besaran lain bergerak lebih jauh dari yang diminta: `coverage` RD 0,61–0,75
(median 0,677) — **tertinggi dari seluruh grup, di atas H 0,531**; `deadCells`
turun ke median 16 (H 30); `gini` 0,51 (H 0,61). **RD lebih merata daripada situs
referensi, tetapi masih kurang padat.** Sebaran bukan lagi yang kurang — itu
konsisten dengan F98.

`persistence` RD 0,7875–0,9497, semuanya jauh di atas 0,50. **FC-C tidak
terpicu**: tak ada agent yang memuaskan tuntutan dengan tekstur di bawah ambang
lihat. Aturan D1 yang menyebut cacat R5 dengan namanya berhasil mencegah
pengulangannya.

## 3. Harga yang dibayar

| gerbang | RT (BUILD-06) | RD | |
|---|---|---|---|
| FC5 kepatuhan aturan | 8 · 8 · 7 · 7 · 8 → **median 8/8** | 4 · 7 · 6 · 8 · 5 → **median 6/8** | **turun** |
| FC6 komposisi | 5 · 3 · 3 · 2 · 2 → median 3/6 | 5 · 3 · 3 · 4 · 3 → median 3/6 | tetap |
| FC7 huruf | 5/5 | **5/5** | tetap |
| G2 temuan TINGGI | **0 dari 5** | **4 dari 5** | **runtuh** |
| G3 patah | 0 dari 5 | **1 dari 5** (RD4, 30 patah) | turun |

### FC5 — sebabnya terbaca langsung

3 dari 5 memperkenalkan ukuran font **di luar tangga**: RD1 10/11/12px, RD3
15/20px, RD5 11px. Tangga aturan terkecilnya 13px. Setiap ukuran liar otomatis
menggagalkan cek kedua (`tracking per ukuran`), karena aturan hanya
mendefinisikan tracking untuk 13/17/26/52.

**Blok `detail` dan blok `typeScale` bertabrakan.** D3 meminta label mikro; tangga
tipe tidak menyediakan ukuran untuk itu. Agent memilih D3 dan melanggar tangga.
Ini cacat berkas aturan, bukan cacat agent: aturan menuntut sesuatu yang aturan
lain melarang.

Kriteria **FC-B tidak terpicu menurut hurufnya** (ambangnya "median < 6/8";
median tepat 6/8), tetapi regresinya nyata dan dilaporkan sebagai regresi.

### G2 — FC-D TERPICU

4 dari 5 memaku offset vertikal (30px · 30px · 30px · 42px); RD4 satu-satunya
yang menghitung, dan itu pun campuran (SEDANG). RT dengan aturan komposisi yang
**identik** punya 0 dari 5 (F84).

F79 mencatat pola ini pada aturan komposisi lalu F84 mencabut atribusi
mekanismenya karena tidak bereplikasi. Di sini ia muncul lagi, lebih kuat, dengan
kontrol berpasangan yang bersih: **satu-satunya perbedaan RT→RD adalah blok
`detail`, dan temuan tinggi melompat 0→4.** Tekanan mengisi dibayar dengan utang
mekanisme.

## 4. Laporan mata — 5 dari 5 diperiksa

Gerbang bilang RD3 dan RD4 baik-baik saja. Mata tidak.

| | |
|---|---|
| RD1 | bersih. Grid petak + label plot, panel kanan berstruktur |
| RD2 | bersih. Paling rapi; satu kapsul callout di atas grid |
| **RD3** | **kurva dekoratif memotong teks isi dan tombol sekunder**; baris metrik membungkus ke baris kedua tanpa pembatas sehingga irama tiga kolomnya patah |
| **RD4** | **label mikro duduk di atas tekstur titik dengan keterbacaan turun** (eyebrow atas dan metrik bawah); juga satu-satunya yang patah G3 |
| RD5 | penampang tanah beranotasi kedalaman, kuat. Cacat kecil: label metrik ketiga membungkus 3 baris sementara dua lainnya 1 baris |

**`render-defects.js` melaporkan 5 dari 5 BERSIH** (lipatan 0 · oklusi 0 ·
terpotong 0).

Alat itu dibangun persis untuk kelas ini (F76-B4, dikalibrasi pada 19 artefak,
menyala tepat pada 3 yang mata tandai). Ia tetap melewatkan tiga hal:

1. **goresan dekoratif di atas teks** — cek oklusinya membandingkan kotak elemen
   isi, dan kurva SVG latar bukan elemen isi;
2. **misalignment akibat wrap** — baris metrik yang membungkus tetap "di dalam
   kotaknya", jadi tak ada yang patah menurut definisinya;
3. **kontras label di atas tekstur** — tak ada cek keterbacaan sama sekali.

Ketiganya lahir dari blok `detail` itu sendiri: menuntut lebih banyak isi
menciptakan kelas cacat yang detektor lama tak dirancang untuk melihat.

## 5. Vonis terhadap prediksi dan kriteria gagal

| prediksi | hasil |
|---|---|
| 1. Density RD di atas seluruh kondisi beraturan | **benar** (min RD 0,0774 > maks S 0,0648) |
| 2. ≥3 dari 5 melewati 0,10 | **salah** (2 dari 5) |
| 3. Pola F99 terbalik (median RD > median N) | **benar** (0,0916 > 0,0761) |
| 4. Tidak ada regresi FC5/FC7 | **salah untuk FC5** (median 8/8 → 6/8); FC7 benar |
| 5. G2 akan memburuk | **benar** (0/5 → 4/5) |

| kriteria gagal | status |
|---|---|
| FC-A density median < 0,0648 | tidak terpicu |
| FC-B FC5 median < 6/8 atau FC7 < 4/5 | **tidak terpicu menurut huruf** (tepat 6/8); regresi nyata dilaporkan |
| FC-C persistence < 0,50 pada ≥2 | tidak terpicu (min 0,7875) |
| **FC-D ≥2 dari 5 temuan tinggi G2, atau patah G3** | **TERPICU** — 4/5 temuan tinggi, plus 1 patah G3 |

## 6. Kesimpulan

Blok `detail` **bisa diikuti agent** dan efeknya pada sumbu sasaran tak ambigu
(RD vs RT terpisah penuh). Ia juga mematahkan pola F99. Tetapi ia dibeli dengan
tiga utang, dan dua di antaranya baru:

1. **Utang mekanisme** — G2 0/5 → 4/5. Kontrol berpasangan bersih, jadi
   atribusinya kuat (bandingkan F84 yang mencabut atribusi F79 karena tak
   bereplikasi).
2. **Tabrakan antar-blok** — `detail` menuntut label mikro, `typeScale` tak
   menyediakan ukurannya. Berkas aturan ini belum konsisten dengan dirinya
   sendiri.
3. **Kelas cacat baru yang tak terdeteksi** — goresan di atas teks, misalignment
   wrap, kontras label di atas tekstur. Ketiganya lolos seluruh gerbang.

Dan pita referensi **belum tercapai**: 2 dari 5 melewati 0,10; median RD 0,0916
vs H 0,1429.

## 7. Berikutnya — dalam urutan ini

1. **Perbaiki tabrakan tangga tipe dulu.** Tambahkan langkah di bawah 13px ke
   `typeScale` beserta tracking-nya. Tanpa ini, FC5 akan terus turun setiap kali
   D3 diikuti, dan angkanya menyesatkan.
2. **Blok `mechanism` diperkuat, lalu ulangi.** F79→F84→DETAIL-02 kini tiga kali
   pola yang sama; menguji apakah tuntutan mekanisme yang lebih tegas menahan
   pemakuan adalah uji yang jelas.
3. **Tambal `render-defects.js`** untuk tiga kelas di §4, dikalibrasi pada RD3 dan
   RD4 yang mata sudah tandai.
4. Jalankan `visual-distance.js` dengan RD sebagai grup baru — apakah kenaikan
   density menggeser klaster model pada `edge` (F88), atau RD tetap di klaster
   yang sama.
