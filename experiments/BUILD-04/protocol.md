# BUILD-04 — aturan susunan & dekorasi: membeli struktur, bukan hanya pigmen

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** bila berkas aturan memuat keputusan **susunan, kedalaman, dan dekorasi** — bukan hanya token warna/ukuran/spasi — apakah artefaknya lepas dari gaya rumah model dan berhenti kosong separuh kanan?
**Status saat protokol ini ditulis:** nol agent dijalankan.

Menjawab empat hal sekaligus yang selama ini terpisah: F54 (dua metrik komposisi
gagal), F60 (ketiga R mewarisi cacat separuh-kanan-kosong), F66 (gaya rumah
bersifat struktural), F71 (aturan menggeser 0,8529 pada warna tapi hanya 0,1042
pada tata letak).

---

## 1. Data: apa yang sebenarnya dilakukan referensi

Diekstrak dengan `tools/structure-rules.js` (alat baru; ia **tidak memberi skor**,
hanya memancarkan fakta — menilai sebelum punya aturan adalah kesalahan F43).

| | gradien | blur bayangan | svg | z-level | tembus | 3D |
|---|---|---|---|---|---|---|
| alethia.earth | 0 | — | 5 | 8 | 12 | 0 |
| watershed.com | 1 | **2px** | 4 | 9 | 0 | 0 |
| pachama.com | 0 | 0px | 9 | 6 | 0 | 2 |
| — | | | | | | |
| **BUILD-01 v2** (aturan lama) | **0** | — | **0** | **0** | **0** | 0 |
| **BUILD-02 R1** (aturan lama) | **0** | — | **0** | **0** | **0** | 0 |
| N1 · N4 · X1 (model bebas) | 5 · 4 · 3 | **45 · 34 · 40px** | 7 · 5 · 7 | 2 · 3 · 1 | 2 · 3 · 7 | 0 |

Dua temuan yang membalik dugaan awal:

1. **Kelebihan model bukan tanda expert.** Model menumpuk gradien dan bayangan
   blur 34–45px; ketiga referensi memakai 0–1 gradien dan blur **0–2px**.
2. **Kekurangan kita absolut, bukan derajat.** Halaman beraturan kita punya
   **nol** SVG, z-level, pelapisan, transparansi, dan panel visual. Ketiga
   referensi punya semuanya.

**3D dicoret sebagai sumbu.** Referensi menunjukkan 0 · 0 · 2. Ia bukan pembeda
di domain ini, dan memasukkannya berarti mengarang aturan tanpa dasar data.

## 2. Yang berubah pada berkas aturan

`design-rules-v2.json` = aturan lama **+** tiga blok baru. Nilai yang konvergen di
referensi ditandai `data`; sisanya `pilihan` dan boleh dibantah.

- **`composition`** — bidang halaman terpakai: kolom teks + panel visual, batas
  bawah occupancy, larangan menyisakan setengah bidang kosong.
- **`depth`** — pelapisan: minimal dua tingkat z, sekurangnya satu tumpang tindih
  parsial yang disengaja, transparansi diizinkan.
- **`ornament`** — ilustrasi wajib (SVG), gradien **dibatasi**, blur bayangan
  **dibatasi**. Ini aturan penahan sekaligus pendorong, arahnya berlawanan pada
  dua properti berbeda, dan itu justru isi datanya.

## 3. Kondisi

| | n | brief | aturan |
|---|---|---|---|
| **S** | 3 | Rimbun (sama persis) | `design-rules-v2.json` |
| pembanding **R** | 5 | Rimbun | aturan lama (sudah ada, BUILD-02/03) |
| pembanding **N** | 5 | Rimbun | tanpa aturan (sudah ada) |

Model sonnet, syarat harness identik, aturan dibersihkan dari bocoran metrik,
agent dilarang membaca berkas repo lain.

## 4. Prediksi — ditulis sebelum agent pertama

1. **Lepas dari gaya rumah.** Jarak sentroid tata letak S→N **> 0,1042** (angka R,
   F71). Inilah ujian pokoknya.
2. **Komposisi terisi.** Occupancy S ≥ **0,45** (v1 yang kosong separuh kanan
   0,344; v2 yang terisi 0,481). Dan sidedness S < 0,391 (angka v1).
3. **Mendarat di pita referensi, bukan pita model.** S: gradien ≤ 1, blur bayangan
   ≤ 8px, SVG ≥ 3, z-level ≥ 2. Model bebas mendarat di 3–5 gradien dan blur
   34–45px; kalau S ikut ke sana, aturannya tidak dipatuhi.
4. **Gerbang tidak runtuh.** G2 nol temuan tinggi, G3 0 patah dari 69, G4 KHAS
   ≥4/5 dan BERISISTEM ≥3/4, FC5 tinggi.

## 5. Kriteria gagal — ditulis di muka

- **FC-a (aturan struktur mandul).** Jarak S→N pada sentroid tata letak ≈ R→N
  (0,1042 ± 0,02): menuliskan susunan tidak menggeser susunan, dan seluruh premis
  langkah ini salah.
- **FC-b (kekayaan dibeli dengan kerapuhan).** Ada temuan tinggi G2 atau patah G3.
- **FC-c (aturan tak terikuti).** S mendarat di pita model pada dekorasi
  (gradien ≥3 **atau** blur ≥30px), atau FC5 jatuh di bawah R.
- **FC-d (aturannya terlalu banyak).** Bila FC5 turun tajam sementara jumlah
  aturan naik, berkas aturannya melewati batas yang bisa diikuti agent — dan itu
  temuan tentang **kapasitas**, bukan tentang desain.

## 6. Yang uji ini tetap tidak jawab

- **Mutu.** Halaman yang berlapis dan berilustrasi bisa saja jelek. Penilaian mata
  dilaporkan **terpisah** dari angka, tidak pernah dicampur (F52, F54).
- **Konvergensi S satu sama lain.** S akan konvergen karena aturannya memaksa —
  itu bukan bukti apa pun, persis seperti R (asimetri BUILD-03 §3).
- **Multi-scene.** Masih hero tunggal. Komposisi antar-scene sepanjang scroll
  belum tersentuh.

## 7. Batas alat yang sudah diketahui

- `structure-rules.js` mendeteksi kolom lewat `[data-el="container"]`, yang **tidak
  ada di situs nyata** — jadi kolom/`textSide`/`visualSide` **tidak valid untuk
  referensi** dan tidak dipakai sebagai sumber aturan. Yang valid untuk referensi:
  dekorasi dan kedalaman (dihitung dari computed style, tanpa kontrak `data-el`).
- `visualBBox.areaShare` menjumlahkan area yang tumpang tindih, sehingga bisa
  melebihi 100%. Dibaca sebagai indikator, bukan luas sebenarnya.
- `partialOverlapPairs` naik seiring jumlah elemen; referensi adalah halaman penuh
  dan artefak kami hero tunggal. Perbandingan absolutnya tidak adil — yang dipakai
  hanya fakta **nol vs bukan-nol**.
