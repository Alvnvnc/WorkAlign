# COLOR-03 — sejauh mana kebenaran sebuah peran menjangkau?

## Status

Dikunci 10 Agustus 2026, **sebelum** berkas spec, specimen, generator, dan
auditor COLOR-03 ditulis, dan sebelum satu pun warna hasilnya diketahui.
COLOR-01 dan COLOR-02 dipertahankan utuh; eksperimen ini tidak menyunting
berkas, gerbang, ambang, atau instrumen milik keduanya
(`ATURAN-HARNESS.md` §3.2).

Latar: F243 / `experiments/COLOR-02/results.md`. Jurnal: `halusinasi/79.md`.

## Pertanyaan

COLOR-02 mengukur bahwa perbaikan tata bahasa warna terkonsentrasi pada pasangan
yang berkas aturannya sendiri pasok (`optimized_target` gagal 6 → 0) sementara
pada pasangan holdout ia setara derivasi sRGB enam token (7 → 5 → 5). COLOR-03
menguji penjelasan paling sederhana untuk bentuk itu:

> **Hipotesis jangkauan.** Kebenaran sebuah peran menjangkau persis sejauh
> daftar tetangga yang dideklarasikan untuknya di berkas aturan, dan tidak
> selangkah pun lebih jauh. Memperbaiki aturan memindahkan batas jangkauan; ia
> tidak melebarkannya.

Klaim mutu/taste/expert **tidak diuji di sini dan dilarang disimpulkan dari
sini** (`ATURAN-HARNESS.md` §4).

## Urutan yang tidak boleh dibalik

Dua pasangan yang COLOR-02 gagalkan (`text-on-action` lawan state yang bukan
rest, `focus` lawan komponen yang dilingkarinya) akan **dipromosikan** menjadi
sasaran generator di COLOR-03. Memindahkan pasangan dari holdout ke sasaran
menaikkan angka lulus **tanpa menaikkan bukti**. Karena itu:

1. holdout **segar** dideklarasikan dan dikunci lebih dulu, di komponen yang
   COLOR-02 tidak punya;
2. baru setelah itu aturan diperbaiki;
3. dan pasangan yang dipromosikan dilaporkan di **kelompoknya sendiri**, dengan
   pernyataan tercetak bahwa kelulusan di sana **bukan bukti**.

Kalau urutan ini terbalik, hasilnya tidak sah.

## Empat lengan, satu specimen

DOM, layout, teks, ukuran, dan seluruh geometri **identik** di keempat lengan.
Yang berbeda hanya berkas CSS token.

| lengan | isi | berkas aturan |
|---|---|---|
| **A0** | peran dipetakan ke 6 token COLOR-01 `mineral-1` v3, tanpa derivasi | `arm-a-spec.json → a0_mapping` |
| **A1** | 6 token + derivasi state/surface dengan campur putih/hitam di sRGB | `arm-a-spec.json → a1_recipe` |
| **B** | tata bahasa COLOR-02 apa adanya, diperluas ke peran komponen baru dengan mekanisme yang sama, **tanpa perbaikan** | `ramp-spec.json` + `role-spec-v1.json` |
| **C** | sama seperti B, **plus** dua perbaikan `contrast_against_all` | `ramp-spec.json` + `role-spec-v2.json` |

**Penjaga yang gagal keras:** untuk 26 peran yang sudah ada di COLOR-02, hex
lengan B wajib **identik byte** dengan `experiments/COLOR-02/system.json →
arms.b`. Bila tidak, B bukan COLOR-02 dan seluruh perbandingan B→C batal.
Generator memeriksa ini dan berhenti bila meleset.

Selisih B→C karena itu adalah **harga dua perbaikan itu saja**, terukur di dalam
satu eksperimen dengan satu specimen, bukan disimpulkan lintas eksperimen.

**Batas yang wajib ikut dilaporkan:** A1 adalah *mekanisasi praktik umum yang
dikunci di berkas*, bukan pengukuran atas apa yang seorang expert tertentu akan
lakukan.

## Dua perbaikan, dan hanya dua

