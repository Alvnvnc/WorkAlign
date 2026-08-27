# THEME-TYPE-03 — hasil replikasi

> Selector paired terbuka. Lolos teknis bukan bukti redesign lebih baik.

## Transformasi

Kontrol PROD-01 tetap byte-identik. Kandidat berbeda melalui satu injeksi `treatment.css`; markup, copy, chartData, script, motion, dan horizon tanah dipertahankan. Sumber: `build-receipt.json`; pemeriksaan struktur eksak, lantai 0 byte.

## Browser dan data

Dua PNG desktop per lengan identik byte. Control/candidate bebas overflow, anchor hilang, request gagal, dan page error pada 1440, 720, serta 375 CSS px. Geometri chart identik tepat di seluruh delapan capture. Sumber: `captures.json -> capture_floor, chart_geometry_reference, validity`; lantai capture 0 byte dan koordinat DOM dibulatkan 0,01 unit SVG.

Grove cocok registry dan guard sumbernya lulus. Plot memakai ground sehingga project/accent dan baseline/support memakai adjacency tervalidasi; seri juga tetap solid/dashed. Sumber: `captures.json -> validity, captures[].chart_adjacency` dan `THEME-TYPE-01/themes.json`; token sRGB 8-bit deterministik.

C059, Adwaita Sans, dan JetBrains Mono cocok computed family, path+SHA binary, `document.fonts.check()`, dan bukti glyph. Sumber: `captures.json -> font_binary_checks, imported_glyph_proof`; lantai glyph adalah replikat PNG identik byte.

## Vet kandidat

Vet segar kode 0: delta replikat 0.00000 dengan lantai 0.04523 dari `REF-01/replicate-guard.json`; kelayakan 0.10266, derau 0.4222, titik kerja 0.10266. Ambang dan sumber per aturan: `vet/vet-verdict.json`. Status taste tetap BELUM TERUJI.

## Keputusan manusia

Vonis Alvn disimpan di `verdict.json` sebelum kunci dibuka: koherensi P01,
readability/hierarki P02. Decode memberi P01 = control dan P02 = kandidat
Grove+C059.

Aturan promosi gagal: kandidat menang readability tetapi kalah koherensi. Karena
itu Grove+C059 **tidak** menjadi default lintas-domain; ia tetap pilihan khusus
specimen THEME-TYPE-02. Sumber: `decision.json`.

## Laporan bagian terpotong

Alvn melaporkan bagian yang tampak terpotong di antara halaman. Detektor render
memberi clipping 0 pada control dan kandidat (`render-defects.json`), tetapi
diagnostik pasca-vonis menemukan penyebab visual: strip horizon memiliki viewBox
`1200x96` (rasio 12,5:1), sehingga tingginya hanya **26,797 CSS px** pada viewport
375px dan sekitar **44,267 CSS px** saat gambar masuk board dua kolom. Tidak ada
ancestor clipping dan tinggi mengikuti rasio dalam toleransi pembulatan 0,01 CSS
px. Dua receipt diagnostik identik byte, SHA
`806b88c9937cc0d79ab7eea64f3854fc911ea11aa1b1a9ab330b4dc448ef9ad2`.
Sumber: `clipping-audit-1.json`, `clipping-audit-2.json`.

Jadi bagian itu tidak terpotong menurut DOM, tetapi terlalu tipis untuk terbaca
sebagai section utuh. Cacat presentasi ini diwarisi kedua lengan dan tidak
diperbaiki setelah vonis di dalam run yang sudah selesai.

Pedon fiktif dan data produk sintetis. Satu penilai menghasilkan keputusan proyek, bukan temuan universal.
