# BUILD-09 — prediksi kalibrasi, ditulis SEBELUM pengukuran

**Tanggal:** 6 Agustus 2026 · **Menjawab:** F99 (aturan yang dilingkupi ke hero berhenti bekerja di scene kedua)
**Koordinasi:** BUILD-08 dipakai sesi paralel (aturan ornamen). Eksperimen ini tidak menyentuh berkasnya.

Metrik komposisi sudah **dua kali gagal** (F54: `fill` mati; `occupancy` meleset ambang pra-registrasi dan tercemar jumlah kolom). Percobaan ketiga ini punya satu hal yang tidak dimiliki dua sebelumnya: **pasangan holdout yang belum pernah dipakai menyetel apa pun.**

F99 menemukannya dengan mata, bukan dengan angka:

- **P2 scene 1 (hero)** — komposisi selesai, dua kolom, panel visual terisi.
- **P2 scene testimoni** — cacat separuh-kanan-kosong.

## Prediksi

1. **sidedness scene testimoni > sidedness scene hero**, dengan selisih **lebih besar** daripada sebaran sidedness di antara scene P2 lainnya. Kalau selisihnya tenggelam dalam sebaran itu, metriknya tidak memisahkan.
2. **occupancy scene testimoni < occupancy scene hero.**
3. Scene referensi produksi berada dalam **pita yang sama** dengan scene P2 yang baik — bukan pita terpisah. Kalau referensi jauh berbeda, yang terukur bukan komposisi melainkan gaya halaman.

## Kriteria gagal

- **FC-k1** Prediksi 1 gagal → metrik komposisi per-scene **dibuang**, sama seperti `fill` di F54. Tidak disetel sampai menang.
- **FC-k2** Metrik menandai scene hero P2 lebih buruk dari scene testimoni → arahnya terbalik.

Kalau kalibrasi lolos, aturan dilingkupi ulang ke halaman **dan** diberi gerbang komposisi per-scene. Kalau gagal, pelingkupan ulang tetap dikerjakan **tanpa** gerbang itu, dan kegagalannya dinyatakan.
