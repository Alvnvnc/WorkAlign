# Riset komposisi dan pencampuran warna

Tanggal akses: 10 Agustus 2026.

## Kesimpulan

Masalah COLOR-01 bukan “kurang banyak warna” dan bukan “kurang gradien”. Sistem
saat ini mencari enam token akhir dan menguji pasangan teknis. Sistem warna yang
matang umumnya melakukan urutan berbeda:

1. membangun primitive tonal ramps dari seed;
2. memetakan primitive ke semantic roles;
3. menentukan surface, state, dan adjacency yang diizinkan;
4. menghitung warna final setelah alpha compositing;
5. menguji contrast/CVD pada piksel final dan komponen nyata;
6. memakai proporsi luas sebagai diagnostic, bukan hukum mutu.

Konvergensi ini terlihat pada Material, Radix, Primer, Carbon, Leonardo, dan
kasus Stripe. Ia adalah praktik sistem, bukan bukti bahwa satu formula otomatis
menghasilkan taste.

## Tiga arti “mencampur warna”

### 1. Interpolasi digital

W3C CSS Color 5 mendefinisikan `color-mix()` dan menjadikan Oklab ruang default
pada draft terbaru. Pilihan ruang mengubah hasil secara besar:

- `srgb` adalah gamma-encoded, bukan linear-light dan bukan perceptually uniform;
- `srgb-linear`/XYZ cocok untuk simulasi pencampuran energi/cahaya;
- Oklab cocok untuk blend UI yang perlu tampak rata;
- OKLCH cocok ketika lightness, chroma, dan jalur hue harus dikendalikan;
- ruang polar perlu keputusan hue route (`shorter`, `longer`, `increasing`, atau
  `decreasing`).

Sumber standards-track, masih draft:

- https://www.w3.org/TR/css-color-5/#color-mix
- https://www.w3.org/TR/css-color-4/#interpolation
- https://www.w3.org/TR/css-color-4/#hue-interpolation

Konsekuensi: COLOR berikutnya tidak boleh membuat ramp dengan interpolasi hex
atau HSL. Build harus menyatakan ruang dan jalur hue secara eksplisit.

### 2. Alpha compositing

Warna semi-transparan bukan warna final. Hasilnya bergantung backdrop dan harus
dihitung dengan premultiplied alpha lalu `source-over`. W3C menunjukkan bahwa
interpolasi alpha yang salah dapat memberi hasil yang sangat berbeda.

Sumber:

- https://www.w3.org/TR/compositing-1/#simplealphacompositing
- https://doi.org/10.1145/800031.808606
- https://www.w3.org/TR/css-color-5/#color-mix-with-alpha

Konsekuensi: token overlay harus menyimpan backdrop yang diizinkan. Contrast
baru dihitung setelah overlay dikompositkan ke setiap surface aktual.

### 3. Derivasi tonal

Mencampur seed berulang kali dengan putih/hitam di sRGB cenderung menghasilkan
ramp kusam dan tidak rata. Stripe melaporkan masalah ini lalu menyelaraskan hue
families pada kurva perceptual-lightness; Material HCT mempertahankan hue/chroma
sebisa gamut dan memvariasikan tone; komunitas OKLCH mengurangi chroma dekat
hitam/putih dan kadang menggeser hue untuk menghindari cast yang buruk.

Sumber praktik:

- https://stripe.com/blog/accessible-color-systems
- https://github.com/material-foundation/material-color-utilities/blob/main/concepts/color_spaces.md
- https://github.com/material-foundation/material-color-utilities/blob/main/concepts/scheme_generation.md
- https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
- https://wildbit.com/blog/accessible-palette-stop-using-hsl-for-color-systems

Konsekuensi: ramp dibangun dengan lightness schedule + chroma envelope + hue
drift yang dinyatakan, lalu gamut-map dengan pengurangan chroma. Channel clipping
bukan generator palet.

## Pola sistem komunitas

### Radix Colors — praktik sistem resmi

