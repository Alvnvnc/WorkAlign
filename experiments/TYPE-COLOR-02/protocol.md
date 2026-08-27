# TYPE-COLOR-02 — audit bentuk glyph sebelum selector font + color

## Status dan hubungan ke run lama

Checker bentuk glyph dikembangkan dan lulus dua conformance run sebelum protokol
audit ini ditulis. TYPE-COLOR-01 tetap berstatus guard gagal dan tidak
direhabilitasi. TYPE-COLOR-02 adalah audit baru yang mengimpor specimen,
treatment, receipt capture, dan PNG yang sudah dibekukan, lalu memakai kanal
bukti baru.

Kunci buta TYPE-COLOR-01 tidak dibaca dan tidak menjadi input. TYPE-COLOR-02
membuat pemetaan buta baru hanya bila audit teknis lulus.

## Pertanyaan

Apakah tiga family yang dideklarasikan pada empat capture TYPE-COLOR-01 dapat
dibuktikan benar-benar menghasilkan bentuk glyph berbeda dari generic fallback,
termasuk JetBrains Mono yang advance lebarnya identik dengan `monospace`?

Ini audit identitas render, bukan uji taste.

## Bukti gabungan

Sebuah font dinyatakan terpakai hanya bila seluruh lapisan berikut lulus:

1. path hasil `fc-match` cocok dengan file yang dipraregistrasi;
2. SHA-256 binary font cocok;
3. computed family pada specimen cocok dengan treatment;
4. `document.fonts.check()` benar pada capture;
5. raster fixed-box declared stack berbeda sekurangnya satu piksel dari generic
   tail;
6. dua render declared dan dua render generic masing-masing identik byte.

Tidak ada ambang selisih piksel: kontrol positif menuntut `>0`, kontrol negatif
menuntut `=0`. Lantai tangkapan adalah identitas byte pada replikat.

## Conformance yang sudah ada

`conformance-1.json` dan `conformance-2.json` wajib substantif identik:

- family karangan + `monospace` melawan `monospace`: nol piksel berbeda;
- C059 melawan `serif`: bukan nol;
- Adwaita Sans melawan `sans-serif`: bukan nol;
- JetBrains Mono melawan `monospace`: bukan nol.

Jika salah satu kontrol gagal pada rerun audit, selector tetap tertutup.

## Capture impor

TYPE-COLOR-01 `captures.json` tetap sumber geometri dan screenshot. Audit wajib
memeriksa:

- lock TYPE-COLOR-01 segar;
- hash specimen, treatment, runner, dan screenshot cocok dengan receipt;
- capture desktop dua replikat per sel identik byte;
- seluruh guard selain checker lebar-mono lulus;
- computed font roles dan color roles resolve;
- nol overflow, page error, atau failed request.

Tidak satu PNG pun dirender ulang atau diedit. Audit baru mengubah bukti tentang
font, bukan artefak yang dinilai.

## Selector manusia

Bila audit lulus, empat PNG desktop replicate-1 disalin ke kode buta baru. Alvn
menilai:

1. koherensi font + color;
2. readability/hierarki.

Aturan keputusan diwarisi tanpa perubahan dari TYPE-COLOR-01: satu sel dipakai
bila menang koherensi dan tidak kalah readability. Pemenang font yang berubah
antar color system adalah kandidat interaksi; font yang menang di kedua color
system adalah efek font yang tidak bergantung warna pada specimen ini; konflik
atau seri berarti belum ada keputusan.

Satu penilai dan satu specimen adalah keputusan proyek, bukan temuan umum.

## Prediksi sebelum audit

- V1: rerun checker mereproduksi arah keempat kontrol dan capture floor nol.
- V2: seluruh hash PNG cocok dengan `captures.json` dan seluruh guard impor selain
  legacy width check lulus.
- V3: bukti gabungan lulus untuk C059, Adwaita Sans, dan JetBrains Mono.
- V4: selector baru dapat dibuka tanpa membaca kunci TYPE-COLOR-01.

## Kriteria berhenti

1. Drift pada input frozen mana pun membatalkan audit.
2. Checker gagal satu kontrol: selector tidak dibuat.
3. PNG impor berubah: audit batal, tidak ditangkap ulang.
4. Tidak ada repair setelah lock.
5. `vet.js` tidak berlaku; specimen bukan artefak hero.
