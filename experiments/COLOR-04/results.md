# COLOR-04 — hasil

Protokol, kebijakan jenis→ambang, dan prediksi R1–R5 dikunci di `protocol.md`
sebelum deriver ditulis. Semua angka menyebut berkas + kunci JSON-nya dan tampil
bersama lantai deraunya.

## Vonis satu kalimat

Graph adjacency **bisa** diturunkan dari DOM secara mekanis, dan peringkat F244
bertahan di atasnya — tetapi penurunan itu **bukan pengganti** kurasi tangan
melainkan pengoreksinya: ia menemukan bahwa 18 dari 56 pasangan mengikat yang
saya tulis tangan **tidak dituntut standar mana pun**, dan bahwa satu vonis
COLOR-03 lahir dari ambang yang salah ditetapkan.

## Reproduksi

```sh
node    experiments/COLOR-04/derive-graph.js
python3 experiments/COLOR-04/analyze-graph.py
```

Specimen `experiments/COLOR-03/specimen.html` **tidak disunting dan tidak
disalin**; paletnya ditimpa saat render lewat injeksi `<style>`, sehingga
geometri lengan identitas dan keempat lengan nyata identik menurut konstruksi
(`graph-receipt.json` → `specimen_untouched`).

## Lantai derau

| lantai | nilai | sumber |
|---|---|---|
| tangkapan | **0** — dua render berturut-turut identik byte pada keempat lengan | `graph-receipt.json` → `noise_floors.capture` |
| kuantisasi | per pasangan per lengan, dari perturbasi ±1 byte pada kedua warna (27×27) | `K2_audit.pairs[].arms.*.quantization_floor` |
| matematika warna | deterministik; nol sampling | diimpor dari COLOR-01 |
| **resolusi dinyatakan di muka** | selisih ≤ 1 pasangan bukan selisih | diwarisi COLOR-03 |

Sensus, bukan sampel: tidak ada distribusi sampling, jadi CI sampling tidak
berlaku dan sengaja tidak dilaporkan.

## Instrumen

Lengan identitas memberi tiap peran satu warna sentinel dari `sha256(peran +
'#' + salt)`, **diverifikasi bebas alias** (tidak ada campuran dua sentinel pada
rasio 1/255 mana pun yang sama dengan sentinel ketiga) — lulus pada salt 0.

Silang-periksa warna glif: **60 dari 61** situs teks menghasilkan warna glif yang
sama persis dengan warna yang dideklarasikan `computed style`. Satu-satunya yang
berbeda adalah teks di balik scrim, yang memang tertutup lapisan beralpha — yaitu
persis kasus yang cadangan itu ada untuk menanganinya.

## K1 — celah cakupan

Sumber: `graph-receipt.json` → `K1_coverage`.

| | jumlah |
|---|---:|
| elemen dipertimbangkan | 197 |
| situs adjacency | 140 |
| **pasangan label unik yang diturunkan** | **80** |
| di antaranya **mengikat** menurut kebijakan berdasar standar | **35** |
| di antaranya diagnostic (containment/sibling/dekorasi) | 45 |
| pasangan mengikat tulisan tangan COLOR-03 | 56 |

Tiga arah selisihnya, dan ketiganya berlawanan dengan dugaan saya:

1. **Hanya 3 pasangan mengikat yang graph tulisan tangan saya tidak pernah
   lihat** — `text-primary` di atas latar plot (3 situs), `text-secondary` di
   atas baris terpilih (2 situs), dan teks di balik scrim. **R1 meleset**, dan
   itu koreksi terhadap alasan COLOR-04 dijalankan: kurasi tangan saya tidak
   seburuk dugaan saya dalam hal *cakupan*.
2. **18 dari 56 pasangan mengikat tulisan tangan ternyata tidak dituntut standar
   mana pun** — seluruh `*_vs_surface` bidang-lawan-bidang, seluruh
   `lightness_separation` antar permukaan, stripe status lawan bidang tint-nya,
   indikator tab, alur progress. Itu bukan cakupan yang kurang; itu **kalibrasi
   yang salah**: saya menuntut kontras di tempat yang tidak menuntutnya.
