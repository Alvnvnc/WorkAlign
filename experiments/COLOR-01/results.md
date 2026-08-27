# COLOR-01 — hasil

## Vonis

Satu palet berbasis peran ditemukan dan seluruh constraint yang dikunci di
`protocol.md` lulus. Ini **constraint-valid, bukan taste-validated**.

| Peran | Token | Pemakaian |
|---|---:|---|
| ground | `#faf1dc` | bidang utama |
| surface | `#e3d5c2` | bidang sekunder |
| ink | `#050e1a` | teks dan garis utama |
| muted | `#515f6e` | teks sekunder |
| accent | `#e45937` | aksi / seri A solid |
| support | `#468de5` | aksi / seri B dashed |

## Pencarian

Sumber: `receipt.json` → `grid.candidate_counts` dan `search`.

- 8.640 masukan grid OKLCH;
- 3.743 berada dalam gamut sebelum kuantisasi;
- 2.876 RGB byte unik;
- 2.182.017.402 assignment lengkap memenuhi constraint menurut hitungan
  domain separabel; pemilihan global meminimalkan jumlah jarak ke enam seed.

Tidak ada sampling acak. Resolusi warna final adalah 1/255 per kanal; angka
turunan disimpan sampai 1e-12. Runtime Python dicatat di kuitansi, sehingga
perubahan implementasi floating-point lintas runtime tidak disamarkan.

## Kontras

Sumber: `receipt.json` → `validation.contrast_checks`.

- terendah: support/ground **3,012091137367:1**, minimum 3:1;
- muted/surface **4,534030666804:1**, minimum 4,5:1;
- ink/surface **13,432112198218:1**, target proyek 7:1;
- seluruh 8 pemeriksaan lulus.

Perhitungan deterministik dari byte RGB final; tak ada noise sampling. Presisi
laporan 1e-12, tetapi margin terhadap ambang — bukan digit desimal ekstra — yang
harus dipakai membaca kekuatan hasil.

## CVD

Sumber: `receipt.json` → `validation.cvd_accent_support`.

- jarak normal accent/support **0,310716426768 OKLab**, minimum proyek 0,15;
- minimum 33 run **0,248350710454**, protan severity 0,9, minimum proyek 0,08;
- 33 run = 30 severity > 0 + tiga identity severity 0;
- seluruh run lulus.

Matriks Machado deterministik; tak ada noise sampling. Jarak minimum 0,08 adalah
keputusan engineering COLOR-01, bukan standar aksesibilitas universal.

## Browser

Sumber: `browser-receipt.json` dan `render/`.

- 1440×900: scrollWidth = clientWidth = 1440 CSS px;
- 390×844: scrollWidth = clientWidth = 390 CSS px;
- token computed cocok 6/6;
- seri memiliki direct label dan cue solid/dashed;
- nol page error dan request gagal.

Lantai overflow DOM adalah 1 CSS px. Screenshot diperiksa mata setelah defect
fill sumbu SVG ditemukan dan diperbaiki; pemeriksaan mata itu kualitatif, bukan
angka taste.

## Reproduksi

```sh
python3 experiments/COLOR-01/search-palette.py
node experiments/COLOR-01/check-preview.js
```

Kedua lengan eksperimen kandidat v2 berikutnya wajib memakai `palette.css` yang
sama. Warna adalah fondasi tetap, bukan treatment.

## Batas klaim

- Tidak membuktikan palet ini lebih indah daripada palet lain.
- Tidak membuktikan preferensi pengguna atau kelayakan kirim.
- Simulasi CVD bukan pengganti pengujian dengan manusia.
- Lolos contrast tidak membuat penggunaan warna otomatis memenuhi WCAG 1.4.1;
  cue non-warna tetap wajib.

## Ekstensi tema acak

Permintaan lanjutan dibekukan di `theme-protocol.md`, lalu generator diperluas
menjadi registry **4 tema × 3 varian = 12 palet**. Palet awal dipertahankan tepat
sebagai `mineral-1`; sebelas palet lain tidak dibuat runtime, melainkan dicari
dan divalidasi dari grid yang sama.

Sumber: `themes.json` dan `receipt.json` → `audit`.

- 12/12 palet lulus;
- 96/96 contrast checks lulus;
- 12/12 jarak normal dan 396/396 run Machado lulus;
- minimum kontras registry **3,000841028102:1** pada `tide-2`
  accent/ground, minimum 3:1;
- minimum normal **0,282319678499 OKLab** pada `mineral-3`, minimum 0,15;
- minimum CVD **0,086337729386 OKLab** pada `grove-2`, tritan severity 1,
  keputusan minimum 0,08.

Generator tetap deterministik dan tanpa sampling. Token tetap beresolusi 1/255
per kanal; angka turunan disimpan 1e-12. Random hanya terjadi saat runtime
memilih satu anggota registry yang sudah lulus.

`palette-themes.js` memilih tema dari query/atribut, lalu varian dari pilihan
eksplisit, seed, atau random per-session. `paletteSeed` membuat pilihan dapat
diulang. `randomize()` menjamin berpindah id bila ada lebih dari satu varian.

Sumber browser: `browser-receipt.json`.

- 24/24 kombinasi palet×viewport dirender;
- nol overflow pada 1440×900 dan 390×844, lantai 1 CSS px;
- computed token cocok 144/144 dan teks swatch cocok 144/144 pemeriksaan;
- seed stabil pada reload 4/4 tema;
- pilihan session stabil pada reload 4/4 tema;
- randomize mengganti id dan token 4/4 tema;
- fallback tema asing ke `mineral` lulus;
- cue label + solid/dashed dan nol browser error tetap lulus.

Cara integrasi ada di `USAGE.md`. Randomisasi memberi variasi, bukan bukti bahwa
semua varian setara secara taste. Untuk paired experiment, tema dan seed wajib
sama pada kedua lengan.

## Guard band v3

Taste test dilewati atas keputusan Alvn. `guard-protocol.md` kemudian dikunci
sebelum pencarian ulang. Baseline WCAG tidak diubah: nonteks tetap 3:1. Target
seleksi internal dinaikkan menjadi 3,2:1; baseline CVD 0,08 tetap dilaporkan dan
target seleksi internal dinaikkan menjadi 0,10.

Sumber final: `receipt.json` → `hard_constraints` dan `audit`.

- 12/12 palet lulus guard;
- 96/96 contrast checks lulus;
- 396/396 simulasi Machado lulus guard;
- minimum kontras **3,202989699860:1** pada `tide-1` support/ground,
  baseline 3 dan guard 3,2;
- minimum CVD **0,101162403078 OKLab** pada `grove-3`, deutan severity 1,
  baseline 0,08 dan guard 0,10;
- minimum normal **0,279019549438 OKLab** pada `mineral-2`, minimum 0,15.

Setiap record kini memisahkan `baseline_minimum`, `selection_minimum`,
`baseline_passed`, dan `guard_passed`. Tidak ada hex yang disunting manual.

Kompatibilitas warna default berubah dan dicatat, bukan disembunyikan:

- ground `#faf1dc` → `#fbf1dc`;
- support `#468de5` → `#8d73f0`;
- surface, ink, muted, dan accent `mineral-1` tetap.

Audit `browser-receipt.json` diulang setelah regenerasi: 24/24
palet×viewport lulus, nol overflow pada lantai 1 CSS px, token registry/DOM
cocok, seed/session/randomize/fallback tetap lulus, dan nol browser error.

Angka dan token v2 pada bagian sebelumnya adalah rekam historis dan digantikan
oleh v3 untuk pemakaian aktif. Status taste tetap belum diuji.