`role-spec-v2.json` berbeda dari `role-spec-v1.json` pada tepat dua entri:

1. **`text-on-action`** — sasaran berubah dari `contrast ≥ teks-normal terhadap
   action-rest` menjadi `contrast ≥ teks-normal terhadap **seluruh**
   {action-rest, action-hover, action-pressed}`. Karena tangga state adalah
   offset dari rest, constraint ini tidak bisa dipenuhi dengan memilih warna teks
   saja: posisi `action-rest` sendiri ikut terikat. v2 karena itu memecahkan
   keduanya **bersama** (odometer leksikografis di ruang langkah yang sudah
   dideklarasikan), sama seperti pemecahan seri di COLOR-02 iterasi 1.
2. **`focus`** — sasaran berubah dari `contrast ≥ non-teks terhadap surface`
   menjadi `contrast ≥ non-teks terhadap **seluruh** {surface, action-rest}`.
   Dasar: WCAG 1.4.11 menuntut indikator fokus kontras terhadap warna
   **berdampingan**, jamak. COLOR-02 membuktikan bahwa memilih keluarga hue lain
   bukan penggantinya — hue berbeda dengan luminans sama memberi 1,0134:1.

Tidak ada keluarga baru, tidak ada langkah baru, tidak ada ambang baru. Kedua
perubahan **mempersempit** ruang solusi.

## Tiga kelas pasangan — dihitung, bukan dilabeli tangan

Auditor menghitung untuk tiap pasangan:

- kelasnya terhadap **v1** (`optimized_target` / `named_weaker` / `holdout`),
  dengan mesin klasifikasi yang sama persis seperti COLOR-02;
- kelasnya terhadap **v2**;
- asalnya: `carried` bila id pasangannya ada di
  `experiments/COLOR-02/adjacency-spec.json`, `fresh` bila tidak.

Dari ketiganya, tiga kelompok laporan terbentuk secara mekanis:

| kelompok | definisi terhitung | statusnya sebagai bukti |
|---|---|---|
| **`promoted`** | `carried` ∧ bukan `optimized_target` di v1 ∧ `optimized_target` di v2 | **BUKAN BUKTI.** Kelulusan di sini tautologis menurut konstruksi dan dinyatakan begitu di laporan. |
| **`carried_holdout`** | `carried` ∧ `holdout` di v1 ∧ `holdout` di v2 | bukti, warisan COLOR-02 |
| **`fresh_holdout`** | `fresh` ∧ `holdout` di v2 | **VONIS UTAMA** |

Generator dilarang membaca berkas audit mana pun; ini diverifikasi mekanis
lewat pemindaian sumber, seperti COLOR-02 (klausul asimetri F58).

## Ambang yang dipensiunkan — pembenaran ditulis sebelum hasil

Lima pemeriksaan COLOR-02 gagal **identik di ketiga lengan**. Angka seragam
lintas kondisi adalah bendera merah, bukan hasil, dan sebab keduanya sudah
diketahui sebelum COLOR-03 dimulai:

| pemeriksaan COLOR-02 | kenapa ia tidak membedakan apa pun | perlakuan COLOR-03 |
|---|---|---|
| `success/warning/danger-surface_vs_surface` ≥ 3:1 | WCAG 1.4.11 menuntut 3:1 untuk grafis **hanya bila** bidang itu satu-satunya penanda komponen. Di specimen ada tanda dan teks, jadi bidang tint bukan penandanya. | jadi **diagnostic** (`gate: false`), dilaporkan sebagai jarak OKLab dengan `engineering.depth_separation_minimum_L` sebagai rujukan pembaca |
| `warning_vs_danger-surface` dan `success_vs_warning-surface` ≥ 0,15 OKLab | 0,15 adalah lantai untuk **garis data tipis** (dipinjam dari pemisahan seri), bukan untuk bidang lebar berdampingan | jadi **diagnostic** (`gate: false`), rujukan pembaca sama |

Yang menggantikannya bukan kelonggaran melainkan pemindahan tuntutan ke tempat
yang benar: setiap badge mendapat **stripe status solid** — penanda non-teks
sungguhan — dan stripe itu yang wajib ≥ 3:1 terhadap bidang di sekitarnya.
Jumlah pemeriksaan yang mengikat **bertambah**.

