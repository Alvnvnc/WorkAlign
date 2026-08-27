# COLOR-03 — hasil

Protokol dan prediksi Q1–Q5 dikunci di `protocol.md` sebelum generator, specimen,
dan auditor ditulis. Semua angka di bawah menyebut berkas + kunci JSON-nya, dan
tampil bersama lantai deraunya.

## Vonis satu kalimat

**Tata bahasa warna itu sendiri membeli generalisasi; menambah sasaran ke dalam
tata bahasa itu tidak.** Lengan B (aturan COLOR-02 apa adanya) gagal 4 dari 17
pasangan holdout **segar**, lawan 6 untuk derivasi sRGB enam token — selisih di
atas resolusi yang dinyatakan di muka. Lengan C (aturan yang sama + dua
perbaikan) membersihkan ketiga pasangan yang dipromosikan — yang menurut
konstruksi **bukan bukti** — dan pada holdout segar justru **lebih buruk satu**
daripada B, plus kehilangan kerataan tangga state-nya.

## Reproduksi

```sh
python3 experiments/COLOR-03/build-system.py
node    experiments/COLOR-03/audit-adjacency.js
python3 experiments/COLOR-03/analyze-audit.py
```

## Penjaga yang membuat perbandingan ini berarti — semuanya lulus

| penjaga | hasil | sumber |
|---|---|---|
| lengan B mereproduksi COLOR-02 **identik byte** pada 26 peran lamanya | lulus, 26/26 | `receipt.json` → `guards.arm_b_reproduces_color02` |
| 14 ambang warisan identik dengan berkas COLOR-02, dibaca saat dijalankan | lulus, 14/14 | `receipt.json` → `guards.inherited_thresholds` |
| v2 − v1 = tepat 2 peran berubah, 0 ditambah, 0 keluarga/langkah/ambang baru | lulus (`focus`, `text-on-action`) | `receipt.json` → `guards.v2_minus_v1` |
| generator tidak menyebut berkas audit (v1 **dan** COLOR-02 yang diimpornya) | lulus | `audit-receipt.json` → `holdout_integrity.passed` |

Selisih B→C karena itu **hanya** harga dua perbaikan itu, terukur dalam satu
eksperimen dengan satu specimen.

## Lantai derau — dibaca lebih dulu

| lantai | nilai | sumber |
|---|---|---|
| tangkapan | **0** — PNG dua replikat identik byte pada keempat lengan | `audit-receipt.json` → `noise_floors.capture` |
| kuantisasi | 0,004060 – 0,288187 satuan ukuran, per pasangan, dari perturbasi ±1 byte pada **kedua** warna (27×27) | `audit-receipt.json` → `arms.*.pairs[].quantization_floor` |
| matematika warna | deterministik; nol sampling, nol derau | `receipt.json` → `determinism` |
| **resolusi yang dinyatakan di muka** | **selisih ≤ 1 pasangan antar lengan TIDAK dibaca sebagai selisih** | `protocol.md` |

Angka utama adalah **sensus** atas himpunan pasangan yang dideklarasikan, bukan
sampel: tidak ada distribusi sampling, jadi selang kepercayaan sampling tidak
berlaku dan sengaja tidak dilaporkan (`audit-receipt.json` → `statistics_note`).

**Sembilan belas vonis berada di dalam lantai kuantisasinya sendiri** dan wajib dibaca
sebagai *tak terbedakan dari ambang*. Yang paling penting untuk kelompok holdout
segar:

| lengan | pasangan | nilai | margin | lantai |
|---|---|---:|---:|---:|
| B, C | `warning-solid_vs_surface` | 3,004359 | +0,004359 | 0,067752 |
| B, C | `text-primary_on_table-header` | 7,042491 | +0,042491 | 0,179547 |
| B, C | `text-primary_on_code-surface` | 7,042491 | +0,042491 | 0,179547 |
| B, C | `text-secondary_on_row-zebra` | 4,563463 | +0,063463 | 0,116088 |
| A0 | `text-secondary_on_table-header` | 4,534031 | +0,034031 | 0,115176 |
| A1 | `row-zebra_vs_surface` | 0,019296 | −0,000704 | 0,006153 |

