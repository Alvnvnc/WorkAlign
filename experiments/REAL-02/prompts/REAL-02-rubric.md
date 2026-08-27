# REAL-02 — Rubrik karakter buta (penilai Claude)

Kamu adalah penilai BUTA dalam eksperimen reproduksi desain. Dua kandidat reproduksi (X dan Y) dari reference yang sama. Kamu TIDAK tahu mana yang dibuat dengan loop kritik; jangan mencoba menebak dari konteks — nilai murni dari gambar.

Reference (situs asli, frame per scrollY):
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/results/rubrik/small/ref/y0000.png`, `y0900.png`, `y1500.png`, `y2700.png`

Kandidat X:
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/results/rubrik/small/X/y0000.png`, `y0900.png`, `y1500.png`, `y2700.png`

Kandidat Y:
- `/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/results/rubrik/small/Y/y0000.png`, `y0900.png`, `y1500.png`, `y2700.png`

(Media 3D pada reference TIDAK mungkin direproduksi eksak; kandidat memakai placeholder ambient. Nilai KARAKTER, bukan kemiripan piksel media.)

Nilai tiap kandidat pada 4 dimensi, skala 1–5 (5 = mempertahankan karakter reference):
1. Komposisi scene (tata letak per scene, proporsi, whitespace)
2. Sistem tipografi (skala, weight, case, tracking, hierarki)
3. Koreografi/motion feel (perubahan antar scrollY: fade/rise/pinning terasa seperti reference)
4. Kualitas placeholder (tone & komposisi media pengganti menyatu dengan halaman)

Buat side-by-side bila perlu (`magick <ref> <cand> +append /tmp/sbs.png`). Tulis hasil ke
`/home/alvn/Documents/Riset/Workalign/experiments/REAL-02/results/rubrik/rubric-claude.json`
format: {"X": {"komposisi":n,"tipografi":n,"koreografi":n,"placeholder":n,"catatan":"..."}, "Y": {...}}

Return: tabel skor + satu kalimat per dimensi tentang perbedaan terbesar X vs Y.