Tiga pagar agar ini tidak berubah jadi penggeseran gawang:

1. angka kelimanya tetap diukur dan dicetak utuh di `retired_checks`, lengkap
   dengan ambang lamanya, sehingga pembaca bisa menambahkannya kembali;
2. kelimanya gagal di **semua** lengan, jadi mempensiunkannya tidak menggeser
   satu pun perbandingan antar lengan — hanya menurunkan keempat angka absolut
   dengan jumlah yang sama;
3. pembenarannya ada di berkas ini, dikunci sebelum satu warna hasil COLOR-03
   terlihat.

## Instrumen

Identik dengan COLOR-02 dan memakai matematika warna COLOR-01 yang **diimpor**,
bukan disalin: render 1440×900 `deviceScaleFactor` 1 → tangkapan PNG di-decode
browser sendiri ke `OffscreenCanvas` → jendela piksel dari
`getBoundingClientRect()` elemen ber-`data-probe` → probe `mode` mengambil modus
jendela, probe `text` mengambil piksel berjarak luminans terjauh dari modus yang
dukungan pikselnya ≥ ambang di `thresholds.json`.

**Lantai derau yang wajib dilaporkan berdampingan** (`ATURAN-HARNESS.md` §7):
lantai tangkapan (dua replikat per lengan), lantai kuantisasi per pasangan
(|Δukuran| terburuk atas perturbasi ±1 byte pada kedua warna, 27×27), dan
determinisme matematika warna.

### Ketidakpastian yang berlaku, dan yang tidak

Angka utama adalah **cacah pasangan gagal atas himpunan pasangan yang
dideklarasikan** — sensus, bukan sampel. Tidak ada distribusi sampling, jadi
selang kepercayaan sampling tidak berlaku dan tidak akan dilaporkan; melaporkan
CI di sini akan menyesatkan. Ketidakpastian yang benar-benar ada ada dua:
lantai kuantisasi per pasangan (dilaporkan) dan sensitivitas terhadap pilihan
geometri specimen (tidak terukur).

Karena yang kedua tidak terukur, **resolusi yang saya nyatakan di muka: selisih
≤ 1 pasangan antar lengan TIDAK dibaca sebagai selisih.** Satu pasangan bisa
lahir dari satu keputusan tata letak. Prediksi di bawah dipasang pada resolusi
itu.

## Prediksi terpraregistrasi

Ditulis sebelum eksekusi. Dilaporkan apa adanya, benar atau meleset (F189).

| id | prediksi | kekuatan bukti bila benar |
|---|---|---|
| **Q1** | C gagal **0** pasangan `promoted` | **NOL** — tautologis menurut konstruksi; dicantumkan hanya agar kegagalannya (bila ada) ketahuan sebagai bug |
| **Q2** | pada `carried_holdout`, C gagal **≤** A1 | lemah — perbaikan tidak menyasar kelompok ini |
| **Q3** | pada `fresh_holdout`, C gagal **sekurangnya 2 lebih sedikit** daripada A1 | **kuat bila benar** — artinya tata bahasa membeli generalisasi, bukan sekadar kepatuhan pada daftarnya sendiri |
| **Q4** | `text-on-action` di atas chip avatar **gagal di C** — lengan yang baru saja diperbaiki untuk seluruh tangga state | kuat bila benar — peran yang baru diperbaiki di dalam daftar tetangganya tetap gagal di bidang yang tidak ada dalam daftar itu |
| **Q5** | tautan inline lawan teks tubuh di sekitarnya (≥ ambang pembeda-warna-saja) gagal di **B dan C** | sedang — tidak satu pun sistem token menargetkan tautan-lawan-teks; semuanya menargetkan tautan-lawan-latar |

**Q3 sengaja bertentangan dengan hipotesis jangkauan.** Q4 dan Q5 adalah uji
langsung hipotesis itu. Salah satu sisi pasti tercatat meleset; itu memang
tujuannya.

