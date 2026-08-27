# PROD-01 — provenance klaim

## Status data halaman

Pedon adalah perusahaan fiktif. Seluruh angka produk pada `index.html` — luas,
jumlah proyek, jumlah core, metodologi, stock SOC, confidence interval, dan
deduksi ketidakpastian — adalah **data skenario sintetis** untuk menguji apakah
artefak mampu membawa isi berpengetahuan-domain. Angka itu bukan hasil observasi
penelitian dan tidak boleh dikutip sebagai kinerja produk nyata.

Data grafik memiliki satu sumber di konstanta `chartData` dalam `index.html`.
Koordinat vertikal diturunkan saat halaman dimuat dengan rumus yang sama dengan
sumbu: `y = 28 + (46 - value) * 20`. Ini mencegah teks, sumbu, dan jalur SVG
menyatakan angka berbeda.

## Warna grafik

Seri juga dibedakan dengan bentuk: proyek berupa garis utuh, baseline garis
putus-putus. Pasangan `#157A47` / `#3E63B8` dipilih setelah pemeriksaan warna,
tetapi keluaran enam pemeriksaan awal tidak disimpan. Karena kuitansinya tidak
dapat direproduksi dari repo, klaim numerik seperti “enam pemeriksaan lulus” dan
“Delta E 3,7” **ditarik dari bukti penelitian** sampai validator, versi, masukan,
ambang, dan keluarannya disimpan. Warna dipertahankan sebagai keputusan desain,
bukan hasil terukur.

## Klaim yang terukur

Kelayakan, derau, titik kerja, stabilitas replikat, dan SHA artefak berasal dari
`vet/vet-verdict.json`; lantai ekstraksi berasal dari `vet/ukur.json`. Gerak
final berasal dari `motion-v2/hold.json` dan `motion-v2/spec-v5.json`, dengan
replikasi byte-identik di `motion-v2-rep2/`; `motion/` dipertahankan sebagai
bukti versi F229 sebelum audit. Pemeriksaan viewport berasal dari
`responsive/check.json`, sedangkan cacat render desktop berasal dari
`responsive/render-defects.json`. Seluruh kuitansi final dibuat ulang setelah
`index.html` berubah.
