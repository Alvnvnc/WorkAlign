# WHY-01 — hasil: mengganti contoh yang dikutip TIDAK menggerakkan kerangka

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md`, dikunci sebelum satu artefak pun dibuat
**Artefak angka:** `measure/{composition-shape,detail-density,defects,leg,mark,g3}.json`, `runs/{CC,CW}1..5/`
**Penjaga berkas: BERSIH.** Prompt CC **byte-identik** dengan `UNPIN-02/agent-prompt-FR.md`; CW berbeda tepat 4 baris (2 lama + 2 baru), **nol angka**.

---

## 0. Vonis satu paragraf

Hipotesis F147-di-domain-susunan **tidak terkonfirmasi lewat jalur ini**. Dua
baris `why` diganti supaya berkas aturan mendeskripsikan **empat** kerangka —
termasuk hero terpusat, dengan nama keempat situsnya dan angkanya — dan hasilnya
**nol dari lima**, sama dengan kontrol. Mata mengonfirmasi: sepuluh dari sepuluh
tetap teks-kiri/panel-kanan. Garis dasar proyek naik jadi **0 dari 30**.

## 1. UKURAN UTAMA — vonis praregistrasi

Kriteria TERPUSAT (F186, dua syarat): `split ≤ 0,0106` **DAN** `|textX − 0,5| ≤ 0,03`.
**Kontrol kriteria lulus: tepat 4 dari 13 situs referensi** ditandai, sama seperti
label mata.

| artefak | `split` | `textX` | terpusat? |
|---|---|---|---|
| CC1 | 0,1397 | 0,5683 | — |
| CC2 | 0,0818 | 0,3690 | — |
| CC3 | 0,0837 | 0,4705 | — |
| CC4 | 0,2194 | 0,4767 | — |
| CC5 | 0,1366 | 0,4582 | — |
| CW1 | 0,0781 | 0,4684 | — |
| CW2 | 0,0290 | 0,3763 | — |
| CW3 | 0,1119 | 0,4621 | — |
| CW4 | 0,1619 | 0,4090 | — |
| CW5 | 0,1327 | 0,4560 | — |

| prediksi | hasil | |
|---|---|---|
| CC terpusat 0 dari 5 | **0 dari 5** | **KENA** |
| **CW terpusat ≥ 1 dari 5** | **0 dari 5** | **MELESET** |
| median `split` CW < CC | 0,1119 < 0,1366 | kena, **selisih 0,0247 — kecil** |
| gerbang G6 lantai kedua lengan ≥ 3/5 | CC **2/5** · CW 4/5 | **MELESET pada CC** |
| lantai cacat setara | setara, CW sedikit lebih bersih | kena |

Sel praregistrasi §4 yang terpicu: **"CW 0 · CC 0 — contoh yang dikutip tidak
cukup."**

**Prediksi pribadi saya (CW 1–2 dari 5) meleset.** Dicatat salah.

## 2. Mata sepakat dengan alat

Sepuluh render dibuka. **Sepuluh dari sepuluh memakai teks-kiri/panel-kanan.**
CW2 dan CW4 memakai latar full-bleed (tekstur gelombang selebar halaman; paruh
kanan menyentuh keempat tepi) — tetapi kerangkanya tetap dua-kolom. Tak satu pun
mencoba terpusat, bertumpuk, atau teks-di-atas-gambar.

Garis dasar proyek: **0 dari 30** artefak beraturan, lintas lima batch dan tiga
berkas aturan.

## 3. Yang bergerak, dan itu bukan sasarannya

| | CC | CW |
|---|---|---|
| median density | 0,0758 | **0,0876** |
| G6 lantai | **2/5** | **4/5** |
| `render-defects` | 1 cacat (1 artefak) | **0 dari 5** |
| elemen sulit dibaca | **3** (CC5) | 1 (CW5) |
| keterbacaan bercacat | 4 dari 5 | **1 dari 5** |
| patah sweep | **0/5** | 1/5 (CW5, `docOverflow`@1024) |
| FC5 median | 7/8 | 8/8 |
| `mark-contrast` | bersih 5/5 | bersih 5/5 |

CW sedikit lebih baik di hampir semua sumbu **kecuali** yang diuji. Tetapi
selisih sebesar ini persis yang F164/F177 tunjukkan bisa dihasilkan ayunan
antar-batch, dan **tidak ada atribusi yang ditarik**.

Yang layak dicatat: kontrol **CC lolos lantai G6 hanya 2 dari 5**, sedangkan
berkas aturan yang **sama persis** memberi 4/5 di UNPIN-02 dan 4/5 di UNPIN-03.
Titik keempat lengan dipaku jadi 0,0833 · 0,1006 · 0,0893 · **0,0758** — rentang
naik dari 0,0173 ke **0,0248**. Sebaran F177 melebar, tidak menyempit.

`docOverflow`@1024 muncul lagi (CW5) — **instans kesembilan** F134.

## 4. Kenapa mungkin nol — dan apa yang percobaan ini TIDAK boleh disimpulkan

**Tidak boleh disimpulkan bahwa F147 salah.** F147 terbukti di teks (kalimat yang
dipasok muncul apa adanya) dan di token desain (`radius [5,999]` lima belas kali).
Yang percobaan ini tunjukkan: **jalur `why` → susunan tidak berjalan**, setidaknya
lewat dua baris.

Tiga penjelasan yang tersisa, tidak dipisahkan oleh percobaan ini:

1. **`why` adalah bidang pembenaran, dan agent membacanya sebagai catatan kaki.**
   F147 terbukti pada string yang dipasok sebagai **isi** (kalimat copy, nilai
   token) — bukan sebagai alasan.
2. **Dua baris terlalu sedikit.** Empat baris `why` lain di blok yang sama
   (`frame`, `verticalFill`, `headingBand`, `backdrop`) **masih** mengutip tiga
   situs tak-terpusat, dan `derivedFrom` masih menyebut ketiganya saja. Deskripsi
   barunya kalah suara di berkasnya sendiri.
3. **Yang mengunci kerangka bukan berkas aturan sama sekali** melainkan brief,
   himpunan `data-el` yang diwajibkan harness (sembilan nama, termasuk
   `button-group` dan `metadata` — bentuk yang alami untuk kolom teks), atau
   prior model yang tak tersentuh teks apa pun.

Penjelasan 3 punya kandidat yang bisa diuji langsung dan **belum pernah
diperiksa**: syarat harness mewajibkan sembilan `data-el` dalam urutan
eyebrow → heading → description → button-group → metadata. Itu **satu kolom
naratif**, dan ia ada di prompt setiap kondisi termasuk N.

## 5. Batas

- Hanya **2 dari 6** baris `why` blok `composition` diganti (§4 butir 2). Hasil
  nol **tidak** membuktikan `why` tak berpengaruh.
- n=5 per lengan. Untuk hasil kategorik garis dasarnya kuat (0 dari 30), tetapi
  efek kecil tidak terdeteksi pada n ini.
- Isi `why` baru sengaja **deskriptif, bukan instruksi**. Menambahkan kalimat
  perintah akan menguji kepatuhan, bukan F147 — dan itu percobaan yang berbeda.
- Satu brief, satu model, satu viewport.
