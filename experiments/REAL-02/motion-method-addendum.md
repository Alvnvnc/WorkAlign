# REAL-02 — Adendum Protokol: Metode Lintasan & Pivot untuk Gerak Scroll-Driven

**Tanggal:** 6 Agustus 2026
**Menggantikan:** baris metrik "Koreografi per `data-el`: opacity/transform vs scrollY" pada §5 protokol utama.
**Alasan:** kritik Alvn — frame diuji "serasa kita ambil titik tanpa dihubungkan"; scroll itu interaktif sehingga butuh metode alur dan posisi; dan **pivot gerak seharusnya bisa kita tentukan sendiri**, dengan penilaian konkret terhadap referensi.

---

## 1. Masalah yang diperbaiki

Sweep kanonik menyampel **10 posisi berjarak 300px**. Pengukuran lintasan padat (step 25px) atas target yang sama menemukan:

| Besaran | Nilai terukur |
|---|---|
| Elemen terlacak | 141 |
| Elemen yang benar-benar bergerak | **31** |
| Transisi (segmen gerak) terdeteksi | **54** |
| Lebar transisi (px scroll) | min **100**, median **175**, max **725** |

Konsekuensinya langsung:

| Jarak sampling | Transisi dengan <3 sampel interior |
|---|---|
| **300px (sweep lama)** | **54/54 — 100% tak terkarakterisasi** |
| 100px | 46/54 — 85% |
| 50px | 18/54 — 33% |
| **25px** | **0/54 — 0%** |

**Interval sampling lama (300px) lebih besar daripada lebar transisi median (175px).** Jadi hampir setiap transisi jatuh di antara dua sampel: kita hanya tahu "sesuatu berubah", tidak pernah tahu *bagaimana*. Ini persis keluhan "titik tanpa dihubungkan", kini terkuantifikasi.

## 2. Metode: lintasan padat, lalu pivot

### 2.1 Dua laju sampling yang dipisah
State elemen (rect + computed style) **murah**; screenshot **mahal**. Maka:
- **State**: setiap **25px** scroll (109 sampel untuk 0–2700). Waktu tempuh ±1 menit.
- **Screenshot**: tetap 10 posisi lama, untuk metrik piksel bermask.

### 2.2 Kunci kebenaran metode ini
Scroll adalah **variabel bebas yang kita kendalikan**, berbeda dari fase jam-dinding di MOTION-01 (F21). Maka gerak scroll-driven adalah **fungsi yang reproducible** terhadap scrollY dan boleh disampel serapat yang kita mau. Prasyaratnya: **selesaikan dulu jam waktu sebelum menyentuh jam scroll** — settle 8s (count-up hero selesai ±6s), lalu video di-pause & seek t=1,0, baru scrub.

### 2.3 Identitas elemen berbasis konten
Sweep lama memakai **indeks NodeList** (`idx: 0`), padahal protokol sendiri mencatat scene 2–3 **lazy-mount** — indeks bergeser saat scene muncul, sehingga kurva tak bisa dirangkai. Kunci baru: `data-el` bila ada, jika tidak maka `tag:teks-ternormalisasi` / `video:namafile` / `canvas:WxH`. Stabil lintas scrub, dan **mount/unmount tercatat** sebagai bagian koreografi.

### 2.4 Dua bug yang ditemukan dan diperbaiki saat membangun
1. **Tabrakan kunci scroll** — sampel disimpan sebagai `{ y, ...rect }`, sehingga `y` posisi scroll **tertimpa** `y` rect elemen. Kurva tersusun terhadap sumbu yang salah; deteksi gerak mengembalikan **0 elemen**. Diperbaiki jadi `scrollY`.
2. **Opacity per-elemen, bukan efektif** — Framer memudarkan **wrapper**; opacity terhitung anak tetap 1. Diperbaiki menjadi **hasil kali sepanjang rantai leluhur** (plus `visibility/display` → 0). Sebelum perbaikan, seluruh animasi fade tak terlihat.

## 3. Pivot: titik acuan yang bisa diatur bebas

Dari lintasan padat, tiap kanal (`opacity`, `yViewport`, `scale`, `translateY`) diurai menjadi **segmen gerak**, lalu menjadi **pivot** — dan berkas pivot ini **sengaja dirancang untuk disunting tangan**:

```json
"h1:Where Ecosystem Science…": {
  "role": "hero-title",
  "mountY": 0, "unmountY": 900,
  "channels": {
    "opacity": {
      "pivots": [
        {"name": "mount",   "y": 0,   "v": 1.0},
        {"name": "onset1",  "y": 425, "v": 1.0},
        {"name": "settle1", "y": 600, "v": 0.0}
      ],
      "segments": [{"onsetY":425,"offsetY":600,"widthY":175,
                    "from":1.0,"to":0.0,
                    "easingFingerprint":[0.12,0.48,0.86]}]
    }
  }
}
```

- **`pivots`** = titik acuan: mount, onset (mulai berubah), settle (selesai). Boleh ditambah, digeser, atau dihapus manusia — inilah "pivot yang kita tentukan sendiri".
- **`easingFingerprint`** = nilai ternormalisasi pada 25%/50%/75% segmen. Tiga angka yang membedakan linear (≈0,25/0,50/0,75) dari ease-out (≈0,45/0,72/0,90) dari ease-in dan spring (overshoot >1).
- **Deteksi segmen** memakai detrending: respons linear normal terhadap scroll (flow = −1 px/px, fixed = 0 px/px) dikurangi lebih dulu, sehingga yang tersisa hanya animasi sungguhan — bukan gerak akibat scroll biasa.

## 4. Penilaian konkret terhadap referensi

`motion-pivots.py score` menilai **dua jenis kesalahan koreografi yang berbeda**, per pivot:

- **VALUE** — pada posisi scroll referensi, apakah nilainya benar? (toleransi: opacity 0,08 · posisi 14px · scale 0,04)
- **TIMING** — pada scroll berapa kandidat mencapai nilai referensi? (toleransi 60px scroll)

Keduanya perlu: sebuah elemen bisa memudar **dengan benar tapi terlalu cepat**, atau **pada saat yang tepat tapi tidak sampai tuntas**. Metrik frame tunggal mencampur keduanya menjadi satu angka piksel.

### Lantai instrumen (kontrol wajib, disiplin F19/F21)

rep2 dinilai terhadap pivot rep1 — situs yang sama, kode identik:

| Kanal | Lolos | Median error |
|---|---|---|
| VALUE | **149/149 (100%)** | **0,000** |
| TIMING | **149/149 (100%)** | **0px** |

Lantai sempurna ⇒ penyimpangan apa pun pada kandidat adalah **sinyal nyata, bukan noise**. Bandingkan dengan metrik frame MOTION-01 yang lantainya 0,02% dan terkontaminasi fase (F21).

**Catatan kejujuran:** estimator TIMING versi pertama hanya lolos **65%** pada input identik, karena mencari kemunculan pertama nilai target di **seluruh** sweep sehingga menangkap kecocokan kebetulan yang jauh. Diperbaiki menjadi pencarian dalam jendela di sekitar pivot referensi. Lantai 65% itu ditemukan **oleh kontrol**, bukan oleh tebakan — sekali lagi disiplin yang sama.

## 5. Alur kerja untuk kondisi REAL-02

1. **Ekstrak** pivot dari referensi → `capture/motion-pivots-rep1.json`.
2. **Sunting bila perlu**: tambah/geser pivot yang penting menurut penilaian manusia; beri `role` yang bermakna. Berkas ini menjadi **spesifikasi gerak** yang bisa dibaca dan diaudit.
3. **Beri ke agent** sebagai bagian pack (menggantikan tebak-menebak dari contact sheet): daftar pivot per elemen adalah deskripsi jalur yang eksplisit.
4. **Nilai output** dengan `score` → laporan VALUE/TIMING per pivot, berdampingan dengan lantai.
5. Untuk loop kritik: `deviations.json` kini bisa merujuk **pivot tertentu** ("settle1 hero-title terlalu cepat 180px"), bukan kesan visual.

## 6. Batas yang diketahui

- Elemen **time-driven** (canvas 3D, count-up, video) tetap di luar metode ini — ditangani mask + kebijakan placeholder §3 protokol utama.
- `easingFingerprint` tiga titik membedakan kelas easing kasar, bukan kurva bezier persis. Bila dibutuhkan lebih halus, tambah titik sampel — datanya sudah ada, tinggal dihitung ulang.
- Metode ini mengukur **kanal yang dipilih** (opacity, y, scale, translateY). Kanal lain (blur, warna, clip-path) belum dilacak; menambahnya hanya butuh satu entri di tabel `CHANNELS`.
