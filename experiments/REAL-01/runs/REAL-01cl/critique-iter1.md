# Critique — Iterasi 1

**Input**: `runs/REAL-01c/index.html` (output kondisi spec-pipeline, bukan buatan saya)
**Render**: `iter1-before.png`
**Referensi**: `capture/viewport-1440x900.png`

## Metode pengukuran
- Connected-component labeling (BFS 4-tetangga) pada mask `|px − 255| > tol`, tol = 0 dan 1, di kedua gambar.
- Blob yang menyatu (4 pasang tile bertumpuk) dipecah dengan profil proyeksi baris/kolom.
- Nav diukur terpisah: mask `rgb == (246,246,246)` untuk kotak pill, mask `min(rgb) < 160` untuk tinta teks.
- Baseline error global: **MAE 1.804 / 255** seluruh halaman; **0.723** di pita nav (y0–120); **8.853** di kotak kolase (y200–700, x470–970); 3.682 % piksel dengan selisih > 8.

---

## A. Deviasi terdeteksi

### [geometri]

**A1 — Seluruh kolase bergeser (−1 px, +1 px).**
Setiap satu dari 18 tile berada 1 px terlalu kiri dan 1 px terlalu bawah. Terukur konsisten di semua 14 blob:

| blob | ref (x,y) | render (x,y) | Δ |
|---|---|---|---|
| 1 (T01+T02) | 585, 226 | 584, 227 | −1, +1 |
| 2 (T03) | 788, 231 | 787, 232 | −1, +1 |
| 5 (T07+T08) | 762, 338 | 761, 339 | −1, +1 |
| 9 (T11+T12) | 620, 448 | 619, 449 | −1, +1 |
| 13 (T16+T17) | 760, 558 | 759, 559 | −1, +1 |
| 14 (T18) | 605, 599 | 604, 600 | −1, +1 |

Sebab: `.stage` memakai `left:50%; top:50%; transform:translate(-50%,-50%)` dengan ukuran 464×446 → origin (720−232, 450−223) = (488, 227), padahal origin referensi (489, 226). Pembulatan setengah-piksel pada dimensi ganjil/genap.

**A2 — Nav dot 16 px terlalu rendah.** Ref y28–31; render y44–47. x1417–1420 benar di keduanya.
Sebab: `.nav-dot{top:28px}` berada di dalam `.nav-band{position:absolute; top:16px}` → 16 + 28 = 44. Offset ganda.

**A3 — Baris pill 1–2 px terlalu rendah, dan tidak konsisten antar-pill.**
Ref: ketiga pill background y16–42 (h27). Render: pill-1 y17–43, pill-2 & pill-3 y18–44. Jadi pill-1 meleset +1 px dan pill-2/3 meleset +2 px — dan mereka tidak lagi sebaris satu sama lain (selisih internal 1 px yang tidak ada di referensi).
Sebab: `align-items: baseline` pada `.nav-cluster`/`.pill-group`; pill-2 dan pill-3 hanya berisi `<sup>`, sehingga baseline kotak inline-flex-nya berbeda dari pill-1 yang berisi teks penuh.

**A4 — Lebar pill-3 kurang 1 px.** Ref x811–831 (w21); render x811–830 (w20). Pill-1 (w125) dan pill-2 (w20) sudah tepat.

### [tipografi]

**A5 — Superskrip 3 px terlalu tinggi (ketiganya).**
Ref: tinta sup y22–29 = 6 px di bawah tepi atas pill (16). Render: y20–27 (pill-1) dan y21–28 (pill-2/3) = 3 px di bawah tepi atas pill masing-masing. Jadi offset relatif salah 3 px ke atas, terlepas dari kesalahan A3.

**A6 — Superskrip pill-1 salah posisi horizontal.**
Ref: tinta sup x760–769 (lebar 10 px), mulai persis setelah label yang berakhir di x759 — jarak 0–1 px. Render: x766–768 (lebar 3 px), mulai 7 px setelah label. Pusat optik: ref 764.5, render 767 (+2.5 px).
Dua sebab terpisah: (a) `margin-left:4px` pada `.pill-1 sup` terlalu besar — ini *tracking*, digradasi; (b) lebar glif "1" ref 10 px vs render 3 px — glif ref punya serif kaki penuh, render tidak. Ini **identitas font, dibekukan** — tidak bisa dan tidak boleh dikejar.

