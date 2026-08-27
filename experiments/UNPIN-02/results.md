# UNPIN-02 — hasil: F157 TIDAK bereplikasi

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md`, dikunci sebelum satu artefak pun dibuat
**Artefak angka:** `measure/{detail-density,visual-distance,defects,legibility,mark-contrast,g3}.json`, `runs/{FR,BR}1..5/`
**Penjaga berkas: BERSIH** — sepuluh agent, tak satu pun menyentuh berkas di luar sasarannya.

---

## 0. Vonis satu paragraf

Arm B dijalankan ulang dengan berkas aturan yang sama persis, model sama, brief
sama, dan **kali ini berpasangan dalam satu batch dengan kondisi nilai-dipaku**.
Kepadatan detailnya **tidak bereplikasi**: median 0,1882 → **0,0964**, dan
selisih terhadap arm berpasangannya **−0,0042 — nol, dengan tanda terbalik**.
Ukuran utama UNPIN-01 (`chroma`) juga tidak bereplikasi. Yang bereplikasi:
`tone`, dan satu pengamatan yang menjelaskan seluruhnya — **sepuluh agent di dua
batch, semuanya diberi kebebasan memilih aksen, semuanya memilih jingga laterit,
warna yang sama dengan yang dipaku berkas aturan.**

## 1. Kontrol manifest — lima grup wajib mereproduksi, lima lulus

| grup | saluran | terbitan | di sini |
|---|---|---|---|
| H | chroma | 0,97107 | **0,97107** |
| N | chroma | 0,88581 | **0,88581** |
| RF | chroma | 0,29107 | **0,29107** |
| A | chroma | 0,62536 | **0,62536** |
| B | chroma | 0,51311 | **0,51311** |

Density: H 0,1429 · N 0,0761 · RF 0,0833 · A 0,1362 · B 0,1882 — kelimanya sama
dengan terbitan. Lantai ekstraksi nol persis; lantai tangkapan `chroma` 0,00425.

**Manifest dan alat benar. Yang berbeda ada di artefaknya.**

## 2. UKURAN UTAMA — G6, dan vonis praregistrasi

| | per artefak | median | lolos 0,1191 | persistence |
|---|---|---|---|---|
| **FR** (dipaku) | 0,1054 · 0,0827 · 0,1006 · **0,1508** · 0,0614 | **0,1006** | **1 dari 5** | 0,8172 |
| **BR** (tuntutan) | 0,0954 · **0,1218** · 0,0964 · 0,0592 · **0,1226** | **0,0964** | **2 dari 5** | 0,8807 |

**Selisih BR − FR = −0,0042.**

Penjaga persistence lulus di kedua arm (≥0,68), jadi angka rendah ini **bukan**
artefak tekstur di bawah ambang lihat — ia bacaan yang sah.

### Vonis terhadap prediksi yang dikunci

| prediksi | hasil |
|---|---|
| median BR 0,13–0,24 | **0,0964 — MELESET**, jauh di bawah |
| BR ≥ 4 dari 5 lolos | **2 dari 5 — MELESET** |
| median FR 0,06–0,11 | **0,1006 — KENA** |
| FR ≤ 1 dari 5 lolos | **1 dari 5 — KENA** |
| BR − FR ≥ +0,04 | **−0,0042 — MELESET, tandanya terbalik** |

Sel tabel praregistrasi §4 yang terpicu adalah **"BR rendah (≤2 dari 5) · FR
rendah"**, yang artinya sudah ditetapkan sebelum data ada:

> **F157 tidak bereplikasi. Batch UNPIN-01 beruntung. Semua rencana yang bertumpu
> padanya batal.**

## 3. Angka yang paling penting dari percobaan ini: sebaran antar-batch

Percobaan ini menghasilkan dua pasang **aturan identik, batch berbeda** — besaran
yang belum pernah diukur di proyek ini.

| berkas aturan | batch 1 | batch 2 | selisih |
|---|---|---|---|
| tuntutan (arm B) | B **0,1882** | BR **0,0964** | **0,0918** |
| nilai dipaku | RF **0,0833** | FR **0,1006** | 0,0173 |

Efek yang diklaim UNPIN-01 (RF → B) besarnya **0,1049**. Ayunan antar-batch pada
**aturan yang sama persis** adalah **0,0918** — **88% dari efek itu**.

Distribusi B dan BR nyaris tidak bertumpang: minimum B (0,1326) di atas maksimum
BR (0,1226). Ini bukan ketidakstabilan median pada n=5; **seluruh distribusinya
bergeser** dengan berkas aturan yang tidak berubah satu karakter pun.

Perhatikan juga asimetrinya: kondisi **dipaku** stabil antar-batch (0,0173),
kondisi **dilepas** berayun lima kali lebih jauh (0,0918). Melepas pakuan tidak
menaikkan kepadatan — ia menaikkan **ragam hasil**.

## 4. Kenapa: sepuluh agent bebas memilih, sepuluh memilih warna yang sama

| kondisi | aksen |
|---|---|
| **FR** (dipaku) | `rgb(176,74,30)` × 5 — nilai berkas aturan |
| **BR** (bebas) | `#A85528` · `#B1502E` · `rgb(196,90,42)` · `rgb(180,108,42)` · `rgb(178,84,34)` |
| **B** (bebas, batch 1) | `#9E4520` · `#B4531F` · `#B4471F` · `#B4522A` · `#D9743A` |

