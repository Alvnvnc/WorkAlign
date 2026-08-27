# VAR-01 — dekomposisi ragam, dan koreksi terhadap F191/F194

**Tanggal:** 7 Agustus 2026 · **Invokasi agent: NOL** · seluruhnya dari data yang sudah ada
**Sasaran:** (1) apakah ayunan antar-batch nyata atau derau sampling; (2) apakah penyesuaian kovariat bisa mengangkat presisi.

---

## 1. KOREKSI — ayunan itu bukan sifat batch, ia sifat n=5

F191 dan F194 menyimpulkan bahwa vonis gerbang adalah **sifat batch**. Dekomposisi
ragam menunjukkan itu **salah untuk lengan dipaku**.

| | sd dalam-batch (gabungan) | SE median-dari-5 kalau i.i.d. | sd antar-batch **teramati** | rasio |
|---|---|---|---|---|
| **lengan dipaku** (v3 identik, 5 batch) | 0,0205 | 0,0115 | **0,0123** | **1,07×** |
| **lengan tuntutan** (3 batch) | 0,0250 | 0,0140 | **0,0581** | **4,14×** |

Lengan dipaku persis sebesar yang diprediksi derau sampling murni. **Tidak ada
efek batch di sana.** Ayunan gerbang 4/5 → 0/5 adalah semata-mata yang dilakukan
median-dari-5 ketika sd artefaknya 0,0205.

### Apa yang berubah dan apa yang tidak

| | status |
|---|---|
| **F191, F194** — "vonis gerbang adalah sifat **batch**" | **DIKOREKSI**: sifat **n=5**. Peringatan praktisnya (klaim gerbang satu-batch tak boleh dipercaya) **tetap berdiri dan menguat** |
| **F164, F177** — asimetri sebaran, lengan tuntutan berayun jauh lebih besar | **BERDIRI** — keduanya memang tentang lengan tuntutan, dan 4,14× di sana nyata |

Kenapa koreksi ini penting secara operasional: kalau sebabnya efek batch, obatnya
**lebih banyak batch**; kalau derau sampling, obatnya **n lebih besar**. Dua
belanja yang berbeda.

**Kehati-hatian yang harus dibaca bersama angkanya:** sd antar-batch ditaksir dari
5 titik (dipaku) dan 3 titik (tuntutan), jadi rasio itu sendiri berderau sekitar
±30%. Pernyataan yang sah adalah *"konsisten dengan derau sampling"*, **bukan**
*"terbukti tak ada efek batch"*.

## 2. Kenapa seluruh hasil nol hari ini memang dijamin desainnya

Dengan σ = 0,0205, efek terkecil yang bisa dideteksi (dua lengan, daya 80%, α 0,05):

| n per lengan | MDE (nilai-t) | hampiran normal | agent per percobaan |
|---|---|---|---|
| **5** | **0,0414** | 0,0363 | 10 |
| 10 | 0,0272 | 0,0257 | 20 |
| 16 | 0,0210 | 0,0203 | 32 |
| 25 | 0,0166 | 0,0162 | 50 |

> **Koreksi terhadap versi pertama bagian ini.** Saya semula menulis 0,0363 untuk
> n=5, memakai hampiran normal (z=1,96 + 0,84). Pada n kecil itu **terlalu
> optimis**: nilai-t yang benar (df=8) memberi **0,0414**. Selisihnya 14%, dan
> arahnya salah — hampiran normal membuat batch terlihat lebih bertenaga daripada
> yang sebenarnya. Kolom keduanya disimpan supaya angka lama dapat ditelusuri.
> `tools/report-stats.py` memakai nilai-t.

Efek yang sebenarnya dikejar:

| kontras | besar | terdeteksi di n=5? |
|---|---|---|
| BR − FR berpasangan | 0,0042 | **tidak** |
| BT − FT berpasangan | 0,0087 | **tidak** |
| HN − HC (harness) | 0,0196 | **tidak** |
| CW − CC (`why`) | 0,0247 | **tidak** |
| F157 yang diklaim | 0,1049 | ya |

**Kami mengukur efek 0,02 dengan penggaris 0,036.** Nol-nol hari ini dijamin oleh
desainnya, bukan oleh alamnya — dan satu-satunya efek yang pernah lolos ambang
(F157) kemudian tidak bereplikasi, persis yang diharapkan dari satu tangkapan
beruntung di ujung distribusi.

## 3. Median membuang 20% presisi, dan sekali membalikkan tanda

SE rata-rata-dari-5 = 0,0092; SE median-dari-5 = 0,0115. Median membuang **20%**.

Dan itu bukan cuma soal lebar selang. Kontras berpasangan UNPIN-03 dihitung dua cara:

| | BT − FT |
|---|---|
| berbasis **median** (yang terbit) | **−0,0087** |
| berbasis **rata-rata** | **+0,0010** |

