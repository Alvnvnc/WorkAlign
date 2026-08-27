# Critique — Iterasi 2

**Input**: hasil revisi iterasi 1 (`index.html`)
**Render**: `iter2-before.png`
**Referensi**: `capture/viewport-1440x900.png`

## Skor global setelah iterasi 1

| metrik | sebelum (01c) | setelah iter-1 | Δ |
|---|---|---|---|
| MAE seluruh halaman | 1.804 | **1.214** | −33 % |
| piksel dengan selisih > 8 | 3.682 % | **1.377 %** | −63 % |
| MAE pita nav (y0–120) | 0.723 | **0.529** | −27 % |
| MAE kotak kolase (y200–700, x470–970) | 8.853 | **5.928** | −33 % |

---

## A. Deviasi terdeteksi

### [tipografi]

**A1 — REGRESI: superskrip jatuh 7 px terlalu rendah; sekarang terbaca sebagai *subskrip*.**
Ref: tinta sup y22–29 (6 px di bawah tepi atas pill, duduk di atas x-height).
Sekarang: y29–36 (13 px di bawah tepi atas pill, duduk di/bawah baseline).
Terlihat jelas pada zoom 6×: "Creative Space₁" bukan "Creative Space¹". Ketiga sup (1, 2, 3) terkena.

Sebab: koreksi iterasi 1 salah menghitung. Saya mengukur sup pada +3 px relatif tepi pill di render 01c dan menambahkan `top:3px`. Tetapi pada saat yang sama saya mengganti `align-items: baseline` → `flex-start` pada `.pill-group`; perubahan itu sendiri **sudah** menggeser sup +10 px relatif pill (karena `vertical-align:super` diabaikan pada flex item — sup adalah flex item, bukan kotak inline). Jadi 10 + 3 = +13, target +6. Koreksi yang benar: `top: -4px`.
Pelajaran terukur: dua perubahan dalam satu iterasi tanpa mengukur di antaranya.

**A2 — Logo 1 px terlalu rendah (belum tersentuh iterasi 1).**
Ref tinta y24–33; sekarang y25–34. Iterasi 1 memindahkan baris pill dari y17 → y16 (benar), tetapi logo tidak ikut naik: offset logo terhadap tepi klaster berubah dari +8 menjadi +9 karena `align-items` beralih dari `baseline` ke `flex-start`. Baseline logo sekarang ≈34.5, ref ≈33.5.

**A3 — Bobot logo tetap 24 % terlalu berat — dan tidak dapat diperbaiki di bawah pembeku font.**
Probe empiris, massa tinta Σ(255−L)/255 pada kotak x606–648 y22–36:

| font-weight | massa tinta | fraksi gelap | rentang x |
|---|---|---|---|
| ref | **132.2** | **0.238** | 608–644 |
| 400 | 113.1 | 0.180 | 609–644 |
| 500 | 113.1 | 0.180 | 609–644 |
| 600 (dipakai) | 163.9 | 0.279 | 608–644 |
| 700 | 163.9 | 0.279 | 608–644 |

System stack hanya merender dua berat nyata (regular dan bold); tidak ada nilai di antaranya. Referensi jatuh **di antara** keduanya (132.2, sedangkan regular 113.1 dan bold 163.9). Regular lebih dekat pada massa tinta (Δ19.1 vs Δ31.7) tetapi lebih jauh pada fraksi gelap (Δ0.058 vs Δ0.041), meleset pada rentang x (609 vs 608), dan **merusak hierarki** logo-vs-label yang justru digradasi. Keputusan: pertahankan 600, catat selisih sebagai celah identitas font, bukan kesalahan pemilihan bobot.

**A4 — Glif "3" pill-3 1 px lebih sempit.** Ref tinta x819–824 (w6), sekarang x819–823 (w5). Posisi awal identik; hanya piksel anti-alias terakhir yang berbeda. Identitas font — tidak dikejar.

### [tone]

**A5 — Isian median (α=0) sekarang membuat kolase 16 % terlalu terang secara global.**
Iterasi 1 mengayun terlalu jauh: mengganti *mean* dengan *median* memperbaiki error tajam tetapi menghilangkan massa gelap. Terukur pada kotak kolase:

