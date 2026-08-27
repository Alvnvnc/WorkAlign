# COLOR-02 — hasil

Protokol dikunci di `protocol.md` sebelum generator ditulis. Prediksi P1–P5
dikunci di berkas yang sama sebelum eksekusi. Semua angka di bawah menyebut
berkas + kunci JSON-nya, dan tampil bersama lantai deraunya.

## Vonis satu kalimat

Tata bahasa warna memperbaiki **kebenaran yang bisa dihitung** dengan besar yang
nyata — tetapi hampir seluruh perbaikannya jatuh pada pasangan yang **aturannya
sendiri pasok**; pada pasangan holdout ia **tidak lebih baik** daripada derivasi
sRGB enam token. Itu klausul asimetri F58 muncul lagi, kali ini di domain warna.

## Reproduksi

```sh
python3 experiments/COLOR-02/build-system.py
node    experiments/COLOR-02/audit-adjacency.js
python3 experiments/COLOR-02/analyze-audit.py
```

## Lantai derau — dibaca lebih dulu, bukan belakangan

| lantai | nilai | sumber |
|---|---|---|
| tangkapan | **0** — PNG dua replikat **identik byte** pada ketiga lengan | `audit-receipt.json` → `noise_floors.capture.<lengan>.screenshots_byte_identical` |
| kuantisasi | **0,0040 – 0,1161** satuan rasio kontras, dihitung per pasangan sebagai \|Δukuran\| terburuk atas perturbasi ±1 byte pada **kedua** warna (27×27 kombinasi) | `audit-receipt.json` → `arms.*.pairs[].quantization_floor` |
| matematika warna | deterministik; nol sampling, nol derau | `receipt.json` → `determinism` |

**Enam vonis berada di dalam lantai kuantisasinya sendiri** dan wajib dibaca
sebagai *tak terbedakan dari ambang*, bukan sebagai lulus/gagal:

| lengan | pasangan | nilai | margin | lantai |
|---|---|---:|---:|---:|
| A0 | `text-secondary_on_surface` | 4,534031 | +0,034031 | 0,115176 |
| A0 | `text-secondary_on_surface-low` | 4,534031 | +0,034031 | 0,115176 |
| A0 | `text-disabled_on_action-disabled` (informatif) | 4,534031 | +0,034031 | 0,115176 |
| A1 | `text-secondary_on_surface` | 4,534031 | +0,034031 | 0,115176 |
| A1 | `success-text_on_surface` | 4,492688 | **−0,007312** | 0,108719 |
| B | `text-secondary_on_surface-low` | 4,563463 | +0,063463 | 0,116088 |

Baris A1 `success-text_on_surface` dihitung **gagal** di tabel ringkasan, tetapi
kegagalannya lebih kecil daripada lantainya — jadi ia sebenarnya tidak
membedakan apa pun.

## Validasi instrumen

Instrumen ini mengukur kontras dari **piksel yang benar-benar dicat**, bukan dari
nilai token. Kalibrasinya diperiksa terhadap angka COLOR-01 yang dihitung dengan
jalur berbeda (matematika token):

| pasangan | COLOR-02 dari piksel | COLOR-01 dari token |
|---|---|---|
| ink / surface | **13,432112198218** | 13,432112198218 (`COLOR-01/results.md`) |
| muted / surface | **4,534030666804** | 4,534030666804 (`COLOR-01/results.md`) |

Cocok sampai digit terakhir. Jalur piksel tidak menambahkan bias.

Penjaga belahan optimized/holdout juga lulus: pemindaian sumber
`build-system.py` tidak menemukan satu pun rujukan ke berkas audit
(`audit-receipt.json` → `holdout_integrity.passed = true`).

## Kapasitas — berapa peran yang bisa dinyatakan

Sumber: `receipt.json` → `arms.<lengan>`.

| | A0 (6 token) | A1 (6 token + campur sRGB) | B (tata bahasa) |
|---|---:|---:|---:|
| warna berbeda untuk 26 peran | **6** | 20 | 21 |
| tabrakan pada 24 pasang yang **wajib** berbeda | **11** | 2 | **0** |

