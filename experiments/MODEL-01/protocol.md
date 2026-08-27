# MODEL-01 — praregistrasi

Ditulis 21 Agustus 2026, **sebelum** satu angka dihitung. Jurnal pembuka
`halusinasi/100.md` sha256
`01425979aafa8ca8dab2e0cf2e19f705bb10bc5ea9aee91a45677be59172e734`.

**Tidak ada data baru, tidak ada halaman dibangun, tidak ada manusia ditanya.**
Seluruh bahan adalah vonis yang sudah tersimpan. Preseden bentuk: F195
(dekomposisi ragam atas data yang sudah ada, nol agent) dan F259 (pembacaan
ulang, bukan data baru).

## 1. Kejujuran urutan — dinyatakan di muka

**Saya sudah melihat hampir seluruh vonis yang masuk ronde ini**, termasuk J dan
D di LANTAI. Model ini karena itu **tidak buta terhadap datanya**, dan ronde ini
tidak boleh diklaim sebagai praregistrasi penuh.

Yang dikunci sebelum satu angka dihitung, dan hanya ini yang diklaim terkunci:
keluarga model, nilai prior, komponen mana yang masuk, apa yang dilaporkan, dan
daftar larangan §7.

## 2. Bahan — seluruh vonis manusia berpasangan/berperingkat di repo

| ronde | bentuk | komponen |
|---|---|---|
| LANTAI-01/02/03 | biner berpasangan, 3 sesi | J (9 penyajian) · D (9) · identik (12) |
| PADAT-01 | peringkat 5 lengan, 2 pertanyaan | **memuat dua kartu berkas identik byte** |
| EXPERT-PAIR-02 | peringkat 3 lengan × 3 brief, 2 pertanyaan | 3 komponen |
| THEME-TYPE-01 · THEME-TYPE-02 · TYPE-COLOR-02 | peringkat 4 lengan, 2 pertanyaan | 3 komponen |
| BAHASA-01 | biner berpasangan, 2 pertanyaan | 4 perbandingan |
| EXPERT-PAIR-03 | biner berpasangan, 2 pertanyaan | 4 perbandingan |
| THEME-TYPE-03 | biner, 2 pertanyaan | 1 perbandingan |
| EXPERT-PAIR-01 | biner, **non-buta (F235)** | 2 perbandingan — **ditandai, dilaporkan terpisah** |

Vonis dibaca dari `decision.json`/`verdict.json` masing-masing ronde. **Tidak satu
berkas ronde lain disunting.**

## 3. Model

Bradley–Terry: `P(i dipilih atas j) = σ(θ_i − θ_j)`, dipasang **per komponen**,
di mana satu komponen = **satu specimen/brief × satu pertanyaan**. Peringkat
panjang k diperlakukan sebagai `k(k−1)/2` perbandingan berpasangan tersirat.

**Prior ridge Gaussian pada θ, τ = 1,0** pada skala logit, dikunci di sini.
Sensitivitas dilaporkan pada **τ ∈ {0,5 · 1,0 · 2,0}** — bukan untuk memilih τ
terbaik, melainkan untuk **memperlihatkan seberapa besar besaran θ ditentukan
prior dan bukan data**.

**MLE tanpa prior menyimpang** pada komponen berperingkat tunggal (pemisahan
sempurna). Itu **wajib dilaporkan sebagai hasil**, bukan ditambal diam-diam:
peringkat tunggal membawa informasi **urutan**, bukan **besaran**.

## 4. Yang dilaporkan — enam, semuanya wajib

1. **θ per lengan dengan galat baku** (dari Hessian penalti), per komponen.
2. **Jangkar derau PADAT-01**: `θ(S02) − θ(S05)` pada dua kartu yang **berkas
   identik byte**, dalam satuan θ yang sama. Setiap selisih θ pada komponen itu
   yang lebih kecil daripada jangkar ini dinyatakan **tak terbedakan dari derau**.
3. **Plafon atenuasi** per pasangan berulang: bila manusia menjawab arah stabil
   dengan peluang p per penyajian, **hakim sempurna pun hanya cocok sebesar p**.
   Dilaporkan dengan selang Wilson. Konsekuensi yang ikut ditulis: **skor hakim
   di atas plafon adalah bendera merah, bukan prestasi.**
4. **Uji ramalan reproduksibilitas**: kecocokan berpasangan teramati lawan
   ramalan Bernoulli `p² + (1−p)²`, per komponen yang punya ≥ 4 penyajian.
5. **Tabel jumlah penyajian**: untuk p ∈ {0,60 · 0,70 · 0,78 · 0,90}, peluang
   modus menunjuk arah yang benar pada N ∈ {3 · 5 · 7 · 9 · 15 · 21}, dan N
   terkecil agar selang Wilson mengecualikan 0,5 bila proporsi teramati = p.
6. **Bias posisi** pada seluruh kartu identik yang ada (LANTAI-I 12 penyajian,
   PADAT-01 dua salinan), dengan peluang binomialnya.

## 5. Yang TIDAK dapat dilakukan, dan sebabnya struktural

- **Tidak ada peringkat global.** Grafik perbandingan **terputus per brief**;
  θ hanya teridentifikasi di dalam komponen. Membandingkan θ antar-brief dilarang.
- **Tidak ada uji intransitivitas.** Seluruh data berperingkat transitif **menurut
  konstruksi**; segitiga sejati baru ada di KONSEP-01, dan vonisnya belum ada.
- **Satu penilai di seluruh korpus.** Tidak ada reliabilitas antar-penilai yang
  bisa dihitung, berapa pun modelnya.

## 6. Sel tafsir — dikunci sebelum angka ada

| pola | tafsir |
|---|---|
| jangkar PADAT-01 ≥ rentang θ komponennya | **tidak satu pun selisih di ronde itu bertahan**; seluruh pembacaan lama atas PADAT-01 turun jadi deskriptif, termasuk pembacaan saya |
| jangkar < rentang | ada selisih yang melampaui derau; wajib disebut **per lengan**, dan tetap satu penilai satu sesi |
| ramalan `p²+(1−p)²` cocok di J **dan** D | model koin berbias per-pasangan **cukup**; cerita efek-sesi F263 tidak dibutuhkan untuk menjelaskan data. **Bukan** berarti efek sesi tidak ada — dayanya nol pada 3 sesi (F196) |
| ramalan meleset jauh di salah satunya | ada struktur di luar koin berbias; kandidat berikutnya efek sesi atau efek urutan |
| plafon atenuasi J < 0,80 | bar hakim **tidak boleh** dipasang di atas itu; setiap ambang kesepakatan hakim yang lebih tinggi dari plafon adalah ambang yang mustahil |
| tabel N menuntut N > 12 untuk p teramati | rancangan KONSEP-01 (6 penyajian per pasangan) **kurang**, dan itu wajib dilaporkan sebagai batas rancangan, bukan diperbaiki diam-diam sesudah vonisnya masuk |

## 7. Larangan

- Menyatakan lengan mana yang lebih baik. Ronde ini tentang **alat ukur**.
- Menggabungkan pertanyaan berbeda (authored, kirim, koherensi, readability) ke
  satu skala.
- Membandingkan θ antar-brief atau antar-ronde.
- Memakai hasilnya sebagai pemilih, atau untuk menghidupkan klaim yang sudah
  didemosi F263/F265.
- Menyunting berkas ronde lain, atau berkas gerbang/ambang/instrumen.
- **Mengubah τ sesudah melihat hasilnya.** Sensitivitas ketiga nilai dilaporkan
  seluruhnya, dan tidak satu pun dipilih sebagai "yang benar".
