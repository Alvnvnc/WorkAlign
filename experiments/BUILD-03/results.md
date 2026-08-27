# BUILD-03 — hasil: gaya rumah itu struktural, bukan kromatik

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum satu agent pun dijalankan)
**Subjek:** 7 agent baru (N4, N5, R4, R5, X1, X2, X3), model **sonnet**, ditambah 6 artefak BUILD-02 dan 3 situs produksi.
**Artefak ukur:** `measure/*.json` (ekstraksi), `measure/*.layout.json` (kotak `data-el`), `composition.json`, `idiom-distance.json` (semua jarak).

Semua angka di bawah ada di `idiom-distance.json`; jalurnya ditulis sebagai
`within.<kelompok>.channels.<saluran>` atau `perSample.<kelompok>[]`.

---

## 1. Lantai instrumen: nol persis

N1 diekstrak dua kali dari berkas yang sama (`measure/N1.json`, `measure/N1b.json`).

`within.lantai.channels` — **sepuluh saluran 0,0000**, `layout.iou` **1,0000**,
`rgbRepeat` 14 (halaman berbagi 14 nilai RGB dengan dirinya sendiri). Saluran
komposisi tak terukur di sini: `composition.js` dijalankan per artefak, dan
ekstraksi ganda memakai artefak yang sama.

**FC-4 tidak terpicu.** Ekstraktornya deterministik, jadi setiap angka bukan-nol
di halaman ini adalah selisih nyata, bukan bising alat. Tidak ada satu pun angka
di laporan ini yang perlu ditulis "tak terbedakan dari nol".

## 2. Angka utamanya

Median jarak antar pasangan. Kolom **atur** = apakah `design-rules-agent.json`
berbicara soal saluran itu.

| saluran | atur | **N(A)** n=5 | **R(A)** n=5 | **X(B)** n=3 | **H** n=3 |
|---|---|---|---|---|---|
| ground lightness | ya | **0,0098** | 0 | **0** | **0,9098** |
| ground saturation | ya | 0,0953 | 0 | 0 | 0,3478 |
| aksen hue (v2) | ya | **0,1218** | 0 | **0,0650** | **0,4508** |
| RGB persis sama `[post-hoc]` | ya | 0 (maks 1) | 4 | **1 (maks 2)** | **0 (maks 0)** |
| himpunan ukuran | ya | 0,6923 | 0 | 0,5556 | **0,5000** |
| tangga spasi | ya | 0,6921 | 0,2857 | 0,5 | 0,6552 |
| karakter/baris | ya | 3 | 3,5 | 2 | **19** |
| huruf | TIDAK | 1 | 0 | 1 | 1 |
| sentroid isi | TIDAK | **0,0799** | 0,0826 | **0,0487** | — |
| IoU isi | TIDAK | 0,2781 | 0,3339 | 0,3994 | — |
| komposisi | TIDAK | 0,2859 | 0,1355 | 0,0413 | — |

**H tidak punya markup `data-el`, jadi tiga saluran terakhir tidak dapat
dibandingkan dengan manusia sama sekali.** Semua pernyataan tata letak di bawah
adalah model-lawan-model. Ini batas yang tidak saya lihat saat menulis protokol.

## 3. Prediksi, satu per satu

**Prediksi 1 — BENAR.** Ground lima artefak N: l = 0,071 · 0,080 · 0,071 · 0,084 ·
0,084 (`perSample."N(A)"[].ground.l`). Rentangnya **0,013**, jauh di bawah pagu
0,10 yang saya tulis. Naik dari n=3 ke n=5 tidak melonggarkannya sedikit pun.

Pembandingnya: tiga situs produksi sedomain berjarak **0,9098** di saluran yang
sama (alethia l 0,09 · pachama l 1,00 · watershed l 1,00). Lima keluaran model
**93 kali lebih rapat** daripada tiga tim desain manusia yang mengerjakan domain
yang sama. **FC-1 tidak terpicu; metriknya memisahkan.**

**Prediksi 2 — gagal di alat versi 1, lulus di versi 2, dan urutan kejadiannya
harus ditulis.** v1 memberi hue aksen 30,2 · 98,5 · 74,1 · 39,1 · 36,8 → hanya
2 dari 5 di pita 60°–150°, prediksi gagal. Angka itu bertengkar dengan mata
(F58 melaporkan lime), jadi saya periksa pemilihnya dan menemukan cacat: ketiga
daftar warna punya **penyebut `areaShare` yang berbeda** (area latar / area tinta
/ area gradien), sehingga mengurutkan gabungannya membandingkan yang tak
sebanding — v1 memilih wash gradien beralpha **0,10** ketimbang lime
`rgb(156,177,102)` yang menutupi 17,4% area tinta.