Tabrakan A0 mencakup `warning-surface` = `danger-surface`, `focus` =
`action-rest`, dan ketiga state tombol identik. Mata sepakat: pada tangkapan
`render/a0-replicate-1.png` lencana tidak punya bidang, cincin fokus tidak
terlihat, dan tombol rest/hover/pressed tak terbedakan.

Tabrakan A1 yang tersisa (`focus`=`action-rest`, `warning-surface`=`danger-surface`)
bersifat **definisional**: enam token tidak memuat hue ketiga, jadi dua status
berbeda tidak bisa dibentuk dari campuran sRGB accent/support. Ini konsekuensi
kapasitas, bukan bukti tambahan, dan tidak dihitung dua kali.

## Angka utama — kegagalan adjacency pada piksel hasil compositing

Sumber: `audit-receipt.json` → `arms.<lengan>.summary`.

| kelompok | jumlah pasangan | A0 gagal | A1 gagal | B gagal |
|---|---:|---:|---:|---:|
| **holdout** (tak pernah disebut `role-spec.json`) — **vonis utama** | 16 | **7** | **5** | **5** |
| `optimized_target` (persis sasaran generator) | 16 | 6 | 7 | **0** |
| `named_weaker` (perannya disebut, ukurannya lain) | 3 | 3 | 3 | 3 |
| seluruh binding | 35 | 16 | 15 | **8** |

Tiga pasangan holdout gagal **identik di ketiga lengan**
(`success/warning/danger-surface_vs_surface`, semuanya 1,0–1,15 terhadap ambang
3:1). Angka yang seragam lintas kondisi adalah bendera merah, bukan hasil: pada
tiga pasangan itu yang bermasalah adalah **penetapan ambangnya**, bukan lengannya
— lencana bertinta muda di atas kartu muda tidak pernah mencapai 3:1, dan
WCAG 1.4.11 pun hanya menuntutnya bila bidang itu satu-satunya penanda komponen
(di specimen ini ada tanda ✓/!/× dan teks). Pasangan itu **tidak dihapus**
setelah melihat hasil; ia dilaporkan, dan revisinya diusulkan untuk protokol
berikutnya.

Dengan tiga pasangan tak-membedakan itu disisihkan, holdout menjadi
**A0 4 · A1 2 · B 2**.

**Bacaan yang jujur:** keunggulan B ada di kolom `optimized_target` (6–7 → 0),
yaitu persis pasangan yang berkas aturannya pasok. Pada holdout, B setara A1.

Ketiga pasangan `named_weaker` juga gagal di ketiga lengan, jadi ia pun tidak
membedakan apa pun.

## Kegagalan yang tetap ada di B, dan artinya

Sumber: `audit-receipt.json` → `arms.b.pairs[]`.

1. **Cincin fokus terhadap tombol yang dilingkarinya: 1,0134:1** (ambang 3:1;
   lantai 0,0256). A0 dan A1 mencatat **tepat 1,0000** karena cincinnya memang
   warna yang sama dengan tombolnya. Aturan COLOR-02 menaruh `focus` di keluarga
   counterpoint supaya berbeda dari aksi — dan hasilnya **berbeda hue tetapi
   sama luminans**. Rumus WCAG hanya melihat luminans, jadi ia memberi nilai
   nyaris nol; mata pada `render/b-replicate-1.png` melihat cincin ungu itu
   dengan jelas. Kedua fakta dilaporkan; tidak satu pun membatalkan yang lain.
   Pelajarannya untuk aturan: keluarga hue yang berbeda **bukan** pengganti
   target kontras terhadap tetangga.

2. **Label tombol sepanjang tangga state: 4,7652 (rest, dioptimalkan, lulus) →
   3,5838 (hover) → 2,7178 (pressed)**, ambang 4,5. `text-on-action` dicari
   terhadap `action-rest` saja; state yang bergerak satu dan dua langkah lebih
   gelap membawa serta kontras labelnya. A1 bergerak ke arah sebaliknya
   (3,2367 → 4,0550 → 5,1462) karena teksnya terang, bukan gelap. Ini kegagalan
   rancangan COLOR-02 yang sebenarnya, dan justru itulah yang holdout ada untuk
   menangkapnya.

