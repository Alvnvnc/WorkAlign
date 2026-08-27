# TYPE-COLOR-01 — hasil teknis

> **STATUS: GUARD GAGAL.** P4 meleset karena bukti lebar tidak mengidentifikasi font monospace. Pemilih manusia tetap kosong dan blind board tidak boleh dipakai. Lihat `FAILED.md`.

## Font yang diuji

- Body/UI: **Adwaita Sans**.
- Display treatment: **C059**; control memakai Adwaita Sans.
- Data/code: **JetBrains Mono**.

## Prediksi teknis

| prediksi | status |
|---|---|
| P1_color_geometry_invariant | lulus |
| P2_display_changes | lulus |
| P2_body_mono_same | lulus |
| P3_stable_and_responsive | lulus |
| P4_named_fonts_rendered | meleset |

Sumber: `captures.json -> validity, geometry_invariance_by_type, named_fonts_used`. Capture floor: dua PNG desktop per sel; seluruhnya identik byte. Lantai fallback 0.5px dibaca dari `experiments/tools/font-fallback-check.js`, bukan disalin sebagai konstanta.

## Keputusan manusia

Ditunda ke eksperimen baru dengan bukti bentuk glyph. Jangan buka `blind-key.json`.

Taste, mutu, expert, dan universalitas belum diuji. Satu vonis Alvn nanti adalah keputusan proyek pada satu specimen, bukan temuan populasi.
