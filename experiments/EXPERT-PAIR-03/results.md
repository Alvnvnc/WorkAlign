# EXPERT-PAIR-03 — hasil

18 Agustus 2026. Praregistrasi `protocol.md` (sha sesudah Amandemen 1:
`8a7049d9849c19f4072b62f7dfc09c517270a323e430e37b6c695f5f4622c4a5`), brief
`briefs.md` (`d65155fbec84bd6e75deae277fab5bacfa0b7e089c30250898830b2677eac110`),
jurnal pembuka `halusinasi/93.md`.

## Hasil utama: LANTAI GAGAL, run tidak berdaya

Pasangan yang diulang adalah **brief G**, disajikan pada perbandingan 1 dan 3,
dengan sisi benar-benar tertukar (penyajian 1: A = E; penyajian 2: A = K —
diperiksa mesin, `decision.json` `sisi_benar_benar_tertukar: true`).

| penyajian | sisi A | sisi B | dipilih "lebih authored" | lengan yang dipilih |
|---|---|---|---|---|
| 1 (perbandingan 1) | E | K | 1B | **K** |
| 2 (perbandingan 3) | K | E | 3B | **E** |

Jawabannya **berbalik**. Aturan §4 dikunci sebelum data ada dan berbunyi: bila
penyajian kedua berbalik dari yang pertama, penilaian pada tugas ini tidak andal
dan run **dinyatakan tidak berdaya — tidak ada klaim tentang M4+M5 yang boleh
keluar darinya.**

Maka sel tafsir §6 mendarat di baris pertamanya, dan itu satu-satunya baris yang
berlaku hari ini.

### Angka primer, dicatat tetapi DILARANG ditafsirkan

Untuk keterlacakan, bukan untuk klaim: pada penyajian pertama tiap brief, pilihan
"lebih authored" jatuh pada **K 2 dan E 1** (G → K, K → K, T → E), dan sekunder
"lebih layak dikirim" **K 1, E 0, sama 2**. Angka-angka ini **tidak berdaya**
menurut aturan yang sama yang menggagalkan lantainya; menyebutnya sebagai
"M4+M5 kalah 2-1" akan menjadi persis pelanggaran yang §4 dipasang untuk
mencegah. Mereka ditulis di sini supaya tidak ada yang perlu menebak apa yang
sebenarnya terjadi.

### Apa yang lantai ini katakan tentang F258

F258 mencatat kali pertama uji lantai lulus di proyek ini, pada tugas
**dua-pilihan**, dan menyimpulkan bahwa dua-pilihan lebih kokoh daripada
peringkat yang lantainya maksimum di F254. Hari ini tugas dua-pilihan **gagal**
lantainya. Maka status yang benar sekarang: **dua-pilihan lulus lantai 1 dari 2
kali**, bukan "dua-pilihan itu kokoh". Satu keberhasilan tidak membuat sebuah
tugas andal, dan run ini yang membayar pelajaran itu.

Yang tidak dapat dipisahkan dengan rancangan ini: apakah yang bergoyang adalah
penilaiannya, atau **pasangan G-nya sendiri** yang memang nyaris seimbang
sehingga jawaban apa pun bisa muncul. Dua kemungkinan itu tidak terurai di sini
dan tidak boleh dipilih salah satunya tanpa data baru.

## Yang tetap berdiri: pengukuran mesin

Bagian ini tidak bergantung pada penilaian manusia dan karena itu selamat dari
kegagalan lantai.

### Manipulasi mendarat bersih pada keenam halaman

`manipulation-receipt.json`, diukur `cek-mekanisme.js` (salinan verbatim
`ukur()` dari `EXPERT-REF-02/uji-mekanisme.js` baris 27–77; instrumen lama tidak
disunting):

| halaman | rentang tipe | tembus tepi | M4 | M5 |
|---|---|---|---|---|
| T-K · G-K · K-K | **3,81** ketiganya | **0** ketiganya | tidak | tidak |
| T-E · G-E | 12,57 | 2 | ya | ya |
| K-E | 12,57 | 3 | ya | ya |

Rentang **3,81** pada ketiga halaman house UI adalah angka yang sama persis
dengan house UI yang diukur di F261 pada halaman yang berbeda — replikasi kecil
yang tidak diminta, dan ia menunjukkan angka itu properti idiomnya, bukan
properti satu halaman.

Copy identik antar-lengan sampai multiset kata dan aria-label pada ketiga brief
(`copy-receipt.json`), jadi yang berbeda memang hanya bentuk, skala, dan cara
bidang memotong tepi.

### Kepadatan bergerak saat skala tipe dipaksa naik

Ambang dibaca dari `TASTE-01/gate-g6-v3.json`, penjaga replikat dari
`REF-01/replicate-guard.json`. Delta replikat **0,00000** pada keenam halaman
terhadap ambang **0,04523**; lantai ekstraksi 0. Titik kerja **0,0600**.

| brief | K (house UI) | E (M4+M5) | selisih |
|---|---|---|---|
| T | 0,07747 | 0,06230 | −0,01517 |
| G | 0,07100 | 0,06450 | −0,00650 |
| K | 0,10800 | 0,08740 | −0,02060 |