v2 mensyaratkan alpha ≥ 0,5 dan mendahulukan warna cat di atas stop gradien.
Hasilnya: 77,1 · 98,5 · 74,1 · 121,0 · 90,0 — **5 dari 5** di pita hijau/lime.

**Perbaikan ini dilakukan sesudah melihat data, dan arahnya menguntungkan
hipotesis saya.** Itu wajib dicatat. Yang membelanya: alasannya visual dan
berlaku sama untuk semua kelompok, dan efeknya pada kontrol manusia praktis nol
(H 0,4455 → 0,4508). Kedua versi tetap dilaporkan di `idiom-distance.json`.

**Prediksi 3 — kalibrasi, bukan ramalan, dan besarnya melampaui dugaan.** Selain
ground, saluran measure juga terbelah: jarak median karakter/baris N **3** vs H
**19**. Sebaliknya pada **himpunan ukuran font** manusia justru **lebih rapat**
(H 0,5000 vs N 0,6923). Model berkonvergensi pada warna dan measure sambil
berantakan pada skala tipe — persis kuadran "khas tapi kacau" (F56).

**Prediksi 4 — sebagian benar, dan bagian yang salah adalah kesalahan saya.**
R rapat di semua saluran yang diatur (ground 0, aksen 0, himpunan ukuran 0) —
itu kontrol yang memang harus terjadi. Pada **sentroid isi**, R **0,0826** vs N
**0,0799**: aturan tidak merapatkan tata letak, sesuai prediksi.

Tetapi pada **komposisi** R **0,1355** vs N **0,2859** — R lebih rapat pada
saluran yang saya klasifikasikan "tidak diatur". **FC-2 terpicu di saluran itu.**
Sebabnya bukan misteri: berkas aturan memuat blok `mechanism` (flex centering,
tanpa posisi absolut), dan itu memang berbicara soal mekanisme tata letak.
**Klasifikasi saya yang salah, bukan datanya.** Angka komposisi R karenanya tidak
boleh dibaca sebagai gaya rumah yang menembus aturan.

Huruf: 4 dari 5 R jatuh ke `-apple-system`, R5 ke `ui-serif` — nol keputusan
huruf di lima-limanya, persis seperti F59 memperkirakan, karena aturannya diam.

**Prediksi 5 — BENAR, dan lebih ekstrem dari yang saya tulis.** Ketiga artefak
Pinggan memakai ground **`rgb(251, 243, 231)` — identik, sampai ke bilangan
bulatnya** (`measure/X{1,2,3}.json` → `rules.colour.bodyBg`). Bukan "≥2 dari 3
di atas l 0,5": tiga dari tiga, nilai yang sama persis, **tanpa satu baris aturan
pun**. Aksen ketiganya terracotta (jarak hue median 0,0650 ≈ 12°).

Bandingkan: kondisi R juga berjarak 0 pada ground — tetapi karena saya menuliskan
nilainya di berkas aturan. **X mencapai konvergensi yang sama tanpa artefak
aturan bersama apa pun.** Itu persis definisi generik di §1 protokol, terpenuhi.

**Prediksi 6 — BENAR, dan ini hasil terpenting eksperimen.** Jarak tata letak
X(B)-ke-N(A) **0,0564** vs jarak di dalam N(A) sendiri **0,0799**. Halaman
katering dan halaman karbon tanah **lebih mirip satu sama lain** daripada dua
halaman karbon tanah. IoU isi lintas-brief 0,3123 vs dalam-brief 0,2781 — arah
yang sama.

Warnanya bergeser sempurna mengikuti domain (l 0,08 → l 0,945; hijau → terracotta).
**Tata letaknya tidak bergeser sama sekali.**

## 4. Yang dilihat mata, yang tak terlihat satu gerbang pun

Ketiga halaman Pinggan adalah halaman yang sama: pil eyebrow ber-ikon di kiri
atas · heading 3–4 baris dengan **satu baris tengah berwarna terracotta** ·
deskripsi 3–4 baris · tombol isi terracotta ber-panah + tombol garis · garis
rambut · baris statistik 3 + 1 yang membungkus · dan di kanan, **ilustrasi piring
lingkaran SVG dengan dua kartu pil putih melayang**. Ketiganya.

Itu artefak N BUILD-02 (F58: kartu data melayang kanan atas, baris statistik kiri
bawah) yang dicat ulang untuk katering.

Lalu konvergensinya menembus ke **teks**:

- Label CTA sekunder X1 · X2 · X3: **"Lihat Menu Minggu Ini" — identik 3 dari 3**
  (`measure/X*.layout.json` → `secondary-cta.text`).