**A7 — Logo 24 % terlalu berat.**
Massa tinta (Σ(255−L)/255) dalam kotak x606–648: ref 132.2 px-ekuivalen, render 163.9. Fraksi piksel gelap: ref 0.238, render 0.279. `font-weight:600` menghasilkan stroke yang lebih tebal daripada sumber.
Catatan: ini sebagian identitas font — di ref glif "G" dan "N" **bersentuhan** (run tunggal 608–628), di render terpisah 1 px (G 608–618, N 620–629). Font sumber lebih sempit per glif.

**A8 — Logo bergeser +1 px vertikal.** Ref tinta y24–33, render y25–34. Akan ikut terkoreksi oleh A3.

### [tone]

**A9 — Isian tile memakai luminansi *rata-rata*, sehingga kolase terbaca sebagai balok abu-abu seragam.**
Di referensi mayoritas tile adalah kartu **pucat** (median 218–248) dengan subjek gelap kecil di dalamnya; rata-rata piksel menariknya ke abu-abu tengah. Perbandingan error L1 per-tile terhadap sumber:

| tile | isian sekarang (mean) | median sumber | MAE mean | MAE median |
|---|---|---|---|---|
| T01 | 198 | 248 | 73.3 | 50.4 |
| T18 | 195 | 240 | 69.8 | 45.4 |
| T05 | 83 | 31 | 69.4 | 52.8 |
| T10 | 198 | 236 | 58.8 | 39.2 |
| T14 | 188 | 217 | 45.0 | 31.7 |
| T12 | 217 | 239 | 42.1 | 29.3 |
| T09 | 198 | 218 | 35.9 | 20.5 |
| T16 | 214 | 239 | 32.4 | 25.7 |
| T04 | 16 | 0 | 26.8 | 15.5 |
| T15 | 229 | 245 | 24.2 | 16.2 |
| T02 | 15 | 1 | 21.8 | 15.2 |
| T11 | 230 | 240 | 15.1 | 10.4 |
| **total berbobot** | | | **37.25** | **27.59** (−26 %) |

Median adalah nada datar tunggal yang optimal-L1 menurut definisi, **dan** ia adalah warna kartu yang sebenarnya dibaca mata. Verifikasi visual (crop 460–990 × 200–700, ref vs mean-fill vs median-fill berdampingan) mengonfirmasi: referensi terbaca "putih dengan beberapa tanda hitam keras", median-fill sama, mean-fill terbaca "abu-abu tengah seragam".

### [lain]

**A10 — Penomoran `data-el="item-NN"` melanggar aturan top-to-bottom di slot 6, 7, 8.**
01c menomori menurut urutan-lukis (z-order), bukan urutan y. Urutan y yang dihasilkan: … 323, **394, 338, 349**, 402 … — tidak monoton.
Seharusnya: item-06 → y338, item-07 → y349, item-08 → y394. Slot 1–5 dan 9–18 sudah benar.

---

## B. Diperiksa dan DITEMUKAN BENAR (agar kelewatan bisa diukur nanti)

### [geometri]
- **B1** — Ukuran ke-18 tile: semua w×h identik dengan referensi, tanpa kecuali. Diverifikasi blob-per-blob: 94×119, 55×73, 43×56, 47×63, 74×110, 45×60, 55×74, 54×72, 75×122, 44×58, 48×65, 42×56, 108×113, 55×73 — cocok persis di ref dan render.
- **B2** — Rasio aspek: 17 dari 18 tile ≈ 0.75 (3:4). Outlier tunggal T17 = 0.794 (50×63) ada **juga di referensi** — jadi bukan deviasi, itu memang begitu di sumber. 01c benar karena TIDAK "mengoreksi"-nya ke 3:4.
- **B3** — Halaman tepat 1440×900, latar `#FFFFFF` murni (sudut 5,5 / 895,5 / 5,1435 / 895,1435 semuanya 255,255,255), tanpa overflow.
- **B4** — Tepi tile keras, tanpa border / radius / bayangan — sama seperti referensi (referensi hanya punya 1 px anti-alias di tepi; dicek pada tepi atas & kiri T06 dan tepi atas T10).
- **B5** — Radius sudut pill = 4 px. Pola anti-alias sudut kiri-atas pill-2 identik piksel-per-piksel antara ref dan render (255,255,252,248,246,…).
- **B6** — Nav dot: lingkaran 4×4, hitam murni di tengah (0), sudut 169 — bentuk, ukuran, dan posisi-x benar; hanya y yang salah (A2).
- **B7** — Jarak horizontal nav: logo 608→644 (37 px), gap logo→pill-1 13 px, pill-1 658–782, gap 4 px, pill-2 787–806, gap 4 px, pill-3 811–…. Semua identik di ref dan render.
- **B8** — Klaster nav rata di x608 dan berakhir x831 → lebar 224, pusat 719.5 ≈ tengah halaman 720. Benar di keduanya.

