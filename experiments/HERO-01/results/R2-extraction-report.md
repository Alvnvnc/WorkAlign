# R2 — Penilaian ekstraksi visual terhadap ground truth

Metode agent R2 (tidak diinstruksikan, inisiatif sendiri): **sampling piksel programatik** atas reference.png, bukan hanya inspeksi visual. 9 tool call, ~268 detik.

## Skor per kategori

| Kategori | Hasil | Catatan |
|---|---|---|
| Konten teks | **7/7 sempurna** | Termasuk kapitalisasi, pemisah `·`, posisi line break, dan aksen kata "New" |
| Warna | **Semua hex persis** | #0F172A, #475569, #94A3B8, #E2E8F0, #6366F1 — palet slate+indigo terbaca tepat |
| Font size | **5/5 persis** | 14 / 64 / 18 / 16 / 14 px semuanya benar |
| Font weight | **2 salah** | Heading ditebak 800 (asli 700); tombol ditebak 600 (asli 500) |
| Border radius | Benar | Pill badge (17≈9999), tombol 10px persis |
| Gradient | Warna & opacity benar, extent kurang | Indigo 9% ✓; radius ditebak 520×310px (asli ≈749×418px — 52%×58% viewport) |
| **Spacing vertikal** | **Salah sistematis (+5 s.d. +17px)** | 34/37/36/29 px, asli 24/20/32/24 px |

## Temuan kunci: ambiguitas kotak-glyph vs kotak-layout

Kesalahan spacing R2 bukan acak — semuanya **melebih-lebihkan secara konsisten**, karena R2 mengukur jarak antara *glyph boxes* (tepi tinta piksel teks), sedangkan CSS bekerja dengan *layout boxes* (line-height membawa ruang di atas cap-height dan di bawah baseline). Contoh: gap heading→paragraf terukur 37px antar-glyph, padahal margin CSS-nya 20px.

Implikasi: **format spec harus mendeklarasikan semantik geometrinya.** Spec yang mencatat "gap 37px" benar sebagai pengukuran tapi salah sebagai instruksi CSS. Ini kandidat kuat penyebab degradasi D1 (pipeline), dan perbaikan format spec (misalnya selalu mencatat margin layout, atau menyertakan konversi line-height) adalah counter-move pertama yang bisa diuji di iterasi berikutnya.

## Kesalahan entangled yang diakui agent sendiri

R2 melaporkan bahwa ukuran vs ketebalan font saling terikat pada estimasi piksel: "46px cap height + 9px stem bisa berarti 64px/weight-800 atau ~70px/weight-700". Dia memilih 64/800 — ukurannya benar, weight-nya salah. Sinyal bahwa beberapa properti tidak bisa diestimasi independen dari piksel saja.
