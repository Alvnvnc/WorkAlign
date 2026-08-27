# BUILD-09 — melingkupi ulang aturan dari hero ke halaman

**Tanggal:** 6 Agustus 2026 · **Menjawab:** F99
**Prediksi kalibrasi:** `prediksi-kalibrasi.md` (ditulis sebelum pengukuran) · **Aturan:** `design-rules-v4.json`
**Subjek:** 2 agent (Q1, Q2), sonnet · **Pembanding:** P1/P2 (aturan dilingkupi hero) dan M1/M2 (tanpa aturan scene), semuanya sudah ada dari BUILD-07
**Koordinasi:** BUILD-08 dipakai sesi paralel; eksperimen ini tidak menyentuh berkasnya. Satu berkas kosong yang tak sengaja saya buat di sana sudah dihapus.

---

## 1. Gerbang komposisi per-scene: gagal untuk ketiga kalinya

Pasangan holdout barunya — scene hero P2 (bersih) vs scene testimoni P2 (cacat separuh-kosong, ditemukan mata di F99) — belum pernah dipakai menyetel apa pun.

**Prediksi 1 gagal pada pengukuran pertama:** sidedness testimoni 0,169 **lebih rendah** dari hero 0,186. FC-k1 terpicu.

Diagnosisnya cacat implementasi saya, bukan metriknya: celah kiri-kanan dinormalkan terhadap **lebar isi**, bukan lebar scene. Blok sempit di satu sisi karenanya punya celah ≈0 terhadap dirinya sendiri. Setelah dinormalkan terhadap lebar scene:

| scene P2 | occupancy | sidedness |
|---|---|---|
| hero | 0,602 | 0,166 |
| 4 kartu langkah | 0,650 | **0** |
| gelap/dampak | 0,655 | 0,150 |
| **testimoni (cacat)** | 0,415 | **0,515** |
| CTA penutup | 0,436 | **0** |

Pemisahan bersih — tiga kali lipat di atas yang tertinggi berikutnya — dan CTA sempit-tapi-terpusat mendapat **0**, jadi metrik ini tidak menghukum kesempitan yang disengaja. occupancy **tidak** memisahkan (CTA 0,436 sedekat testimoni 0,415).

**Tetapi prediksi 3 gagal, dan itu yang mematikan gerbangnya.** Sidedness per-scene pada referensi produksi: median 0,065 — sepita dengan scene P2 yang baik — **tetapi ekornya 0,47 · 0,48 · 0,51 · 0,59 · 0,94**. Situs expert sungguhan rutin membuat scene yang sangat satu-sisi. Nilai 0,515 yang mata sebut cacat berada persis di dalam rentang yang referensi hasilkan dengan sengaja.

Hipotesis gabungan "sidedness tinggi **dan** occupancy rendah" juga runtuh: occupancy scene satu-sisi referensi 0,003 · 0,185 · 0,566 · 0,642 · 0,651 · 0,862 — mengapit nilai P2 dari kedua arah. alethia scene 0 bahkan 0,935 sidedness **dan** 0,003 occupancy.

**Tidak ada gerbang komposisi per-scene.** Sesuai pra-registrasi, pelingkupan ulang tetap dikerjakan tanpa gerbang itu, dan kegagalannya dinyatakan. Ini kegagalan ketiga (F54 dua kali).

Dan catatan kejujuran yang mengikat: karena saya mengukur, melihat kegagalan, memperbaiki normalisasi, lalu mengukur ulang — pasangan P2 **bukan lagi holdout**. Pemisahan bersih di §1 adalah bukti yang lebih lemah daripada kalau ia berhasil pada percobaan pertama.

## 2. Pelingkupan ulang bekerja pada sumbu yang dituju

| | scene | **sidedness maks** | latar | pergantian sisi | cacat render |
|---|---|---|---|---|---|
| M1 · M2 (tanpa aturan scene) | 7 · 8 | 0,351 · 0,496 | 1 · 2 | 0 · 2 | 0 · 0 |
| P1 · P2 (aturan dilingkupi **hero**) | 6 · 5 | 0,567 · 0,515 | 4 · 3 | 2 · 3 | 0 · 0 |
| **Q1 · Q2 (aturan dilingkupi **halaman**)** | 6 · 6 | **0,193 · 0,179** | 3 · 2 | **0 · 0** | **2 · 2** |