- Eyebrow X1 dan X3: **"KATERING KANTOR HARIAN"** — identik.
- Angka kredibilitas karangan **"18.400 ha"** muncul di **N4, N5, dan R4** — tiga
  agent independen, **dua kondisi berbeda**, mengarang bilangan yang sama.

Tak satu pun dari lima gerbang membaca teks halaman. Saluran kepribadian yang
paling kasatmata bagi pembaca berada sepenuhnya di luar alat ukur kami.

## 5. G4 versi terbaru pun tidak melihatnya

N4 dan N5 — dua halaman yang, dilihat berdampingan, adalah halaman yang sama
(ground `rgb(27,20,16)` identik, huruf Iowan Old Style identik, 5 ukuran identik,
frasa heading ber-gradien lime→amber identik) — mendapat **KHAS 5/5** dari
ekstraktor, termasuk sinyal "huruf bernama" yang baru dipromosikan (F62).

Sinyal kelima itu benar sebagai sinyal kekhasan **nilai**. Ia tetap buta terhadap
kekhasan **halaman**, karena semua sumbu G4 menilai satu halaman dalam isolasi.
Itu bukan cacat implementasi yang bisa ditambal; itu batas jenis pengukurannya.

## 6. Vonis kriteria gagal

- **FC-1 tidak terpicu.** N lebih rapat dari H pada ground (0,0098 vs 0,9098),
  aksen (0,1218 vs 0,4508), dan measure (3 vs 19). Metriknya hidup.
- **FC-2 TERPICU pada saluran komposisi** — dan penyebabnya klasifikasi saya yang
  keliru (blok `mechanism` memang mengatur mekanisme tata letak). Klaim
  "konvergensi menembus aturan" karenanya **hanya** disandarkan pada sentroid isi
  (R 0,0826 ≈ N 0,0799) dan huruf, bukan pada komposisi.
- **FC-3 tidak terpicu.** X(B) justru lebih rapat dari N(A), bukan setersebar H.
- **FC-4 tidak terpicu.** Lantai instrumen 0 persis.

## 7. Batas

- **Prompt N4–N5 adalah rekonstruksi**, bukan salinan BUILD-02. Datanya sebagian
  membenarkan dan sebagian membatasi hal itu: ground tetap gelap lintas batch
  (jarak lightness batch1×batch2 **0,0137**, sama dengan jarak dalam-kelompok),
  tetapi **hue-nya bergeser** (0,6364 ≈ 114°: hijau → coklat gelap), jumlah
  ukuran turun 9–12 → 5, dan hurufnya berubah dari stack sistem ke serif bernama.
  **Bacaan yang jujur: yang invarian adalah "gelap" dan tata letaknya, bukan
  "hijau".** Konvergensi sangat rapat *untuk prompt yang persis sama*, dan
  bergeser bila kalimat promptnya bergeser.
- H tidak dapat masuk tiga saluran tata letak (tak ada `data-el`). Pernyataan
  "manusia lebih beragam secara struktural" **belum diukur** dan tidak diklaim.
- Saluran `rgbRepeat` **post-hoc** — lahir dari melihat data mentah, bukan
  dipra-registrasi. Dilaporkan deskriptif.
- n=5 dan n=3, satu model, dua brief. Yang diklaim adalah pemisahan yang bersih,
  bukan uji signifikansi.
- Konvergensi teks ditemukan mata dan dikonfirmasi grep; **belum ada alat** yang
  mengukurnya. Itu langkah berikutnya, bukan hasil yang sudah ada.

## 8. Apakah aturan proyek benar-benar menjauhkan halaman dari gaya rumah?

Ini perbandingan yang tidak saya tulis di protokol dan seharusnya ada sejak awal,
karena inilah pertanyaan kapabilitasnya. Datanya sudah terkumpul; tinggal
dihitung (`between."R(A) × N(A)"`).

| saluran | dalam N(A) | dalam R(A) | **R × N** | R × H |
|---|---|---|---|---|
| ground lightness | 0,0098 | 0 | **0,8529** | 0,0667 |
| aksen hue | 0,1218 | 0 | **0,3995** | 0,7191 |
| himpunan ukuran | 0,6923 | 0 | **0,7143** | 0,8824 |
| karakter/baris | 3 | 3,5 | **16** | 4 |
| **sentroid isi** | **0,0799** | 0,0826 | **0,1042** | — |
| komposisi | 0,2859 | 0,1355 | 0,2314 | — |

Pada saluran yang diatur, aturannya bekerja telak: R berjarak **0,8529** dari
gaya rumah pada ground — halaman itu benar-benar pindah. Measure juga (16),
dan pada saluran itu R mendarat **dekat situs produksi manusia** (R × H = 4).

