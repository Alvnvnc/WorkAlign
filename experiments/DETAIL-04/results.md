# DETAIL-04 — klausul TEMPAT untuk D3

Satu variabel: D3 mendapat klausul **di mana** label mikro boleh duduk (di atas
pelatnya sendiri atau bidang rata, tidak pernah langsung di atas bidang
bertekstur D1), ditulis dalam bentuk D1 — cacat konkret bernama + uji-sendiri.
Blok lain tidak disentuh. RF, n=5, sonnet.

Penjaga berkas: **BERSIH**.

## 1. Klausul tempat bekerja, dan lebih luas dari yang diminta

| | RE | RF |
|---|---|---|
| `render-defects` bercacat | **5 dari 5** | **0 dari 5** |
| `text-legibility` bercacat | 3 dari 5 | 2 dari 5 |
| — di antaranya **sulit dibaca** (<3:1) | **10 elemen** | **0 elemen** |
| G2 temuan tinggi | 1 dari 5 | **0 dari 5** |
| FC5 median | 7/8 | **8/8** |

Kelas cacat yang membuat DETAIL-03 gagal hilang seluruhnya: nol oklusi, nol teks
di bawah lipatan, nol baris compang, nol teks tak terbaca. Yang tersisa tiga
`latar berkerut` ringan (bgStd 6,4–9,8 pada RF1 dan RF4) — jauh di bawah RE5
(18,68) dan tak satu pun berpasangan dengan kontras rendah.

G2 dan FC5 juga pulih penuh ke tingkat RT, padahal keduanya bukan sasaran
perubahan ini.

## 2. Dan sumbu sasarannya turun

| kondisi | rentang density | median | ≥ 0,10 |
|---|---|---|---|
| RT | 0,0519 – 0,0657 | 0,0607 | 0 dari 5 |
| RD | 0,0774 – 0,1246 | 0,0916 | 2 dari 5 |
| **RE** | 0,0644 – 0,1292 | **0,1106** | **3 dari 5** |
| **RF** | 0,0663 – 0,1140 | **0,0833** | **1 dari 5** |
| H | 0,1191 – 0,2452 | 0,1429 | 3 dari 3 |

Menuntut label mikro berdiri di atas pelatnya sendiri berarti lebih sedikit label
yang muat, dan pelat rata menggantikan sebagian bidang bertekstur. Kepadatan
detail terlihat turun 25%.

## 3. Kelas cacat yang berulang tiga kali

RF3 dan RF4 masing-masing 31 patah sweep, seluruhnya `docOverflow: true` pada
lebar **1024** dan tidak bergantung pada teks yang disapukan. Penyebabnya sama
persis dengan RD4 (30 patah): **panel ilustrasi kanan berlebar tetap yang tidak
muat di 1024**.

Tiga instans di tiga batch berbeda. Blok `composition` seluruhnya dinyatakan
dalam pangsa viewport 1440 dan tak satu klausul pun mengatakan panel harus tetap
muat di lebar lain. Ini gap aturan, bukan variasi antar-run.

| | RT | RD | RE | RF |
|---|---|---|---|---|
| patah sweep | 0/5 | 1/5 | 0/5 | 2/5 |

## 4. Empat kondisi, dan polanya

| | RT | RD | RE | RF |
|---|---|---|---|---|
| density median | 0,0607 | 0,0916 | **0,1106** | 0,0833 |
| ≥ 0,10 | 0/5 | 2/5 | **3/5** | 1/5 |
| FC5 median | **8/8** | 6/8 | 7/8 | **8/8** |
| G2 tinggi | **0/5** | 4/5 | 1/5 | **0/5** |
| patah sweep | **0/5** | 1/5 | **0/5** | 2/5 |
| `render-defects` | **0/5** | 2/5 | 5/5 | **0/5** |
| keterbacaan: sulit dibaca | **0** | 0 | 10 | **0** |

Tiga putaran, tiga perbaikan yang semuanya mengenai sasarannya, dan **belum satu
kondisi pun mencapai kepadatan tinggi bersamaan dengan gerbang bersih**:

- RD menaikkan density, membayar dengan mekanisme (G2 4/5).
- RE memperbaiki mekanisme dan menaikkan density lagi, membayar dengan
  keterbacaan dan cacat render (5/5).
- RF membersihkan keduanya, membayar dengan density (turun 25%) dan ketahanan
  viewport (2/5).

Setiap perbaikan memindahkan kegagalan, bukan menghapusnya. Yang tetap konstan:
**tak satu kondisi pun masuk pita referensi** (H 0,1191–0,2452; terbaik RE 3/5
melewati 0,10, RF 1/5).

## 5. Yang perlu dikerjakan berikutnya, berurutan

1. **Klausul lebar untuk panel** — satu-satunya cacat yang sudah tiga kali muncul
   dengan sebab identik, dan satu-satunya yang jelas gap aturan. Blok
   `composition` harus menyatakan panel tetap muat di bawah 1440.
2. **Baru setelah itu**, kejar density lagi. Menaikkannya sebelum panel dan
   keterbacaan stabil hanya akan memindahkan kegagalan untuk keempat kalinya.
3. Density RF (0,0833) turun dari RE tanpa perubahan pada blok yang mengatur
   jumlah detail — perlu diperiksa apakah itu konsekuensi mekanis klausul tempat
   (pelat rata menggantikan tekstur) atau variasi antar-batch. n=5 tidak cukup
   memisahkannya.
