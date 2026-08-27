# VIS-01 — hasil

Dua pengukuran, keduanya disimpan:

| berkas | grup H | fungsi |
|---|---|---|
| `measure/visual-distance-heroonly.json` | hero-only (chrome dipotong) | **pengukuran utama** |
| `measure/visual-distance.json` | apa adanya (nav + announcement bar ikut) | **kontrol kontaminasi** — mengukur seberapa besar chrome menggeser angka |

Grup model (N, R, S, RC, X) memakai PNG yang **sama persis** di kedua jalan, jadi
setiap perbandingan model↔model identik di keduanya. Yang berbeda hanya grup H.

Median antar pasangan; kurung siku = [min .. maks]. Kunci JSON disebut di tiap
klaim.

## 1. Lantai instrumen

| | neural | ink | tone | chroma | edge |
|---|---|---|---|---|---|
| **ekstraksi** (`floor`) | 0,00000 | 0,00000 | 0,00000 | 0,00000 | 0,00000 |
| **tangkapan** median (`captureFloor`) | 0,00000 | 0,00000 | 0,00000 | 0,00000 | 0,00000 |
| **tangkapan maks** (`control`) | **0,02213** | 0,00267 | 0,00391 | 0,00425 | 0,00806 |

Lantai ekstraksi **nol persis di lima saluran**; jalan-ulang penuh menghasilkan
JSON identik. Setiap angka bukan-nol di bawah ini adalah selisih nyata.

Seluruh lantai tangkapan berasal dari **alethia** — satu-satunya situs yang
beranimasi. pachama dan watershed **nol persis di lima saluran pada dua
tangkapan**, yang sekaligus menunjukkan pemotongan chrome itu deterministik
(tinggi chrome terukur sama di kedua replikat: 70 / 152 / 108 px).

**Lantai operatif adalah maks, bukan median.** Angka terkecil yang dilaporkan di
bawah ini adalah 0,0745 — 3,4× di atas lantai `neural` dan 9,2× di atas lantai
`edge`.

## 2. Sebaran dalam-grup — F64 bereplikasi pada instrumen yang tak menyentuh DOM

`within.*.channels.*.median`, hero-only

| saluran | H (manusia) | N (tanpa aturan) | rasio H/N |
|---|---|---|---|
| neural | 0,6747 | 0,1775 | 3,8× |
| ink | 0,6807 | 0,0258 | **26,4×** |
| tone | 0,7814 | 0,0811 | 9,6× |
| chroma | 0,9711 | 0,8858 | 1,1× |
| edge | 0,1709 | 0,0589 | 2,9× |

BUILD-03 mengukur konvergensi ini lewat DOM (F64: 93× pada ground lightness).
VIS-01 mengukurnya dari piksel tanpa satu pun `getComputedStyle` dan mendapat
arah yang sama. **Dua instrumen tanpa jalur pengukuran bersama sepakat** — syarat
yang justru tidak dipenuhi hipotesis overfit-probe yang gugur di MOTION-01-REP.

`chroma` pengecualian yang masuk akal: dalam-N sudah 0,8858 karena N1–N3 dan
N4–N5 duduk di wilayah hue berbeda. Saluran ini jenuh untuk grup mana pun yang
tidak diatur aturan warna.

## 3. F80 terjawab — pada saluran yang tidak buta terhadap panel dan ornamen

`edge`, hero-only:

| pasangan | median | [min .. maks] | n |
|---|---|---|---|
| dalam-N | 0,0589 | [0,0407 .. 0,0757] | 10 |
| dalam-R | 0,0879 | [0,0204 .. 0,1822] | 10 |
| dalam-S | 0,0911 | [0,0883 .. 0,0961] | 3 |
| dalam-RC | 0,0734 | [0,0327 .. 0,0895] | 10 |
| dalam-X | 0,0607 | [0,0601 .. 0,0697] | 3 |
| **R × N** | 0,0752 | [0,0475 .. 0,1725] | 25 |
| **S × N** | 0,0861 | [0,0493 .. 0,1068] | 15 |
| **RC × N** | 0,0757 | [0,0539 .. 0,1148] | 25 |
| **X × N** | 0,0745 | [0,0528 .. 0,0966] | 15 |
| N × H | 0,1357 | [0,1155 .. 0,1472] | 15 |
| R × H | 0,1609 | [0,1193 .. 0,1919] | 15 |
| S × H | 0,1449 | [0,1106 .. 0,1917] | 9 |
| RC × H | 0,1559 | [0,1213 .. 0,1815] | 15 |
| dalam-H | 0,1709 | [0,1634 .. 0,1741] | 3 |

Dua klaster:

- **Semua 22 artefak model adalah satu klaster.** Jarak antar-kondisi
  (0,0745–0,0861) tumpang tindih **penuh** dengan sebaran dalam-kondisi
  (0,0589–0,0911). Tiga versi aturan **dan** pergantian brief menghasilkan
  pergeseran yang tak terbedakan dari variasi antar-run biasa.
- **Tiga situs manusia klaster lain, 1,8–2,1× lebih jauh** (0,1357–0,1609), dan
  jaraknya **tidak dikecilkan satu versi aturan pun**: N tanpa aturan 0,1357;
  setelah tiga generasi aturan 0,1609 / 0,1449 / 0,1559. Bila ada arah, ia
  menjauh.

Pemisahan ini pada tingkat **median dan badan sebaran, bukan support yang
disjoint**: ekor R × N mencapai 0,1725 dan menyentuh pita manusia. Yang tidak
tumpang tindih adalah pusatnya.

**Bahwa `edge` benar-benar mengisolasi struktur dari pigmen dibuktikan pasangan
yang sama:** R × N berbeda **0,8019 pada `ink`** (aturan membalik ground gelap →
terang) tapi hanya **0,0752 pada `edge`**. Saluran ini melihat menembus cat.

Yang **bergerak** adalah pigmen dan penempatan terang-gelap, persis seperti F71
memprediksi — kini terlihat dari piksel, dan **menguat** setelah chrome dipotong:

| `ink` | berchrome | hero-only |
|---|---|---|
| N × H | 0,6672 | 0,7071 |
| R × H | 0,2540 | **0,2194** |
| S × H | 0,2533 | **0,2035** |
| RC × H | 0,2670 | **0,2421** |

Aturan memindahkan sebaran terang halaman **3,0–3,5× lebih dekat** ke situs
manusia. Struktur tetap di tempatnya.

## 4. Aturan komposisi membeli KERAGAMAN, bukan PERPINDAHAN

Model↔model, jadi tidak tersentuh koreksi chrome:

| | dalam-N | dalam-RC | |
|---|---|---|---|
| `ink` | 0,0258 [0,0202 .. 0,0348] | **0,1611** [0,0437 .. 0,3234] | 6,2× |
| `neural` | 0,1775 [0,1259 .. 0,2475] | **0,2517** [0,1054 .. 0,3877] | 1,4× |

Halaman RC **lebih berbeda satu sama lain** daripada halaman tanpa aturan —
sebaran naik. Tetapi RC × N pada `edge` (0,0757) tetap tak terbedakan dari
dalam-N (0,0589). **Sebaran naik, perpindahan nol.** F80 tidak salah, ia
kekurangan satu sumbu.

## 5. Apa yang chrome sebenarnya lakukan pada angka

Kontrol berchrome bukan sekadar versi lama yang dibuang — ia mengukur besar
kontaminasinya, dan hasilnya **tidak searah**:

| | berchrome | hero-only | arah |
|---|---|---|---|
| dalam-H `neural` | 0,5555 | 0,6747 | situs manusia jadi **lebih berbeda** satu sama lain |
| dalam-H `edge` | 0,1771 | 0,1709 | sedikit lebih rapat |
| N × H `neural` | 0,5249 | 0,6430 | jarak ke manusia **naik 22%** |
| N × H `edge` | 0,1507 | 0,1357 | jarak turun 10% |
| R × H `ink` | 0,2540 | 0,2194 | jarak turun 14% |

Nav dan announcement bar adalah **elemen yang menghomogenkan**: ketiga situs
memasang pita horizontal padat teks di puncak, sehingga membiarkannya masuk frame
membuat situs manusia terlihat lebih mirip satu sama lain *dan* lebih mirip
artefak agent pada `neural`. Memotongnya menaikkan jarak model↔manusia di sana.

Pada `edge` arahnya berlawanan: chrome menyumbang tepi berkerapatan tinggi, jadi
membuangnya justru mengecilkan jarak. **Kesimpulan §3 bertahan pada kedua jalan**
— rasio model↔manusia terhadap model↔model 2,0–2,2× berchrome dan 1,8–2,1×
hero-only, dan tak satu versi aturan pun mengecilkannya di kedua jalan.

## 6. Batas — apa yang hasil ini TIDAK boleh dipakai untuk mengklaim

1. ~~Halaman H tidak sebanding karena memuat nav dan announcement bar.~~
   **Ditutup.** Chrome diukur per situs (70 / 152 / 108 px, stabil di dua
   replikat) dan dipotong dengan menaikkan viewport lalu membuang bandnya,
   sehingga PNG tetap 1440×900 **isi**. Kontrol berchrome disimpan di §5.
2. **Frame hero-only memuat luapan.** Hero pachama (~690px) dan watershed
   (~718px) lebih pendek dari 900px, jadi frame ikut memuat baris logo di
   bawahnya. Itu bukan cacat: artefak agent juga 900px pertama halaman. Tapi
   klaim "ini hero-nya" harus dibaca sebagai "900px isi pertama".
3. **`pachama.com` kini menyajikan merek Carbon Direct.** Sampel H bukan tentu
   halaman yang diukur BUILD-03 saat menulis `H-pachama.json` (`capturedAt:
   null`). Perbandingan lintas-eksperimen dengan angka BUILD-03 tidak sah tanpa
   menangkap ulang.
4. **n kecil dan pasangan tidak independen.** 3 situs manusia, 3–5 artefak per
   kondisi; median atas pasangan yang berbagi anggota. Cukup untuk klaster yang
   pusatnya terpisah (§3), **tidak** cukup untuk memeringkat R vs S vs RC.
5. **`neural` tak bisa diatribusikan.** Ia mengikat komposisi, warna, dan tekstur
   sekaligus. Dipakai sebagai konfirmasi arah, tidak pernah sebagai sebab.
6. **Cookie banner ditekan, bukan tak ada.** Kalau situs berubah, tangkapan harus
   diulang bersama lantai tangkapannya.

## 7. Yang berubah untuk pekerjaan berikutnya

- Gerbang G4 sekarang punya pasangan yang melihat rupa. Halaman kembar yang lolos
  KHAS 5/5 (F70) dapat dideteksi sebagai **jarak `edge` dan `ink` di bawah
  sebaran dalam-kondisi**, tanpa menilai halaman dalam isolasi.
- Arah kapabilitas yang ditunjuk data: **aturan berikutnya harus menyentuh
  kepadatan detail** — jumlah, ukuran, dan sebaran spasial elemen visual. Itu
  satu-satunya sumbu yang pigmen (F71), huruf (F61/F81), ornamen (F73), dan
  komposisi (F77) semuanya tidak menggeser, dan jaraknya ke situs manusia ~2×.
- Sumber aturannya sudah ada dan bebas-markup: `edge` per sel pada grid 12×8 dari
  ketiga situs H bisa dibaca langsung sebagai pita target, seperti
  `hero-composition.js` dulu dipakai menurunkan aturan komposisi (F77).
