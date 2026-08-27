# COLOR-02 — tata bahasa warna: seed → primitive ramp → semantic role → state

## Status

Dikunci 10 Agustus 2026, **sebelum** generator, specimen, dan auditor ditulis,
dan sebelum satu pun warna hasil diketahui. COLOR-01 dipertahankan utuh sebagai
baseline; eksperimen ini tidak menyunting berkas COLOR-01, gerbang, ambang, atau
instrumen mana pun (`ATURAN-HARNESS.md` §3.2).

Dasar riset: `experiments/COLOR-01/research-composition.md` (F242).

## Pertanyaan

Enam token peran (COLOR-01) memvalidasi **delapan pasangan yang dipilih di muka**.
Sistem produksi matang memvalidasi **graph adjacency pada piksel final setelah
compositing**. Pertanyaannya bukan "mana yang lebih indah" melainkan:

> Pada satu specimen produk yang menuntut 26 peran, berapa banyak pasangan
> adjacency **yang tidak pernah dilihat generatornya** gagal pada masing-masing
> dari tiga cara membangun sistem warna?

Klaim mutu/taste/expert **tidak diuji di sini dan dilarang disimpulkan dari sini**
(`ATURAN-HARNESS.md` §4).

## Tiga lengan, satu specimen

DOM, layout, teks, ukuran, dan seluruh geometri **identik** di ketiga lengan.
Yang berbeda hanya berkas CSS token yang dipasang. Ketiganya dihasilkan oleh
generator yang sama dari resep yang dikunci di berkas ini.

| lengan | isi | asal resep |
|---|---|---|
| **A0** | 26 peran dipetakan ke 6 token COLOR-01 `mineral-1` v3, **tanpa derivasi** | `arm-a-spec.json → a0_mapping` |
| **A1** | 6 token + derivasi state/surface dengan campur putih/hitam di **sRGB** dan overlay alpha — praktik umum yang dilaporkan Stripe menghasilkan warna kusam | `arm-a-spec.json → a1_recipe` |
| **B** | tata bahasa COLOR-02: ramp OKLCH per keluarga → peran dipilih menurut target kontras terhadap backdrop nominalnya → state adalah posisi langkah di ramp | `ramp-spec.json` + `role-spec.json` |

**Batas yang wajib ikut dilaporkan:** A1 adalah *mekanisasi praktik umum yang
dikunci di berkas*, bukan pengukuran atas apa yang seorang expert tertentu akan
lakukan. Ia tidak boleh disebut "cara manusia mengerjakannya".

## Kontrol confound hue dan lightness

Perbedaan antar lengan harus struktural. Seluruh jangkar B diturunkan dari token
`mineral-1` v3 COLOR-01, dan turunannya dicetak di kuitansi:

- L langkah 2, 4, 10, 12 ramp netral = L OKLCH `ground`, `surface`, `muted`, `ink`;
- hue ujung ramp netral = hue `ground` dan `ink` (drift diinterpolasi di Oklab
  a/b, bukan polar, sehingga tengah ramp jatuh mendekati sumbu netral);
- hue primary = hue `accent`; hue counterpoint = hue `support`;
- chroma maksimum keluarga berwarna dikalibrasi agar amplop chroma mereproduksi
  C `accent`/`support` pada L masing-masing.

Nilai tanpa sumber COLOR-01 ditandai `"provenance": "pilihan"` di berkas spec:
hue success/warning/danger, L langkah 1, alpha scrim, bentuk amplop chroma, dan
jadwal langkah state. Tidak ada pilihan yang disamarkan sebagai temuan data (F49).

**Hue drift keluarga berwarna disetel nol.** COLOR-01 tidak punya data arah
drift, dan menambah kanal yang referensinya nol tanpa keputusan manusia dilarang
(`ATURAN-HARNESS.md` §5). Drift hanya ada di ramp netral, dan di sana ia
*turunan* dua ujung COLOR-01, bukan pilihan.

## Belahan optimized / holdout — syarat agar hasilnya bukan tautologi

Generator **hanya membaca** `ramp-spec.json`, `role-spec.json`, `arm-a-spec.json`,
dan `thresholds.json`. Ia **tidak boleh membaca** `adjacency-spec.json`; ini
diverifikasi mekanis (auditor mencatat sha256 keempat berkas masukan generator,
dan `build-system.py` tidak menyebut nama berkas adjacency sama sekali).

Auditor menandai setiap pasangan `optimized: true` bila pasangan itu **juga**
muncul sebagai sasaran di `role-spec.json`, dihitung otomatis — bukan dilabeli
tangan. Vonis utama dibaca pada `optimized: false`.

Dasar: klausul asimetri F58 — saluran yang nilainya dipasok berkas aturan tidak
boleh dihitung sebagai bukti. Ukur pada apa yang aturan **tidak** sebutkan.

## Instrumen: kontras diukur pada piksel yang benar-benar tercat

Bukan pada nilai token. Untuk tiap probe:

1. halaman dirender pada 1440×900, `deviceScaleFactor` 1;
2. tangkapan viewport di-decode **oleh browser itu sendiri** ke `OffscreenCanvas`
   (nol dependensi tambahan), lalu jendela piksel dibaca di koordinat yang
   diambil dari `getBoundingClientRect()` elemen ber-`data-probe`;