Radix memakai primitive scale 12 langkah dengan kontrak fungsi, bukan dua belas
tint dekoratif:

| Langkah | Fungsi utama |
|---|---|
| 1–2 | app/subtle background |
| 3–5 | component, hover, active/selected background |
| 6–8 | subtle, interactive, strong border/focus |
| 9–10 | solid background dan hover |
| 11–12 | low/high-contrast text |

Sumber:

- https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- https://www.radix-ui.com/colors/docs/overview/aliasing
- https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette

Pelajaran: state adalah posisi dalam ramp yang dikurasi, bukan `brightness()`
acak. Primitive harus dialias ke peran semantik.

### Material Color Utilities — praktik algoritmik resmi

Material membangun tonal palettes dalam HCT, lalu Dynamic Scheme memetakan tone
ke roles. Constraint mencakup contrast foreground/background, range tone per
role, dan tone delta antar-role. Light/dark memakai tone berbeda di bawah nama
role yang sama. `harmonize()` menggeser hue toward source dengan batas tertentu,
tetapi angka Material adalah keputusan sistem Material, bukan hukum universal.

Sumber:

- https://github.com/material-foundation/material-color-utilities
- https://github.com/material-foundation/material-color-utilities/blob/main/concepts/scheme_generation.md
- https://github.com/material-foundation/material-color-utilities/blob/main/concepts/color_spaces.md

Pelajaran: pilih warna berdasarkan hubungan role, bukan kedekatan ke enam seed
yang berdiri sendiri.

### Primer — praktik sistem resmi

Primer memisahkan tiga lapis token:

- `base`: nilai primitive mentah;
- `functional`: foreground, background, border, status, emphasis;
- `component/pattern`: state khusus seperti rest/hover/active/selected/disabled.

Sumber:

- https://primer.style/product/primitives/token-names/
- https://primer.style/product/primitives/color/
- https://primer.style/product/getting-started/foundations/color-usage/

Pelajaran: aplikasi tidak boleh mengambil primitive secara bebas. Semantic alias
adalah kontrak penggunaan dan bisa dipetakan ulang per mode.

### Carbon — praktik sistem resmi

Carbon memakai layer hierarchy eksplisit. Dark layers makin terang pada depth
lebih tinggi, bukan inversi matematika light mode. Hover/selected/active bergerak
pada step yang didefinisikan; focus memakai dedicated token.

Sumber:

- https://carbondesignsystem.com/elements/color/overview/
- https://carbondesignsystem.com/elements/color/usage/
- https://carbondesignsystem.com/elements/color/tokens/

Pelajaran: depth, interaction, dan focus harus menjadi role tersendiri.

### Adobe Leonardo — alat generasi resmi

Leonardo membuat scales berdasarkan contrast terhadap background yang dipilih
dan dapat menginterpolasi di LCH/Lab/CAM02 dengan key colors serta smoothing.
Dark mode adalah kondisi background baru, bukan membalik ramp.

Sumber:

- https://leonardocolor.io/theme.html
- https://leonardocolor.io/api.html

Pelajaran: generator boleh mencari primitive berdasarkan target hubungan, tetapi
tetap harus memetakan primitive itu ke roles dan menguji semua adjacency nyata.

## Komposisi layar

### Proporsi

Tidak ditemukan dukungan empiris kuat untuk angka persis **60-30-10** pada UI.
Ia sebaiknya disebut heuristik dekorasi, bukan aturan lulus. Pernyataan yang lebih
aman adalah soft prior:

```text
luas neutral/base > luas supporting surface > luas chromatic accent
```

Engine boleh melaporkan area share dan salience, tetapi tidak boleh memvonis
mutu dari deviasi terhadap 60/30/10.

### Adjacency lebih penting daripada swatch terisolasi

Riset visual perception menunjukkan appearance bergantung surround dan pola
spasial. Kontras karena itu diuji pada graph warna yang benar-benar bersentuhan:

- text ↔ surface;
- border ↔ dua sisi yang dibatasinya;
- focus ring ↔ component dan canvas;
- series ↔ plot background dan series tetangga;
- overlay final ↔ composited backdrop.

Sumber:

- https://doi.org/10.1146/annurev.psych.59.103006.093619
- https://doi.org/10.1038/nn1099
- https://www.w3.org/WAI/WCAG22/Techniques/general/G209

### Data visualization bukan satu palette type

ColorBrewer memisahkan:

- sequential untuk data ordered low→high, dominan lightness;
- diverging untuk dua arah dari center yang bermakna;
- qualitative untuk kategori nominal tanpa implikasi magnitude.

Sumber:

- https://colorbrewer2.org/learnmore/schemes_full.html
- https://doi.org/10.1179/000870403235002042
- https://doi.org/10.1007/978-3-642-10520-3_9

Thin lines dan small marks memerlukan separasi lebih besar daripada color blocks.
Sumber controlled perceptual experiments:

- https://doi.org/10.1109/TVCG.2017.2744359

Konsekuensi: accent/support UI tidak boleh otomatis dipakai sebagai seluruh
data-palette. Data perlu registry qualitative/sequential/diverging tersendiri.

## Tata bahasa warna yang disarankan

COLOR berikutnya sebaiknya menghasilkan graph, bukan enam hex:

```text
SEEDS
  neutral-hue · primary · counterpoint · semantic seeds

PRIMITIVES
  neutral tonal ramp
  primary tonal ramp
  counterpoint tonal ramp
  success / warning / danger / info ramps

SEMANTIC ROLES
  canvas
  surface-low / surface / surface-high
  text-primary / text-secondary
  border-subtle / border-strong / focus
  action-rest / action-hover / action-pressed / action-disabled
  on-action

DATA ROLES
  qualitative
  sequential
  diverging + explicit center

COMPOSITION
  allowed adjacency graph
  area-share diagnostic
  non-color cue requirements
```

### Resep mix yang sah

- tonal ramp: parameter OKLCH/HCT langsung, bukan campur hex;
- generic blend: Oklab;
- hue-controlled blend: OKLCH dengan route eksplisit;
- physical-light blend: linear RGB/XYZ;
- overlay: premultiplied alpha + backdrop aktual;
- surface tint: campuran low-chroma yang kecil dan bernama, bukan gradient bebas;
- gamut: kurangi chroma sambil menjaga lightness/hue sebisa mungkin.

### Gradien

Gradien tidak dilarang, tetapi perlu fungsi:

- sah untuk data continuous dengan perceptual-lightness monotonic;
- sah untuk atmospheric field bila tidak membawa makna atau contrast teks;
- tidak sah sebagai pengganti surface hierarchy;
- tidak sah bila stop dipilih hanya untuk “membuat premium”;
- harus diuji pada piksel terburuk yang berada di belakang teks/control.

## Rekomendasi eksperimen berikutnya

Jangan menyetel dua belas palet COLOR-01 satu per satu. Bangun **COLOR-02** yang
terpisah dan pertahankan COLOR-01 sebagai baseline:

1. bekukan schema primitive→semantic→component;
2. pilih satu tema dulu, bukan empat sekaligus;
3. generate neutral + primary + counterpoint ramps;
4. terapkan pada specimen dengan 4–5 surface/state, bukan hanya swatch;
5. audit graph adjacency setelah compositing;
6. ukur area share hanya sebagai diagnostic;
7. bandingkan COLOR-02 dengan COLOR-01 pada layout identik.

## Batas riset

- Dokumentasi design system adalah bukti praktik produksi, bukan eksperimen taste.
- Kasus Stripe adalah laporan satu organisasi.
- CSS Color 4/5 masih standards-track draft pada tanggal akses.
- Pencarian 60-30-10 bukan systematic review; kesimpulannya hanya “tidak ada
  dasar yang ditemukan untuk memperlakukannya sebagai hukum empiris”.
- Tidak satu pun sumber membuktikan generator otomatis dapat mengganti penilaian
  komposisi manusia.