Sepuluh agent, dua batch terpisah, aturan yang **tidak menyebut satu warna pun** —
dan kesepuluhnya memilih jingga laterit. BR5 `rgb(178,84,34)` praktis identik
dengan nilai yang dipaku `rgb(176,74,30)`.

Ground-nya sama: FR memakai `#F3F0E9` lima kali (nilai dipaku); BR memilih sendiri
`#F3EEE4` · `#F2EAD9` · `#E7DEC9` · `#EEE8DB` · `#F2ECE3` — kertas hangat semua,
dan **semuanya bertetangga dengan nilai yang dipaku.**

Mekanismenya terbaca: aturan melarang default yang paling jelas
(`cacatYangDitiru`: "hijau-gelap dengan aksen lime karena itu yang biasa muncul
untuk brief lingkungan"). Setelah default pertama dilarang, brief-nya tentang
**tanah**, dan model jatuh ke default kedua — jingga tanah — setiap kali.

Dan nilai yang dipaku berkas aturan dibenarkan di berkas itu sendiri dengan
"*Warna laterit — tanah itu sendiri*". **Pakuan itu tidak pernah jadi batasan; ia
deskripsi dari apa yang model akan pilih sendiri.** Melepasnya karena itu tidak
membeli apa-apa — persis yang terukur.

Ini bentuk baru F58 (konvergensi gaya rumah): bukan hanya model punya selera
sendiri, tetapi **melarang default hanya memindahkan konvergensinya satu langkah**.

## 5. Saluran G5 — satu bereplikasi, sisanya tidak

| saluran | RF (b1) | B (b1) | **FR (b2)** | **BR (b2)** | BR − FR | arah b1 terulang? |
|---|---|---|---|---|---|---|
| chroma | 0,2911 | 0,5131 | **0,3171** | **0,3055** | **−0,0116** | **tidak** |
| tone | 0,2110 | 0,8646 | **0,3592** | **0,8122** | **+0,4529** | **ya, kuat** |
| ink | 0,0718 | 0,1904 | **0,2699** | **0,1305** | −0,1394 | tidak (terbalik) |
| neural | 0,1949 | 0,1277 | **0,2168** | **0,1824** | −0,0344 | ya, lemah |
| edge | 0,0748 | 0,1178 | **0,0783** | **0,0854** | +0,0072 | ya, jauh lebih kecil |
| edgeVis | 0,0595 | 0,0951 | **0,0648** | **0,0693** | +0,0045 | ya, jauh lebih kecil |

**`tone` satu-satunya yang bereplikasi kuat, dan ia terkontrol berpasangan.**
BR 0,8122 tetap **di atas pita dalam-H (0,7814)**, sama seperti B 0,8646. Mekanisme
UNPIN-01 §3 terlihat lagi: median antar pasangan menghargai sebaran **merata**,
bukan rentang. Luminansi rata-rata FR 157 · 160 · 167 · 228 · 230 (dua rumpun
rapat); BR 163 · 171 · 176 · 191 · 209 (merata).

**Ukuran utama UNPIN-01, `chroma`, tidak bereplikasi.** Dan konsekuensinya
menjalar ke F156: selisih A−B yang jadi temuan utamanya adalah **0,1123**,
sementara ayunan antar-batch pada aturan identik untuk arm yang sama (B→BR)
adalah **0,2078**. Perbandingan A-lawan-B tetap sah secara bentuk — keduanya satu
batch — tetapi besarannya kini diketahui **lebih kecil daripada ayunan yang bisa
dihasilkan batch**, jadi ia tidak boleh dipakai tanpa replikasi sendiri.

## 6. Lantai cacat — prediksi meleset ke arah sebaliknya

| | cacat render | sulit dibaca (<3:1) | temuan keterbacaan | kontras min | `mark-contrast` |
|---|---|---|---|---|---|
| **FR** | 1 dari 5 (FR4 oklusi) | **1** (FR4, 2,23:1) | 3 dari 5 | **2,23** | bersih 5/5 |
| **BR** | 1 dari 5 (BR3 baris compang) | **0** | 3 dari 5 | **3,01** | bersih 5/5 |

Prediksi "BR lebih buruk daripada FR" **meleset** — BR sedikit lebih bersih.
Ongkos keterbacaan yang UNPIN-01 laporkan (B: 3 cacat render, 3 sulit dibaca
lawan RF bersih 5/5) **juga tidak bereplikasi**.

`mark-contrast.js` dipakai pertama kali sebagai bagian lantai standar: bersih di
sepuluh-sepuluhnya. Cabang `faintFill` tetap **n=0 di korpus nyata** — batas F162
belum bergerak.

## 7. G3 — dibaca terpisah per `kind` (F122), dan gap F134 muncul empat kali lagi

| | patah sweep | sebab |
|---|---|---|
| **FR** | **3 dari 5** (FR2 31 · FR3 29 · FR5 31) | `desc@1024 overflowDok` — seluruhnya |
| **BR** | **1 dari 5** (BR1 30) | sama |

Entri tunggal FR4 berjenis `oklusi` — itu **cacat render yang sudah dihitung di
§6**, bukan patah sweep. Dipisah supaya kesalahan F122 tidak terulang.

Penyebabnya identik dengan RD4, RF3, RF4: **panel kanan berlebar tetap tidak muat
di 1024**. Jumlah instans proyek kini **tujuh**, dan kali ini ia muncul di **kedua
arm** — jadi ia tidak bergantung pada blok `colour` sama sekali. F134 (gap klausul
lebar) berdiri makin kokoh.

## 8. FC5 — dan koreksi terhadap praregistrasi saya sendiri

| | FC5 |
|---|---|
| FR | 6 · 7 · 7 · 6 · 7 → median **7/8** |
| BR | 8 · 8 · 8 · 7 · 7 → median **8/8** |

> **KOREKSI.** `protocol.md` §5 menyatakan bidang warna FC5 "tidak berlaku" untuk
> BR. **Itu salah:** FC5 tidak punya bidang nilai warna sama sekali. Kedelapan
> bidangnya adalah tangga tipe, rasio, unit spasi, spasi liar, tracking, measure,
> radius, dan kehematan aksen — yang terakhir batasan **pangsa luas**, ada di
> kedua arm. Perbandingannya karena itu setara penuh, dan angka di atas sah.

BR **lebih patuh** daripada FR. Melepas nilai warna tidak melonggarkan kepatuhan
pada kanal lain mana pun.

## 9. Komposisi — dilihat, tidak diukur

**Tidak ada gerbangnya** (F52, F54, F108, F141 — empat percobaan gagal, dua pada
data referensi). Bagian ini penilaian mata atas sepuluh render.

**Sepuluh dari sepuluh memakai kerangka yang sama**, dan kali ini lintas **kedua**
arm: eyebrow → judul serif tiga baris → deskripsi → dua tombol kapsul (isi + garis)
→ tiga metrik berpembatas, di kolom kiri; panel data gelap/bertekstur di kanan;
pembagian ±50/50. Tak satu pun mencoba hero terpusat, full-bleed dengan teks di
atasnya, atau susunan bertumpuk. FR3 satu-satunya yang menyimpang sedikit —
paruh kanannya menyentuh keempat tepi alih-alih jadi kartu bersisip.

**F159 bereplikasi penuh pada batch baru dan pada kondisi nilai-dipaku sekaligus.**
Ia karena itu bukan efek melepas warna, dan bukan kebetulan satu batch: ia
properti dari brief + berkas aturan + model.

Cacat rongga kolom kiri (F159 §7b) juga terulang: **8 dari 10** menyisakan rongga
besar — FR4 paling parah (±250px di atas *dan* di bawah), FR5, BR1, BR2, BR4
menyusul. Blok `composition` lolos karena `verticalFill` diukur atas seluruh
halaman, bukan per kolom.

## 10. Apa yang berdiri sesudah percobaan ini

**Runtuh:**
- **F157** — kepadatan masuk pita referensi karena melepas pakuan. Tidak
  bereplikasi; selisih berpasangan nol.
- **Ongkos lantai cacat** yang UNPIN-01 laporkan sebagai harga kenaikan itu.
- **Rencana "spesifikasikan lebih sedikit, tuntut lebih banyak"** sebagai arah
  program — ia bertumpu seluruhnya pada F157.

**Goyah, butuh replikasi sendiri:**
- **F156** (A > B ≫ RF). Bentuk perbandingan A-lawan-B masih sah, tetapi
  besarannya lebih kecil daripada ayunan antar-batch yang sekarang terukur.

**Berdiri, dan diperkuat:**
- **F134** — gap klausul lebar panel, kini tujuh instans, di kedua arm.
- **F159** — satu susunan berulang, kini 20 dari 20 artefak lintas dua batch.
- **F58** — konvergensi gaya rumah, dalam bentuk yang lebih tajam: melarang
  default hanya memindahkan konvergensi satu langkah.

**Baru:**
- Ayunan antar-batch pada aturan identik: **0,0918** pada arm tuntutan, 0,0173
  pada arm dipaku. Angka ini **harus jadi lantai kebisingan bagi setiap klaim
  density n=5 di proyek ini**, termasuk yang sudah terbit.
- `tone` sebagai kandidat efek yang bertahan — terkontrol berpasangan, dua batch,
  arah sama, dan melampaui pita referensi. **Belum ditetapkan**: satu pengamatan
  berpasangan pada n=5 adalah persis yang baru saja gagal untuk `chroma`.

## 11. Batas

- n=5 per arm, satu brief, satu model. Ayunan antar-batch sekarang terukur untuk
  **density** saja; untuk `chroma` ia terhitung dari satu pasang (B→BR, 0,2078)
  dan untuk saluran lain belum sama sekali.
- Dua batch bukan sebaran. Angka 0,0918 adalah **satu selisih**, bukan simpangan
  baku — ia menetapkan bahwa ayunan sebesar itu terjadi, bukan seberapa sering.
- Percobaan ini tidak menguji kanal selain warna, dan tidak menguji brief lain.
- Penyimpangan harness (prompt lewat berkas scratchpad) sama dengan UNPIN-01 §6.
  Tambahan di sini: `{{PATH}}` diisi jalur **absolut**, sama untuk kedua arm.