Daftar lengkap ada di `audit-receipt.json` (`margin_exceeds_quantization_floor:
false`). Baris A1 `row-zebra_vs_surface` dihitung **gagal** di tabel ringkasan
tetapi kegagalannya lebih kecil daripada lantainya.

## Validasi instrumen

Lengan A0 memakai token COLOR-01 apa adanya, jadi dua pasangannya bisa
dibandingkan dengan angka COLOR-01 yang dihitung lewat jalur berbeda
(matematika token, bukan piksel):

| pasangan | COLOR-03 dari piksel | COLOR-01 dari token |
|---|---|---|
| `text-primary_on_surface` (ink/surface) | **13,432112198218** | 13,432112198218 |
| `text-secondary_on_table-header` (muted/surface) | **4,534030666804** | 4,534030666804 |

Cocok sampai digit terakhir, sama seperti COLOR-02. Jalur piksel tidak
menambahkan bias.

## Angka utama — kegagalan pada piksel hasil compositing

Sumber: `audit-receipt.json` → `arms.<lengan>.summary.by_group`.

| kelompok | jumlah | A0 | A1 | **B** | **C** | status sebagai bukti |
|---|---:|---:|---:|---:|---:|---|
| **`fresh_holdout`** | 17 | 8 | 6 | **4** | **5** | **VONIS UTAMA** |
| `carried_holdout` | 11 | 2 | 1 | 0 | 0 | bukti warisan COLOR-02 |
| **seluruh holdout** | **28** | **10** | **7** | **4** | **5** | |
| `promoted` | 3 | 3 | 2 | 3 | **0** | **BUKAN BUKTI** — tautologis menurut konstruksi |
| `optimized_target` (warisan + segar) | 25 | 15 | 12 | 0 | 0 | mengukur kepatuhan pada daftar sendiri |
| seluruh binding | 56 | 28 | 21 | 7 | **5** | |

Tiga bacaan, dan ketiganya harus diucapkan terpisah:

1. **Tata bahasa membeli generalisasi.** Pada holdout segar B gagal 4 lawan A1 6.
   Selisih 2 melewati resolusi yang dinyatakan di muka. Ini **berbeda** dari
   COLOR-02, yang menemukan B setara A1 pada holdout — dan sebabnya bisa dilihat:
   holdout COLOR-03 memuat komponen (tabel, kontrol, blok kode) yang menuntut
   pemisahan bidang dan keterbacaan pada bidang turunan, dan di sanalah ramp yang
   terkurasi memang menang.
2. **Perbaikan tidak membeli generalisasi.** C membersihkan ketiga pasangan
   `promoted` — dan itu sudah dinyatakan bukan bukti sebelum dijalankan — lalu
   pada holdout segar **naik satu** kegagalan dibanding B.
3. **Kolom `optimized_target` sekali lagi bergerak paling besar** (15 · 12 → 0 ·
   0), persis seperti F243. Angka itu mengukur kepatuhan pada daftar sendiri dan
   tidak boleh dibaca sebagai mutu.

## Harga perbaikan, dihitung utuh

C mengubah tepat dua entri aturan. Yang ia beli dan yang ia rusak:

**Dibeli (semuanya di kelompok `promoted`, bukan bukti):**

| pasangan | B | C | ambang |
|---|---:|---:|---:|
| `text-on-action_on_pressed` | 2,7178 gagal | **12,7622 lulus** | 4,5 |
| `text-on-action_on_hover` | gagal | lulus | 4,5 |
| `focus_vs_action-rest` | 1,0134 gagal | **3,6437 lulus** | 3,0 |

**Dirusak (di kelompok bukti):**