3. **9 pasangan mengikat tulisan tangan tidak punya padanan turunan sama
   sekali** — tiga pemisahan seri (jarak antar dua penanda, bukan adjacency
   spasial), tiga stripe status lawan kartu, dan `link` lawan `text-primary`
   (dua warna teks dalam satu aliran, juga bukan adjacency spasial). Ini titik
   buta aturan penurunan, dan **tidak ditambal** — `protocol.md` kriteria
   berhenti 3 melarangnya.

Kelas graph turunan terhadap berkas aturan COLOR-03, dihitung bukan diasumsikan:
`optimized_target` 15 · `named_weaker` 0 · **`holdout` 20**.

## K2 — audit graph penuh atas keempat lengan

Sumber: `graph-receipt.json` → `K2_audit.summary`.

| | A0 | A1 | **B** | **C** |
|---|---:|---:|---:|---:|
| gagal / 35 mengikat | 10 | **14** | 6 | **3** |
| gagal / 20 holdout | **1** | 6 | 3 | 3 |
| vonis di dalam lantai kuantisasi | 6 | 2 | 2 | 2 |

**R2 terkonfirmasi:** pada graph yang saya tidak kurasi, B gagal **8 lebih
sedikit** daripada A1 (6 lawan 14) — jauh di atas ambang prediksi 2. Peringkat
F244 "tata bahasa mengalahkan derivasi sRGB enam token" **bertahan** ketika
himpunan pasangannya bukan pilihan tangan saya. Klausul nol yang menuntut F244
dinyatakan artefak pemilihan pasangan **tidak** terpicu.

### Dua pasangan yang standar sebenarnya kecualikan

Kebijakan yang saya kunci menyatakan `text` mengikat **tanpa syarat**. Itu
melewatkan dua carve-out WCAG yang nyata: kontrol **nonaktif** (1.4.3) dan konten
**inert** di balik scrim modal. Dua pasangan turunan jatuh ke situ
(`text-disabled` di atas `action-disabled`, dan teks di balik scrim). Keduanya
gagal di hampir semua lengan, jadi **tidak menggeser satu pun perbandingan**.
Kebijakan itu **tidak diubah** — ia dikunci sebelum hasil — dan angkanya
dilaporkan dua kali:

| | A0 | A1 | B | C |
|---|---:|---:|---:|---:|
| apa adanya (dari 35) | 10 | 14 | 6 | 3 |
| setelah dua pengecualian standar disisihkan (dari 33) | 9 | 12 | **4** | **1** |

### Holdout A0 = 1/20, dan itu bukan kabar baik

A0 gagal **9 dari 15** pasangan yang berkas aturan justru sasar, dan nyaris tidak
gagal di holdout. Sebabnya struktural: A0 memetakan 37 peran ke 6 warna, jadi
`table-header`, `row-zebra`, `row-selected`, `code-surface`, dan `surface`
semuanya **warna yang sama**, dan `text-primary` di atas kelimanya adalah satu
pasangan yang sama, yang lulus 13,43:1.

> **Graph yang diturunkan dari DOM memberi hadiah pada peleburan peran.**
> Melebur dua peran tidak menciptakan masalah adjacency — ia menghapus
> adjacency-nya. Karena itu angka holdout **wajib** dibaca berdampingan dengan
> kapasitas (F243: A0 punya 6 warna untuk 37 peran, 12 tabrakan pada pasangan
> yang wajib berbeda), dan sendirian ia menyesatkan.

Graph tulisan tangan COLOR-03 menghukum A0 keras (holdout 8/17) justru karena ia
memuat banyak pasangan bidang-lawan-bidang — pasangan yang, seperti K1 tunjukkan,
tidak dituntut standar. Kedua graph mengukur hal yang berbeda; tidak satu pun
salah, dan itu harus dikatakan alih-alih memilih salah satunya.

