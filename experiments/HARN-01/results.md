# HARN-01 — hasil: syarat harness bukan (atau bukan hanya) penguncinya

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md`, dikunci sebelum satu artefak pun dibuat
**Penjaga berkas: BERSIH.** Prompt HC **byte-identik** dengan `UNPIN-02/agent-prompt-FR.md`; HN berbeda hanya pada blok `data-el`; **JSON aturan tidak tersentuh**.

---

## 0. Vonis satu paragraf

Menyajikan kesembilan `data-el` sebagai **himpunan tak-berurut dengan netralitas
letak dinyatakan** — nama sama, jumlah sama, JSON aturan sama — **tidak
menggerakkan apa pun**. HN 0 dari 5 terpusat, sama dengan kontrol, dan ukuran
kontinunya praktis tak bergerak (median \|textX − 0,5\| **0,0935 → 0,0905**).
Garis dasar proyek naik jadi **0 dari 40**. Yang justru mencolok datang dari
kontrolnya: berkas aturan v3 yang **sama persis** kini lolos lantai G6 **0 dari
5**, padahal tiga batch sebelumnya 4/5.

## 1. Cek validitas lulus lebih dulu

Kesembilan `data-el` hadir di **10 dari 10** artefak. Instrumen tidak rusak, jadi
angka di bawah sah dibaca.

## 2. UKURAN UTAMA — vonis praregistrasi

Kriteria TERPUSAT (F186): `split ≤ 0,0106` **DAN** `|textX − 0,5| ≤ 0,03`.
**Kontrol kriteria lulus: tepat 4 dari 13 referensi.**

| artefak | `split` | `textX` | \|textX−0,5\| | terpusat? |
|---|---|---|---|---|
| HC1 | 0,0699 | 0,4065 | 0,0935 | — |
| HC2 | 0,1171 | 0,3743 | 0,1257 | — |
| HC3 | 0,0975 | 0,3797 | 0,1203 | — |
| HC4 | 0,1358 | 0,5081 | 0,0081 | — |
| HC5 | 0,1207 | 0,4268 | 0,0732 | — |
| HN1 | 0,1108 | 0,3665 | 0,1335 | — |
| HN2 | 0,1625 | 0,4095 | 0,0905 | — |
| HN3 | 0,1506 | 0,4636 | 0,0364 | — |
| HN4 | 0,1419 | 0,6028 | 0,1028 | — |
| HN5 | 0,1341 | 0,4936 | 0,0064 | — |

| prediksi | hasil | |
|---|---|---|
| HC terpusat 0 dari 5 | **0 dari 5** | **KENA** |
| **HN terpusat ≥ 1 dari 5** | **0 dari 5** | **MELESET** |
| median \|textX−0,5\| HN < HC | 0,0905 lawan 0,0935 | **selisih 0,0030 — tak berarti** |
| kesembilan `data-el` di 10 artefak | **10 dari 10** | **KENA** |

Median `split` justru **naik**: HC 0,1171 → HN 0,1419.

Sel praregistrasi §4 yang terpicu: **"HN 0 · HC 0, \|textX−0,5\| tak bergerak —
F190c tidak terkonfirmasi lewat jalur ini."**

**Prediksi pribadi saya (HN 0–1, keyakinan rendah) — bagian "0" kena, tetapi
saya sudah menulis di praregistrasi bahwa dugaan saya yang lebih kuat adalah
inventarisnya, bukan urutannya. Itu yang tersisa, dan itu tidak dapat diuji.**

## 3. Mata sepakat

Sepuluh dari sepuluh tetap teks-kiri/panel-kanan. HN4 memakai mozaik full-bleed
yang menyentuh tiga tepi (itu yang menarik `textX`-nya ke 0,6028 — kisi halusnya
masuk kelas "teks", confound F183 yang sudah didokumentasikan), tetapi
kerangkanya tidak berubah.

**Garis dasar: 0 dari 40** artefak beraturan, lintas **enam** batch dan tiga
berkas aturan.

## 4. Yang tersisa, dan kenapa ia batas keras

Tiga kandidat F190 kini: (a) `why` sebagai catatan kaki — diuji, nihil (F189);
(b) dua baris kalah suara — belum diuji sendiri; (c) syarat harness — **penyajian
diuji di sini, nihil.**

Yang belum dan **tidak dapat** diuji: **inventaris namanya sendiri.** Sembilan
nama itu adalah selektor yang dipakai `composition.js`, `rules-compliance.js`,
`render-defects.js`, `g3-robustness.js`, dan `text-legibility.js`. Menghapus atau
menggantinya membuat batch tak terukur oleh instrumen mana pun yang menghasilkan
seluruh angka proyek ini.

Jadi hipotesis "inventaris `data-el` yang mengunci kerangka" **berdiri tanpa bisa
diuji dengan alat yang ada**. Itu dinyatakan sekarang sebagai batas, bukan
disimpulkan nanti sebagai temuan.

Jalan keluar yang mungkin, dicatat untuk nanti: menambah nama **opsional**
(mis. `figure`, `panel`) tanpa menghapus yang sembilan — instrumen tetap jalan,
inventarisnya berubah. Itu percobaan berbeda dengan variabel berbeda.

## 5. Yang mencolok justru dari kontrolnya

| | HC | HN |
|---|---|---|
| median density | 0,0688 | 0,0884 |
| **G6 lantai** | **0 dari 5** | **5 dari 5** |
| `render-defects` bersih | — | — (8 dari 10 gabungan) |
| `mark-contrast` | bersih 5/5 | bersih 5/5 |
| elemen sulit dibaca | **3** (HC2) | **0** |

Berkas aturan v3 yang **sama persis**, lima batch:

| batch | median density | lolos lantai G6 v2 |
|---|---|---|
| RF (DETAIL-04) | 0,0833 | 4/5 |
| FR (UNPIN-02) | 0,1006 | 4/5 |
| FT (UNPIN-03) | 0,0893 | 4/5 |
| CC (WHY-01) | 0,0758 | 2/5 |
| **HC (HARN-01)** | **0,0688** | **0 dari 5** |

Rentang **0,0318**, sd **0,0123** — naik lagi dari 0,0248 (empat batch) dan
0,0173 (tiga batch). **Sebaran itu belum konvergen, dan setiap batch baru
melebarkannya.**

Dan vonis gerbangnya bergerak **4/5 → 0/5 pada berkas yang tidak berubah satu
karakter pun**. F191 diperkuat sekuat mungkin: **vonis gerbang pada n=5 adalah
sifat batch, bukan sifat berkas aturan.** Klaim gerbang apa pun dari satu batch
tidak boleh dipercaya, termasuk yang sudah terbit.

## 6. Batas

- Perlakuan menyentuh **penyajian**, bukan **inventaris** (§4). Hasil nol tidak
  menyingkirkan hipotesis inventaris.
- n=5 per lengan, dan §5 baru saja menunjukkan seberapa besar itu berayun.
- HN lebih baik daripada HC di hampir semua ukuran sekunder — **tidak
  diatribusikan**, karena selisih sebesar itu ada di dalam ayunan batch §5.
- Satu brief, satu model, satu viewport.
