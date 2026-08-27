# DETAIL-03 — hasil

Dua koreksi diterapkan sekaligus terhadap aturan RD, lalu digenerasi ulang (RE,
n=5, sonnet, harness identik):

1. **Tangga tipe diperpanjang** — 11px (13/1,15) dan 10px (13/1,15²) ditambahkan,
   menutup tabrakan F112. Keduanya juga teramati di referensi (watershed 10 & 11,
   alethia 10).
2. **Blok `mechanism` ditulis ulang** — isinya **tidak berubah sepatah kata**;
   yang berubah bentuknya, dari prinsip abstrak jadi cacat konkret bernama +
   uji-sendiri, meniru bentuk D1 yang berhasil (F110).

Keduanya jatuh pada gerbang berbeda (FC5 vs G2), jadi atribusinya tetap dapat
dipisahkan meski dua hal berubah bersamaan.

Penjaga berkas: **BERSIH**. Potret diambil setelah seluruh penulisan persiapan
selesai — memperbaiki penanda palsu DETAIL-02 §1.

## 1. Tabrakan tangga tipe tertutup, dan sebuah cacat instrumen tersingkap

**Kelima RE memakai persis himpunan yang dideklarasikan {10, 11, 13, 17, 26, 52}.**
Ukuran liar: RD 3 dari 5 → **RE 0 dari 5**. F112 tertutup.

Tetapi cek `rasio skala` lalu gagal 5 dari 5 (terukur 1,125 vs aturan 1,15) —
dan itu **artefak instrumen, bukan regresi desain**:

`scaleFit` di `design-rules.js` menambatkan tangga pada ukuran **terkecil yang
terukur**, bukan pada basis yang dideklarasikan berkas aturan. Menambahkan satu
ukuran kecil menambatkan ulang seluruh tangga:

| ukuran | dari basis 13 | dari basis 10 |
|---|---|---|
| 10 | 9,83 (1,7%) | 10,00 (0,0%) |
| **11** | **11,30 (2,8%)** | **11,50 (4,5%)** ✗ |
| 13 | 13,00 (0,0%) | 13,22 (1,7%) |
| 17 | 17,19 (1,1%) | 17,49 (2,9%) |
| 26 | 26,15 (0,6%) | 26,60 (2,3%) |
| 52 | 52,59 (1,1%) | 53,50 (2,9%) |

Ditambatkan di 13 keenamnya duduk pada tangga 1,15 dalam 2,8%. Ditambatkan di 10,
11px meleset 4,5% (di atas toleransi 4%), fit 1,15 turun ke 0,833, seri dengan
1,125, dan tie-break residual memilih 1,125.

`rules-compliance.js` diperbaiki: untuk **kepatuhan**, pertanyaannya bukan "rasio
apa yang paling pas" melainkan "apakah setiap ukuran duduk pada tangga yang
dideklarasikan", jadi fit dihitung ulang ditambatkan pada `R.typeScale.base`.
**Netral surut, diverifikasi:** RT tetap 8·8·7·7·8 persis seperti sebelum patch.

FC5 setelah koreksi: **RT median 8/8 → RD 6/8 → RE 7/8.**

## 2. Bentuk aturan mengalahkan isi aturan

`measure/g2.json`:

| kondisi | temuan TINGGI G2 |
|---|---|
| RT — `mechanism` bentuk lama | 0 dari 5 |
| RD — `mechanism` bentuk lama + blok `detail` | **4 dari 5** |
| RE — `mechanism` bentuk D1 + blok `detail` | **1 dari 5** |

RE1, RE3, RE4 memusatkan dengan mekanisme yang dihitung; RE5 campuran (SEDANG);
hanya RE2 memaku (30px).