**Tandanya terbalik.** Keduanya jauh di dalam derau, jadi tak satu pun berarti —
tetapi itu memperlihatkan bahwa statistik yang dipakai sendiri menyumbang
ketidakstabilan. Rekomendasi: **rata-rata sebagai statistik utama, median
dilaporkan berdampingan**, dan kontras selalu dengan selang kepercayaannya.

## 4. Penyesuaian kovariat — DIUJI, dan GAGAL uji validitas

Enam ukuran yang sudah terkumpul per artefak diuji sebagai kovariat pada **60
artefak dari 12 kondisi**.

| kovariat | r dalam-kondisi | sd sisa | turun | ketidakseimbangan |
|---|---|---|---|---|
| (tanpa) | — | 0,0222 | — | — |
| **top8share** | **−0,721** | **0,0153** | **30,8%** | 0,74 |
| deadCells | −0,363 | 0,0187 | 15,7% | 0,57 |
| coverage | +0,360 | 0,0189 | 14,8% | 0,74 |
| gini | −0,523 | 0,0191 | 14,1% | 0,71 |
| persistence | −0,348 | 0,0194 | 12,8% | 0,63 |
| clusters | −0,023 | 0,0237 | **−6,8%** | 0,69 |

`top8share` terlihat menjanjikan: sd sisa turun 30,8%, yang setara **n=5 jadi
n=10,5** — lima agent gratis per lengan.

**Lalu diuji pada kontras yang jawabannya sudah diketahui, dan jatuh.**

| kontras | mentah | disesuaikan | pergeseran | vonis |
|---|---|---|---|---|
| UNPIN-02 berpasangan | −0,0011 | −0,0030 | 0,0020 | aman |
| UNPIN-03 berpasangan | +0,0010 | +0,0080 | 0,0070 | **membiaskan** |
| WHY-01 (`why`) | +0,0152 | +0,0027 | 0,0125 | **membiaskan — 82% efek hilang** |
| HARN-01 (harness) | +0,0254 | +0,0081 | 0,0173 | **membiaskan — 68% efek hilang** |

Sebabnya sudah terlihat di kolom ketidakseimbangan: **`top8share` bukan variabel
pra-perlakuan.** Ia diukur dari halaman yang sama, dan ia ikut bergerak ketika
kondisinya berubah. Menyesuaikannya berarti membuang sebagian **sinyal**, bukan
sekadar derau. Penurunan sd 30,8% itu **semu untuk tujuan yang kami inginkan**.

Dan itu berlaku untuk keenamnya: semuanya turunan dari masker gradien yang sama
dengan density, jadi semuanya pasca-perlakuan. **Tidak ada kovariat pra-perlakuan
di korpus ini**, karena satu-satunya masukan pra-perlakuan adalah prompt — yang
identik di dalam satu lengan.

### Yang tetap berguna dari analisis ini

- **`top8share` sebagai deskripsi berpasangan, bukan penyesuaian.** r = −0,72
  berarti density dan konsentrasi detail adalah dua sisi dari satu hal: kondisi
  yang menaikkan density dengan **menyebar** detail berbeda dari yang menaikkannya
  dengan **menambah** detail terkonsentrasi. Itu nilai deskriptif yang nyata, dan
  ia dilaporkan berdampingan — bukan dijadikan koreksi.
- **`clusters` tidak memprediksi apa pun** (r −0,02, sd sisa malah naik). Ia bisa
  dikeluarkan dari pelaporan rutin.

## 5. Kesimpulan operasional

1. **Presisi gratis tidak ada di sini.** Satu-satunya jalan menaikkan daya adalah
   **n lebih besar**, bukan kovariat.
2. **Ganti median → rata-rata** (+20% presisi, nol biaya) dan laporkan selang.
3. **Pensiunkan "x dari 5"** sebagai statistik pembanding; simpan gerbang untuk
   menilai satu artefak.
4. **Laporkan MDE bersama setiap hasil nol.**
5. n=16 per lengan (MDE 0,020) adalah titik masuk yang wajar; 32 agent per
   percobaan, kira-kira anggaran satu hari kerja hari ini yang selama ini terpecah
   ke empat pertanyaan berdaya rendah.

## 6. Batas

- Dekomposisi ragam memakai 5 batch (dipaku) dan 3 batch (tuntutan); rasionya
  berderau ±30%.
- Perhitungan MDE mengasumsikan sebaran mendekati normal dan lengan berukuran
  sama; ia taksiran kasar, bukan uji daya formal.
- Uji bias kovariat memakai 4 kontras yang efeknya sendiri di bawah ambang
  deteksi — pergeseran yang terukur karena itu tidak boleh dibaca sebagai taksiran
  bias yang presisi, hanya sebagai bukti **arah dan besaran kasar** bahwa
  penyesuaian menyentuh sinyal.

