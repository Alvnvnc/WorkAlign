# COLOR-05 — hasil

> **STATUS: BATAL.** Frozen `protocol.md` sempat berubah setelah run lock. Angka di bawah dipertahankan sebagai hasil deskriptif, bukan temuan konfirmatori. Lihat `ABORTED.md` dan `PROTOKOL-HILANG.md`.

Graph-aware G dipelajari pada A dan dibekukan sebelum graph B diturunkan. Hasil ini menguji transfer adjacency pada satu halaman holdout independen; taste, mutu, expert, dan universalitas tidak diuji.

## Hasil praregistrasi

| Prediksi | B | G | Status |
|---|---:|---:|---|
| R1 · kegagalan pasangan A | 4 | 1 | lulus |
| R2 · kegagalan pasangan B | 6 | 6 | meleset |
| R3 · kegagalan novel-B | 5 | 5 | lulus |
| R4 · penjaga kapasitas | — | — | lulus |
| R5 · label langsung + pola seri | — | — | lulus |

Sumber angka: `eval-receipt.json` → `predictions`, `holdout`, dan `capacity`. Resolusi count adalah 1 pasangan; selisih ≤1 tidak dibaca sebagai perbedaan.

## Lantai derau

Dua PNG desktop untuk setiap halaman×lengan identik byte; hash per kondisi ada di `actual-captures.json` → `capture_floor`. Warna dan compositing deterministik tanpa sampling; lantai kuantisasi ±1 byte dilaporkan per pasangan di `eval-receipt.json` → `graphs.*.evaluation.*.pairs.*.sites`. Sensus hanya satu A dan satu B, sehingga tidak ada CI sampling.

## Diagnostik terpisah

- Distinct RGBA B/G: 27/27; role count B/G: 37/37.
- Role unsolved: text-on-action.
- Minimum jarak seri normal B/G: 0.293264778386/0.293264778386; minimum CVD B/G: 0.185012235125/0.185012235125. Sumber `eval-receipt.json` → `series_diagnostic`; nilai ambang dibaca dari `COLOR-03/thresholds.json`.
- DOM witness, pixel witness, dan semantic edge dilaporkan sebagai count terpisah di `eval-receipt.json` → `graphs`; tidak digabung menjadi skor.
