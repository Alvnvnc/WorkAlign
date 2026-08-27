# TEXT-02 — aturan teks masuk berkas aturan, lalu diuji ulang

**Tanggal:** 6 Agustus 2026
**Pertanyaan:** TEXT-01 mengukur satu-satunya sumbu yang lima blok aturan tidak
pernah sentuh. Bisakah sumbu itu ditulis jadi aturan — dan apa yang sebenarnya
dibelinya?
**Status saat protokol ini ditulis:** berkas aturan sudah ditulis, **nol agent
dijalankan**, nol pengukuran RK diambil.

---

## 0. Bentuk aturannya ditentukan F80, bukan selera

F80: aturan hanya membeli jarak dari gaya rumah pada sumbu tempat referensi dan
model **terukur berbeda**. TEXT-01 menemukan sumbu itu, dan ia bukan "nada":

- **Angka karangan** — "18.400" di 8 artefak, "1.240" di 6, "12.400" di 5, lintas
  kelima kondisi. Manusia: **nol** angka-klaim bersama (F104).
- **Substansi produk yang diasumsikan** — satelit 5/5, sensor/citra/koperasi 4/5.
  Manusia: **tidak satu pun kata** muncul di ≥60% deskripsi (F105).

Maka blok `copy` **memasok fakta proyek dan melarang mengarang di luarnya**. Ia
tidak mengatur nada, susunan kalimat, maupun pilihan kata — itu dinyatakan bebas
di dalam aturannya sendiri.

**Fakta yang dipasok adalah keputusan proyek, bukan turunan data referensi**, dan
ditandai demikian di berkas aturan — pola yang sama dengan `spacing.baseUnit`
sejak v1. Yang **turunan data** adalah prinsipnya: ketiga referensi memakai angka
khas dirinya sendiri dan tidak berbagi satu pun.

**Bocoran metrik dibersihkan.** Larangannya ditulis generik ("jangan menyebut cara
kerja lain yang tidak tercantum") — kata-kata default model yang terukur di F105
**tidak** disebut di berkas aturan. Kalau disebut, yang diukur adalah agent
belajar ke tesnya (BUILD-02 §2).

## 1. Satu variabel yang berubah

`design-rules-agent-teks.json` = `BUILD-08/design-rules-agent-ornamen.json`
**apa adanya** + satu blok `copy`. Blok keenam.

| | aturan | n |
|---|---|---|
| N | — | 5 (sudah ada) |
| RO | nilai + komposisi + huruf + ornamen | 5 (sudah ada) |
| **RK** (baru) | **+ teks** | 5 |

## 2. Diatur vs tidak diatur — ditulis sebelum data ada

Ini asimetri BUILD-05 yang wajib dinyatakan di muka, kalau tidak metriknya bohong.

- **Diatur:** angka-klaim, dan kosakata substansi (mekanisme + cakupan). Kesamaan
  di sini **tidak membuktikan apa pun** — aturannya memaksa.
- **Tidak diatur:** lapisan penulisan — kata kerja, penghubung, kata bingkai,
  susunan kalimat, panjang, urutan. Di sinilah ujian sebenarnya.

Karena itu Jaccard dilaporkan **dua kali**:

1. **Jaccard-penuh** — kosakata isi minus brief, persis seperti TEXT-01. Turunnya
   angka ini pada RK adalah **efek yang diatur**, dilaporkan sebagai kontrol.
2. **Jaccard-sisa** — tambahan: dua daftar kata substansi dikurangkan dari
   **semua** kelompok secara identik, yaitu (a) fakta yang dipasok proyek dan
   (b) kata default model yang teridentifikasi di F105. Kedua daftar diketahui di
   muka dan berlaku sama untuk N, RO, dan RK, sehingga yang tersisa adalah lapisan
   penulisan dan angkanya sebanding.

## 3. Prediksi — ditulis sebelum agent pertama dijalankan

1. **Kepatuhan fakta:** 0 dari 5 RK menampilkan angka kredibilitas di luar daftar;
   "18.400", "12.400", dan "1.240" hilang di 5 dari 5.
2. **Jaccard-penuh RK turun** di bawah RO (0,1780). Ini kontrol, bukan temuan.
3. **Jaccard-sisa RK TIDAK turun** di bawah RO — prediksi yang merugikan hipotesis
   saya sendiri, dan ditulis justru karena itu. Blok ini mengatur **fakta**, dan
   kebiasaan menulis adalah sumbu lain yang belum disentuh apa pun.
4. **Frasa dua-kata bersama dan slot identik tidak turun** dari RO (4 dan 0).
5. **Kapasitas (blok keenam, lanjutan F85/F93):** FC5 median ≥7/8, FC7 1/1,
   FC8 median ≥2/3. Kalau salah satu jatuh, itu temuan tentang **kapasitas berkas
   aturan**, bukan tentang desain.

## 4. Kriteria gagal — ditulis di muka

- **FC-A** ≥2 dari 5 RK masih menampilkan angka kredibilitas di luar daftar:
  aturan teks tidak bisa diikuti agent.
- **FC-B** FC5 median <6/8, **atau** FC7 <5/5, **atau** FC8 median <2/3: blok
  keenam melewati kapasitas dan menggerus blok yang sudah berdiri.
- **FC-C** Slot identik median ≥3 dari 6: blok ini **mendikte kalimat**, bukan
  mengatur fakta — aturannya harus ditulis ulang, karena menulis copy-nya sendiri
  bukan yang diuji di sini.
- **FC-D** ≥2 dari 5 punya temuan tinggi G2 atau patah G3.

## 5. Yang uji ini tetap tidak jawab

- **Apakah copy-nya bagus.** Yang diuji: apakah faktanya berhenti dikarang, dan
  apakah lapisan penulisan ikut bergerak. Penilaian mata dilaporkan terpisah.
- **Kontrol manusia tetap tidak setara** (batas TEXT-01): tiga situs produksi
  tidak berbagi brief. Arah biasnya menguntungkan temuan, jadi selisih apa pun
  terhadap H dibaca sebagai batas bawah.
- **Fakta yang dipasok sengaja bukan default model.** Itu keputusan proyek, dan ia
  **secara mekanis** menjamin perbedaan pada saluran yang diatur. Karena itu
  saluran tersebut tidak dipakai sebagai bukti apa pun.