---

## 7. Standar barunya dikerjakan, bukan cuma diusulkan

`tools/report-stats.py` (baru) + `LOOP-PROTOCOL.md` **§5a** (tujuh butir wajib).
Aturannya dijalankan alat, bukan diingat.

### 7a. Seluruh kondisi, standar baru

| grup | n | rata-rata | CI 95% | sd | median |
|---|---|---|---|---|---|
| N | 5 | 0,0754 | [0,0657, 0,0850] | 0,0077 | 0,0761 |
| HC | 5 | 0,0691 | [0,0637, 0,0745] | 0,0044 | 0,0688 |
| CC | 5 | 0,0843 | [0,0543, 0,1142] | 0,0241 | 0,0758 |
| RF | 5 | 0,0869 | [0,0642, 0,1097] | 0,0183 | 0,0833 |
| FT | 5 | 0,0872 | [0,0781, 0,0962] | 0,0073 | 0,0893 |
| BT | 5 | 0,0881 | [0,0654, 0,1109] | 0,0183 | 0,0806 |
| HN | 5 | 0,0945 | [0,0730, 0,1159] | 0,0172 | 0,0883 |
| BR | 5 | 0,0991 | [0,0669, 0,1312] | 0,0259 | 0,0964 |
| CW | 5 | 0,0995 | [0,0621, 0,1368] | 0,0301 | 0,0876 |
| FR | 5 | 0,1002 | [0,0590, 0,1413] | 0,0332 | 0,1006 |
| A | 5 | 0,1472 | [0,1149, 0,1795] | 0,0260 | 0,1362 |
| B | 5 | 0,1713 | [0,1347, 0,2080] | 0,0295 | 0,1882 |

**Sepuluh dari dua belas selangnya saling tumpang tindih.** Itu gambar yang benar
dari delapan hari kerja, dan ia tidak pernah terlihat selama pelaporannya berupa
median telanjang.

### 7b. Kontras yang sudah terbit, dihitung ulang

| kontras | selisih | CI 95% | MDE | vonis |
|---|---|---|---|---|
| **B − RF** | **+0,0844** | [+0,0486, +0,1203] | 0,0497 | **BEDA NYATA** |
| **A − RF** | **+0,0603** | [+0,0275, +0,0931] | 0,0455 | **BEDA NYATA** |
| BR − FR | −0,0011 | [−0,0445, +0,0423] | 0,0601 | di bawah ambang |
| BT − FT | +0,0010 | [−0,0194, +0,0213] | 0,0282 | di bawah ambang |
| CW − CC | +0,0152 | [−0,0246, +0,0550] | 0,0551 | di bawah ambang |
| **HN − HC** | **+0,0254** | [+0,0070, +0,0437] | 0,0254 | **BEDA NYATA** — lihat §7d |

### 7c. Koreksi penting terhadap diagnosis saya sendiri di §2

**B − RF dan A − RF keduanya BEDA NYATA.** Jadi kegagalan F157 **bukan soal daya**
seperti yang §2 sarankan — efeknya memang nyata sebagai kontras. Yang salah
**confounding**: ia lintas-sesi, dan lenyap begitu diuji berpasangan (BR−FR,
BT−FT dua-duanya nol).

Itu memperhalus F196: hasil nol pada **UNPIN-02/03, WHY-01, HARN-01** memang
dijamin desainnya (efek 0,004–0,025 lawan MDE 0,028–0,060). Tetapi UNPIN-01
punya cukup daya; yang menjatuhkannya kontrol yang hilang.

### 7d. Satu efek yang saya buang, dan kenapa ia tetap tidak boleh diklaim

**HN − HC = +0,0254, CI [+0,0070, +0,0437]** — selang mengecualikan nol, dan
perbandingannya **berpasangan dalam satu batch** sehingga efek batch tercoret.
Di `HARN-01/results.md` §6 saya menulis "tidak diatribusikan, ada di dalam ayunan
batch". Itu penilaian mata, dan ia tidak diuji.

**Tetap tidak boleh jadi temuan:**
1. density adalah ukuran **sekunder** di HARN-01, tidak dipraregistrasi berarah;
2. vonisnya bertumpu pada sd gabungan **0,0128** — jauh di bawah taksiran
   proyek-luas **0,0205**, dan taksiran sd dari n=5 berderau lebar. Dengan σ
   proyek-luas, MDE jadi 0,0414 dan efek 0,0254 kembali **di bawah ambang**;
3. multiplisitas tak terkendali.

**Status: kandidat replikasi terpraregistrasi (F200), bukan temuan.** Aturan itu
kini `LOOP-PROTOCOL.md` §5a butir 6.

Standar barunya bekerja dua arah pada penerapan pertamanya: ia menemukan yang
terlewat, **dan** menahan klaim yang belum layak.
