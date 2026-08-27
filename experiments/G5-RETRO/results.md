# G5-RETRO — sebaran dalam-batch RD/RE/RF, diukur surut

**Tanggal:** 7 Agustus 2026 · **Alat:** `tools/visual-distance.js` (tidak diubah)
**Artefak angka:** `G5-RETRO/{samples.json, visual-distance.json}`
**Pemakaian pertama G5** sebagai gerbang (`LOOP-PROTOCOL.md` §G5, ditulis hari ini)

---

## 0. Kenapa surut

Protokol yang baru ditulis menyatakan ketegangan G5×G6 "belum diuji dan tidak
boleh diasumsikan ke arah mana pun". Ternyata ia bisa dijawab tanpa menjalankan
satu agent pun: tiga batch berurutan sudah ada, `render.png` ketiganya ada,
tangkapan H hero-only ada, dan **angka G6-nya sudah diketahui**.

| batch | density median | apa yang berubah dari batch sebelumnya |
|---|---|---|
| RD (DETAIL-02) | 0,0916 | blok `detail` masuk (F110) |
| RE (DETAIL-03) | **0,1106** | bentuk `mechanism` ditulis ulang + tangga tipe diperpanjang (F118, F119) |
| RF (DETAIL-04) | 0,0833 | label mikro wajib berdiri di atas pelat (F133) |

Sebaran dalam-batch belum pernah diukur untuk ketiganya.

## 1. Kontrol pertama: tangkapan yang dipakai ulang harus mereproduksi VIS-01

Tangkapan H dan N dipakai ulang apa adanya dari VIS-01, tidak diambil ulang. Jadi
`dalam-H` dan `dalam-N` **wajib** keluar sama persis dengan angka yang sudah
diterbitkan, atau ada yang salah di manifest.

| | neural | ink | tone | chroma | edge |
|---|---|---|---|---|---|
| dalam-H (VIS-01) | 0,6747 | 0,6807 | 0,7814 | 0,9711 | 0,1709 |
| dalam-H (di sini) | **0,67475** | **0,68068** | **0,78140** | **0,97107** | **0,17087** |
| dalam-N (VIS-01) | 0,1775 | 0,0258 | 0,0811 | 0,8858 | 0,0589 |
| dalam-N (di sini) | **0,17746** | **0,02583** | **0,08112** | **0,88581** | **0,05888** |

Lulus. Lantai ekstraksi nol persis di lima saluran; lantai tangkapan (`Hx2` vs
`H`) 0,6775 vs 0,6747 pada neural — replikat tangkapan alethia satu-satunya yang
bukan nol, seperti di VIS-01.

## 2. Sebaran dalam-batch, dan jaraknya ke pita sasaran

Median antar pasangan, hero-only. Persentase = terhadap pita `dalam-H`.

| | neural | ink | tone | chroma | edge | edgeVis |
|---|---|---|---|---|---|---|
| **dalam-H (sasaran)** | **0,6747** | **0,6807** | **0,7814** | 0,9711 | **0,1709** | **0,2252** |
| dalam-N (tanpa aturan) | 0,1775 · 26% | 0,0258 · **4%** | 0,0811 · 10% | 0,8858 · 91% | 0,0589 · 34% | 0,0512 · 23% |
| dalam-RD | 0,1553 · 23% | 0,2158 · **32%** | 0,3148 · 40% | 0,2541 · 26% | 0,0876 · **51%** | 0,0635 · 28% |
| dalam-RE | 0,2047 · 30% | 0,1586 · 23% | 0,3801 · **49%** | 0,2781 · 29% | 0,0748 · 44% | 0,0671 · 30% |
| dalam-RF | 0,1948 · 29% | 0,0718 · 11% | 0,2110 · 27% | 0,2911 · 30% | 0,0748 · 44% | 0,0595 · 26% |

**Tidak satu batch pun lulus G5.** Terbaik 51% dari pita (edge, RD); sebagian
besar 23–49%. Gerbangnya punya gigi dan belum pernah dilewati — sesuai keadaan
yang dinyatakan saat menulisnya.

## 3. Hasil yang paling bersih: aturan meremas justru di tempat ia bicara

Bandingkan kolom demi kolom terhadap N (brief yang sama, Rimbun, tanpa aturan):

| saluran | apa yang diukur | berkas aturan menyebutnya? | N → RD/RE/RF |
|---|---|---|---|
| **chroma** | palet yang benar-benar terlihat | **ya, eksplisit** (`colour.ground/ink/accent`) | **0,886 → 0,254–0,291** — runtuh ke ⅓ |
| ink | sebaran terang spasial | tidak | 0,026 → **0,072–0,216** — naik hingga 8× |
| tone | distribusi terang global | tidak | 0,081 → 0,211–0,380 — naik hingga 4,7× |
| edge | kepadatan detail dan letaknya | tidak langsung | 0,059 → 0,075–0,088 |
| neural | rupa global | — | 0,178 → 0,155–0,205 |

Satu-satunya saluran yang **runtuh** adalah satu-satunya saluran yang berkas
aturan tetapkan nilainya. Saluran yang tidak disebut aturan justru **naik**.

