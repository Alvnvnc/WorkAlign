# JUDGE-02 — praregistrasi sortir tiga laci

Ditulis **sebelum** satu vonis pun masuk (9 Agustus 2026). Rancangan dasarnya
dikunci lebih dulu lagi — F201, ditulis sebelum JUDGE-01 selesai.

## 1. Populasi dan undian

- Populasi: **91 artefak agent terukur** (aturan pengumpulan = `apply-gate-v3.py`).
  Penyimpangan dari F201 yang menyebut "107 terender": 16 sisanya tidak punya
  density sehingga tidak bisa masuk kontras. Dinyatakan, bukan disembunyikan.
- Undian: urut `sha256(nama + "JUDGE-02-sortir-tiga-laci-20260809")`, ambil 30
  pertama. Tanpa stratifikasi, tanpa pilihan tangan.
- Urutan tampil: shuffle sha256 kedua (benih `…-tampil`). Kode L01–L30 mengikuti
  urutan tampil, bukan urutan mutu apa pun.
- Komposisi yang dihasilkan undian (dicatat, bukan dirancang): 3 gagal-gerbang-v3
  · 27 lolos · 16 lengan · rentang density 0,0357–0,1929.

## 2. Tugas Alvn

Tiga laci: **KIRIM** (layak terbit apa adanya) · **PERBAIKI** (ada intinya,
belum layak) · **BUANG**. Vonis naluri 30–60 detik per halaman, satu duduk,
browser desktop, tanpa diskusi di tengah sortir. Laci boleh timpang — itu data.

## 3. Ukuran primer dan arah, dikunci

**Primer: kontras rata-rata density KIRIM − BUANG.** Arah ramalan: **positif**
(anggapan yang seluruh G6 berdiri di atasnya). CI 95% berbasis t. MDE dihitung
ulang pada ukuran laci aktual; acuan F201: σ 0,0205, ~10/laci → MDE 0,0193.

Sekunder (kandidat replikasi, bukan temuan — §5a butir 6): persistence (+),
coverage (+), gini (−). `split` tidak diikutkan (tidak tersedia seragam di
berkas ukur ke-91 artefak).

## 4. Sel tafsir, dikunci sebelum data

| hasil kontras primer | tafsir |
|---|---|
| CI mengecualikan 0, arah + | density mengikuti penilaian Alvn — G6 punya kriterium |
| CI memuat 0 | tak ada kaitan terdeteksi pada daya ini; lapor MDE aktual, bukan "tidak ada kaitan" |
| CI mengecualikan 0, arah − | instrumen **berlawanan** dengan penilaian Alvn — density turun statusnya jadi saluran deskriptif; setiap klaim mutu berbasis G6 (termasuk F216) wajib dianotasi |

Pertanyaan kategorikal yang menumpang (bisa dijawab berapa pun isi lacinya):
**berapa dari 30 masuk KIRIM sama sekali** — versi bertenaga dari pertanyaan
"layak kirim?" JUDGE-01.

## 5. Kontaminasi, dideklarasikan berarah

- Alvn sudah melihat tabel density ketujuh hero JUDGE-01 dan pembahasannya.
  Tiga di antaranya masuk undian: **BT3, CW2, FT5** — bisa dikenali visual.
  Arah biasnya: mendorong **sepakat** dengan angka yang pernah dilihat.
- Mitigasi: kode buta + PNG disalin ke nama buta (jalur berkas tidak bocor).
- **Analisis sensitivitas wajib:** kontras primer dihitung ulang tanpa ketiga
  artefak itu. Kalau arah kesimpulan berubah, yang dilaporkan adalah versi
  tanpa-ketiganya.
- Kunci buta (`kunci-buta.json`) memuat density — **tidak dibuka** sebelum
  sortir selesai; analisis dijalankan `analyze-laci.py`, bukan mata.

## 6. Yang TIDAK diklaim percobaan ini

Sortir ini mengukur kaitan density ↔ penilaian Alvn **pada artefak agent kita**
(rentang 0,04–0,19). Ia tidak berbicara tentang situs produksi, tentang templat
pasar, atau tentang kelas halaman lapang-menurut-niat (wembi, F220) — kelas itu
tidak ada di populasinya.
