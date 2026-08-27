# BUILD-08 — hasil: ornamen terbeli, dan blok kelima menagih di tempat yang tidak saya duga

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum satu agent pun dijalankan)
**Subjek:** 5 agent baru (RO1–RO5), model sonnet, brief dan syarat harness identik BUILD-02/03/05/06.
**Variabel tunggal:** aturan BUILD-06 (nilai + komposisi + huruf) **apa adanya** + satu blok `ornament`.
**Artefak ukur:** `measure/*.json`, `*.comp.json`, `*.struct.json`, `*.font.json`, `*.layout.json`, `composition.json`, `idiom-distance.json`, `g2.json`, `g3.json`.

**Koordinasi:** eksperimen ini semula ditulis ke `BUILD-07`, yang ternyata sedang dipakai sesi paralel; seluruh berkas saya dipindahkan ke `BUILD-08` dan direktori mereka dikembalikan utuh. Ini tabrakan ketiga hari ini (setelah F71 dan F76/F77).

---

## 1. Vonis

| prediksi | hasil |
|---|---|
| 1. `svg.count` ≥4 pada ≥4/5 | **5–8 tanda pada 5/5** ✓ |
| 2. Pagar bertahan: gradien ≤1, blur ≤2px | **1 gradien · blur 2px pada 5/5** ✓ |
| 3. FC8 3/3 pada ≥4/5 | **3/3 pada 5/5** ✓ |
| 4. Kapasitas: FC6 median turun di bawah 3/6 | **salah** — FC6 median tetap 3/6 |

**FC-A, FC-B, FC-C, FC-D: tidak satu pun terpicu.** Tetapi prediksi 4 meleset
dengan cara yang informatif: biaya blok kelima muncul, hanya bukan di tempat yang
saya tebak (§4).

## 2. Datanya sudah membalik dugaan sebelum agent pertama jalan

Dugaan wajar: aturan ornamen harus **menahan** model yang berlebihan. `structure-rules.js`
pada ketiga referensi dan artefak kami mengatakan sebaliknya:

| | gradien | bayangan (blur median) | svg | luas svg |
|---|---|---|---|---|
| alethia · pachama · watershed | 0 · 0 · 1 | 0 · 1 (0px) · 2 (2px) | 5 · 9 · 4 | 0,0053 · 0,0074 · 0,0037 |
| **N1–N5** (tanpa aturan) | **3–12** | **1–5 (28–70px)** | 1–7 | 0,017–1,93 |
| **RT1–RT5** (aturan BUILD-06) | **0–2** | **0** | **1** | 0,28–1,0 |
| **RO1–RO5** (+ ornamen) | **1** | **1–2 (2px)** | **5–8** | **0,0008–0,0013** (RO4 0,2754) |

**Kelebihan model sudah hilang sebelum blok ornamen ditulis.** Gradien menumpuk
dan blur 28–70px adalah perilaku model **tanpa aturan**; di bawah berkas aturan
BUILD-06, RT sudah berada di pita referensi pada kedua sumbu itu tanpa satu kata
pun tentang ornamen. Yang tersisa adalah **kekurangan** — referensi berornamen
kecil dan banyak, artefak kami memakai satu ilustrasi besar.

Jadi blok ini terutama **menambah**. Dan hasilnya: empat dari lima RO berornamen
lebih kecil daripada referensinya sendiri (luas total 0,0008–0,0013 vs 0,0037–0,0074).

## 3. Kepatuhan lintas empat blok

| | FC5 (nilai) | FC6 (komposisi) | FC7 (huruf) | FC8 (ornamen) |
|---|---|---|---|---|
| N1 · N4 | 1/8 | 2/6 · 4/6 | **0/1** | 1/3 |
| RT1–RT5 | 7–8/8 | 2–5/6 (med 3) | 1/1 | **1–2/3** |
| **RO1–RO5** | **5–8/8** (med 7) | 2–4/6 (med 3) | **1/1 (5/5)** | **3/3 (5/5)** |

G4: **KHAS 5/5 pada 5 dari 5**, BERISISTEM 4/4 pada 4 dari 5 (RO4 3/4).

## 4. Prediksi kapasitas meleset — dan biayanya muncul di tempat lain

Saya memperkirakan blok kelima menggerus **komposisi** (FC6 median turun di bawah
3). Tidak terjadi: FC6 median tetap 3/6, dan pita bingkainya justru sedikit
membaik (tinggi RO 76–87% vs RT 68–82%).

Biayanya muncul di dua tempat lain:

- **FC5 melebar ke bawah:** RO4 **5/8**, artefak beraturan dengan kepatuhan nilai
  terendah sejak kondisi R. Median tetap 7/8 sehingga FC-B tidak terpicu.
- **G3 patah untuk pertama kalinya di kondisi beraturan:** RO4 **GAGAL, 4 patah** —
  keempatnya teks di dalam `<svg>` yang meluber dari kotaknya ("0 CM" 18px,
  "15 CM" 24px, "30 CM" dan "60 CM" 27px).

