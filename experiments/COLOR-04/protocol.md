# COLOR-04 — graph adjacency diturunkan dari DOM

## Status

Dikunci 10 Agustus 2026, **sebelum** deriver, kebijakan ambang, dan analisis apa
pun ditulis, dan sebelum satu angka hasilnya diketahui. COLOR-01, COLOR-02, dan
COLOR-03 dipertahankan utuh; eksperimen ini tidak menyunting berkas, gerbang,
ambang, atau instrumen milik ketiganya (`ATURAN-HARNESS.md` §3.2).

Latar: F244 / `experiments/COLOR-03/results.md`. Jurnal: `halusinasi/80.md`.

## Pertanyaan

Setiap kegagalan holdout segar COLOR-03 berbentuk sama: sebuah peran bersentuhan
dengan sebuah bidang di DOM dan tidak ada berkas aturan yang menuliskannya.
Menuliskannya satu per satu memindahkan pasangan dari holdout ke sasaran, yaitu
menaikkan angka lulus tanpa menaikkan bukti — lingkaran yang sudah terukur dua
kali (F243, F244).

> Daftar tetangga tidak perlu ditulis. Ia adalah fakta geometris tentang DOM yang
> dirender. **Turunkan ia secara mekanis, lalu ukur seberapa jauh berkas aturan
> yang ditulis tangan meleset darinya.**

Klaim mutu/taste/expert **tidak diuji di sini dan dilarang disimpulkan dari
sini** (`ATURAN-HARNESS.md` §4).

## Tiga keluaran, dan tidak satu pun bergantung pada lengan baru

| # | keluaran | kenapa ia berguna apa pun hasilnya |
|---|---|---|
| **K1** | **celah cakupan** — berapa adjacency yang benar-benar ada, berapa yang graph audit tulisan tangan COLOR-03 lihat, berapa yang berkas aturan sasar | mengukur seberapa besar kurasi tangan memilihkan hasilnya sendiri |
| **K2** | **audit graph penuh** atas keempat lengan yang sudah ada (A0, A1, B, C) | menguji apakah peringkat F244 bertahan ketika himpunan pasangannya bukan pilihan tangan saya |
| **K3** | **analisis kelayakan** — untuk tiap peran, adakah SATU warna yang memenuhi seluruh tetangga nyatanya | **bukti, bukan pencarian**; bila himpunannya kosong, yang kurang adalah peran, bukan solver |

Tidak ada lengan baru di protokol ini. Menambah lengan yang membaca graph turunan
lalu mengauditnya pada halaman yang sama adalah tautologi; holdout untuk lengan
seperti itu wajib berupa **halaman lain**, dan itu protokol berikutnya.

## Instrumen — lengan identitas

Agar graph menjadi milik DOM dan bukan milik palet, penurunannya dijalankan pada
palet **sentinel**: setiap peran menerima satu warna unik, dan himpunan warna itu
**diverifikasi bebas alias** — tidak ada campuran dua sentinel pada rasio 1/255
mana pun yang sama dengan sentinel ketiga. Pemetaan warna→peran karena itu tidak
ambigu, termasuk untuk lengan A0 yang memetakan 37 peran ke 6 warna.

Specimen yang dipakai adalah `experiments/COLOR-03/specimen.html` **apa adanya**.
Ia tidak disalin dan tidak disunting: paletnya ditimpa saat render lewat injeksi
`<style>` setelah `load`, dengan spesifisitas yang sama sehingga aturan terakhir
menang. Geometri keempat lengan dan lengan identitas karena itu identik menurut
**konstruksi**, bukan menurut kehati-hatian.

### Dua penurunan yang saling memeriksa

**Penurunan DOM** (primer). Untuk setiap elemen:

| jenis pasangan | dari | ke |
|---|---|---|
| `text` | `color` elemen yang punya simpul teks langsung | latar efektif di posisi elemen itu |
| `border` | tiap sisi `border-*-color` yang terlihat | latar sendiri **dan** latar di belakangnya |
| `outline` | `outline-color` yang terlihat | latar sendiri **dan** latar di belakangnya |
| `graphic` | `fill`/`stroke` SVG yang terlihat | latar efektif di belakangnya |
| `containment` | latar elemen yang mengecat latarnya sendiri | latar nenek moyang terdekat yang mengecat |
| `sibling` | dua kotak yang mengecat latar dan tepinya bersentuhan ≤ 1 px dengan tumpang tindih pada sumbu lain | satu sama lain |

Latar efektif dihitung dengan compositing alpha ke atas rantai nenek moyang,
sehingga panel beralpha dan scrim menghasilkan label komposit yang dicatat penuh
dengan rantainya, bukan disamarkan sebagai token.