3. probe `mode`: warna hasil compositing = modus jendela;
4. probe `text`: latar = modus jendela; teks = piksel berjarak luminans terjauh
   dari modus **yang jumlah kemunculannya ≥ ambang dukungan piksel** di
   `thresholds.json` — antialias satu-dua piksel tidak boleh jadi pengukuran;
5. kontras WCAG dan jarak OKLab dihitung di Python memakai fungsi COLOR-01 yang
   diimpor, bukan reimplementasi.

**Lantai derau yang wajib dilaporkan berdampingan** (`ATURAN-HARNESS.md` §7):

- lantai tangkapan: tiap lengan dirender **dua kali**; selisih byte per kanal
  antar replikat dilaporkan sebagai lantai. Bila > 0, angka kontras dilaporkan
  bersama ketidakpastian itu;
- lantai kuantisasi: 1/255 per kanal. Untuk tiap probe dilaporkan |Δkontras|
  terburuk akibat perturbasi ±1 byte pada kedua warna — sebuah pasangan yang
  lulus dengan margin di bawah lantainya dinyatakan **tak terbedakan dari batas**,
  bukan lulus;
- matematika warna deterministik: nol sampling, nol noise; angka turunan disimpan
  1e-12 seperti COLOR-01.

## Prediksi terpraregistrasi

Ditulis sebelum eksekusi. Dilaporkan apa adanya, benar atau meleset (F189).

| id | prediksi | kekuatan bukti bila benar |
|---|---|---|
| **P1** | A0 memberi warna identik pada ≥ 6 pasang peran yang spec tuntut berbeda | **lemah** — argumen berhitung 26 peran ke 6 token; dicatat sebagai kapasitas, bukan penemuan |
| **P2** | A1 gagal ≥ 3 pasangan holdout | sedang |
| **P3** | B gagal ≤ 1 pasangan holdout | sedang |
| **P4** | tangga state A1 (rest→hover→pressed) punya rasio langkah ΔL maks/min di atas ambang kerataan; B di bawahnya | sedang |
| **P5** | probe panel tembus pandang gagal di **ketiga** lengan, termasuk B | kuat bila benar — artinya graph saja tidak cukup, validasi pasca-compositing tetap wajib |

**Klausul nol yang mengikat:** bila A1 gagal 0 pasangan holdout, klaim "tata
bahasa memperbaiki kebenaran warna" **tidak didukung** untuk specimen ini dan
harus ditulis begitu. Bila B gagal lebih banyak daripada A1, itu dilaporkan
sebagai kegagalan rancangan COLOR-02, bukan disembunyikan.

## Kriteria berhenti

1. Ambang **tidak boleh** disentuh setelah hasil terlihat. `thresholds.json`
   dikunci bersama berkas ini.
2. B boleh **mencari** di dalam ruang parameter yang sudah dideklarasikan
   (indeks langkah per peran) — itu pencarian di bawah constraint, sama seperti
   COLOR-01. B **tidak boleh** ditambahi keluarga, langkah, atau aturan baru
   setelah melihat kegagalan holdout; perubahan seperti itu adalah protokol baru
   dengan jurnal dan temuan sendiri.
3. Bila sebuah peran tidak punya solusi di ruangnya, **lapor gagal**; jangan
   melonggarkan target di dalam run.
4. Maksimum 5 iterasi perbaikan **bug** (bukan ambang, bukan resep) pada
   generator/auditor; setelah itu lapor apa adanya.

## Artefak wajib

- `thresholds.json`, `ramp-spec.json`, `role-spec.json`, `arm-a-spec.json` —
  masukan generator, dikunci sebelum generator;
- `adjacency-spec.json` — masukan auditor saja;
- `build-system.py` — generator + self-test, menulis `system.json`,
  `arm-a0.css`, `arm-a1.css`, `arm-b.css`, `receipt.json`;
- `specimen.html` — satu DOM, tiga lengan lewat `?arm=a0|a1|b`;
- `audit-adjacency.js` — render + sampling piksel → `samples.json`;
- `analyze-audit.py` — kontras/CVD/area share → `audit-receipt.json`;
- `render/` — tangkapan tiap lengan;
- `results.md` — dua kelompok angka (optimized dan holdout), lantai derau
  berdampingan, dan status prediksi P1–P5.

## Yang eksperimen ini TIDAK lakukan

- Tidak menjalankan `vet.js`: specimen bukan artefak hero, tidak masuk korpus
  gerbang G6, dan memaksakan gerbang hero pada halaman spesimen akan
  menghasilkan angka yang tidak sebanding dengan korpus mana pun.
- Tidak mengklaim palet mana pun lebih indah, lebih expert, atau layak kirim.
- Tidak memakai hasil audit untuk memilih best-of-n (`ATURAN-HARNESS.md` §3.6).
- Tidak menguji manusia. Simulasi CVD bukan pengganti pengujian dengan manusia.
- Tidak memakai 60-30-10 sebagai gerbang. Area share dilaporkan sebagai
  **diagnostic** saja, sesuai batas yang dicatat di F242.
- Komposisi tetap **tanpa gerbang**; mata manusia satu-satunya saluran, dan itu
  dinyatakan di laporan, tidak dibiarkan tersirat.
