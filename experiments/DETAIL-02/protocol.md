# DETAIL-02 — blok `detail` masuk berkas aturan, lalu diuji generasi

**Tanggal:** 6 Agustus 2026 · **Model agent:** sonnet (sama dengan BUILD-02…06; F14 mewajibkan kalibrasi ulang tiap ganti model, jadi model tidak boleh berubah dalam perbandingan ini)
**Status saat protokol ini ditulis:** berkas aturan sudah ditulis, **nol agent dijalankan, nol pengukuran RD diambil.**

## 1. Satu variabel

`design-rules-agent-detail.json` = `BUILD-06/design-rules-agent-huruf.json`
**apa adanya** + satu blok `detail`. Tak satu nilai pun di blok lain disentuh.

| | aturan | n |
|---|---|---|
| N | — | 5 (sudah ada) |
| RC | v1 + komposisi | 5 (sudah ada) |
| RT | v1 + komposisi + huruf | 5 (sudah ada, BUILD-06) |
| **RD** (baru) | **v1 + komposisi + huruf + detail** | 5 |

Pembanding utama adalah **RT**, karena RD = RT + satu blok.

## 2. Yang diberikan ke agent, dan yang tidak

Blok `detail` yang masuk berkas berisi **hanya** `agentFacing` dari
`DETAIL-01/design-rules-detail.json` — tiga keputusan D1/D2/D3, tanpa nama
metrik, tanpa ambang. Blok `gate` (`visibleDetailShare ≥ 0,10`,
`contrastPersistence ≥ 0,50`) **tidak diikutkan**. Memberikannya mengubah tugas
dari mendesain jadi mengoptimalkan angka.

Diverifikasi secara mekanis sebelum agent dijalankan: berkas aturan tidak memuat
string `gate`, `visibleDetailShare`, `persistence`, maupun `0.10`.

## 3. Kenapa uji ini penting melampaui blok `detail`

F99: **setiap berkas aturan yang pernah ditulis menurunkan detail terlihat di
bawah baseline tanpa-aturan** — N 0,0654–0,0860 vs R∪S∪RC 0,0342–0,0648,
terpisah penuh. Dugaan mekanismenya: semua aturan kami berbentuk **pembatasan**,
tak satu pun berbentuk **tuntutan isi**.

Blok `detail` adalah aturan pertama yang berbentuk tuntutan. Jadi RD menguji dua
hal sekaligus: apakah blok ini bisa diikuti, **dan** apakah dugaan mekanisme F99
benar.

## 4. Prediksi — ditulis sebelum agent pertama dijalankan

1. **Density RD naik di atas seluruh kondisi beraturan** (yang tertinggi sejauh
   ini S max 0,0648).
2. **RD melewati ambang 0,10 pada ≥3 dari 5.** Ini prediksi paling berisiko:
   jaraknya jauh — artefak terbaik yang pernah ada 0,0860 (N2, tanpa aturan).
3. **Pola F99 terbalik:** median RD > median N (0,0761). Kalau tidak, dugaan
   "pembatasan vs tuntutan" gugur.
4. **Tidak ada regresi:** FC5 median RD ≥ 7/8 dan FC7 5/5 (angka RT).
5. **Prediksi yang merugikan hipotesis saya sendiri:** G2 akan memburuk. F79
   mencatat aturan komposisi memancing pemakuan offset, dan menuntut lebih banyak
   isi adalah tekanan sejenis. Kalau G2 tetap bersih, FC-D tidak terpicu dan
   dugaan "isi dibeli dengan utang mekanisme" melemah.

## 5. Kriteria gagal — ditulis di muka

- **FC-A** Density RD median < 0,0648 (tak melampaui kondisi beraturan terbaik):
  blok `detail` tak bisa diikuti agent.
- **FC-B** FC5 median RD < 6/8 atau FC7 < 4/5: detail dibeli dengan mengorbankan
  blok lain — berkas aturan melewati kapasitas yang bisa diikuti agent.
- **FC-C** `contrastPersistence` < 0,50 pada ≥2 dari 5: agent memuaskan tuntutan
  dengan tekstur di bawah ambang lihat, persis cacat R5. Aturan D1 gagal
  mencegah kecurangan yang ia sebut namanya.
- **FC-D** ≥2 dari 5 RD punya temuan tinggi G2, atau patah di G3.

## 6. Harness

Klausul `AGENT-HARNESS.md` verbatim (blok LARANGAN §2 + blok penutup §3).
Penjaga berkas dijalankan sebelum dan sesudah, dengan `--scope DETAIL-02` karena
sesi paralel sedang menulis `BUILD-07`/`BUILD-08` di pohon yang sama. Hasil
penjaga dilaporkan di `results.md`, bersih maupun tidak.

**Penyimpangan dari harness, dinyatakan di sini sesuai `AGENT-HARNESS.md` §1:**
prompt tidak disalin inline ke tiap agent melainkan ditaruh di satu berkas di
`scratchpad` **di luar repositori** (`rd-prompt.txt`), dan tiap agent diberi
pembungkus pendek yang menyuruhnya membaca berkas itu lalu mengganti `{{PATH}}`.

Alasannya kelima agent harus menerima **byte prompt yang identik**; menyalin
9.537 karakter lima kali dengan tangan memasukkan risiko transkripsi pada
satu-satunya hal yang harus konstan di seluruh sampel. Berkas itu di luar
repositori sehingga larangan "jangan membaca berkas lain di repositori ini" tidak
dilanggar. Biayanya: satu tool call tambahan per agent, dan agent melihat satu
lapis instruksi pembungkus. Teks prompt lengkapnya direkam verbatim di
`agent-prompt.md`.

## 7. Yang uji ini tetap tidak jawab

- **Apakah halamannya bagus.** Yang diuji: apakah tuntutan isi bisa diikuti tanpa
  merusak gerbang lain. Penilaian mata dilaporkan terpisah dari angka.
- **Apakah D2/D3 benar.** Keduanya pembacaan visual, bukan pengukuran
  (`DETAIL-01/results.md` §5.2). Uji ini tidak bisa memisahkan sumbangan D1 dari
  D2/D3.
- **Arah jarak dari gaya rumah.** Butuh `visual-distance.js` dijalankan ulang
  dengan RD sebagai grup baru; itu langkah setelah ini, bukan bagian dari sini.
