# COLOR-01 — guard band teknis

## Status

Dikunci sebelum generator v3 dijalankan. Protokol ini menambah margin seleksi;
ia tidak mengganti baseline WCAG atau mengklaim ambang CVD universal.

## Baseline yang tetap

- WCAG non-text/UI: 3:1;
- COLOR-01 CVD engineering baseline: 0,08 OKLab;
- normal text: 4,5:1;
- ink project target: 7:1;
- normal accent/support distance: 0,15 OKLab.

## Guard baru

- accent dan support terhadap ground: **minimum seleksi 3,2:1**;
- setiap simulasi Machado accent/support: **minimum seleksi 0,10 OKLab**.

Setiap record validasi wajib menyimpan baseline, guard, kelulusan baseline, dan
kelulusan guard secara terpisah. Status registry mengikuti guard yang lebih
ketat.

## Audit

- 12/12 palet lulus kedua guard;
- minimum aktual dan lokasi palet/pasangan/simulasi disimpan;
- semua kuitansi browser diulang karena token mungkin berubah;
- `mineral-1` boleh berubah bila perlu untuk guard — stabilitas teknis lebih
  penting daripada kompatibilitas warna historis, tetapi perubahan wajib
  dilaporkan eksplisit;
- runtime theme/random/seed tidak boleh berubah perilaku.

## Kriteria berhenti

Tidak ada pelonggaran di dalam run. Bila salah satu dari 12 domain tidak punya
solusi, lapor gagal dan revisi protokol pada eksperimen baru.