Pada **tata letak**, R × N = **0,1042** — sementara dua halaman N acak sudah
berjarak 0,0799 satu sama lain. Aturannya menggeser struktur **sedikit lebih
jauh daripada keacakan antar sampel**, dan sebagian dari geseran kecil itu pun
berasal dari blok `mechanism`, bukan dari sistem desainnya.

**Aturan kami membeli pigmen dan sistem tipografi. Ia belum membeli struktur.**
Dan F66 menunjukkan struktur justru tempat gaya rumah itu tinggal.

## 9. Yang berubah untuk proyek ini

Pertanyaan "apakah halaman ini generik" tidak dapat dijawab dari halaman itu
sendiri — sekarang bukan lagi pendapat, melainkan hasil yang terukur: G4 memberi
KHAS 5/5 kepada halaman kembar, dan yang membongkar kekembarannya adalah jarak
antar sampel.

Maka **gerbang kekhasan harus berubah bentuk**: bukan skor untuk satu artefak,
melainkan **jarak artefak ini terhadap n sampel model tanpa-aturan pada brief
yang sama**. Aturan proyek dinyatakan berhasil bukan ketika halamannya "khas",
melainkan ketika halamannya **jauh dari apa yang model buat sendirian** — dan
dekat pada sistem milik proyeknya.

Itu gerbang yang belum ada, dan sekarang datanya cukup untuk membangunnya.

---

## Adendum — verifikasi independen dan pembacaan ulang FC-2

*Ditambahkan oleh sesi kedua. Dokumen di atas tidak disunting.*

### A. Empat klaim mencolok, diperiksa ulang dari artefak

| klaim | sumber diperiksa | hasil |
|---|---|---|
| ground X identik `rgb(251,243,231)` di 3/3 | `measure/X{1,2,3}.json` | **cocok persis** |
| "18.400 ha" di N4, N5, R4 | grep `runs/*/index.html` | **cocok** — tiga agent, **dua kondisi berbeda** |
| N4/N5 ground `rgb(27,20,16)` + Iowan Old Style | `measure/N{4,5}.json` | **cocok**; ukuran 13·16·18·28·68 vs 13·16·19·28·66 |
| CTA sekunder identik 3/3 | `measure/X*.layout.json` | **cocok** — "Lihat Menu Minggu Ini" di ketiganya; eyebrow X1 = X3 |

Catatan alat: `grep` atas HTML **gagal** menemukan teks CTA (tersarang di anak
elemen) dan sempat terbaca sebagai bantahan. Sumber yang dikutip dokumen di atas
(`*.layout.json`) yang benar.

### B. FC-2 punya penjelasan kedua yang independen

Dokumen di atas mengatribusikan keunggulan komposisi R ke kekeliruan klasifikasi
— blok `mechanism` memang mengatur mekanisme tata letak. Itu benar. Tetapi ada
sebab kedua yang berdiri sendiri: **efek batch pada N**.

| kelompok | komposisi (median) |
|---|---|
| **R(A)** n=5 | **0,1355** |
| N(A) gabungan n=5 | 0,2859 |
| N(A) batch1 (N1–N3) | 0,1752 |
| N(A) batch2 (N4–N5) | **0,0528** |

Angka R **terletak di antara** kedua batch N. Jadi "R lebih rapat dari N" bukan
arah yang stabil — ia bergantung pada cara N dikelompokkan. Dengan N batch2, arah
selisihnya justru terbalik.

Kesimpulan gabungan: FC-2 terpicu pada perbandingan gabungan, punya **dua**
penjelasan yang cukup (klasifikasi keliru **dan** penggabungan dua sub-idiom), dan
**pada n sekecil ini tidak menyimpulkan apa pun**. Ia tidak boleh dibaca sebagai
bukti konvergensi menembus aturan, maupun sebagai bantahannya.

### C. Yang tidak tergoyang

Hasil utamanya tidak bergantung pada perkara batch maupun FC-2:

- ground lightness N **0,0098** vs H **0,9098** — melintasi kedua batch (0,071–0,084)
- aksen hijau/lime **5 dari 5** — melintasi kedua batch
- tata letak lintas-domain **0,0564** lebih dekat daripada dalam-domain **0,0799**

Yang **tidak** selamat dari efek batch, dan tidak boleh diklaim: hue latar dan
huruf sebagai bagian gaya rumah. Batch1 tidak menamai huruf sama sekali; batch2
menamai serif yang sama.

*Catatan penomoran: temuan adendum ini terdaftar sebagai **F72**. Ia sempat ditulis
sebagai F71 dan bertabrakan dengan F71 sesi paralel; diselesaikan dengan menggeser
milik sesi ini, karena nomor mereka terdaftar lebih dulu. Ini pemakaian keenam
dari aturan "ambil nomor dari registri, jangan dari yang terlihat di layar".*