Copy, angka, dan komponennya sama; yang berubah hanya skala tipe dan bidang yang
menembus tepi. Arahnya konsisten pada ketiga brief: **memaksa rentang tipe ≥ 10
menurunkan kepadatan**. Itu sejalan dengan F260 — kedelapan situs referensi yang
pernah diberikan ke proyek ini gagal titik kerja — dan memberi satu mekanisme
yang bisa diperiksa untuk kenapa: halaman yang membelanjakan ruang pada tipe
besar mengukur lebih sepi.

### Kepadatan juga bergerak karena hal yang bukan keputusan desain

Ini temuan yang tidak saya cari dan harus dilaporkan karena bentuknya
mencurigakan. Versi pertama ketiga halaman E menaruh display 132 px di dalam
kolom selebar ~450 px sehingga ia pecah dua baris. Kepadatannya:

| brief | E versi terjepit | E sesudah display dilepas ke satu baris |
|---|---|---|
| T | **0,05701 — GAGAL** titik kerja | 0,06230 lolos |
| G | **0,05745 — GAGAL** titik kerja | 0,06450 lolos |
| K | 0,07272 lolos | 0,08740 lolos |

Kata-katanya identik, komponennya identik, mekanismenya identik; yang berubah
hanya lebar ukur judul. Dua halaman **menyeberangi titik kerja 0,0600 karena
itu**. Perubahannya digerakkan oleh probe geometri yang menunjukkan display
pecah dua baris, bukan oleh angka kepadatannya — tetapi saya sudah lebih dulu
melihat kegagalan titik kerja saat memutuskan memperbaikinya, dan **urutan itu
tidak dapat saya bersihkan**. Karena itu kedua kolom dilaporkan, dan siapa pun
boleh membaca ini sebagai menambal-sampai-lolos.

Konsekuensinya untuk gerbang, terlepas dari niat saya: **jarak antara lolos dan
gagal di titik kerja 0,0600 bisa ditempuh oleh perubahan sebesar pembungkusan
baris judul** (0,0053 dan 0,0070 pada dua halaman itu). Bandingkan dengan
selisih antar-lengan di tabel sebelumnya (0,0065–0,0206): sebagian selisih
antar-lengan **seukuran** dengan goyangan tata letak dalam satu lengan. Itu
membatasi berapa besar makna yang boleh ditumpuk di atas selisih kepadatan
sekecil itu.

## Kebocoran yang saya buat, dan amandemennya

Saat membangun, saya mencetak ukuran bita kartu board dan ukuran bita ketiga
artefak lengan K ke dalam sesi. Digabung, keduanya cukup untuk menyimpulkan
pasangan mana yang diulang dan lengan mana yang mana pada perbandingan pertama —
persis yang §4 dan §8 lindungi.

Amandemen 1 ditulis di `protocol.md` **sebelum satu vonis pun ada**, dengan sha
pra-amandemen `cd999a0d…6de4bcdc` tercatat: keenam artefak disamakan menjadi
12 000 bita (`samakan-ukuran.py`, penambal komentar HTML setelah `</html>`, tidak
dirender), keenamnya divet ulang, benih diturunkan ulang dengan garam
`|amandemen-1`, dan board pertama beserta kuncinya dihapus.

Penyamaan ukuran tidak menggerakkan kepadatan sama sekali (nilai sebelum dan
sesudah identik sampai lima desimal), sebagaimana diharapkan dari komentar yang
tidak dirender.

**Batasnya, dinyatakan:** amandemen ini mengubah benih yang §4 kunci. Ia
dilakukan tanpa satu pun data hasil di tangan, tetapi ia tetap penyimpangan, dan
run apa pun yang membacanya harus memperlakukan penugasan kartu di sini sebagai
**dipilih sesudah protokol pertama ditulis**, bukan sebelum.

## Status keenam artefak

Keenam halaman lolos `vet.js` kode 0 pada berkas finalnya (sha vonis cocok,
diperiksa di `copy-receipt.json`). Ini menyatakan halaman tidak kosong, tidak
derau, tangkapannya sah, dan tidak di bawah titik kerja — **bukan** bahwa
halamannya bagus (ATURAN-HARNESS §4).

## Apa yang tidak boleh dikatakan sesudah run ini

- Bahwa M4+M5 lebih baik. Tidak diuji secara berdaya.
- Bahwa M4+M5 lebih buruk. Sama tidak diujinya.
- Bahwa house UI menang lagi. Angka 2-1 itu mati bersama lantainya.
- Bahwa F259 bergerak ke arah mana pun. Run ini sejak awal bukan ujinya (§1).

## Uji yang menyusul, dan kenapa bentuknya harus berubah

Yang gagal hari ini bukan mekanismenya melainkan **alat ukurnya**. Dua run
terakhir memakai satu penilai, satu sesi, dan satu ulangan; F254 sudah
menunjukkan lantai peringkat maksimum, dan sekarang dua-pilihan pun goyah sekali
dari dua kali. Sebelum ada gunanya membangun lengan baru, yang perlu diketahui
adalah **berapa banyak ulangan yang dibutuhkan supaya sebuah jawaban dapat
dipercaya** — misalnya tiga pasangan ulangan dalam satu sesi, atau satu sesi
diulang pada hari lain. Membangun enam halaman lagi di atas alat ukur yang belum
diketahui deraunya adalah mengulang biaya yang baru saja terbayar.