**Penurunan piksel** (pemeriksa silang). Dua warna sentinel **eksak** yang
bertetangga 4-arah pada tangkapan dihitung berpasangan. Piksel campuran
(antialias) tidak diberi peran dan dilewati — konservatif menurut konstruksi.
Ketidaksepakatan kedua penurunan **dilaporkan sebagai angka**, tidak didiamkan;
keduanya memang punya titik buta yang berbeda dan itu justru gunanya.

## Kebijakan ambang — ditulis per JENIS pasangan, bukan per peran

Ini pagar terpenting protokol ini. Menuntut 3:1 untuk setiap bidang yang
bersentuhan akan melahirkan ratusan kegagalan palsu: dua bidang dekoratif yang
bersentuhan tidak punya tuntutan normatif apa pun. Karena itu **hanya pasangan
yang punya dasar standar yang mengikat**, dan kebijakannya ditulis per jenis
sehingga ia tidak bisa disetel ke arah lengan mana pun.

| jenis | mengikat? | ambang | dasar |
|---|---|---|---|
| `text` (< 24 px, atau < 18,66 px bold) | **ya** | `wcag.text_normal_minimum` | WCAG 1.4.3, tanpa syarat |
| `text` besar (≥ 24 px, atau ≥ 18,66 px bold) | **ya** | `wcag.text_large_minimum` | WCAG 1.4.3 |
| `border` / `outline` pada **kontrol** (`button`, `input`, `select`, `textarea`, `[role]`, elemen dengan `outline` fokus) | **ya** | `wcag.non_text_minimum` | WCAG 1.4.11 |
| `graphic` (stroke/fill SVG pembawa informasi) | **ya** | `wcag.non_text_minimum` | WCAG 1.4.11 objek grafis |
| `border` / `outline` bukan pada kontrol | tidak | — | dekorasi; dilaporkan sebagai diagnostic ΔL |
| `containment`, `sibling` | tidak | — | tidak ada tuntutan normatif; dilaporkan sebagai diagnostic ΔL |

Ambang **dibaca** dari `thresholds.json` lewat kunci bertitik dan tidak pernah
ditulis sebagai konstanta (F169). Ambang COLOR-04 diwarisi utuh dari COLOR-03 dan
kesamaannya diverifikasi saat dijalankan; **tidak ada ambang baru**.

Ukuran font dan tag elemen dibaca dari DOM, jadi penetapan jenis pasangan
**dihitung, tidak dilabeli tangan** — konsekuensinya juga: bila kebijakan ini
salah, ia salah untuk keempat lengan dengan cara yang sama.

## Status bukti

Graph turunan **tidak pernah dibaca** oleh generator mana pun. `role-spec-v1` dan
`role-spec-v2` dikunci sebelum COLOR-04 ada, dan berkas mereka tidak disentuh.
Karena itu, untuk keempat lengan, **seluruh graph turunan adalah holdout** kecuali
pada pasangan yang kebetulan berimpit dengan sasaran mereka sendiri — dan
keberimpitan itu dihitung, bukan diasumsikan, dengan pengklasifikasi yang sama
seperti COLOR-03.

## Analisis kelayakan (K3) — bukti, bukan pencarian

Untuk sebuah peran R dengan himpunan tetangga nyata N(R) yang diambil dari graph
turunan, dan warna tetangga **sebagaimana lengan itu memilihnya**:

Kontras WCAG hanya bergantung pada luminans relatif, jadi himpunan warna yang
memenuhi ambang t terhadap satu tetangga berluminans Yn adalah gabungan dua
interval tertutup:

    Y ≥ t·(Yn + 0,05) − 0,05      (sisi terang)
    Y ≤ (Yn + 0,05)/t − 0,05      (sisi gelap)

Himpunan layak R adalah irisan gabungan itu atas seluruh N(R), dipotong [0, 1].
Bila irisannya **kosong**, tidak ada warna di seluruh sRGB — bukan hanya di ramp
keluarganya — yang bisa memenuhi seluruh tetangga R. Itu **bukti**: tidak ada
solver, ramp, atau keluarga yang menolong, dan yang kurang adalah **peran**.

Bila kosong, dilaporkan juga **partisi minimum** N(R): jumlah kelompok terkecil
sehingga setiap kelompok punya himpunan layak tak-kosong. Angka itu adalah berapa
warna berbeda yang halaman ini **tuntut** untuk peran tersebut.

Batas yang wajib ikut: pernyataan ini **bersyarat pada warna tetangga yang lengan
itu pilih**. Membebaskan tetangganya ikut bergerak adalah pertanyaan lain dan
tidak dijawab di sini.

## Prediksi terpraregistrasi

