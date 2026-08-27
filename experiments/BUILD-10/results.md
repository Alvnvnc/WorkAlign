# BUILD-10 — hasil: ketegangannya tidak pernah ada

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum agent pertama)
**Subjek:** 2 agent (R5a, R5b), sonnet, `design-rules-v5.json` · **Penjaga berkas:** BERSIH 2/2
**Pembanding:** Q1/Q2 (v4, page-scoped) · P1/P2 (v3, hero-scoped) · M1/M2 (tanpa aturan scene)

---

## 1. Ketiga prediksi bertahan — tetapi yang kedua hanya setelah metriknya dibetulkan

| prediksi | sasaran | R5a | R5b | |
|---|---|---|---|---|
| 1. sidedness maks | ≤0,35 | **0,260** | **0,128** | bertahan |
| 2. pergantian irama | ≥2 | **3** | **3** | bertahan *pada ukuran yang benar* |
| 3. cacat render | 0 | **0** | **0** | bertahan |
| 4. sumbu tak disentuh stabil | — | scene 6, reuse 0,566 | scene 5, reuse 0,512 | bertahan |

**Aturan teks-dalam-SVG bekerja.** Cacat yang muncul tiga kali berturut-turut
(S2 126px, Q1 50px dan 108px, Q2) **hilang sepenuhnya** pada 2 dari 2. Satu
kalimat aturan cukup untuk kelas cacat ini — tidak semua kelas cacat butuh
pemeriksa.

## 2. Koreksi: F107 salah, dan penyebabnya metrik saya sendiri

Prediksi 2 tampak **gagal 2/2** pada pengukuran pertama: `alternations` = 0.

Tetapi agent R5a melaporkan sendiri bahwa ia menyelang-nyeling sisi visual, dan
itu memicu pemeriksaan. Sebabnya ketemu: `textSide` melacak **pusat kotak teks**,
dan begitu isi membentang ~0,89 lebar viewport, pusat itu **selalu** jatuh di
tengah. Q1, R5a, dan R5b terbaca "tengah" di setiap scene bukan karena monoton,
melainkan karena bidangnya terisi penuh.

Diukur pada **visual** — tempat irama halaman sebenarnya tinggal:

| | sidedness maks | ganti TEKS (lama) | **ganti VISUAL (benar)** | urutan visual |
|---|---|---|---|---|
| M1 · M2 (tanpa aturan) | 0,351 · 0,496 | 0 · 2 | **0 · 0** | satu visual saja |
| P1 · P2 (hero-scoped) | 0,567 · 0,515 | 2 · 3 | **0 · 1** | kanan · kanan-kiri |
| Q1 · Q2 (page-scoped v4) | 0,193 · 0,179 | 0 · 0 | **4 · 2** | kanan-kiri-kanan-tengah-tengah-kanan |
| **R5a · R5b (v5)** | 0,260 · 0,128 | 0 · 0 | **3 · 3** | kanan-tengah-kiri-kanan |

**Pembalikan lengkap.** Artefak yang saya sebut monoton justru paling bervariasi.
M1, M2, dan P1 hanya punya **satu** visual besar di seluruh halaman — itu sebabnya
nol pergantian, dan itu jauh lebih monoton daripada apa pun yang v4/v5 hasilkan.

**Ketegangan "mengisi bidang vs memvariasikan irama" yang saya rumuskan di §1
protokol tidak pernah ada.** Ia artefak dari dua besaran yang berbagi pembilang:
sidedness dan `alternations` sama-sama diturunkan dari offset kotak isi, jadi
menekan yang satu otomatis menolkan yang lain.

F107 karenanya **dikoreksi di tempat asalnya** dengan banner. Yang tetap berdiri
dari F107: cacat render memang naik 0/2 → 2/2 pada v4 — dan v5 memperbaikinya.

## 3. Yang sebenarnya dicapai pelingkupan halaman

Digabung dengan BUILD-09, arahnya satu dan konsisten:

- **sidedness**: 0,52–0,57 (hero-scoped) → 0,13–0,26 (page-scoped)
- **irama visual**: 0–1 → 2–4
- **jumlah visual besar**: 1 → 3–6
- **cacat render**: 0 → 2 pada v4, kembali ke **0** pada v5

Pelingkupan halaman memperbaiki **ketiganya**. Satu-satunya ongkos nyata adalah
cacat render v4, dan itu bukan ongkos dari pelingkupannya melainkan dari kelas
cacat yang belum diatur.

## 4. Yang dilihat mata

R5b: visual kanan (hero) → kiri (scene gelap) → terpusat (testimoni) → kanan
(linimasa langkah) → terpusat (CTA). Setiap scene terisi isi yang berarti; setiap
grafik membawa data berlabel; tidak ada bidang kosong.

Catatan jujur yang angka tidak tangkap: scene testimoni sangat lapang secara
vertikal — terbaca sebagai jeda yang disengaja, tapi ia di batas. Dan sparkline
di scene penutup kecil, labelnya nyaris terlalu halus.

## 5. Vonis kriteria gagal

| | status |
|---|---|
| FC-a pergantian tetap 0 | **tidak terpicu** — 3 dan 3 pada ukuran yang benar; pemicunya adalah metrik yang rusak, bukan aturannya |
| FC-b sidedness > 0,45 | tidak terpicu — 0,260 dan 0,128 |
| FC-c cacat teks SVG masih muncul | **tidak terpicu** — nol 2/2; satu kalimat aturan cukup |
| FC-d sumbu tak disentuh bergeser | tidak terpicu — scene, latar, reuse stabil |

## 6. Batas

- n=2 per kondisi; perbandingan lintas-eksperimen.
- `visualSide` memakai ambang 560/880px dan hanya melihat `img/svg/canvas/video`
  selebar >200px. Visual berbasis CSS murni (kartu, grid berlatar) tidak terhitung.
- **Tidak ada gerbang komposisi** — tiga kegagalan (F54 ×2, F108) masih berdiri.
  sidedness dan irama dipakai sebagai diagnostik terarah, bukan sebagai gerbang.
- Penilaian mata dilaporkan terpisah dari angka.