| isian | massa tinta / ref | MAE tajam | MAE blur σ4 | MAE blur σ8 | MAE blur σ16 |
|---|---|---|---|---|---|
| mean (01c) | 0.993 | 8.757 | 6.519 | 4.842 | **2.821** |
| median (iter-1) | 0.837 | **6.016** | 5.689 | 5.451 | 5.094 |

Tidak ada pemenang tunggal: median menang telak pada pembacaan tajam, mean menang telak pada pembacaan "juling" (nilai keseluruhan komposisi). Median membuat T01, T03, T07, T15, T17 nyaris lenyap ke latar putih, padahal di referensi kelimanya terbaca sebagai kartu.

Sapuan campuran `fill = α·mean + (1−α)·median`, α dari 0 ke 1 langkah 0.02, dinilai dengan penyesalan (regret) terjumlah di empat skala blur 0/4/8/16:

| α | regret total | tajam | σ4 | σ8 | σ16 | tinta/ref |
|---|---|---|---|---|---|---|
| 0.00 | 3.431 | 6.016 | 5.689 | 5.451 | 5.094 | 0.837 |
| 0.30 | 2.056 | 6.734 | 5.529 | 4.704 | 3.908 | 0.883 |
| **0.40** | **1.922** | 7.010 | 5.584 | 4.582 | 3.564 | 0.900 |
| 0.50 | 1.98 | 7.285 | 5.683 | 4.536 | 3.306 | 0.915 |
| 1.00 | 4.11 | 8.757 | 6.519 | 4.842 | 2.821 | 0.993 |

**α = 0.40** adalah minimum penyesalan: tidak pernah jauh dari optimal di skala mana pun, sementara α=0 hancur di σ16 dan α=1 hancur di skala tajam. Verifikasi visual tiga-panel (ref | α=0.40 | α=0.00) mengonfirmasi: pada α=0.40 ke-18 tile terbaca seperti di referensi, aksen gelap (T02, T04, T05, T08) tetap kuat, kartu pucat tetap pucat.

**A6 — Tile dengan MAE tersisa tertinggi**, semuanya sudah pada optimum isian-datar (varians internal, bukan kesalahan nada):
T13 55.5, T05 53.6, T18 45.4, T08 40.6, T10 39.2, T14 31.8. Semua adalah tile "kartu terang + subjek gelap besar" yang secara definisi tidak dapat diwakili satu nada datar. Ini **lantai kebisingan** kebijakan placeholder, bukan deviasi yang dapat diperbaiki.

---

## B. Diperiksa dan DITEMUKAN BENAR

### [geometri]
- **B1** — Pergeseran (−1, +1) TERATASI. Ke-14 blob kolase sekarang cocok persis dengan referensi: 585/226, 788/231, 679/297, 856/323, 762/338, 551/349, 489/402, 899/427, 620/448, 832/488, 530/514, 705/543, 760/558, 605/599 — nol deviasi, semua.
- **B2** — Ukuran ke-18 tile masih cocok persis (94×119, 55×73, 43×56, 47×63, 74×110, 45×60, 55×74, 54×72, 75×122, 44×58, 48×65, 42×56, 108×113, 55×73). Tidak ada regresi dari perubahan origin.
- **B3** — Nav dot TERATASI: sekarang y28–31 x1417–1420, identik dengan referensi (sebelumnya y44–47).
- **B4** — Baris pill TERATASI: ketiga pill sekarang y16–42 h27, identik dengan referensi, dan sejajar satu sama lain (sebelumnya pill-1 y17, pill-2/3 y18).
- **B5** — Lebar pill-3 TERATASI: x811–831 w21 (sebelumnya w20). Pill-1 x658–782 w125 dan pill-2 x787–806 w20 tidak berubah dan tetap benar; celah 4 px / 4 px terjaga. Diverifikasi dengan pemindaian tepi kanan pill-1 pada y30: 246 sampai x782, putih x783–786, 246 lagi dari x787.
- **B6** — Halaman tetap tepat 1440×900 tanpa overflow; latar `#FFFFFF` murni.