## K3 — berapa warna yang halaman ini tuntut

Sumber: `graph-receipt.json` → `K3_feasibility`. Ini **bukti, bukan pencarian**:
kontras WCAG hanya bergantung pada luminans relatif, jadi himpunan warna yang
memenuhi ambang terhadap seluruh tetangga nyata sebuah peran dapat dihitung
tertutup, dan bila kosong maka **tidak ada warna di seluruh sRGB** yang memenuhi —
bukan hanya tidak ada di ramp keluarganya.

| peran | tetangga nyata | himpunan layak kosong? |
|---|---:|---|
| `text-on-action` | 4 | **A1 dan B: KOSONG** · A0 dan C: tidak |
| seluruh peran lain | 1–11 | tidak, di keempat lengan |

**R3 meleset.** Saya memprediksi `text-on-action` kosong **di C**. Ia kosong di
A1 dan B, tetapi di C perbaikan COLOR-03 justru **membubarkan** kemustahilan itu:
menggeser `action-rest` lebih gelap melebarkan pita layak menjadi Y ≥ 0,824246,
dan warna C (Y = 0,958043) ada di dalamnya.

Untuk A1 dan B pernyataannya tetap kuat dan berlaku: dengan warna tetangga yang
lengan itu sendiri pilih, **tidak ada satu warna pun yang bisa melayani label
tombol di ketiga state sekaligus** — batas atas partisi greedy 2, artinya halaman
menuntut sekurangnya dua warna berbeda untuk peran itu. Pernyataan ini bersyarat
pada warna tetangga lengan tersebut; membebaskan tetangganya adalah pertanyaan
lain dan tidak dijawab di sini.

**Silang-periksa internal yang lulus:** "warna sebuah peran berada di luar
himpunan layaknya" setara persis dengan "sekurangnya satu pasangan mengikat peran
itu gagal" di keempat lengan. Dua perhitungan yang jalurnya berbeda sepakat.

### Konsekuensi rancangan yang jatuh langsung dari perhitungan

Di B dan C, batas atas pita layak `text-secondary` adalah Y ≤ 0,080172 — **sama
persis** dengan batas atas `text-primary`. Halaman sebagaimana dibangun tidak
menyisakan ruang untuk teks sekunder yang lebih terang daripada teks primer sama
sekali; itulah sebabnya `text-secondary` di atas kepala tabel gagal (3,6515
terhadap 4,5). Ini bukan opini rancangan, ini aritmetika dari tetangga yang
halaman itu sendiri punya.

## Koreksi terhadap F244

Inisial chip avatar dirender **22 px, bobot 700**. Menurut WCAG 1.4.3 itu **teks
besar**, dan ambangnya **3:1**, bukan 4,5:1. Graph tulisan tangan COLOR-03
menetapkan 4,5 pada pasangan itu dengan tangan.

| | A0 | A1 | B | C | ambang |
|---|---:|---:|---:|---:|---:|
| `text-on-action` di atas chip avatar | 3,2033 | 3,2033 | 4,8290 | 3,8508 | **3,0** (teks besar) |

Di bawah ambang yang standar itu sendiri tuntut, **keempat lengan lulus**,
termasuk C. Karena itu:

- **Q4 COLOR-03 "terkonfirmasi" tidak bertahan.** Vonis "C gagal di chip avatar"
  lahir dari ambang yang salah ditetapkan tangan, bukan dari warnanya.
- **Mekanismenya tetap berdiri dan tetap terukur**: perbaikan membalik
  `text-on-action` dari gelap ke terang dan memang membuang margin di sana —
  B 4,8290 → C 3,8508, selisih yang jauh melewati lantai kuantisasi (0,0976 dan
  0,0830). Yang berubah hanya apakah margin yang tersisa cukup. Ia cukup.
