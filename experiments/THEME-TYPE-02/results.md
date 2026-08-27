# THEME-TYPE-02 — hasil fase B

> Selector manusia terbuka. Lolos teknis bukan bukti pasangan terbaik.

## Validitas

Seluruh empat sel stabil byte, bebas overflow/error, cocok treatment dan registry, serta geometri identik lintas tema di dalam font yang sama. Sumber: `captures.json -> capture_floor, geometry_invariance_by_type, validity`. Lantai capture: dua PNG desktop per sel identik byte; perbedaan replikat 0 byte.

C059, Adwaita Sans, dan JetBrains Mono cocok path+SHA binary, computed family, `document.fonts.check()`, dan bukti bentuk glyph impor. Sumber: `captures.json -> font_binary_checks, imported_glyph_proof, validity`; lantai raster impor adalah replikat PNG identik byte dari `experiments/TYPE-COLOR-02/glyph-receipt.json`.

## Konsekuensi display

| tema | T0 tinggi/baris | T1 tinggi/baris | geometri headline |
|---|---:|---:|---|
| g | 157.125 / 2 | 157.125 / 2 | tetap |
| n | 157.125 / 2 | 157.125 / 2 | tetap |

Sumber angka: `captures.json -> display_consequences`; resolusi DOM 0,001 CSS px dan lantai capture 0 byte. Family dan raster glyph berubah, tetapi tinggi serta jumlah baris headline tetap pada specimen ini.

## Keputusan manusia

Vonis Alvn disimpan di `verdict.json` sebelum `blind-key.json` dibuka. Ranking
koherensi dan readability/hierarki identik: S04 > S02 > S03 > S01.

Pemetaan sesudah pembukaan:

- S04 = `t1g`, grove + C059 display;
- S02 = `t0n`, nocturne + Adwaita Sans display;
- S03 = `t0g`, grove + Adwaita Sans display;
- S01 = `t1n`, nocturne + C059 display.

Aturan keputusan lulus: `t1g` menang koherensi dan tidak kalah readability,
karena ia pertama pada keduanya. Pilihan proyek adalah **grove + C059 display +
Adwaita Sans body/UI + JetBrains Mono data/code**. Sumber: `decision.json`.

## Pola faktor

Pada grove, C059 berada di atas Adwaita; pada nocturne, Adwaita berada di atas
C059. Arah tema juga berbalik menurut font. Ini kandidat interaksi font x tema
pada specimen ini, bukan bukti efek universal.

Satu penilai dan satu specimen menghasilkan keputusan proyek, bukan temuan universal.
