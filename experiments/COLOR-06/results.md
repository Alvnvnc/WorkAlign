# COLOR-06 — hasil

Protokol, tiga aturan penurunan, inventaris halaman kedua, dan prediksi S1–S6
dikunci di `protocol.md` + `rule-spec.json` **sebelum** deriver, specimen kedua,
dan penganalisis ditulis. Semua angka menyebut berkas + kunci JSON-nya dan tampil
bersama lantai deraunya.

## Vonis satu kalimat

Peringkat F244/F245 **bertahan pada geometri kedua dengan selisih yang sama
persis** (B gagal 8 lebih sedikit daripada A1 di kedua halaman) — sementara tiga
titik buta yang COLOR-04 beri nama ternyata menghasilkan **tepat satu** tuntutan
yang mengikat di antara keduanya, dan tuntutan itu **mustahil dipenuhi** oleh
halaman ini di tiga dari empat lengan.

## Reproduksi

```sh
node    experiments/COLOR-06/derive-graph2.js
python3 experiments/COLOR-06/analyze-graph2.py
```

Dijalankan ulang dari bersih, ketiga keluaran (`graph-p1.json`, `graph-p2.json`,
`graph2-receipt.json`) **identik byte**. `COLOR-01/` … `COLOR-04/`, `TASTE-01/`,
`REF-01/`, `tools/` tidak tersentuh (diperiksa lewat stempel waktu).

## Guard yang lulus sebelum satu angka dibaca

Sumber: `graph2-receipt.json` → `guards`.

| guard | hasil |
|---|---|
| seluruh pasangan COLOR-04 direproduksi persis pada specimen COLOR-03 | **83/83**, nol hilang, nol berubah, nol token menyimpang |
| angka K2 COLOR-04 direproduksi pada subset pasangan yang sama | **sama di keempat lengan** (penganalisis gagal keras bila tidak) |
| literal warna di `specimen-2.html` | **0** — heksadesimal, fungsional, dan nama warna CSS dipindai; setiap warna datang dari `var(--color-…)` |
| peran yang dipakai halaman kedua | seluruhnya ⊆ 37 peran `COLOR-03/system.json → roles` |
| ambang | dibaca dari `COLOR-04/thresholds.json` dan `COLOR-03/thresholds.json` saat dijalankan, diverifikasi identik (F169) |

Aturan baru karena itu **hanya menambah**, dan itu fakta yang diperiksa mesin,
bukan janji. 40 kunci baru ditambahkan pada halaman pertama.

## Lantai derau

| lantai | nilai | sumber |
|---|---|---|
| tangkapan | **0** — dua render berturut-turut identik byte, **kedua halaman × keempat lengan** | `graph2-receipt.json` → `noise_floors.capture` |
| kuantisasi | per pasangan per lengan, dari perturbasi ±1 byte pada kedua warna (27×27) | `pages.*.pairs[].arms.*.quantization_floor` |
| kuantisasi kelayakan | celah kekosongan dihitung ulang dengan tiap tetangga pada luminans ekstremnya (enumerasi 2ⁿ eksak) | `L3_feasibility.*.*.roles.*.infeasibility_gap_after_quantization` |
| silang-periksa warna glif | p1 **60 dari 61**; p2 **68 dari 68** cocok dengan warna deklaratif | `pages.*.foreground_cross_check` |
| matematika warna | deterministik; nol sampling | diimpor dari COLOR-01 |
| **resolusi dinyatakan di muka** | selisih ≤ 1 pasangan bukan selisih | diwarisi COLOR-03/COLOR-04 |

Sensus, bukan sampel: tidak ada distribusi sampling, jadi CI sampling tidak
berlaku dan sengaja tidak dilaporkan.

## L1 — harga tiga aturan baru

Sumber: `graph2-receipt.json` → `L1_rule_cost`.

| aturan | mengikat menurut `rule-spec.json` | p1 (dasbor) | p2 (artikel) |
|---|---|---:|---:|
| `containment_flush` | tidak | **+7** (0 mengikat · 7 diagnostic) | **+9** (0 · 9) |
| `text_flow` (G183) | hanya tautan warna-saja | **+0** | **+2** (1 mengikat · 1 diagnostic) |
| `mark_set` | tidak | **+30** (0 · 30) | **+64** (0 · 64) |