### [komposisi]
- **B7** — Z-order tetap benar setelah `data-el` dinomori ulang. Disampel pada render sendiri: T01∩T02 = 1.0 (T02 di atas ✓), T07∩T08 = 245.0 (T07 di atas ✓), T11∩T12 = 239.0 = isian T12 (T12 di atas ✓). Pemisahan urutan-DOM dari urutan-lukis lewat `z-index` eksplisit bekerja.
- **B8** — `data-el="item-NN"` sekarang monoton top-to-bottom menurut y: 226, 231, 265, 297, 323, 338, 349, 394, 402, 427, 448, 483, 488, 514, 543, 558, 599, 608. Slot 6/7/8 yang rusak di 01c sudah benar.
- **B9** — 18 tile, tidak ada yang hilang/tambah; tidak ada elemen lain di halaman.

### [tipografi]
- **B10** — Label "Creative Space" tetap tinta x671–759 (89 px), y24–36 (h13) — sekarang **identik piksel** dengan referensi pada kedua sumbu. Sebelum iterasi 1 posisi-y meleset 1 px.
- **B11** — Posisi horizontal sup pill-1 membaik sesuai rencana: pusat tinta sekarang x764 vs ref x764.5 (sebelumnya x767). `margin-left` 4 px → 1 px berhasil.
- **B12** — Glif "2" pill-2: tinta x794–799, identik dengan referensi.
- **B13** — Tinggi kapital logo 10 px, rentang total x608–644 (37 px), titik pisah ".D" pada x631 — semua identik dengan referensi.
- **B14** — Radius sudut pill 4 px; pola anti-alias sudut identik piksel-per-piksel.

### [tone]
- **B15** — Latar pill `rgb(246,246,246)` dan teks nav hitam murni — tidak berubah, tetap cocok.
- **B16** — Urutan relatif nada antar-tile benar di seluruh 18 tile (paling gelap T04 < T02 < T05 < T08, paling terang T17 ≈ T03 ≈ T07). Hanya rentang dinamisnya yang perlu dikalibrasi ulang (A5).

---

## C. Revisi iterasi 2 (final)
1. `.pill sup` → `top: -4px` (dari `+3px`). Target: tinta sup y22–29. *(A1)*
2. `.logo` → `position:relative; top:-1px`. Target: tinta logo y24–33. *(A2)*
3. Isian ke-18 tile → campuran α = 0.40:
   T01 228, T02 8, T03 245, T04 6, T05 53, T06 228, T07 245, T08 90, T09 210, T10 221,
   T11 236, T12 229, T13 179, T14 205, T15 239, T16 227, T17 248, T18 222. *(A5)*
4. Bobot logo tetap 600 — dibiarkan sengaja, dengan bukti probe. *(A3)*

## D. Dicurigai tetapi tidak bisa diverifikasi
- **D1** — Lebar glif "1" superskrip (ref 10 px vs render 3 px) dan "3" (ref 6 px vs render 5 px): hampir pasti perbedaan potongan font, bukan ukuran/tracking. Tidak dapat dipisahkan dari identitas font tanpa memuat font sumber, yang dilarang.
- **D2** — "G" dan "N" logo bersentuhan di referensi (run tunggal 608–628) tetapi terpisah 1 px di render. Menunjukkan grotesque yang lebih sempit per glif dengan tracking positif kecil. Tidak dapat direplikasi dengan system stack; tidak dikejar agar rentang total 37 px tetap benar.
- **D3** — Referensi kemungkinan besar dirender dengan font sumber yang berat semunya berada di antara regular dan bold system stack (A3). Tidak dapat diverifikasi tanpa mengakses sumber.
- **D4** — Tidak dapat diverifikasi apakah tile referensi punya radius sudut sub-piksel: profil tepi menunjukkan transisi 1 px (mis. 255 → 227 → 217 pada tepi atas T06), yang konsisten dengan sudut siku + anti-alias **maupun** radius ≤1 px. Diasumsikan siku.
- **D5** — Batas atas nada tile: T01/T03 median 248 dan mean 198 — selisih besar karena subjek gelap kecil. Apakah "tone follows source darkness" dimaksudkan sebagai nada latar kartu atau nada rata-rata tile tidak dapat dipastikan dari kebijakan; α=0.40 dipilih sebagai kompromi yang dapat dipertanggungjawabkan secara metrik, bukan sebagai bacaan pasti atas kebijakan.

