# REAL-01 — Hasil (model: claude-opus-5)

**Kalibrasi:** HERO-01 D0 persis, opus-5 = **2,53%** — di dalam rentang kontrol Fable (2,34 / 3,12 ±0,8pp, F9) ⇒ setara; angka REAL-01 boleh dibaca terhadap sejarah lab.

**Probe rekognisi:** 01a = "samar" (kenal genre, bukan sumber); 01b = sama (sesi lanjutan 01a); 01c-E = "tidak kenal". Tidak ada kontaminasi sumber terukur.

## Tabel hasil

| Kondisi | Diff piksel (fuzz 5%, full frame) | Kolase (manifest v2) | Nav chrome | Catatan |
|---|---|---|---|---|
| REAL-01a baseline | 0,66% | 15/15; dx 4,8 / dy 2,5 / dAR 0,00 | logo y16 (baseline 1px rendah), index-1 −4px | 18 placeholder, sampling programatik |
| — replika r2 / r3 | 0,70% / 0,57% | 15/15 keduanya | pola sama | **pita noise direct 0,57–0,70 (n=3), F17** |
| REAL-01b loop k=2 | **0,55%** | 15/15; dx 4,9 / dy 2,8 | semua fix tipografi landed | konvergensi mean\|ΔL\| 1,907→1,644→1,582; edge-band −32% |
| REAL-01c pipeline SPEC-v3 | 0,65% | 15/15; dx 5,4 / dy 3,1 | **nav-dot y44 (asli 28)**, pill y18, logo w38 | generator patuh spec; miss ada di spec/nav |
| REAL-01cl loop k=2 dari output c | **0,45%** | 15/15; dx 4,8 / dy 2,5 | fix landed (dot, pill sebaris, stage −1/+1) | addendum; lihat FINDINGS F14–F16 |

**Verdict yang dicari: YA — loop kritik mengalahkan pipeline di target nyata** (0,55% vs 0,65%), dan mengalahkan baseline (0,66%). Pipeline SPEC-v3 ≈ baseline: F8 tertutup (semua teks nowrap + cek rezim wrap; tanpa kaskade), tapi miss diskrit nav chrome bertahan — kelas error "salah-tapi-konsisten" (F2) yang hanya terlihat saat render.

**Addendum (REAL-01cl):** loop yang dimulai dari output pipeline justru mencapai skor terbaik (0,45% < 0,55%). Loop iter-1 langsung menangkap dan memperbaiki error chrome c (nav-dot, pill, stage shift); iter-2 menangkap regresi sendiri dan memperkenalkan prosedur tone multi-skala (regret sweep blur σ0–16 → α=0,40 mean/median). Peringkat kolaps menjadi "dengan-loop > tanpa-loop" — starting point (direct vs spec) tidak lagi menentukan (F14).

## Kurva konvergensi 01b (sinyal utama, tahan-varian per F9)

| render | mean \|ΔL\| | \|ΔL\|>8 | edge-band |
|---|---|---|---|
| iter-1 (=baseline) | 1,907 | 4,051% | 22,541 |
| iter-2 | 1,644 | 3,622% | 20,373 |
| final | 1,582 | 3,557% | 13,887 |

Monoton di semua metrik. Iterasi 2 menemukan struktur yang tak terlihat iterasi 1: grid quarter-pixel (62 tepi, kesepakatan scanline 100%), regresi sendiri (E2) ditarik kembali, pixel-snap Chrome didokumentasikan, tone re-fit pasca-geometri.

## Rubrik karakter (penilai: Claude, TIDAK buta — disclosed; Alvn: buta, lihat rubrik/)

| Dimensi (1–5) | 01a | 01b | 01c |
|---|---|---|---|
| Komposisi kolase | 5 | 5 | 4 (dot y44 mengubah keseimbangan kanan-atas) |
| Sistem tipografi | 4 (offset 1px) | 5 | 4 |
| Whitespace | 5 | 5 | 5 |
| Kepatuhan kebijakan | 5 | 5 | 5 |

Sheet buta untuk Alvn: `results/rubrik/` (sample-A/B/C + sheet); pemetaan tersegel: `results/rubrik/mapping-SEALED.md`.

## Artefak

`runs/` per kondisi (HTML, critique-iter1/2.md untuk b, script analisis agent) · `results/` (render, measurements, collage-report, diff, vs-ref, all-conditions, run log) · manifest v2 di `capture/`.