> **Dari tiga titik buta, hanya satu yang ternyata sebuah tuntutan.** Dua sisanya
> adalah kelengkapan graph. Ini kesimpulan yang klausul nol ketiga `protocol.md`
> tuntut ditulis bila S1 dan S3 benar dan S2 menghasilkan sedikit pasangan
> mengikat; ia dipicu oleh substansi, meski setengah S1 meleset (lihat di bawah).

**`containment_flush` mengembalikan tepat pasangan yang ia ditulis untuk
mengembalikannya.** Tujuh pasangan yang ia tambahkan di halaman pertama:

```
success-solid | surface     warning-solid | surface     danger-solid | surface
table-header | canvas       border-subtle | canvas
row-zebra | canvas          row-selected | canvas
```

Tiga yang pertama adalah **stripe status lawan kartu** — persis pasangan yang di
COLOR-04 hanya penurunan piksel bisa lihat (R4). Aturan DOM sekarang melihatnya
juga, lewat pernyataan umum, bukan kasus khusus. Tetapi ia tetap **diagnostic**,
karena containment tidak punya tuntutan normatif; menjadikannya mengikat akan
menyelundupkan kelas mengikat baru lewat pintu belakang aturan penurunan.

**`text_flow` tidak bisa menyala sama sekali di halaman pertama, dan sebabnya
mengoreksi COLOR-03.** Yang COLOR-03 sebut tautan adalah `<span class="link">`,
bukan `<a href>`, dan paragrafnya tidak punya teks lain di sekitarnya. Jadi
pasangan yang graph tulisan tangan COLOR-03 daftarkan sebagai kasus G183
**tidak berbentuk G183 di DOM-nya sendiri**. Aturan yang ditulis dari standar,
bukan dari ingatan saya tentang halaman itu, langsung menemukannya.

**`mark_set` melahirkan banyak dan memisahkan sedikit.** 30 pasangan di p1, 64 di
p2 — tetapi definisi mekanis "dua penanda dalam struktur berulang yang sama"
tidak bisa membedakan seri data dari tangga state atau dari dua permukaan
bersarang tanpa semantik. Pemeriksa pendamping (isyarat non-warna) menemukan
isyarat pada **13 dari 33** pasangan di p1 dan **45 dari 68** di p2. Karena
WCAG 1.4.1 menuntut isyarat non-warna tetapi **tidak menetapkan rasio**, seluruh
kelas ini diagnostic — dan itu ditulis di `rule-spec.json` sebelum hasil terlihat.

**Audit positif palsu:** dari 120 pasangan yang ketiga aturan baru lahirkan di
kedua halaman (`L1_rule_cost.false_positive_audit`; p1 38, p2 82), **1 mengikat
dan 119 diagnostic**.
Bila ketiganya dijadikan mengikat "karena terasa seperti tuntutan", laporan ini
akan memuat ratusan kegagalan yang tidak dituntut standar mana pun — kesalahan
yang bentuknya sama persis dengan 18 pasangan tulisan tangan yang K1 COLOR-04
tangkap.

**Sensitivitas yang `rule-spec.json` tuntut dilaporkan:** pilihan "selisih bobot
font ≥ 100 dihitung sebagai isyarat non-warna" **tidak membalik satu pasangan
pun** di kedua halaman (`weight_cue_sensitivity` = 0 dan 0). Kesimpulannya tidak
bergantung pada pilihan itu.

## L2 — replikasi peringkat pada halaman kedua

Sumber: `graph2-receipt.json` → `L2_replication`.

| | A0 | **A1** | **B** | C |
|---|---:|---:|---:|---:|
| p1 gagal / 35 mengikat | 10 | **14** | **6** | 3 |
| p2 gagal / 41 mengikat | 13 | **16** | **8** | 5 |
| p1 holdout | 1/20 | 6/20 | 3/20 | 3/20 |
| p2 holdout | 5/27 | 9/27 | 5/27 | 5/27 |
| p1 vonis di dalam lantai kuantisasi | 6 | 2 | 2 | 2 |
| p2 vonis di dalam lantai kuantisasi | 8 | 4 | 3 | 3 |

