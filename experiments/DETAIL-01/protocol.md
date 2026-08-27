# DETAIL-01 — menurunkan aturan kepadatan detail dari ketiga situs H

**Tanggal:** 6 Agustus 2026 · **Alat:** `tools/detail-density.js` (baru)
**Invokasi agent:** nol. Ini penurunan aturan dari pengukuran, bukan uji generasi.

## 1. Pertanyaan

F88 meninggalkan satu sumbu tempat seluruh 22 artefak model — tiga versi aturan,
dua brief — duduk sebagai **satu klaster**, dan ketiga situs manusia sebagai
klaster lain ~2× lebih jauh: kepadatan detail. Pigmen (F71), huruf (F61/F81),
ornamen (F73), komposisi (F77) semuanya sudah dibeli aturan; tak satu pun
menggeser sumbu ini.

Bisakah sumbu itu ditulis sebagai aturan?

## 2. Kenapa butuh alat baru

`visual-distance.js` melaporkan **jarak**. Aturan tidak bisa diturunkan dari
jarak — ia butuh **pita absolut** dari referensi. Sama seperti `composition.js`
tidak bisa jadi sumber aturan karena menuntut `[data-el="container"]`, sehingga
`hero-composition.js` harus dibuat bebas-markup (F76-B5 → F77).

`detail-density.js` mengikuti pola itu: dari PNG, nol markup, angka absolut.

## 3. Yang diukur

Delapan besaran, dilaporkan berdampingan, tanpa skor gabungan (F43): `density`,
`persistence`, `coverage`, `gini`, `top8share`, `deadCells`, `clusters`,
`regions` (9 wilayah). Definisi lengkap di kepala `tools/detail-density.js`.

Dipilih supaya bisa diterjemahkan jadi **keputusan**. "Capai Sobel 0,13" adalah
bocoran metrik dan tak bisa ditindaklanjuti; "detail menjangkau berapa sel,
berapa gugus, sepadat apa" bisa.

## 4. Basis perseptual — revisi v1 → v2

v1 memakai rerata magnitudo Sobel atas luminansi linear dan **memberi R5 skor
tertinggi di seluruh korpus** padahal ia halaman paling kosong. Lihat
`results.md` §1. v2 memakai **L\* CIE** dan menghitung pangsa piksel yang
gradiennya melewati ambang ≥16 (≈ ΔL\* 4).

**Ambang dipilih pasca-data.** Seluruh sweep 1/2/4/8/16/32 disimpan per sampel.

## 5. Korpus

`samples.json` — 24 sampel, PNG 1440×900 identik dengan VIS-01 supaya angkanya
sebanding lintas-eksperimen:

| grup | n | brief | aturan |
|---|---|---|---|
| H | 3 | — | situs produksi, hero-only (chrome dipotong, F90) |
| N | 5 | Rimbun | tanpa aturan |
| R | 5 | Rimbun | v1 |
| S | 3 | Rimbun | v2 + susunan/ornamen |
| RC | 5 | Rimbun | v1 + komposisi |
| X | 3 | Pinggan | tanpa aturan (kontrol domain) |

## 6. Kriteria penurunan aturan — ditetapkan sebelum melihat angka

1. **Sebuah sumbu hanya boleh jadi aturan bila rentang H dan rentang model
   TERPISAH** (F80: aturan hanya membeli jarak pada sumbu tempat referensi dan
   model terukur berbeda).
2. **Ambang wajib dilewati oleh referensi yang jadi sumbernya** — pelajaran F78,
   di mana FC6 menetapkan ambang ≥0,90 yang tak satu pun situs sumbernya penuhi.
3. **Pemisahan harus ada di kedua sisi**: referensi lolos, korpus model gagal.
4. Apa yang **tidak** diatur ikut dicatat beserta alasannya, supaya sesi
   berikutnya tidak menghabiskan siklus di sumbu yang tak bisa membeli apa pun.

## 7. Pemisahan agent-facing vs gate

`design-rules-detail.json` memisahkan dua hal yang selama ini tercampur:

- `agentFacing` — **keputusan** yang diberikan ke agent. Tanpa nama metrik, tanpa
  ambang.
- `gate` — ambang evaluator, ditandai `"berikanKeAgent": false`. Memberikannya
  mengubah tugas dari mendesain jadi mengoptimalkan angka.

BUILD-04 sudah menyebut "aturan dibersihkan dari bocoran metrik" tapi tidak punya
tempat di berkas untuk menyatakan pemisahan itu. Sekarang punya.

## 8. Reproduksi

```sh
node tools/detail-density.js DETAIL-01/samples.json DETAIL-01/measure/detail-density.json
```