3. **Tiga bidang status terhadap kartu** — lihat catatan ambang di atas.

4. **`warning-surface` vs `danger-surface` = 0,0354 OKLab** (ambang 0,15 yang
   dipinjam dari pemisahan seri). B satu-satunya lengan yang membuat kedua status
   itu **bukan warna yang sama** (A0 dan A1 keduanya 0,0000), tetapi tidak satu
   pun mencapai lantai pinjaman itu. Ambang 0,15 memang dirancang untuk garis
   data tipis, bukan untuk bidang lebar; itu dicatat sebagai kesalahan penetapan,
   bukan sebagai kemenangan atau kekalahan.

## Ukuran turunan pada piksel

Sumber: `audit-receipt.json` → `arms.<lengan>.{depth_ladder,state_ladder,series_cvd}`.

| | A0 | A1 | B | ambang |
|---|---|---|---|---|
| tangga kedalaman monoton | **tidak** (celah 0,0000 · 0,0812 · 0,0000) | ya (0,0220 · 0,0812 · 0,0531) | ya (0,0253 · 0,0403 · 0,0400) | `engineering.depth_separation_minimum_L` = 0,02 |
| tangga state monoton + rata | **tidak** (langkah 0,0000) | ya, rasio **1,0277** | ya, rasio **1,0011** | `…state_ladder_evenness_maximum_ratio` = 1,5 |
| minimum CVD seri (99 simulasi Machado) | 0,130264 | 0,130264 | **0,185012** | `…series_pairwise_oklab_cvd_minimum` = 0,10 |

Deskriptif, **pasca-hoc, bukan gerbang dan bukan prediksi**: rentang chroma pada
tangga state adalah 0,0365 (A1: 0,1801→0,1435) lawan 0,0229 (B), dan rentang hue
0,169° (A1) lawan 0,249° (B). Kedua lengan menjaga hue; klaim "campur sRGB
menghasilkan warna kusam" **tidak terukur** pada tangga tiga langkah sependek ini.

### Diagnostic area share — bukan gerbang

`audit-receipt.json` → `arms.*.area_share_diagnostic`. Pangsa piksel netral
(chroma ≤ 0,04): **A0 0,8240 · A1 0,8125 · B 0,8198**. Praktis identik; ukuran
ini tidak membedakan apa pun antar lengan, konsisten dengan F242 yang menolak
60-30-10 sebagai hukum. Dilaporkan, tidak dipakai memvonis.

## Status prediksi terpraregistrasi

| id | prediksi | hasil | status |
|---|---|---|---|
| P1 | A0 ≥ 6 tabrakan peran | 11 | **terkonfirmasi** (bukti lemah, argumen berhitung) |
| P2 | A1 gagal ≥ 3 holdout | 5 | **terkonfirmasi** |
| P3 | B gagal ≤ 1 holdout | 5 (2 setelah pasangan tak-membedakan disisihkan) | **MELESET** |
| P4 | tangga state A1 tidak rata di atas ambang, B di bawah | A1 1,0277 dan B 1,0011 — **keduanya rata** | **MELESET** |
| P5 | probe panel tembus pandang gagal di ketiga lengan | lulus di ketiganya (12,6022 · 13,2864 · 8,3683 terhadap 7,0) | **MELESET** |

Tiga dari lima prediksi meleset dan dicatat meleset. Yang paling penting adalah
P3: dugaan bahwa tata bahasa akan hampir bersih di holdout **tidak didukung**.

Efek compositing tetap terukur di tempat lain: teks sekunder di balik scrim
turun dari 5,8338 (di atas canvas) ke **2,7969** (informatif — konten di balik
scrim modal bersifat inert, jadi tidak dihitung pelanggaran).

## Iterasi yang terjadi, dan apa yang berubah