---

## E. Hasil terukur setelah revisi final (`final.png`)

**Nav — sekarang cocok piksel-eksak pada setiap besaran yang tidak dibekukan:**

| besaran | ref | final | status |
|---|---|---|---|
| pill-1 bg | y16–42, x658–782 (w125) | y16–42, x658–782 (w125) | ✅ identik |
| pill-2 bg | y16–42, x787–806 (w20) | y16–42, x787–806 (w20) | ✅ identik |
| pill-3 bg | y16–42, x811–831 (w21) | y16–42, x811–831 (w21) | ✅ identik |
| tinta logo (y) | y24–33 | y24–33 | ✅ identik |
| label "Creative Space" | y24–36, x671–759 | y24–36, x671–759 | ✅ identik |
| tinta sup ×3 | y22–29 | y22–29 | ✅ identik |
| glif "2" | x794–799 (w6) | x794–799 (w6) | ✅ identik |
| nav dot | y28–31, x1417–1420 | y28–31, x1417–1420 | ✅ identik |
| tinta logo (x) | x608–642 (w35) | x609–644 (w36) | ⚠️ identitas font (D2) |
| glif sup "1" | x760–769 (w10) | x763–765 (w3) | ⚠️ identitas font (D1) |
| glif "3" | x819–824 (w6) | x819–823 (w5) | ⚠️ identitas font (D1) |

**Kolase — geometri nol-deviasi:** ke-14 blob (18 tile) cocok persis pada x, y, w, h. Z-order ketiga tumpang-tindih terverifikasi pada render sendiri.

**Kolase — nada, grayscale pada kotak y200–700 × x470–970:**

| render | tajam | blur σ4 | blur σ8 | blur σ16 | tinta/ref |
|---|---|---|---|---|---|
| 01c (mean) | 8.876 | 6.418 | 4.643 | **2.504** | 1.032 |
| setelah iter-1 (median) | **6.019** | 5.697 | 5.464 | 5.117 | 0.838 |
| **final (α=0.40)** | 7.010 | **5.584** | **4.582** | 3.564 | 0.900 |

Final adalah yang terbaik pada σ4 dan σ8, kedua-terbaik pada tajam dan σ16 — kompromi Pareto yang memang ditargetkan.

**Seluruh halaman (RGB):**

| metrik | 01c | setelah iter-1 | final |
|---|---|---|---|
| MAE | 1.804 | **1.214** | 1.399 |
| piksel selisih > 8 | 3.682 % | **1.377 %** | 2.655 % |
| MAE nav | 0.723 | 0.529 | **0.420** |

**Catatan jujur:** MAE tajam seluruh halaman pada final (1.399) **lebih buruk** daripada setelah iterasi 1 (1.214). Ini pertukaran yang disengaja dan diukur, bukan regresi tak sengaja: isian median optimal-L1 per definisi, jadi setiap penyimpangan darinya pasti menaikkan MAE tajam. Yang dibeli dengan kenaikan itu adalah kesetiaan nilai pada tingkat komposisi (σ8: 5.464 → 4.582; σ16: 5.117 → 3.564; massa tinta 0.838 → 0.900). Jika kriteria penilaian ternyata murni MAE piksel tajam, α=0 adalah pilihan yang benar dan α=0.40 salah. Angka untuk keduanya dicatat di atas agar keputusan itu dapat ditinjau ulang.

**Lantai kebisingan:** MAE tajam kolase tidak bisa turun di bawah ≈6.0 di bawah kebijakan placeholder isian-datar, berapa pun nadanya — itu batas yang ditetapkan oleh varians internal tile sumber (foto), bukan oleh kualitas rekonstruksi.