**S4 terkonfirmasi, dan lebih kuat daripada yang diprediksi.** Selisih B lawan A1
adalah **8 pada halaman pertama dan 8 pada halaman kedua** — bukan sekadar tanda
yang sama, melainkan besar yang sama, pada geometri yang berbeda, pada himpunan
pasangan yang berbeda, dengan berkas aturan yang tidak boleh disunting lagi.
Klausul nol yang menuntut F244/F245 dinyatakan **bergantung pada halaman** tidak
terpicu.

Halaman kedua adalah **holdout penuh** bagi keempat lengan: `role-spec-v1` dan
`role-spec-v2` dikunci sebelum halaman ini ada, dan tidak satu pun berkas mereka
disentuh. Keberimpitan pasangan turunan dengan sasaran mereka tetap **dihitung**,
bukan diasumsikan — 27 dari 41 pasangan mengikat halaman kedua berkelas
`holdout` terhadap v2.

**Angka holdout A0 masih harus dibaca bersama kapasitas.** A0 naik dari 1/20 ke
5/27, tetapi sebabnya tetap sama seperti F245: melebur 37 peran ke 6 warna
**menghapus** adjacency alih-alih menciptakan masalah. Halaman kedua sekadar
punya lebih banyak permukaan yang tidak bisa dilebur.

## S5 meleset, dan melesetnya adalah kabar baik

Laju kegagalan mengikat:

| | A0 | A1 | B | C |
|---|---:|---:|---:|---:|
| p1 | 28,5714 % | 40,0000 % | 17,1429 % | 8,5714 % |
| p2 | 31,7073 % | 39,0244 % | 19,5122 % | 12,1951 % |
| pergeseran | +3,14 pp | **−0,98 pp** | +2,37 pp | +3,62 pp |

Saya memprediksi sekurangnya dua lengan bergeser ≥ 5 poin persen. **Nol lengan
bergeser sebanyak itu.** Prediksinya meleset, dan yang ia ungkap justru lebih
berguna daripada kalau ia benar: mengganti dasbor dengan artikel — tata letak
lain, komponen lain, proporsi teks lain — hampir tidak menggeser laju kegagalan
satu lengan pun. Yang diukur ternyata **properti paletnya**, bukan properti
halamannya. Itu tepat yang harus benar supaya angka-angka sebelumnya berarti, dan
sampai sekarang saya belum pernah punya cara mengujinya.

## L3 — berapa warna yang halaman ini tuntut

Sumber: `graph2-receipt.json` → `L3_feasibility`. Ini **bukti, bukan pencarian**:
kontras WCAG hanya bergantung pada luminans relatif, jadi himpunan warna yang
memenuhi seluruh tetangga nyata sebuah peran dapat dihitung tertutup.

**Halaman pertama mereproduksi K3 COLOR-04 persis**: `text-on-action` kosong di
A1 dan B, tidak kosong di A0 dan C.

**Halaman kedua menemukan peran kedua, dan ia baru:**

| peran | A0 | A1 | B | C |
|---|---|---|---|---|
| `link` | kosong, **celah 0,000818** | kosong, celah 0,026518 | kosong, celah 0,022274 | kosong, celah 0,022274 |
| `text-on-action` | tidak | kosong, celah 0,009587 | kosong, celah 0,017260 | tidak |

> **Kekosongan A0 pada `link` TIDAK bertahan terhadap lantai kuantisasi** dan
> karena itu **tidak dilaporkan sebagai kemustahilan**. Celahnya 0,000818 dalam
> luminans; setelah tiap tetangga digeser ±1 byte ke arah yang paling memperkecil
> celah, celahnya jatuh ke ≤ 0. Tiga lengan lain bertahan.

Untuk lengan C, tetangga nyata `link` dan tuntutannya:

```
vs canvas       Y 0,885871   4,5:1  (teks)        ⇒ Y ≤ 0,157935
vs surface-low  Y 0,682077   4,5:1  (teks)        ⇒ Y ≤ 0,112684
vs text-primary Y 0,033177   3,0:1  (text_flow)   ⇒ Y ≥ 0,199531
```