| kerusakan | B | C | sumber |
|---|---:|---:|---|
| `text-on-action_on_avatar-chip` — holdout **segar** | **4,8290 lulus** | **3,8508 gagal** | `arms.*.pairs[]` |
| kerataan tangga state (langkah ΔL 0,0670 · 0,0671 → 0,0671 · 0,1593) | rasio **1,0011** lulus | rasio **2,3734 gagal** | `arms.*.state_ladder` |

Kedua margin `avatar-chip` melewati lantai kuantisasinya (0,0976 dan 0,0830),
jadi ini pembalikan yang nyata, bukan derau.

Mekanismenya terlihat langsung di token: memaksa `text-on-action` mencapai 4,5:1
terhadap **ketiga** state membalik warnanya dari gelap (`#050e1a`) ke hampir
putih (`#fffaee`) dan mendorong `action-rest` lebih gelap (`#dc4e2a` → `#c73202`).
Chip avatar (`#856ae9`) tidak berubah — ia tidak ada dalam daftar tetangga
`text-on-action`. Teks gelap kebetulan cocok di atasnya; teks terang tidak.

**Sublemma Q4 yang dikunci di muka karena itu menyala.** Kelulusan B di sana
wajib dilaporkan sebagai **kebetulan struktural** — chip dan `action-rest`
kebetulan dipasang pada target kontras yang sama terhadap `surface`, jadi apa pun
yang lulus di atas yang satu lulus di atas yang lain — bukan sebagai keunggulan
B. Dan pelajarannya berlaku dua arah: memperbaiki sebuah peran **di dalam**
daftar tetangganya dapat memperburuknya **di luar** daftar itu.

## Constraint yang dideklarasikan tetapi tidak ditegakkan — untuk kedua kalinya

Kerataan tangga state punya ambang di berkas aturan (`state_ladder.
evenness_threshold_key`), dan generator hanya **melaporkannya**. Di bawah
penugasan v1 ia kebetulan lulus (1,0011); di bawah v2 ia gagal (2,3734).

Ini kelas kesalahan yang **sama persis** dengan COLOR-02 iterasi 1, ketika lantai
CVD seri tertulis tetapi tidak ditegakkan. Dua eksperimen berturut-turut, jadi
pantas dinyatakan sebagai pola: **constraint yang tertulis tetapi tidak
ditegakkan bukan constraint — ia hanya bertahan selama solusinya kebetulan
memenuhinya, dan constraint baru mana pun bisa mendorong solusi keluar dari
kebetulan itu.**

Kegagalan ini **tidak diperbaiki** di sini. Menambah penegakan kerataan ke C
adalah perbaikan ketiga sesudah melihat hasil, dan `protocol.md` kriteria
berhenti 2 melarangnya. Ia dilaporkan sebagai biaya.

## Kegagalan yang bertahan, dan artinya

Sumber: `audit-receipt.json` → `arms.<lengan>.summary.by_group.fresh_holdout`.

1. **`link_vs_text-primary` — B dan C gagal 1,7713; A0 lulus 5,3339, A1 lulus
   4,0295** (ambang 3,0, lantai 0,0480). Ini **kegagalan yang diciptakan tata
   bahasa itu sendiri**: `link` dikunci ke 4,5:1 terhadap `surface` dan
   `text-primary` ke 7,0:1 terhadap `surface` yang sama, sehingga keduanya
   terdorong ke luminans yang berdekatan dan kontras **antar keduanya** runtuh.
   Lengan enam token lulus karena aksennya tidak diikat ke target apa pun — lulus
   karena kebetulan, bukan karena benar. Dua peran teks yang dipatok ke backdrop
   yang sama tidak pernah dijamin saling berbeda. **Q5 terkonfirmasi.**
2. **`action-rest_vs_control-track` gagal di keempat lengan** (2,5183 · 2,0278 ·
   1,8102 · 2,4070; ambang 3,0). Isi progress terhadap alurnya sendiri adalah
   pasangan yang selalu bersentuhan dan tidak satu pun berkas aturan menyebutnya.
   Tidak ada lengan yang lulus, jadi ia tidak membedakan lengan — ia membedakan
   **apa yang dideklarasikan dari apa yang tidak**.