Scene satu-sisi **hilang sama sekali**: sidedness terburuk Q lebih baik daripada scene terburuk setiap artefak lain, termasuk yang tanpa aturan.

Larangan hiasan abstrak juga bekerja. Setiap visual di Q1 membawa data berlabel — profil kedalaman, sebaran stok 8 petak, kerapatan titik sampel, prediksi-model vs hasil-lab, jadwal musim. Bandingkan grafik radar dekoratif di scene gelap P2 yang aturan hero-nya tidak jangkau.

## 3. Tiga ongkos yang tidak saya duga

1. **Pergantian sisi jatuh ke nol.** P punya 2 dan 3; Q punya **0 dan 0**. Dengan mewajibkan setiap scene mengisi bidangnya, semua scene jatuh ke irama yang sama — teks kiri, visual kanan, berulang. **Mengisi bidang dan memvariasikan irama saling tarik.**
2. **Cacat render muncul** di 2 dari 2, padahal P bersih 2 dari 2. Q1: dua teks SVG terpotong (`"3,8%"` 50px, `"37 default nasional"` 108px — terlihat jelas di render sebagai label garis putus terpotong). Q2: dua oklusi oleh `div.hero-chip`, **padahal `JANGAN_MENUTUPI_ISI` ada di aturannya**.
3. **Latar berbeda Q2 turun ke 2**, di bawah ambang ≥3 yang ia sendiri terima.

## 4. Bacaan yang jujur

Aturan yang dilingkupi ulang **memperbaiki cacat yang mata temukan** dan **membuat halaman lebih monoton**. Data referensi mendukung pembacaan kedua: scene satu-sisi mencapai 0,47–0,94 di situs produksi — itulah salah satu cara mereka mendapat variasi.

Jadi aturan §2 saya **terlalu keras**. Yang benar bukan "tidak boleh ada scene satu-sisi", melainkan sesuatu seperti "scene satu-sisi harus punya alasan" — dan alasan bukan besaran geometris. Itu persis mengapa gerbangnya gagal tiga kali: **penilaiannya bergantung pada apa yang ada di ruang itu, bukan pada bentuk ruangnya.**

Ini juga menyambung F98: halaman kami sudah lebih seragam per scene daripada halaman nyata (Jaccard 0,4–0,6 vs 0–0,2). Aturan v4 mendorong lebih jauh ke arah seragam.

## 5. Vonis kriteria gagal

| | status |
|---|---|
| FC-k1 prediksi sidedness gagal | **terpicu** pada pengukuran pertama; sebabnya normalisasi, diperbaiki, dan bukti setelahnya dinyatakan lebih lemah |
| FC-k2 arah terbalik | tidak terpicu setelah perbaikan |
| prediksi 3 (referensi sepita) | **gagal** — ekor referensi 0,47–0,94 tumpang tindih dengan "cacat" |
| penjaga berkas | **bersih** 2/2 |

## 6. Yang dibawa ke depan

- **Pelingkupan halaman dipertahankan untuk larangan hiasan abstrak** — itu bekerja bersih tanpa ongkos terukur.
- **Aturan "setiap scene mengisi bidangnya" dilunakkan atau dibuang** — ia membeli kerapian dengan monotoni, dan referensi tidak melakukannya.
- **Gerbang komposisi: berhenti mencoba dengan statistik geometris.** Tiga percobaan, tiga kegagalan, dan kegagalan ketiga ini yang paling informatif karena ia gagal justru pada data referensi, bukan pada artefak kami.
- Cacat teks-SVG-terpotong muncul untuk **ketiga kalinya** (S2, Q1, dan sebagian Q2). Itu pola, bukan kebetulan: ukuran font di dalam `viewBox` tidak dipahami model. Layak jadi aturan tersendiri.

## 7. Batas

- n=2 per kondisi.
- Perbandingan Q vs P adalah antar-eksperimen: aturan v4 mengubah **tiga blok** sekaligus (composition, ornament.illustration, depth scope), jadi sumbangan masing-masing tak terpisahkan.
- Segmentasi scene geometris; angka scene adalah pembacaan alat.
