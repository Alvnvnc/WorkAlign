# THEME-TYPE-01 — hasil fase A

> Selector manusia terbuka. Lolos teknis bukan bukti tema bagus dan tidak memilih best-of-n.

## Empat domain

| arm | arah | min sinyal/ground | min simulasi CVD | guard |
|---|---|---:|---:|---|
| tide | cool light | 3.2030 | 0.2068 | lulus |
| grove | botanical | 3.2507 | 0.1769 | lulus |
| orchid | chromatic editorial | 3.2076 | 0.1623 | lulus |
| nocturne | dark | 3.2148 | 0.1539 | lulus |

Sumber angka: `themes.json -> themes[].validation`; ambang dan baseline tersimpan pada tiap check dan dibaca dari `experiments/COLOR-01/search-palette.py` dengan SHA pada `themes.json -> guard_source`. Lantai numerik: perhitungan deterministik atas token sRGB 8-bit; kuantisasi sudah terkandung dalam hex, tanpa noise capture.

## Capture dan font

Seluruh empat arm: **stabil byte**, **geometri identik**, **tanpa overflow/error**, dan **enam token cocok registry**. Sumber: `captures.json -> capture_floor, geometry_invariance, validity`. Lantai capture: dua PNG desktop per arm identik byte; perbedaan replikat 0 byte.

Adwaita Sans dan JetBrains Mono cocok path+SHA binary dan computed role. Bukti bentuk glyph impor juga lulus. Sumber: `captures.json -> font_binary_checks, imported_glyph_proof`; lantai raster impor: replikat PNG identik byte menurut `experiments/TYPE-COLOR-02/glyph-receipt.json -> noise_floor`.

## Harness hero

Vet segar lulus: delta replikat 0.00000 dengan lantai 0.04523 dari `REF-01/replicate-guard.json`; kelayakan 0.09681, derau 0.3647, dan titik kerja 0.09681 dengan ambang serta sumber masing-masing di `vet/vet-verdict.json -> aturan`.

Status taste pada vonis tetap **BELUM TERUJI**. Angka harness tidak dipakai memilih tema.

## Keputusan manusia

Vonis Alvn disimpan di `verdict.json` sebelum `blind-key.json` dibuka. Kedua
ranking identik:

- koherensi: R02 > R04 > R03 > R01;
- readability/hierarki: R02 > R04 > R03 > R01.

Sesudah pembukaan kunci: R02 = `grove`, R04 = `nocturne`, R03 = `orchid`, dan
R01 = `tide`. Maka `grove` dan `nocturne` diteruskan ke fase B. Sumber keputusan:
`decision.json`; guard teknis tidak dipakai mengurutkan arm.

Satu penilai dan satu specimen menghasilkan keputusan proyek, bukan temuan universal.