3. **`success-solid_vs_surface` gagal di A0, B, C** (2,4923 · 2,7499 · 2,7499)
   dan lulus di A1 (3,2966). Stripe status disasar terhadap bidang tint yang
   memuatnya; tetangga keduanya — kartu di sebelah kirinya — tidak disebut.
4. **`text-secondary_on_table-header` gagal di A1, B, C** (4,0662 · 3,6515 ·
   3,6515; ambang 4,5), lulus di A0 tetapi di dalam lantainya. Pita kepala tabel
   disasar hanya untuk pemisahannya dari kartu; keterbacaan teks di atasnya tidak
   pernah disebut.

Pola tunggal di balik keempatnya: **tidak ada satu pun yang gagal karena
matematika warnanya salah. Semuanya gagal karena tidak ada yang menuliskannya
sebagai sasaran.**

## Ukuran turunan pada piksel

Sumber: `audit-receipt.json` → `arms.<lengan>.{depth_ladder,state_ladder,series_cvd,status_solid_cvd_diagnostic}`.

| | A0 | A1 | B | C | ambang |
|---|---|---|---|---|---|
| tangga kedalaman monoton | **tidak** (celah 0,0000) | ya (0,0220) | ya (0,0253) | ya (0,0253) | `depth_separation_minimum_L` = 0,02 |
| tangga state monoton + rata | **tidak** (langkah nol) | ya, 1,0277 | ya, **1,0011** | ya secara urutan, **rasio 2,3734 → gagal** | `state_ladder_evenness_maximum_ratio` = 1,5 |
| minimum CVD seri (33 simulasi Machado) | 0,130264 | 0,130264 | **0,185012** | **0,185012** | `series_pairwise_oklab_cvd_minimum` = 0,10 |
| minimum CVD stripe status — **diagnostic, gate false** | 0,000000 | **0,084292** | 0,031680 | 0,031680 | (tidak pernah dideklarasikan untuk peran ini) |

Baris terakhir dilaporkan tanpa memvonis: ambang 0,10 tidak pernah dideklarasikan
untuk stripe status di berkas aturan mana pun, jadi memakainya untuk memvonis
akan menjadi ambang yang lahir setelah hasil. Yang bisa dikatakan: pada ukuran
ini A1 memisahkan ketiga stripe lebih baik daripada B dan C, dan A0 tidak
memisahkannya sama sekali (0,0000 — `warning-solid` = `danger-solid`, konsekuensi
definisional enam token yang sudah dihitung sekali di COLOR-02 dan tidak dihitung
dua kali di sini).

### Diagnostic area share — bukan gerbang

Pangsa piksel netral (chroma ≤ 0,04): **A0 0,8731 · A1 0,8477 · B 0,8703 ·
C 0,8703**. Praktis identik lagi; ukuran ini tidak membedakan apa pun antar
lengan, konsisten dengan F242 yang menolak 60-30-10 sebagai hukum.

## Pemeriksaan yang dipensiunkan — angka lengkapnya, supaya bisa ditambahkan kembali

Sumber: `audit-receipt.json` → `arms.<lengan>.retired_checks` (`gate: false`).

Klaim yang dikunci di `protocol.md` sebelum eksekusi — bahwa kelimanya gagal di
**semua** lengan sehingga mempensiunkannya tidak menggeser satu pun perbandingan
— **terkonfirmasi**: kolom `color02_would_pass` bernilai `false` untuk kelima
pemeriksaan di keempat lengan. Yang berubah hanya keempat angka absolut, dengan
jumlah yang sama.

Diukur ulang sebagai jarak OKLab dengan `depth_separation_minimum_L` (0,02)
sebagai rujukan pembaca untuk dua bidang **lebar** yang berdampingan:

