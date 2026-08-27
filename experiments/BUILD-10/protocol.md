# BUILD-10 — melunakkan aturan yang terlalu keras

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** BUILD-09 menghapus scene satu-sisi tetapi membunuh pergantian irama (2–3 → **0**) dan memunculkan cacat render (0/2 → **2/2**). Bisakah ketiganya dipenuhi sekaligus?
**Status saat protokol ini ditulis:** nol agent dijalankan.

---

## 1. Ketegangan yang harus diselesaikan

| | sidedness maks | pergantian sisi | cacat render |
|---|---|---|---|
| P1 · P2 (aturan dilingkupi hero) | 0,567 · 0,515 | 2 · 3 | 0 · 0 |
| Q1 · Q2 (aturan dilingkupi halaman, v4) | **0,193 · 0,179** | **0 · 0** | **2 · 2** |
| **sasaran** | ≤ 0,35 | ≥ 2 | 0 |

v4 menuntut **setiap scene mengisi bidangnya**. Akibatnya semua scene jatuh ke
irama yang sama. Dan data referensi mengatakan aturan itu memang terlalu keras:
sidedness per-scene situs produksi mencapai **0,47–0,94** (F108). Scene satu-sisi
adalah cara mereka mendapat variasi.

## 2. Yang diubah pada aturan (v5)

Tiga suntingan, masing-masing menjawab satu temuan:

1. **`composition` dilunakkan (F107).** Dari *"setiap scene harus mengisi
   bidangnya"* menjadi *"scene boleh satu-sisi **asalkan sisi lain memuat sesuatu
   yang membawa arti**; yang dilarang adalah sisi lain yang benar-benar kosong"*.
   Ditambah kewajiban eksplisit **memvariasikan irama**.
2. **Aturan teks-dalam-SVG ditambahkan (F109).** Cacat ini muncul tiga kali
   (S2, Q1, Q2). Ia bukan kebetulan: ukuran font yang ditulis di dalam `viewBox`
   tidak diskalakan sebagaimana model kira.
3. **Larangan hiasan abstrak dipertahankan apa adanya** — ia bekerja bersih di
   BUILD-09 tanpa ongkos terukur, jadi tidak disentuh.

Semua nilai lain **beku**, sama persis dengan v4, supaya selisihnya dapat
diatribusikan.

## 3. Kondisi

| | n | brief | aturan |
|---|---|---|---|
| **R5** | 2 | halaman penuh (sama persis) | `design-rules-v5.json` |
| pembanding **Q** | 2 | sama | v4 (sudah ada) |
| pembanding **P** | 2 | sama | v3, dilingkupi hero (sudah ada) |

Model sonnet, klausul larangan `AGENT-HARNESS.md`, dibungkus `fs-guard.js`
dengan `--scope BUILD-10`.

## 4. Prediksi — ditulis sebelum agent pertama

1. **sidedness maks ≤ 0,35** — di antara Q (0,18–0,19) dan P (0,52–0,57). Pita ini
   membolehkan satu scene satu-sisi tetapi bukan yang kosong sebelah.
2. **pergantian sisi ≥ 2** — pulih dari nol.
3. **cacat render = 0**, khususnya nol teks SVG terpotong.
4. **Prediksi nol yang disengaja:** jumlah scene, latar berbeda, dan pemakaian
   ulang komponen **tidak** bergeser dari Q secara berarti — ketiganya diatur oleh
   blok yang tidak disentuh. Kalau ia bergeser, atribusi saya salah.

## 5. Kriteria gagal — ditulis di muka

- **FC-a** Pergantian sisi tetap 0 → pelunakannya tidak bekerja; irama tidak dapat
  dibeli lewat aturan, dan itu dinyatakan.
- **FC-b** sidedness maks kembali > 0,45 → pelunakannya kebablasan dan cacat
  separuh-kosong kembali.
- **FC-c** Cacat teks SVG masih muncul → aturan eksplisit pun tidak cukup untuk
  kelas cacat ini; ia butuh pemeriksa, bukan kalimat.
- **FC-d** Prediksi 4 gagal (sumbu yang tak disentuh ikut bergeser) → selisihnya
  tidak dapat diatribusikan ke tiga suntingan itu.

## 6. Batas

- n=2 per kondisi; perbandingan lintas-eksperimen.
- **Tidak ada gerbang komposisi.** Tiga percobaan, tiga kegagalan (F54 ×2, F108).
  sidedness dipakai di sini sebagai **diagnostik terarah**, bukan gerbang: ia
  dibandingkan terhadap artefak kami sendiri, bukan dipakai meluluskan/menggugurkan.
- Penilaian mata dilaporkan terpisah dari angka.