- Kalimat F244 "memperbaiki peran di dalam daftar tetangganya dapat
  memperburuknya di luar daftar itu" **tetap benar sebagai arah**, tetapi contoh
  yang saya pakai untuk membuktikannya **tidak lagi berupa kegagalan**. Itu
  melemahkan bukti sublemma Q4, dan pelemahan itu dicatat di sini.

Ini persis yang penurunan mekanis ada untuk melakukannya: ambang dihitung dari
ukuran dan bobot yang ada di DOM, bukan dari penetapan tangan saya.

## R4 — dua penurunan, dan kejutannya

| | jumlah |
|---|---:|
| pasangan dari DOM (tanpa komposit) | 67 |
| pasangan dari piksel | 64 |
| hanya DOM | 10 — **di antaranya jenis `text`: 0** |
| **hanya piksel** | **7** |

**R4 meleset**, dan kedua paruhnya menarik. Saya menduga antialias akan menyembunyikan
pasangan teks dari penurunan piksel. **Nol** pasangan teks yang hanya ditemukan
DOM: inti glif memang bersentuhan dengan piksel latar yang eksak.

Yang hanya ditemukan piksel, dan bukan kebetulan:

```
success-solid | surface     warning-solid | surface     danger-solid | surface
canvas | row-zebra          canvas | table-header       canvas | row-selected
border-subtle | canvas
```

Tiga yang pertama adalah **stripe status lawan kartu** — persis pasangan yang
COLOR-03 temukan dengan tangan dan yang aturan DOM saya secara struktural tidak
bisa lihat: sebuah kotak yang rata dengan tepi induknya bersebelahan secara
visual dengan **kakek**-nya, sementara aturan containment saya hanya
menghubungkannya ke induk terdekat yang mengecat.

Jadi penurunan piksel bukan pemeriksa yang lebih lemah. Ia menangkap adjacency
yang penurunan DOM tidak bisa tangkap. Keduanya bersama masih melewatkan dua
kelas: **dua warna teks dalam satu aliran** (`link` lawan `text-primary`, G183)
dan **dua penanda yang harus saling berbeda** (seri data). Keduanya memang bukan
adjacency spasial, dan keduanya dilaporkan sebagai **batas instrumen**, tidak
ditambal.

## R5

Laju kegagalan pada graph turunan lawan pada 56 pasangan tulisan tangan COLOR-03:

| | A0 | A1 | B | C |
|---|---:|---:|---:|---:|
| tulisan tangan COLOR-03 | 50,0 % | 37,5 % | 12,5 % | 8,9 % |
| turunan COLOR-04 | 28,6 % | 40,0 % | 17,1 % | 8,6 % |

**R5 meleset**: naik hanya untuk A1 dan B; untuk A0 turun drastis (efek peleburan
peran di atas) dan untuk C praktis sama.

## Status prediksi terpraregistrasi

| id | prediksi | hasil | status |
|---|---|---|---|
| R1 | ≥ 10 pasangan mengikat luput dari graph tulisan tangan | 3 | **MELESET** |
| R2 | B gagal ≥ 2 lebih sedikit daripada A1 pada graph turunan | 6 lawan 14 | **terkonfirmasi** |
| R3 | `text-on-action` berhimpunan layak kosong di C; 1–4 peran kosong di C | 0 kosong di C (kosong di A1 dan B) | **MELESET** |
| R4 | DOM temukan ≥ 10 pasangan teks yang piksel lewatkan **dan** piksel temukan ≥ 1 yang DOM lewatkan | 0 dan 7 | **MELESET** (paruh kedua benar) |
| R5 | laju kegagalan naik untuk setiap lengan | naik untuk 2 dari 4 | **MELESET** |

Satu dari lima terkonfirmasi. Yang terkonfirmasi adalah satu-satunya yang menguji
temuan sebelumnya di lapangan yang tidak saya kurasi — dan temuan itu bertahan.

## Penyimpangan protokol yang wajib dilaporkan

`protocol.md` kriteria berhenti 5 menetapkan **maksimum 5 iterasi perbaikan bug**
pada deriver/penganalisis. Saya memakai **7**:

| # | apa | kapan |
|---|---|---|
| 1 | konstruksi sentinel linear gagal **menurut konstruksi** (tiga koordinat linear ⇒ sentinel kolinear ⇒ campuran dua sentinel mendarat di sentinel ketiga); diganti konstruksi berbasis sha256 | sebelum satu angka hasil |
| 2 | kotak sampel teks wajib dipotong nenek moyang ber-`overflow:hidden`; tanpa itu label badge yang membungkus dua baris membawa piksel kartu di belakangnya | sebelum satu angka hasil |
| 3 | warna glif diambil dari warna deklaratif bila memang tercat; pencampuran teks di browser ternyata **bukan** kombinasi konveks sRGB, jadi sebagian piksel antialias mendarat di luar segmen glif–latar | sebelum satu angka hasil |
| 4 | keempat "lengan nyata" ternyata semuanya merender arm C | sebelum satu angka hasil |
| 5 | token beralpha tidak punya warna tercat sendiri → masuk `unresolved`, bukan menghentikan analisis | analisis |
| 6 | pencocokan K1 tidak menormalkan label komposit COLOR-03 (`*-composite`) | analisis |
| 7 | K3 memakai ambang paling ketat untuk seluruh himpunan tetangga, padahal tiap tetangga punya ambangnya sendiri — **itu melaporkan kemustahilan palsu untuk lengan C** | analisis |

Perbaikan 7 adalah yang paling penting untuk diketahui pembaca: sebelum ia
diperbaiki, laporan ini akan berbunyi "`text-on-action` mustahil di C", dan itu
salah. Anggaran 5 iterasi diambil dari eksperimen sebelumnya yang instrumennya
membaca berkas terkunci; menurunkan graph dari DOM hidup punya jauh lebih banyak
mode kegagalan, dan anggaran itu ditetapkan tanpa memperhitungkannya.

## Batas klaim

- **Taste, mutu, dan "expert" TIDAK diuji.** Yang diukur kebenaran adjacency yang
  dapat dihitung.
- Graph ini **lengkap terhadap aturan penurunan yang dideklarasikan**, bukan
  lengkap secara mutlak. Titik butanya diketahui dan dilaporkan di atas.
- Kebijakan jenis→ambang adalah **pemetaan lingkup WCAG ke DOM**, dan pemetaan
  itu pilihan saya, bukan standar itu sendiri. Ia terbukti melewatkan dua
  carve-out.
- Tiga situs teks tidak terselesaikan (tanda ✓ ! × pada badge: satu karakter,
  kurang dari 24 piksel eksak). Pasangan warnanya tetap tertangkap lewat label
  di sebelahnya, jadi tidak ada adjacency yang hilang — tetapi batas itu nyata.
- Satu specimen, satu tema, satu viewport 1440×900, `deviceScaleFactor` 1.
- Tidak ada lengan baru dibuat dan tidak ada palet diubah.
- **`vet.js` tidak dijalankan**; specimen bukan artefak hero.
- Komposisi tetap **tanpa gerbang**.

## Yang seharusnya dikerjakan berikutnya

1. **Titik buta yang sekarang diketahui namanya** layak jadi aturan penurunan di
   protokol berikutnya, bukan tambalan di sini: kotak yang rata dengan tepi
   induknya (stripe status), dua warna teks dalam satu aliran (G183), dan dua
   penanda yang harus saling berbeda (seri). Ketiganya ditemukan oleh dua metode
   yang berbeda, jadi ketiganya bisa dinyatakan sebagai aturan, bukan sebagai
   kasus khusus.
2. **Lengan yang membaca graph turunan** adalah langkah berikutnya yang wajar,
   dan holdout-nya **wajib halaman lain** — bukan halaman yang graph-nya
   diturunkan. Tanpa itu, kelulusannya tautologis.
3. Tidak ada satu pun hasil di sini yang mendekati "apakah halaman ini bagus".
   Untuk itu satu-satunya jalan tetap JUDGE-02.
