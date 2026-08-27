# DETAIL-01 — hasil: pita aturan kepadatan detail

Semua angka dari `measure/detail-density.json`. Aturan yang diturunkan ada di
`design-rules-detail.json`.

**Lantai ekstraksi: nol persis di delapan besaran** (hitung ulang berkas yang
sama). Setiap angka bukan-nol nyata.

## 1. Alat v1 gagal, dan yang membongkarnya mata

v1 memakai rerata magnitudo Sobel atas luminansi linear. Dengan basis itu **R5
mendapat skor terbaik di seluruh korpus**: density 0,232 (di atas ketiga situs
manusia), coverage 1,0, gini 0,237, deadCells 0.

R5 adalah halaman **paling kosong** yang pernah diukur di sini. Paruh kanannya
benar-benar hampa. Angkanya datang dari tekstur lingkaran konsentris berkontras
sangat rendah di seluruh latar.

Sweep ambang gradien membongkarnya:

| | ≥4 | ≥16 | bertahan |
|---|---|---|---|
| R5 | 69,2% | **5,4%** | 0,078 |
| N3 | 59,9% | 7,8% | 0,131 |
| H-alethia | 30,4% | 24,5% | 0,807 |
| H-watershed | 20,9% | 14,3% | 0,685 |
| H-pachama | 16,4% | 11,9% | 0,726 |

Tekstur R5 seluruhnya hidup di pita 4–8: ada bagi Sobel, tak ada bagi mata.
**Aturan yang diturunkan dari v1 bisa dipuaskan dengan menempelkan tekstur tak
terlihat** — persis kelas kecurangan yang F75 peringatkan.

v2: basis diganti ke **L\* CIE** dan detail dihitung sebagai pangsa piksel yang
gradiennya melewati ambang, bukan rerata magnitudo. Ambang operatif ≥16 (≈ ΔL\*
4, jelas terlihat). **Ambang itu dipilih sesudah melihat data**, jadi seluruh
sweep (1/2/4/8/16/32) disimpan per sampel agar kepekaannya bisa diperiksa.

Ini pola F76-B5 lagi, terbalik: di sana alat memberi 0% pada halaman yang jelas
terisi; di sini alat memberi nilai tertinggi pada halaman yang jelas kosong.
Keduanya ketahuan dengan cara yang sama — membuka render dan melihat.

## 2. Dari tujuh besaran, tepat SATU memisahkan

F80 mensyaratkan aturan hanya bisa membeli jarak pada sumbu tempat referensi dan
model **terukur berbeda**. Rentang H (n=3) vs seluruh artefak model (n=21):

| besaran | H | model | vonis |
|---|---|---|---|
| **density** | **0,1191 – 0,2452** | **0,0342 – 0,0860** | **TERPISAH PENUH** |
| coverage | 0,4063 – 0,6042 | 0,2188 – 0,6354 | tumpang tindih |
| gini | 0,5561 – 0,7377 | 0,4897 – 0,8346 | tumpang tindih |
| top8share | 0,2826 – 0,4668 | 0,2570 – 0,5937 | tumpang tindih |
| deadCells | 26 – 49 | 1 – 74 | tumpang tindih |
| clusters | 2 – 4 | 1 – 7 | tumpang tindih |
| regions | tanpa konsensus antar-referensi | — | tak dapat diturunkan |

Wilayah tidak punya konsensus: alethia berpusat di tengah (0,345), pachama di
kanan-tengah (0,461), watershed menyebar ke bawah (0,297). Tiga tim, tiga
jawaban.

**Kesimpulan yang membatalkan dugaan awal saya:** model sudah **menyebarkan**
detail seperti manusia. Yang kurang **jumlahnya**. Ini masalah kuantitas, bukan
penempatan — jadi aturan sebaran spasial tidak akan membeli apa pun, dan itu
dicatat eksplisit di blok `notRuled` supaya sesi berikutnya tidak mencobanya.

## 3. Temuan tak terduga: setiap berkas aturan MENURUNKAN detail

Brief "Rimbun", satu-satunya variabel yang berbeda adalah ada/tidaknya aturan:

| kondisi | n | density |
|---|---|---|
| **N — tanpa aturan** | 5 | **0,0654 – 0,0860** |
| R — aturan v1 | 5 | 0,0342 – 0,0537 |
| S — v2 + susunan/ornamen | 3 | 0,0505 – 0,0648 |
| RC — v1 + komposisi | 5 | 0,0503 – 0,0639 |