1. **Sebelum eksekusi pertama**, dua cacat definisi diperbaiki di berkas spec
   dan dicatat di berkasnya: amplop chroma tidak berlaku untuk keluarga netral
   (ia akan membuang jangkar COLOR-01-nya sendiri), dan pencarian
   `lightness_separation` diberi `restrict.darker_than` (tanpa itu aturan
   "langkah pertama yang memenuhi" memilih garis yang lebih terang daripada
   bidangnya). Belum ada satu pun warna hasil yang terlihat saat itu.
2. **Iterasi 1, setelah run pertama:** lengan B keluar dengan minimum CVD seri
   **0,0343** — di bawah ambangnya sendiri, dan **lebih buruk daripada kedua
   lengan enam-token** (0,1303). Sebabnya: `role-spec.json` sudah mendeklarasikan
   lantai CVD sejak awal tetapi generator hanya **melaporkannya**, tidak
   menegakkannya. Perbaikannya adalah pencarian seri gabungan di dalam ruang
   langkah yang sudah dideklarasikan (`solver.joint_lexicographic`, solusi
   ditemukan pada kombinasi ke-4 dari 125). Tidak ada ambang, keluarga, atau
   langkah baru yang ditambahkan.

Fakta bahwa versi pertama tata bahasa **kalah** dari palet enam token pada CVD
adalah bagian dari hasil, bukan catatan kaki.

## Batas klaim

- **Taste, mutu, dan "expert" TIDAK diuji dan tidak boleh disimpulkan dari sini**
  (`ATURAN-HARNESS.md` §4). Yang diukur adalah kebenaran adjacency yang dapat
  dihitung.
- Hasil ini **dilarang** dipakai sebagai pemilih best-of-n.
- **Komposisi tidak punya gerbang.** Mata manusia satu-satunya saluran, dan
  pemeriksaan mata itu dinyatakan di sini: pada ketiga lengan kolom kanan
  specimen menyisakan bidang kosong besar di bawah panel terangkat — kelas cacat
  yang sama dengan BUILD-01 v1 (F52). Specimen ini alat ukur, bukan halaman yang
  dirancang, dan itu tidak memperbaiki cacatnya.
- A1 adalah **mekanisasi praktik umum yang dikunci di berkas**, bukan pengukuran
  atas apa yang seorang expert tertentu akan lakukan. Persentase campurnya
  (hover 12%, pressed 24%, garis halus 82% ke ground) adalah pilihan.
- Satu specimen, satu tema, satu viewport (1440×900, `deviceScaleFactor` 1).
  Tidak ada klaim generalisasi ke tema gelap, viewport lain, atau brief lain.
- Simulasi Machado bukan pengganti pengujian dengan manusia.
- Lolos kontras tidak membuat penggunaan warna otomatis memenuhi WCAG 1.4.1;
  specimen tetap memakai label langsung dan pola penuh/putus/titik.
- **`vet.js` tidak dijalankan.** Specimen bukan artefak hero dan tidak masuk
  korpus gerbang G6; memaksakan gerbang hero padanya akan menghasilkan angka yang
  tidak sebanding dengan korpus mana pun.

## Yang seharusnya dikerjakan berikutnya

Tiga hal, dan hanya yang pertama yang murah:

1. **Perbaiki penetapan ambang yang terbukti tidak membedakan** — tiga bidang
   status terhadap kartu, dan 0,15 OKLab untuk bidang lebar. Itu protokol baru
   (COLOR-03), bukan suntingan pada berkas ini.
2. **Tambahkan sasaran yang holdout tunjukkan hilang**: `text-on-action`
   terhadap **seluruh** state, dan `focus` terhadap komponen yang dilingkarinya.
   Konsekuensinya sudah bisa diramalkan dan harus dikatakan sekarang: memindahkan
   pasangan dari holdout ke optimized akan **menaikkan angka lulus tanpa
   menaikkan bukti**. Karena itu COLOR-03 wajib menyiapkan holdout baru sebelum
   memindahkan yang lama.
3. Tidak ada satu pun hasil di sini yang mendekati pertanyaan "apakah halaman ini
   bagus". Untuk itu satu-satunya jalan tetap JUDGE-02.