**Sublemma Q4 yang dicatat sekarang, sebelum hasil terlihat.** Nasib pasangan
chip avatar di lengan **B** tidak saya prediksi karena arahnya tidak jelas di
muka. Tetapi satu hasil khusus sudah punya arti yang dikunci: **bila B lulus di
sana sementara C gagal**, itu bukan kebetulan yang boleh diabaikan melainkan
bukti bahwa memperbaiki sebuah peran di dalam daftar tetangganya dapat
**memperburuknya di luar daftar itu** — bentuk terkuat dari hipotesis jangkauan,
dan alasan paling tajam mengapa "tambah aturan" bukan strategi yang aman. Bila
itu terjadi, kelulusan B wajib dilaporkan sebagai **kebetulan struktural**
(chip dan `action-rest` kebetulan dipasang pada target kontras yang sama
terhadap `surface`), bukan sebagai keunggulan B.

**Klausul nol yang mengikat:**

- Bila Q3 meleset **dan** Q4/Q5 benar, bacaannya adalah: tata bahasa membeli
  **kapasitas** dan **kebenaran pada sasaran yang dideklarasikan**, bukan
  generalisasi — dan F243 **diperkuat**, bukan dilemahkan. Itu harus ditulis
  dengan kalimat itu juga.
- Bila C gagal **lebih banyak** daripada A1 pada `fresh_holdout`, itu dilaporkan
  sebagai kegagalan rancangan COLOR-03, bukan disembunyikan.
- Bila Q1 gagal, itu bug generator, bukan temuan, dan diperbaiki sebagai iterasi.

## Kriteria berhenti

1. Ambang **tidak boleh** disentuh setelah hasil terlihat. `thresholds.json`
   dikunci bersama berkas ini; pemensiunan di atas sudah tercatat di sini.
2. C boleh **mencari** di dalam ruang parameter yang sudah dideklarasikan
   (indeks langkah per peran). C **tidak boleh** ditambahi keluarga, langkah,
   aturan, atau perbaikan ketiga setelah melihat kegagalan holdout.
3. Bila sebuah peran tidak punya solusi di ruangnya, **lapor gagal**; jangan
   melonggarkan target di dalam run.
4. `adjacency-spec.json` dikunci sebelum generator ditulis dan tidak boleh
   ditambah atau dikurangi setelah hasil terlihat.
5. Maksimum 5 iterasi perbaikan **bug** (bukan ambang, bukan resep, bukan
   pasangan) pada generator/auditor; setelah itu lapor apa adanya.

## Artefak wajib

- `thresholds.json`, `ramp-spec.json`, `role-spec-v1.json`, `role-spec-v2.json`,
  `arm-a-spec.json` — masukan generator, dikunci sebelum generator;
- `adjacency-spec.json` — masukan auditor saja;
- `build-system.py` → `system.json`, `arm-{a0,a1,b,c}.css`, `receipt.json`;
- `specimen.html` — satu DOM, empat lengan lewat `?arm=a0|a1|b|c`;
- `audit-adjacency.js` → `samples.json` + `render/`;
- `analyze-audit.py` → `audit-receipt.json`;
- `results.md` — tiga kelompok angka terpisah, lantai derau berdampingan, status
  Q1–Q5, dan `retired_checks` tercetak utuh.

## Yang eksperimen ini TIDAK lakukan

- Tidak menjalankan `vet.js`: specimen bukan artefak hero dan tidak masuk korpus
  gerbang G6.
- Tidak mengklaim palet mana pun lebih indah, lebih expert, atau layak kirim.
- Tidak memakai hasil audit untuk memilih best-of-n (`ATURAN-HARNESS.md` §3.6).
- Tidak menguji manusia. Simulasi CVD bukan penggantinya.
- Tidak memakai 60-30-10 sebagai gerbang; area share tetap diagnostic (F242).
- Tidak menguji tema gelap, viewport lain, atau brief lain.
- Komposisi tetap **tanpa gerbang**; mata manusia satu-satunya saluran, dan itu
  dinyatakan di laporan, tidak dibiarkan tersirat.