Ini bukan penemuan baru melainkan **replikasi prediksi yang sudah dipraregistrasi**:
BUILD-03 §2 mendefinisikan kelompok R sebagai *"kontrol konvergensi-paksa:
jawabannya diketahui — harus rapat pada saluran yang diatur"*. Yang baru adalah ia
bereplikasi pada tiga generasi aturan berikutnya, dan bahwa **efek sebaliknya
terlihat di saluran yang tidak diatur**.

Konsekuensi langsung untuk G5, dan ia mengubah satu klausul protokol: `chroma`
dikeluarkan bukan hanya karena jenuh pada N (rasio 1,1×), melainkan karena pada
batch beraturan ia adalah **kanal yang nilainya dipasok** — persis kelas yang
klausul asimetri F58 larang dihitung sebagai bukti.

## 4. Ketegangan G5 × G6: tidak terlihat, dan kalau ada arah ia SEARAH

| langkah | density | neural | ink | tone | edge | edgeVis |
|---|---|---|---|---|---|---|
| RD → RE | **+0,019** | +7pp | −9pp | +9pp | −7pp | +2pp |
| RE → RF | **−0,027** | −1pp | **−12pp** | **−22pp** | 0 | −4pp |

- **RD → RE:** density naik, sebaran campur — dua saluran naik, dua turun, netto
  ~nol. Tidak ada tanda tarik-menarik.
- **RE → RF:** density **turun** dan sebaran **turun di seluruh saluran**.
  Keduanya jatuh bersama.

Dugaan yang saya tulis kemarin — bahwa aturan berbentuk tuntutan menaikkan
density dengan mengorbankan sebaran — **tidak didukung**. Langkah yang paling
jelas bergerak (RE→RF) menunjukkan keduanya jatuh bersamaan: perubahan RF
(label mikro wajib di atas pelat) membayar **dua-duanya sekaligus**, bukan
menukar satu dengan yang lain.

Itu memperluas F135 alih-alih membantahnya: kegagalan berpindah, dan kali ini ia
berpindah ke dua tempat sekaligus.

**Batas yang mengikat kesimpulan ini:** n=3 batch, dan **setiap langkah mengubah
lebih dari satu variabel**. Ini pengamatan pertama, bukan uji terkontrol. F84
mencatat apa yang terjadi bila atribusi ditarik dari seri yang tidak bereplikasi;
tidak ada atribusi yang ditarik di sini. Yang bisa dikatakan hanya: **arah yang
diduga tidak muncul, dan arah sebaliknya muncul sekali.**

## 5. Jarak ke klaster manusia — dilaporkan, bukan dijadikan sasaran

| | neural | ink | tone | edge |
|---|---|---|---|---|
| N × H | 0,6430 | 0,7071 | 0,8554 | 0,1357 |
| RD × H | 0,6173 | **0,3236** | 0,8913 | 0,1661 |
| RE × H | 0,6098 | 0,3548 | 0,8647 | 0,1595 |
| RF × H | 0,5995 | **0,3197** | 0,8568 | 0,1608 |

Pada `ink` batch beraturan **jauh lebih dekat** ke situs manusia daripada N
(0,707 → 0,32); pada `edge` sedikit lebih jauh (0,136 → 0,16). VIS-01 melaporkan
"bila ada arah, ia menjauh" pada generasi aturan sebelumnya; pada generasi
RD/RE/RF arahnya **campur, dan pada satu saluran jelas mendekat**.

Angka ini **tidak dijadikan sasaran** dan tidak masuk vonis G5. Menyamai situs
referensi bukan tujuan proyek; jarak 0,16 pada `edge` sementara situs manusia
sendiri berjarak 0,1709 satu sama lain juga tidak bermakna "buruk".

## 6. Vonis

- **G5: GAGAL untuk RD, RE, dan RF.** Tidak ada batch yang mencapai pita
  `dalam-H` pada satu saluran pun. Terbaik 51%.
- **G6: GAGAL untuk ketiganya.** Terbaik RE 0,1106 lawan ambang 0,1191.
- **G5 × G6: tidak terbukti tarik-menarik.** Wajib tetap dijalankan bersama —
  justru karena satu langkah ternyata bisa menjatuhkan keduanya sekaligus, dan
  itu hanya terlihat kalau keduanya diukur di batch yang sama.
- **Komposisi: tanpa gerbang**, dinilai mata, dinyatakan di sini sesuai
  kewajiban protokol.

## 7. Batas

- n=3 batch, masing-masing n=5 artefak; tiap langkah antar-batch mengubah lebih
  dari satu variabel.
- Kelompok N berasal dari BUILD-02/BUILD-03 (brief Rimbun, tanpa aturan) dan
  bukan dijalankan berdampingan dengan RD/RE/RF; perbandingan N lawan RD/RE/RF
  karena itu lintas-sesi, bukan kontrol berpasangan.
- Tangkapan H dipakai ulang dari VIS-01 (kontrol §1 lulus), jadi lantai
  tangkapannya juga lantai lama.
- Vonis pada median batch, bukan pasangan tunggal, sesuai syarat G5.