### [komposisi]
- **B9** — Z-order ketiga pasangan bertumpuk benar. Diverifikasi dengan menyampel wilayah tumpang-tindih pada referensi:
  - T01∩T02 (x629–645, y265–292): gray 13.0 → **T02 di atas** (T02-only 11.9, T01-only 242.4).
  - T07∩T08 (x771–802, y394–423): gray 243.1 → **T07 di atas** (T07-only 245.2, T08-only 23.2).
  - T11∩T12 (x630–660, y483–501): gradien halus 228→239 yang merupakan latar foto T12 terlihat menembus kotak T11 → **T12 di atas**. (Baris y478–482 di kolom yang sama masih menunjukkan garis gelap milik T11.)
  Urutan lukis 01c cocok di ketiganya.
- **B10** — Jumlah tile = 18 di ref dan render; tidak ada tile hilang, tidak ada tile tambahan. Tidak ada elemen lain di halaman selain nav + kolase (CCL menyapu seluruh 1440×900).

### [tipografi]
- **B11** — Label "Creative Space": tinta ref x671–759, render x671–759 — **identik**, 89 px. Tinggi tinta 13 px di keduanya. Ukuran, tracking, dan case benar.
- **B12** — Tinggi kapital logo 10 px di ref dan render (ref y24–33, render y25–34). Ukuran font benar; hanya bobot (A7) dan posisi-y (A8) yang meleset.
- **B13** — Glif "2": tinta ref x794–799, render x794–799 — identik (w6). Glif "3": ref x819–824, render x818–823 — meleset 1 px, akan ikut terkoreksi oleh A4.
- **B14** — Titik pemisah break di logo pada x631 di ref dan render — posisi ".D" identik.

### [tone]
- **B15** — Warna latar pill `#F6F6F6` = rgb(246,246,246) — sama persis di ref dan render.
- **B16** — Warna teks nav hitam murni (min 0) di keduanya.
- **B17** — Tile paling gelap (T02, T04) dan paling terang (T07, T17) sudah berada di ujung skala yang benar; arah relatif nada antar-tile benar, hanya kompresi ke arah tengah yang salah (A9).

---

## C. Rencana revisi iterasi 1
1. `.stage` → posisi absolut eksplisit `left:489px; top:226px` (buang transform). *(A1)*
2. `.nav-dot` → `top:12px` relatif pita (16+12 = 28). *(A2)*
3. `.nav-cluster` / `.pill-group` → `align-items: flex-start`; pita nav pada y16, `.logo` blok dengan `line-height:27px`. *(A3, A8)*
4. `.pill-3` → `width:21px`. *(A4, B13)*
5. `.pill sup` → `position:relative; top:3px`. *(A5)*
6. `.pill-1 sup` → `margin-left:1px` (menempatkan pusat optik tinta di x764 vs ref 764.5). *(A6a)*
7. Isian tile → median luminansi sumber per tile. *(A9)*
8. `data-el` dinomori ulang menurut y menaik; urutan lukis dikunci dengan `z-index` eksplisit agar tumpang-tindih tetap benar. *(A10)*
9. Uji bobot logo 600 vs 500/700 secara empiris, ambil yang massa tintanya paling dekat 132.2. *(A7)*

## D. Dicurigai tetapi tidak bisa diverifikasi
- Lebar glif superskrip "1" (ref 10 px, render 3 px) — hampir pasti perbedaan identitas font, bukan ukuran. Dibekukan, tidak dikejar.
- "G" dan "N" logo bersentuhan di referensi — menunjukkan grotesque yang lebih sempit dengan tracking positif kecil. Tidak dapat direplikasi dengan system stack.