RO4 juga satu-satunya yang luas SVG-nya besar (0,2754 vs 0,0008–0,0013). Ketiga
gejala itu — FC5 5/8, G3 patah, SVG besar — menumpuk pada artefak yang sama.

**Kelas cacat barunya nyata dan baru bisa terlihat hari ini.** Cek terpotong di
G3 ditambahkan sesi paralel beberapa jam lalu (F76-B4). Tanpa tambalan itu, RO4
akan lolos G3 tanpa suara. Aturan ornamen memancing teks di dalam SVG, dan teks di
dalam SVG tidak membungkus — persis kelas cacat yang gerbang lama tidak lihat.

G2 audit struktural: **nol temuan tinggi di 5 dari 5** (RO2/RO3/RO5 OK,
RO1/RO4 SEDANG). G3 untuk empat artefak lain: 0 patah dari 70 keadaan.

## 5. Jarak dari gaya rumah: sekarang gagal karena sebaran, bukan karena buta

| saluran | dalam N | dalam RT | **dalam RO** | RT × N | **RO × N** |
|---|---|---|---|---|---|
| sentroid isi | 0,0799 | 0,0750 | **0,1318** | 0,0834 | **0,1326** |
| IoU isi | 0,2781 | 0,2192 | 0,1069 | 0,2244 | 0,1249 |
| komposisi | 0,2859 | 0,0807 | 0,3509 | 0,2640 | 0,3230 |
| huruf | 1 | 0 | **0** | 1 | 1 |

RO × N pada sentroid **0,1326** adalah jarak terbesar dari gaya rumah yang pernah
dicapai kondisi beraturan mana pun (R 0,1042 · RC 0,0769 · RT 0,0834).

**Dan tetap tidak bisa disimpulkan** — tapi kali ini alasannya berbeda. Sebaran
**dalam-RO sendiri 0,1318**, praktis sama dengan jarak antar-kelompok 0,1326.
Ketika sebaran internal setara dengan pemisahan, pemisahannya tidak terselesaikan.
Ini persis alasan yang membatalkan angka sejenis di F74, dan disiplin yang sama
diterapkan di sini pada angka yang menguntungkan hipotesis saya sendiri.

Blok ornamen menaikkan keragaman internal: lima artefak memilih tanda yang
berbeda-beda, dan itu memindahkan elemen berlabel ke posisi yang berbeda-beda pula.

## 6. Yang tidak bergerak sedikit pun: teks

Angka kredibilitas karangan **"18.400 ha"** kini muncul di **delapan artefak
lintas lima kondisi**: N4, N5, R4, RC1, RC3, RC5, RT1, **RO2** — sekitar sepertiga
dari seluruh artefak brief Rimbun.

Lima blok aturan: nilai, komposisi, huruf, ornamen, mekanisme. Tak satu pun
menyentuh kalimat di halaman, dan konvergensi teks (F67) berjalan terus tanpa
terganggu. Label CTA sekunder RO: "Baca Metodologi", "Lihat metodologi",
"Pelajari Metodologinya", "Lihat metodologi", "Lihat Cara Kerja" — tiga varian
dari satu kalimat yang sama.

## 7. Dilihat mata

RO2: heading serif C059, teks Adwaita Sans, tanda-tanda kecil (daun di eyebrow,
garis lengkung di bawah heading, panah di CTA, titik di tombol kedua, penanda di
label "REKAM JEJAK"). Panel kanan berisi tiga angka. Tenang dan terkendali —
tetapi panel kanannya **longgar**: banyak ruang kosong di dalam kartu.

Angka tidak melihat itu. `occupancy` dan `sidedness` mengukur sebaran isi di
halaman, bukan kepadatan di dalam satu panel. Dilaporkan terpisah dari angka,
sesuai F52/F54.

## 8. Batas

- **n=5, satu model, satu brief.** Pemisahan bersih pada §2 dan §3, bukan signifikansi.
- **FC8 hanya memeriksa jumlah tanda, bukan ukurannya.** `structure-rules.js`
  memancarkan luas **total** SVG, jadi "4 tanda kecil" tak dapat dibedakan dari
  "4 gambar besar" oleh gerbang. Luas total dilaporkan berdampingan; RO4 lolos
  FC8 3/3 sambil memakai SVG 200× lebih luas daripada empat lainnya.
- **G3 sekarang lebih ketat daripada saat R/RC/RT diukur** (cek terpotong/lipatan
  ditambahkan hari ini). Perbandingan "RO patah, RT tidak" karenanya **tidak
  adil** sampai RT dan RC diukur ulang dengan G3 versi baru. Itu langkah pertama
  berikutnya, bukan kesimpulan sekarang.
- **Arah jarak tata letak** masih menggantung, kini karena sebaran (§5) dan tetap
  karena kebutaan `CONTENT_ELS` (F74/F80).
- Konvergensi teks (F67) tetap tanpa alat ukur.