**Isi aturannya tidak berubah sepatah kata.** Versi lama sudah melarang persis
apa yang dilanggar 4 dari 5: *"pemusatan vertikal dihitung (flex), tidak pernah
dipaku dengan margin-top"*. Yang ditambahkan hanya cacat konkret bernama
("empat dari lima halaman batch sebelumnya menulis `padding-top: 30px`… ini yang
TIDAK boleh dilakukan") dan uji-sendiri.

Ini menguatkan pola yang F110 catat pada D1: **aturan yang menyebut kegagalan
konkret dipatuhi; aturan yang menyatakan prinsip abstrak diabaikan.** Sekarang
ada dua instans, dan yang kedua terkontrol — isi identik, bentuk berbeda.

## 3. Sumbu sasaran naik lagi

`measure/detail-density.json`

| kondisi | rentang | median | ≥ 0,10 |
|---|---|---|---|
| RT | 0,0519 – 0,0657 | 0,0607 | 0 dari 5 |
| RD | 0,0774 – 0,1246 | 0,0916 | 2 dari 5 |
| **RE** | **0,0644 – 0,1292** | **0,1106** | **3 dari 5** |
| H | 0,1191 – 0,2452 | 0,1429 | 3 dari 3 |

Median RE mendekati pita referensi tetapi belum masuk (0,1106 vs H min 0,1191).
Sebarannya melebar: RE1 0,0644 di bawah seluruh RD.

## 4. Dan artefaknya justru lebih rusak

| gerbang | RT | RD | RE |
|---|---|---|---|
| **G3 patah sweep** (70 keadaan) | 0 dari 5 | 1 dari 5 | **0 dari 5** |
| `render-defects` bercacat | 0 dari 5 | 2 dari 5 | **5 dari 5** |
| `text-legibility` bercacat | 0 dari 5 | 2 dari 5 | **3 dari 5** |

> **KOREKSI.** Versi pertama tabel ini melaporkan "G3 patah 1/5 → 4/5". Itu
> salah. `g3-robustness.js` **menggabungkan** entri render-defects ke dalam array
> `failures` yang sama dengan patah sweep, dan baris konsolnya menyebut keduanya
> "patah". Dipisah per `kind`: RE punya **0 patah sweep**; keempat "kegagalan"-nya
> berjenis `oklusi`/`lipatan` — cacat render yang sudah dihitung di baris
> berikutnya. Saya menghitungnya dua kali. Ketahanan sweep RE justru **membaik**
> (RD4 satu-satunya patah sweep sejati di kedua batch: 30 patah, `desc`@1024).

**Kenaikan cacat bukan sekadar alat yang jadi lebih tajam.** `oklusi` dan
`lipatan` adalah cek **lama** sejak F76-B4, bukan bagian dari tambalan sesi ini.
RE1 punya 3 oklusi, RE2 dan RE5 punya teks jatuh di bawah lipatan — semuanya
lewat cek yang sudah ada. Hanya `raggedRow` (RE3, RE4) dan seluruh
`text-legibility` yang berasal dari alat baru.

Mata memeriksa dan sepakat:

- **RE5** — label petak 10px ("PETAK A-04 · −6.4 tCO₂E/HA", "PETAK D-22")
  abu-gelap di atas panel gelap; kontras terukur **1,34:1**, di bawah ambang
  "sulit dibaca siapa pun" (3:1), apalagi WCAG. Baris legenda "SAWIT · KOPI ·
  NAUNGAN" terpotong lipatan.
- **RE1** — "−3,8 tCO₂e/ha / TERVERIFIKASI" duduk tepat di atas penanda bidik;
  98–100% titik sampel tertutup `rect`/`circle`.
- **RE3** — label plot tertutup, dan baris metrik membungkus 3+2.

## 5. Sebabnya: tabrakan kedua, yang tidak muncul di gerbang mana pun

D1 menuntut **bidang besar bertekstur**. D3 menuntut **label mikro**. Tangga tipe
lama, dengan lantai 13px, membatasi seberapa kecil label itu bisa jadi — dan
karenanya **secara tak sengaja membatasi kerusakannya**.

Menutup tabrakan F112 membuang batas itu. Agent lalu menempatkan teks 10px di
atas panel gelap bertekstur, yang persis titik potong D1 × D3.

**Memperbaiki kontradiksi internal berkas aturan membuat artefaknya lebih buruk,
karena kontradiksi itu sedang mengerjakan pekerjaan pengaman.** Tabrakan pertama
terlihat sebagai angka FC5 turun; tabrakan kedua tidak terlihat di gerbang mana
pun sampai detektor keterbacaan dibangun — ia muncul sebagai teks yang tak
terbaca.

D3 kekurangan satu klausul: **di mana label mikro boleh duduk.** alethia
melakukannya — labelnya berdiri di atas pelat gelap, bukan langsung di atas
render bertekstur.

## 6. Detektor yang dibangun untuk ini, dan kalibrasinya

`tools/text-legibility.js` (baru) dan `raggedRow` di `render-defects.js` (baru)
menambal tiga kelas F113. Kalibrasi terhadap 10 artefak yang sudah dinilai mata:

| | RT1–RT5 (mata: bersih) | RD1, RD2 (bersih) | RD3 | RD4 | RD5 |
|---|---|---|---|---|---|
| goresan melintas | 0 | 0 | **1** | 0 | 0 |
| latar berkerut | 0 | 0 | 0 | **2** | 0 |
| baris compang | 0 | 0 | **1** | 0 | **1** |

**Cocok dengan mata pada 10 dari 10.** Dua cacat instrumen tertangkap saat
kalibrasi dan dicatat di kepala berkasnya:

1. v1 `text-legibility` memberi RT 7–13 temuan (mata: bersih) karena piksel
   antialias jauh dari warna teks masuk kelas "latar". v2 menandai glif relatif
   terhadap jarak latar-ke-teks halaman itu sendiri lalu **mendilatasi mask 3px**.
2. `raggedRow` v1 menuduh isi `<svg>` — sebuah `<g>` berisi 13 `<rect>` selalu
   terbaca "membungkus". Isi `<svg>` dikecualikan.

Ambang `bgIntrusion` 0,40 **PROVISIONAL, n=1 di sisi positif**: satu-satunya
instans "goresan tipis melintasi teks" adalah RD3 (0,5922) dan artefak
mata-bersih tertinggi RD1 (0,2203). Jaraknya 2,7× dan ambangnya dipasang di
tengah — ia menandai satu titik yang sudah diketahui, bukan bukti generalisasi.

## 7. Vonis

| | |
|---|---|
| Tangga tipe diperpanjang | **berhasil** — ukuran liar 3/5 → 0/5 |
| `mechanism` bentuk D1 | **berhasil** — G2 tinggi 4/5 → 1/5 |
| Density | **naik** — median 0,0916 → 0,1106; 2/5 → 3/5 melewati 0,10 |
| FC5 | **pulih sebagian** — 6/8 → 7/8 (RT 8/8) |
| G3 patah sweep | **membaik** — 1/5 → 0/5 |
| defects · keterbacaan | **memburuk tajam** — 2/5 → 5/5 · 2/5 → 3/5 |

Kedua intervensi mengenai sasarannya. Halamannya tetap lebih rusak, karena
keduanya membuka jalan bagi tabrakan yang belum tertangani.

## 8. Berikutnya

1. **Tambahkan klausul tempat ke D3**: label mikro duduk di atas bidang rata atau
   pelat sendiri, tidak pernah langsung di atas bidang bertekstur D1. Ini
   satu-satunya perubahan yang jelas ditunjuk data.
2. **Pisahkan pelaporan `g3-robustness.js`.** Ia menggabungkan patah sweep dan
   cacat render ke dalam satu array `failures` dan menyebut keduanya "patah" di
   konsol. Itu menyebabkan salah-lapor di versi pertama results ini. Dua kelas
   kegagalan yang berbeda jenis tidak boleh berbagi penyebut — alasan yang sama
   dengan FC5/FC6/FC7 dipisah (F43).
3. Kalibrasi ulang `bgIntrusion` begitu instans kedua muncul.
4. Jalankan `visual-distance.js` dengan RD dan RE sebagai grup baru — apakah
   kenaikan density menggeser klaster model pada `edge` (F88).