Irisannya kosong dengan celah 0,022274. **Tidak ada warna di seluruh sRGB** yang
bisa menjadi tautan warna-saja di halaman ini: yang cukup gelap untuk terbaca di
atas kanvas dan di atas permukaan tenggelam terlalu dekat dengan warna teks
tubuh. Ini bukan cacat solver dan bukan cacat ramp — ia aritmetika dari tetangga
yang halaman itu sendiri punya, dan jalan keluarnya bukan warna lain melainkan
**isyarat non-warna**, yang memang yang G183 sarankan dan yang tautan kedua di
halaman itu tunjukkan.

### Pembalikan yang layak dicatat

Satu-satunya pasangan mengikat baru, `text_flow/colour_only_link|link|text-primary`:

| | A0 | A1 | **B** | **C** | ambang |
|---|---:|---:|---:|---:|---:|
| nilai | 5,3339 | 4,0295 | **1,7713** | **1,7713** | 3,0 |
| lantai kuantisasi | 0,1001 | 0,0797 | 0,0480 | 0,0480 | |
| lulus | ya | ya | **tidak** | **tidak** | |

Pada pasangan ini urutannya **terbalik**: kedua lengan derivasi sRGB lulus, kedua
lengan tata bahasa gagal, dengan margin jauh di atas lantai. Sebabnya struktural:
tata bahasa menempatkan `link` pada langkah ramp yang gelap (`#a72800`), dan
langkah gelap itu terlalu dekat dengan teks tubuh. Ini tidak membalik L2 — B
tetap unggul 8 pasangan — tetapi ia contoh konkret bahwa keunggulan itu **bukan
dominasi**, dan sebuah tuntutan yang tata bahasanya tidak pernah dengar bisa
menghukumnya.

## Status prediksi terpraregistrasi

| id | prediksi | hasil | status |
|---|---|---|---|
| S1 | `containment_flush` menambah ≥ 8 pasangan di p1, dan 0 mengikat | +7, dan 0 mengikat | **MELESET** (paruh kedua benar) |
| S2 | `text_flow` 1–6 pasangan mengikat, dan **keempat** lengan gagal ≥ 1 | 1 pasangan; A0 dan A1 **lulus** | **MELESET** (paruh pertama benar) |
| S3 | `mark_set` menghasilkan 0 pasangan mengikat | 0 | **terkonfirmasi** |
| S4 | pada halaman kedua B gagal ≥ 2 lebih sedikit daripada A1 | 8 lebih sedikit (dan 8 di p1) | **terkonfirmasi** |
| S5 | ≥ 2 lengan bergeser ≥ 5 poin persen antar halaman | 0 lengan | **MELESET** |
| S6 | ≥ 1 peran berhimpunan-kosong di p2, dan `text-on-action` bukan satu-satunya | `link` kosong di 3 lengan (tahan lantai); `text-on-action` di 2 | **terkonfirmasi** |

Tiga dari enam. Klausul nol yang menuntut penarikan F244/F245 **tidak terpicu**;
klausul nol S2 (yang berbunyi bila `text_flow` menghasilkan **nol** pasangan
mengikat) juga **tidak terpicu**, karena ia menghasilkan satu.

## Penyimpangan dan perubahan instrumen yang wajib dilaporkan

`protocol.md` kriteria berhenti 4 menetapkan maksimum **10** iterasi perbaikan.
Terpakai **3** — di bawah anggaran, untuk pertama kalinya sejak COLOR-03.

| # | apa | kapan |
|---|---|---|
| 1 | pemindai literal warna memakai `indexOf` untuk posisi kecocokan, sehingga kemunculan kedua dan seterusnya salah dibaca; diganti `exec` beriterasi | sebelum satu angka hasil |
| 2 | `resolve()` sempat diberi cabang `declared` yang menyimpang dari COLOR-04; dikembalikan ke perilaku COLOR-04 supaya angka K2 tereproduksi | sebelum satu angka hasil |
| 3 | **celah kekosongan + lantai kuantisasinya ditambahkan ke L3 SETELAH angka pertama terlihat** | sesudah angka pertama |