**Terpisah penuh: 13 dari 13 artefak beraturan punya detail terlihat lebih
sedikit daripada 5 dari 5 artefak tanpa aturan.** Aturan v1 paling parah — median
0,0357 vs 0,0761, turun 2,1×.

Setiap generasi berkas aturan yang pernah kami tulis membuat halaman lebih
kosong daripada memberi model tanpa aturan sama sekali. Ini konsisten dengan F77
(aturan v1 terukur menghasilkan komposisi lebih buruk daripada model tanpa
aturan) dan memperluasnya: bukan hanya komposisi, tetapi jumlah detail yang
terlihat, dan bukan hanya v1 tetapi ketiga generasi.

Dugaan mekanismenya — **belum diuji** — aturan kami seluruhnya berbentuk
pembatasan (tangga spasi, himpunan ukuran, pita komposisi, jumlah gradien ≤1)
dan tak satu pun berbentuk tuntutan isi. Menaati batasan sambil tidak dituntut
mengisi menghasilkan halaman rapi yang kosong. Blok `detail` adalah aturan
pertama yang berbentuk tuntutan.

## 4. Pita aturan yang diturunkan

`gate.visibleDetailShare.min = 0,10`

- Referensi: 0,11907 · 0,14294 · 0,24518 → **3 dari 3 lolos dengan margin**
- Artefak model: maks 0,08603 → **21 dari 21 gagal**

Pemisahan ada di **kedua sisi** — ini yang FC6 tidak punya (F78: ambangnya
diturunkan dari basis pengukuran iterasi pertama sehingga tak satu pun situs
referensi yang jadi sumbernya memenuhinya).

`gate.contrastPersistence.min = 0,50` — penjaga anti-curang, dibaca **hanya**
berpasangan dengan density. Referensi 0,685–0,807; R5 0,078. Halaman R yang
nyaris kosong justru 0,958–0,965 karena sedikit detailnya berkontras tinggi:
persistence tinggi + density rendah = halaman kosong yang bersih, bukan halaman
baik.

`gate.visibleDetailShare.maxGuard = 0,30` — **tidak berbasis bukti.** Tak ada
sampel di atas 0,2452, jadi tak ada data tentang kapan detail jadi terlalu ramai.
Penjaga, bukan pita terukur.

## 5. Batas

1. **n = 3 referensi.** Pita 0,119–0,245 punya sebaran 2× di dalam dirinya
   sendiri. Ambang 0,10 aman karena jaraknya ke korpus model besar, bukan karena
   pitanya sempit.
2. **D2 dan D3 di blok agent adalah pembacaan visual, bukan pengukuran.** Saya
   membaca tiga tangkapan dan menyebut apa yang saya lihat (unit berulang, label
   mikro). Tak ada alat yang mengukurnya. Ditandai di berkas aturan; kalau nanti
   diukur dan referensi ternyata tak konsisten, D2/D3 gugur lebih dulu daripada
   D1.
3. **Ambang 16 pasca-data.** Sweep penuh disimpan; kesimpulan §2 dan §3 harus
   diperiksa ulang pada ambang lain sebelum diperlakukan sebagai independen dari
   pilihan itu.
4. **Belum diuji apakah aturan ini bisa dipatuhi agent.** Seluruh DETAIL-01 nol
   invokasi agent. Yang ditunjukkan: pita itu ada, terpisah, dan referensinya
   memenuhi pita sendiri. Apakah agent bisa mencapainya — dan apakah mencapainya
   merusak gerbang lain (FC-D: komposisi pernah dibeli dengan utang mekanisme,
   F79) — adalah eksperimen berikutnya.

## 6. Berikutnya

Uji beraturan-vs-tanpa-aturan dengan blok `detail` ditambahkan, brief Rimbun,
harness identik. Yang harus diperiksa bersamaan, bukan sesudahnya:

- density lolos ≥0,10?
- G2 (mekanisme) tidak memburuk — F79 mencatat komposisi dibeli dengan pemakuan
- G3 (holdout) tidak memburuk
- **§3 di atas terbalik atau tidak** — apakah blok tuntutan pertama ini mematahkan
  pola "setiap aturan menurunkan detail"