| pemeriksaan | A0 | A1 | B | C |
|---|---:|---:|---:|---:|
| `success-surface` vs kartu | 0,0000 | 0,0431 | 0,0539 | 0,0539 |
| `warning-surface` vs kartu | 0,0000 | 0,0363 | 0,0418 | 0,0418 |
| `danger-surface` vs kartu | 0,0000 | 0,0363 | 0,0496 | 0,0496 |
| `warning` vs `danger` | 0,0000 | 0,0000 | 0,0354 | 0,0354 |
| `success` vs `warning` | 0,0000 | 0,0350 | 0,0434 | 0,0434 |

Bacaannya: yang bermasalah memang **ukurannya**, bukan lengannya. Di bawah ukuran
yang sesuai untuk bidang lebar, B dan C memenuhi kelimanya, A1 memenuhi empat,
A0 tidak satu pun. Tuntutan 3:1 sekarang dipikul stripe padat: **6 pemeriksaan
mengikat ditambahkan** (tiap stripe terhadap bidang tint-nya dan terhadap kartu)
sementara 5 dipensiunkan, jadi jumlah bersihnya **bertambah**, bukan berkurang.

## Status prediksi terpraregistrasi

| id | prediksi | hasil | status |
|---|---|---|---|
| Q1 | C gagal 0 pasangan `promoted` | 0/3 | **terkonfirmasi** (kekuatan bukti **nol** menurut deklarasi sendiri) |
| Q2 | pada `carried_holdout`, C ≤ A1 | C 0, A1 1 | **terkonfirmasi** |
| Q3 | pada `fresh_holdout`, C ≥ 2 lebih sedikit daripada A1 | C 5, A1 6 — selisih 1, **di dalam resolusi yang dinyatakan** | **MELESET** |
| Q4 | `text-on-action` di atas chip avatar gagal di C | 3,8508 lawan ambang 4,5 | **terkonfirmasi**, dan sublemmanya (B lulus 4,8290) menyala |
| Q5 | tautan lawan teks tubuh gagal di B dan C | 1,7713 di keduanya | **terkonfirmasi** |

Empat dari lima terkonfirmasi. Yang meleset adalah satu-satunya prediksi yang
saya pasang **melawan** hipotesis jangkauan, dan ia meleset ke arah hipotesis
itu.

### Klausul nol: dijalankan, dan sebagiannya ternyata salah

`protocol.md` mengunci klausul: bila Q3 meleset dan Q4/Q5 benar, bacaannya adalah
"tata bahasa membeli kapasitas dan kebenaran pada sasaran yang dideklarasikan,
**bukan generalisasi**, dan F243 diperkuat."

Kondisi pemicunya terpenuhi, tetapi **isi klausulnya tidak sepenuhnya didukung
oleh angkanya sendiri**, dan itu harus dikatakan alih-alih dibacakan begitu saja:
lengan B gagal 4 lawan A1 6 pada holdout segar — selisih 2, melewati resolusi.
Jadi tata bahasa **memang** menggeneralisasi pada specimen ini. Yang tidak
menggeneralisasi adalah **penambahan sasaran ke dalamnya**. Klausul nol itu
ditulis dengan mencampur dua hal yang ternyata berbeda; kesalahan itu dicatat di
sini, bukan disembunyikan dengan mengutip separuh klausulnya.

## Iterasi yang terjadi

Nol. Tidak ada iterasi perbaikan bug pada generator maupun auditor: keduanya
berjalan benar pada percobaan pertama, dengan 0 probe hilang, 0 overflow
horizontal, 0 error halaman, dan 0 probe tak terselesaikan di keempat lengan.
Tidak ada ambang, keluarga, langkah, pasangan, atau probe yang disunting setelah
hasil terlihat.

## Pemeriksaan mata — satu-satunya saluran untuk komposisi

Komposisi **tidak punya gerbang**, dan hasilnya dinyatakan, tidak dibiarkan
tersirat. Yang saya lihat pada `render/b-replicate-1.png` dan
`render/c-replicate-1.png`:

