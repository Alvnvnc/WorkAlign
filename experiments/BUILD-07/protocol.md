# BUILD-07 — komponen dan komposisi antar-scene

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** dua sumbu terakhir dari daftar Alvn yang belum pernah tersentuh. Bisakah **pemakaian ulang komponen** dan **komposisi antar-scene** ditulis sebagai aturan dan dipatuhi agent?
**Status saat protokol ini ditulis:** nol agent dijalankan.

Ini langkah pertama yang **keluar dari hero tunggal**. Ia juga menutup butir yang menggantung sejak jurnal entri #15: koherensi per-section, yang `DESIGN-RULES.md` §6 nyatakan **tidak valid** karena alat lama mengukur seluruh dokumen sekaligus.

**Alat baru:** `tools/scene-rules.js` — segmentasi scene, sistem desain per scene, dan deteksi komponen. **Tanpa skor** (F43).

---

## 1. Data referensi: apa yang sebenarnya dilakukan halaman multi-scene

Ketiganya halaman produksi penuh, 10–15 viewport tinggi.

| | scene | tinggi scene (vh) | latar berbeda | tanda tangan | **pemakaian ulang** | lintas-scene |
|---|---|---|---|---|---|---|
| alethia.earth | 13 | 0,99–1,81 | 4 | 48 | **0,897** | 15 |
| watershed.com | 10 | 0,71–1,58 | 7 | 141 | **0,703** | 8 |
| pachama.com | 12 | 0,29–3,09 | 6 | 63 | **0,951** | 14 |
| — | | | | | | |
| artefak kami (hero tunggal) | **1** | 1,0 | **1** | 8–20 | **0,29–0,60** | **0** |

Dua temuan yang mengubah cara kami memahami koherensi:

1. **Pemakaian ulang tinggi adalah norma.** 70–95% blok kandidat adalah instans
   dari tanda tangan yang berulang, dan 8–15 komponen muncul di **lebih dari satu
   scene**. Artefak kami: nol lintas-scene, menurut definisi.
2. **Jaccard ukuran font antar-scene berurutan hanya 0–0,2.** Scene berurutan
   nyaris tidak berbagi ukuran. Tiap scene mengambil **subset kecil** dari 10–13
   ukuran milik halaman. **Koherensi nyata bukan keseragaman** — dan itu persis
   kesalahan yang membuat kalibrasi pertama G4 gagal (F43).

**Perbandingan pemakaian ulang hero-vs-halaman-penuh tidak adil** dan tidak dipakai sebagai bukti: satu scene punya jauh lebih sedikit peluang mengulang. Angka 0,29–0,60 dicatat sebagai titik awal, bukan sebagai kegagalan.

## 2. Aturan yang ditambahkan

`design-rules-v3.json` = v2 **+** dua blok baru, **+** skala tipe diperlebar.

- **`scenes`** — jumlah scene, pita tinggi, pergantian sisi, jumlah latar
  berbeda, dan aturan bahwa tiap scene memakai **subset** skala, bukan seluruhnya.
- **`components`** — kosakata komponen yang wajib dipakai ulang, ambang pemakaian
  ulang, dan kewajiban sebagian komponen muncul di lebih dari satu scene.
- **Skala tipe 4 → 6 ukuran** `[13, 17, 22, 26, 35, 52]`, semuanya pada tangga
  1,15 dari basis 13 dan semuanya non-stok. Alasan: referensi multi-scene memakai
  10–13 ukuran; empat ukuran dirancang untuk satu hero dan akan mencekik halaman
  lima scene. Perubahan ini **dinyatakan**, bukan diselipkan.

## 3. Kondisi

| | n | brief | aturan |
|---|---|---|---|
| **M** | 2 | halaman penuh 5 scene | `design-rules-v2.json` (tanpa aturan scene/komponen) |
| **P** | 2 | sama persis | `design-rules-v3.json` |

Model sonnet. Brief, syarat harness, dan **klausul larangan `AGENT-HARNESS.md`** identik di kedua kondisi. Setiap eksekusi dibungkus `fs-guard.js` dengan `--scope BUILD-07`; hasil penjaga dilaporkan, bersih maupun tidak.

n=2 kecil dan dinyatakan begitu: yang bisa diklaim adalah pemisahan bersih atau tumpang tindih, bukan signifikansi.

## 4. Prediksi — ditulis sebelum agent pertama

1. **Pemakaian ulang P ≥ 0,70** (pita referensi); **M < 0,70**.
2. **Komponen lintas-scene P ≥ 5**; M mendekati 0.
3. **Jumlah scene P = 5 ± 1**; M bebas.
4. **Jaccard tipe antar-scene TIDAK memisahkan** — keduanya rendah (0–0,35),
   karena itu yang dilakukan referensi. Prediksi nol yang sengaja ditulis: kalau
   ia justru memisahkan, pemahaman saya soal koherensi salah.
5. **Gerbang tidak runtuh:** nol cacat render, G4 KHAS ≥4/5 · BERISISTEM ≥3/4.

## 5. Kriteria gagal — ditulis di muka

- **FC-a** Pemakaian ulang P < 0,70 → aturan komponen tidak dapat diikuti agent.
- **FC-b** Ada cacat render (lipatan/oklusi/terpotong) atau gerbang runtuh →
  kekayaan multi-scene dibeli dengan kerusakan.
- **FC-c** M sudah ≥ 0,70 → aturan komponen tidak menambah apa pun; model memang
  sudah memakai ulang begitu diberi halaman panjang.
- **FC-d** Penjaga berkas melaporkan pelanggaran → hasilnya tetap dilaporkan,
  tetapi artefaknya ditandai tercemar.

## 6. Batas yang sudah diketahui

- **Segmentasi scene adalah geometris, bukan semantik.** Versi pertama mencari
  satu pembungkus DOM dan menghasilkan **0 scene** di alethia; versi kedua
  mengubin dokumen dengan blok selebar halaman yang tak tumpang tindih. Batas
  atas 40% dokumen dipasang setelah satu blok raksasa pachama menelan seluruh
  halaman. Angka scene karenanya adalah **pembacaan alat**, bukan niat perancang.
- Tanda tangan komponen sengaja **tidak memakai nama kelas** — itu akan mengukur
  konvensi penamaan, bukan pemakaian ulang struktur. Konsekuensinya dua komponen
  berbeda yang kebetulan seragam strukturnya akan terhitung satu.
- Halaman lima scene jauh lebih pendek dari referensi 10–13 scene. Pita
  pemakaian ulang referensi dipakai sebagai sasaran, bukan sebagai pembanding
  setara.
