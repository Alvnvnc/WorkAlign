# REAL-02e — Protokol pra-registrasi: mengikuti resep SPEC-v5 (n=3, holdout, lantai live)

**Status:** PRA-REGISTRASI (6 Agustus 2026) — belum ada agent dijalankan.
**Kepemilikan:** sesi jalur gerak (sesi ini). Jalur BUILD/teks melanjutkan F101–F105 tanpa konteks-switch.
**Prasyarat:** `FINDINGS.md` F106–F115, `SCROLL-EYES-01/protocol.md`, syarat desain sesi BUILD (n≥3; pra-registrasi field; spec bersih; lantai live; prediksi cacat).

---

## 0. Pelabelan strategis (dinyatakan di muka)

02e adalah **uji jalur reproduksi**: "bisakah resep diikuti?" Ia TIDAK menjawab "punya aturan gerak sendiri". Analog kapabilitas jalur-aturan (ekstrak SPEC-v5 dari ≥3 referensi → turunkan aturan gerak proyek → bangun terhadapnya) ditangguhkan sebagai **MOTION-RULES-01** dan tidak dicampur ke sini — karena F73/F81 menunjukkan "bisa diikuti" hampir selalu lulus sedangkan "menjauh dari gaya rumah" hampir selalu tidak. Kedua jalur diperlukan; jangan tertukar.

## 1. Kondisi (n=3 per kondisi; model opus; harness/pack identik REAL-02)

- **E0 (kontrol):** prompt 02c (KONTRAK SCROLL, arsitektur bebas), TANPA spec. n=3 seed independen.
- **E1:** prompt 02c + SPEC-v5 BERSIH (§3) dari reference. n=3.
- Tanpa loop di keduanya (loop adalah sumbu terpisah; 02d sudah mengukurnya).

Statistik: mean±sd per kondisi; kontras dalam-sesi E1−E0 dibaca terhadap sd E0; **tidak ada klaim pemeringkatan bila distribusi tumpang tindih** (F21/F9).

## 2. Pra-registrasi field SPEC-v5 yang diatur (ditulis sebelum run pertama)

Diserahkan ke E1, per elemen `nav, hero-title, hero-cta, hero-counter, vision-title, vision-chip-1..4, steps-heading, carbon-card, step-01..05`:
`seg.cy.slope` (vektor), `seg.cy` breakpoints, `seg.op` ramps, `originPx` (pivot), `seg.scale/rot` bila ada.

**Ujian sebenarnya (bukan yang diatur):**
1. **Objek withheld:** 3 id (`auto-0..2` reference) dikeluarkan dari spec — kelas, ratio, pivot-nya dinilai (generalisasi struktural, asimetri BUILD-05).
2. **Pivot withheld:** untuk 2 elemen (`vision-title`, `carbon-card`) field `originPx` dihapus — pivot dipakai generator dinilai vs reference.
3. **Holdout keadaan:** 2 posisi scroll **di antara** sampel sweep (y=250, y=1650) — tidak pernah masuk pack/spec; diff masked + choreo di sana.
4. **Mekanisme vs posisi (prediksi P1):** audit kode output: transform digerakkan scroll (listener/rAF/Motion scroll) atau offset hardcoded pada breakpoint.

## 3. Pembersihan spec yang diserahkan (pola design-rules-agent.json, BUILD-02 §2)

Dibuang dari spec E1: field `class` (kosakata evaluasi), seluruh objek withheld, `auto-*` lain, semua angka metrik/floor/mask/anchor-evaluasi, semua nilai tone/piksel. Yang tersisa HANYA resep gerak §2. Pemeriksaan string identitas (domain/brand) wajib (F113).

## 4. Lantai instrumen pada target hidup (wajib sebelum skor E)

Dua sesi scroll-eyes independen pada live reference → `scroll-eyes-diff` rep-vs-rep = **floor live** per kanal (ratio/bp/origin/ramp). Semua jarak E-vs-ref dilaporkan berdampingan floor ini; jarak ≤ floor dinyatakan "tak terbedakan" (F19). Ini menutup utang SCROLL-EYES: 23/23 memvalidasi dekomposisi di testbed, belum keterulangan pada halaman ber-jam-bergerak.

## 5. Prediksi kelas cacat baru (ditulis sebelum run; pola F94)

- **P1** generator memaku posisi pada breakpoint (hardcoded offset) alih-alih transform scroll-driven → lolos di sampel, patah di holdout; terdeteksi audit mekanisme, bukan sweep.
- **P2** objek withheld regress ke default gaya rumah (fade generik) → jarak withheld ≫ jarak diatur.
- **P3** artefak batas piecewise: lompatan keadaan di bp±50 pada holdout.
- **P4** sebaran n=3 didominasi tone placeholder di ruang piksel tapi kecil di ruang parameter → ruang parameter lapisan stabil (echo MOTION-01 F21).
- **P5** pivot disalin verbatim ke `transform-origin` padahal layout box sudah ter-transform → error arah scale yang hanya tampak saat scale≠1.

## 6. Metrik & artefak

Metrik: (a) jarak parameter scroll-eyes E-vs-ref vs floor live (utama); (b) diff masked holdout y250/y1650; (c) audit mekanisme (P1); (d) validitas teknis. Rubrik buta TIDAK diulang di sini (sudah F110) kecuali selisih mencolok.
Artefak: `runs/REAL-02e/{E0,E1}-rep{1,2,3}/index.html`, `results/`, entri FINDINGS **F116+**, jurnal `halusinasi/30.md`.

## 7. Checklist

- [ ] Floor live (§4) — jalankan dulu.
- [ ] Bangun spec bersih (§3) + verifikasi withheld/holdout tidak bocor ke pack E1.
- [ ] E0×3 → skor; E1×3 → skor; kontras vs sd.
- [ ] Audit mekanisme + holdout; cek prediksi P1–P5 satu per satu.
- [ ] FINDINGS F116+ + jurnal 30; MOTION-RULES-01 diusulkan terpisah, tidak dicampur.