- **Cincin fokus C terbaca hitam, bukan ungu.** Perbaikan itu menang di angka
  (1,0134 → 3,6437) dengan mendorong `focus` ke `#100031`, dan yang tersisa untuk
  mata adalah cincin gelap tebal. Lulus ≠ bagus.
- **Tombol ketiga C jauh lebih gelap** daripada jarak rest→hover; ketidakrataan
  tangga state (rasio 2,3734) terlihat langsung, tidak hanya terukur.
- **Baris tabel terpilih lebih terang daripada kartu dan baris di sekitarnya**
  (`#fff8f7`). Sasarannya hanya "berpisah ≥ 0,02 dari kartu" tanpa arah, jadi
  pencarian mengambil langkah paling terang — kelas cacat yang sama dengan
  `border-subtle` di COLOR-02, di tempat yang berbeda. Tidak diperbaiki di sini.
- **Blok kode dan pita kepala tabel warnanya sama** (`#c7c1b4`) di B dan C: satu
  hasil pencarian dan satu jangkar kebetulan mendarat di langkah yang sama.
  Keduanya tidak ada di `required_distinct_pairs`, jadi tidak terhitung tabrakan.
- **Bidang kosong besar tersisa di kiri bawah**, di bawah kartu. Cacat kelas F52
  yang sama dengan COLOR-02 — di sana ia di kolom kanan, di sini ia pindah ke
  kiri karena kolom kanan sekarang terisi. Specimen ini alat ukur, bukan halaman
  yang dirancang, dan itu tidak memperbaiki cacatnya.

## Batas klaim

- **Taste, mutu, dan "expert" TIDAK diuji dan tidak boleh disimpulkan dari sini**
  (`ATURAN-HARNESS.md` §4). Yang diukur adalah kebenaran adjacency yang dapat
  dihitung.
- Hasil ini **dilarang** dipakai sebagai pemilih best-of-n.
- A1 adalah **mekanisasi praktik umum yang dikunci di berkas**, bukan pengukuran
  atas apa yang seorang expert tertentu akan lakukan.
- Satu specimen, satu tema, satu viewport (1440×900, `deviceScaleFactor` 1).
  Tidak ada klaim generalisasi ke tema gelap, viewport lain, atau brief lain.
  Khususnya: temuan "tata bahasa menggeneralisasi" berlaku untuk **himpunan
  holdout segar ini**, yang saya sendiri pilih komponennya.
- Simulasi Machado bukan pengganti pengujian dengan manusia.
- **`vet.js` tidak dijalankan.** Specimen bukan artefak hero dan tidak masuk
  korpus gerbang G6.

## Yang seharusnya dikerjakan berikutnya

1. **Tegakkan constraint yang sudah tertulis, sebelum menambah satu pun yang
   baru.** Kerataan tangga state ada di berkas aturan sejak COLOR-02 dan tidak
   pernah ditegakkan. Pola yang sama sudah muncul dua kali; menambah aturan
   ketiga di atas dua yang tidak ditegakkan hanya memperbesar peluang kebetulan
   runtuh di tempat lain.
2. **Uji apakah "daftar tetangga lengkap" bisa diturunkan, bukan ditulis
   tangan.** Seluruh kegagalan holdout segar di sini berbentuk sama: peran X
   bersentuhan dengan bidang Y di DOM, dan tidak ada yang menuliskannya. Daftar
   itu ada di halamannya sendiri. Eksperimen berikutnya yang paling berharga
   adalah menurunkan graph adjacency **dari DOM**, lalu menanyakan berapa banyak
   sasaran yang seharusnya ada tetapi tidak ada. Itu juga satu-satunya jalan
   keluar dari lingkaran "tambah sasaran → holdout menyusut → bukti menyusut".
3. Tidak ada satu pun hasil di sini yang mendekati pertanyaan "apakah halaman ini
   bagus". Untuk itu satu-satunya jalan tetap JUDGE-02.