Ditulis sebelum eksekusi. Dilaporkan apa adanya, benar atau meleset (F189).

| id | prediksi | kekuatan bukti bila benar |
|---|---|---|
| **R1** | ≥ 10 pasangan-peran **mengikat** yang berbeda ada di DOM tetapi tidak pernah diukur graph audit tulisan tangan COLOR-03 | sedang — mengukur besar kurasi tangan |
| **R2** | pada graph turunan yang mengikat, B gagal ≥ 2 lebih sedikit daripada A1 (peringkat F244 bertahan) | kuat bila benar — peringkat itu tidak lahir dari pilihan pasangan saya |
| **R3** | **`text-on-action` punya himpunan layak KOSONG di lengan C**, dan jumlah peran berhimpunan-kosong di C berada di 1–4 | kuat bila benar — mengubah kegagalan Q4 COLOR-03 dari cacat aturan menjadi kemustahilan aritmetika |
| **R4** | penurunan DOM menemukan ≥ 10 pasangan `text` yang penurunan piksel lewatkan, **dan** penurunan piksel menemukan ≥ 1 pasangan yang penurunan DOM lewatkan | sedang — dua titik buta yang berbeda, saling memeriksa |
| **R5** | untuk **setiap** lengan, laju kegagalan pada graph turunan yang mengikat lebih tinggi daripada laju kegagalan pada 56 pasangan tulisan tangan COLOR-03 | sedang — graph tulisan tangan optimistis bagi semua, bukan bagi satu |

**Klausul nol yang mengikat:**

- Bila R2 meleset — bila peringkat B/A1 runtuh pada graph yang tidak saya kurasi —
  maka temuan F244 "tata bahasa membeli generalisasi" **wajib dinyatakan sebagai
  artefak pemilihan pasangan**, dan itu harus ditulis dengan kalimat itu juga.
- Bila R3 meleset dan tidak ada satu pun peran berhimpunan-kosong, maka klaim
  "halaman menuntut lebih banyak peran" **tidak didukung** dan kegagalan Q4
  COLOR-03 tetap berupa cacat aturan, bukan kemustahilan.
- Bila celah cakupan ternyata kecil (R1 meleset), maka kurasi tangan saya **tidak**
  seburuk dugaan saya, dan itu dilaporkan sebagai koreksi terhadap alasan
  COLOR-04 dijalankan.

## Kriteria berhenti

1. Ambang tidak boleh disentuh setelah hasil terlihat; `thresholds.json` dikunci
   bersama berkas ini dan hanya mewarisi COLOR-03.
2. **Kebijakan jenis→ambang dikunci bersama berkas ini.** Ia tidak boleh diubah
   setelah melihat pasangan mana yang gagal, dan tidak boleh diberi pengecualian
   per peran atau per elemen.
3. Aturan penurunan tidak boleh ditambah atau dikurangi setelah hasil terlihat.
   Bila sebuah adjacency nyata terlewat oleh kedua penurunan, itu **dilaporkan
   sebagai keterbatasan instrumen**, bukan ditambal dengan kasus khusus.
4. Specimen COLOR-03 tidak boleh disunting. Bila sesuatu tidak bisa diturunkan
   tanpa menyuntingnya, lapor tidak bisa.
5. Maksimum 5 iterasi perbaikan **bug** pada deriver/penganalisis; setelah itu
   lapor apa adanya.

## Artefak wajib

- `thresholds.json`, `pair-policy.json`, `identity-spec.json` — masukan, dikunci
  sebelum deriver;
- `derive-graph.js` → `graph.json` (pasangan + provenance DOM/piksel/keduanya),
  `render/`;
- `analyze-graph.py` → `graph-receipt.json` (K1 cakupan, K2 audit empat lengan,
  K3 kelayakan);
- `results.md` — K1/K2/K3 terpisah, lantai derau berdampingan, status R1–R5.

## Yang eksperimen ini TIDAK lakukan

- Tidak membuat lengan baru, dan tidak mengubah satu pun palet yang ada.
- Tidak menjalankan `vet.js`: specimen bukan artefak hero.
- Tidak mengklaim palet mana pun lebih indah, lebih expert, atau layak kirim.
- Tidak memakai hasilnya untuk memilih best-of-n (`ATURAN-HARNESS.md` §3.6).
- Tidak menguji manusia, tidak menguji tema gelap, viewport lain, atau brief lain.
- Tidak mengklaim graph turunan **lengkap**. Ia lengkap terhadap aturan penurunan
  yang dideklarasikan di atas, dan aturan itu punya titik buta yang dilaporkan.
- Komposisi tetap **tanpa gerbang**; mata manusia satu-satunya saluran.