Perubahan ke-3 wajib dibaca dengan mata terbuka. Ia **bukan** perubahan aturan
dan **bukan** perubahan ambang — keduanya dilarang kriteria berhenti 1 dan 2 —
melainkan penambahan pelaporan lantai derau, yang `ATURAN-HARNESS.md` justru
tuntut. Tetapi ia **mengubah satu vonis**: tanpa ia, laporan ini akan berbunyi
"`link` mustahil di keempat lengan", padahal untuk A0 celahnya 0,000818 dan
berada di dalam lantai. Alasan ia ditambahkan adalah karena angka A0 terlalu
dekat untuk dipanggil tanpa lantainya — dan itu persis alasan yang benar, tetapi
ia tetap sebuah penambahan sesudah melihat hasil, dan dicatat sebagai itu.

## Batas klaim

- **Taste, mutu, dan "expert" TIDAK diuji.** Yang diukur kebenaran adjacency yang
  dapat dihitung. Tidak satu pun angka di sini boleh dibaca sebagai penilaian
  rancangan.
- Halaman kedua **saya yang menulis**, dan saya tahu palet keempat lengan. Pagar
  terhadap itu: inventarisnya dikunci di protokol sebelum aturan dikodekan, dan
  markup-nya **nol literal warna** (diperiksa mesin). Pagar itu tidak menghapus
  bias pemilihan komponen; ia hanya membuatnya tidak bisa lewat sebagai warna.
- Graph **lengkap terhadap aturan yang dideklarasikan**, bukan lengkap mutlak.
  Titik buta yang masih terbuka: `containment_flush` memakai keberimpitan tepi,
  bukan visibilitas per piksel; `mark_set` tidak bisa memisahkan seri dari state
  tanpa semantik; G183 juga menuntut isyarat pada hover/focus, yang tidak dapat
  diturunkan dari satu render statis dan **tidak diklaim diuji**.
- Kebijakan jenis→ambang tetap **pemetaan lingkup WCAG ke DOM**, dan pemetaan itu
  pilihan saya. Dua carve-out yang F245 catat (kontrol nonaktif, konten inert di
  balik scrim) **masih tidak dikecualikan**, dan masih gagal di hampir semua
  lengan pada kedua halaman, jadi masih tidak menggeser perbandingan.
- Satu tema, viewport 1440×900, `deviceScaleFactor` 1. Yang bertambah adalah
  halaman, bukan tema maupun viewport.
- Tidak ada lengan baru dibuat dan tidak ada palet diubah.
- **`vet.js` tidak dijalankan**; kedua specimen bukan artefak hero.
- Komposisi tetap **tanpa gerbang**; mata manusia satu-satunya saluran.

## Kontaminasi yang sudah dideklarasikan di muka

`protocol.md` menyatakan sebelum eksekusi: karena graph halaman kedua dilaporkan
penuh, lengan yang membaca graph turunan **tidak boleh** memakai halaman kedua
sebagai holdout. Deklarasi itu berlaku. Ia butuh **halaman ketiga**.

## Yang seharusnya dikerjakan berikutnya

1. **Kelayakan gabungan sebagai masukan generator, bukan sebagai audit.** L3
   sekarang membuktikan kapan sebuah peran mustahil sebelum satu warna dipilih.
   Generator yang membaca bukti itu bisa memecah peran atau menuntut isyarat
   non-warna alih-alih mencari warna yang tidak ada. Holdout-nya wajib halaman
   ketiga.
2. **Isyarat non-warna sebagai keluaran, bukan sebagai catatan kaki.** Baik G183
   maupun 1.4.1 menyelesaikan masalahnya dengan isyarat, bukan dengan rasio. Tidak
   ada satu pun eksperimen sejauh ini yang memperlakukan isyarat sebagai sesuatu
   yang sistem warna keluarkan.
3. Tidak ada satu pun hasil di sini yang mendekati "apakah halaman ini bagus".
   Untuk itu satu-satunya jalan tetap **JUDGE-02**.
