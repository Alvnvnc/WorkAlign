# MODEL-01 — hasil

21 Agustus 2026. Praregistrasi `protocol.md` sha
`a275c6bf649d26cee7ce74d3579d78ac2042c4173f9bf3379f72f219878ffa4f`, ditulis
sebelum satu angka dihitung. Jurnal pembuka `halusinasi/100.md` sha `01425979…`.

**Tidak ada data baru, tidak ada halaman dibangun, tidak ada manusia ditanya.**
Empat belas komponen dibaca dari `decision.json` ronde aslinya dan diverifikasi
terhadap isinya (`assert`), sha256 tiap berkas sumber tercatat di `hasil.json`.

Kelemahan urutan yang sudah dinyatakan di §1 tetap berlaku: **saya sudah melihat
hampir seluruh vonis ini sebelum memilih modelnya.**

## 1. Angka yang seragam — dan kali ini ia memang bendera merah

| k (jumlah lengan) | komponen | rentang θ pada τ = 1,0 |
|---|---|---|
| 3 | EXPERT-PAIR-02 B1 · B2 · B3, dua pertanyaan — **6 komponen** | **1,182 · seluruhnya** |
| 4 | THEME-TYPE-01 · THEME-TYPE-02 · TYPE-COLOR-02, dua pertanyaan — **6 komponen** | **1,592 · seluruhnya** |
| 5 | PADAT-01, dua pertanyaan — **2 komponen** | **1,940 · keduanya** |

Ronde berbeda, specimen berbeda, brief berbeda, pertanyaan berbeda — **angkanya
identik sampai desimal terakhir**. Konvensi keterlacakan proyek ini menyebut
angka seragam lintas kondisi sebagai bendera merah, dan di sini benderanya benar:

> **Satu peringkat lengkap tanpa ulangan hanya membawa URUTAN dan k. Ia tidak
> membawa besaran sama sekali.**

Besarannya datang dari prior, bukan dari data. Pada k = 3: τ 0,5 → 0,422 · τ 1,0
→ 1,182 · τ 2,0 → 2,451 — hampir linear terhadap τ. Tanpa prior, MLE-nya
**menyimpang ke tak-hingga** (pemisahan sempurna). Itu dilaporkan sebagai hasil,
bukan ditambal.

Konsekuensinya keras untuk seluruh riwayat kita: **tiga belas dari empat belas
komponen dalam korpus ini tidak dapat memberi jarak antar-lengan, hanya urutan.**

## 2. Jangkar derau PADAT-01 — dan ia memakan seluruh skala

Dua kartu di PADAT-01 adalah **berkas identik byte** (`blind-key.json`: A4
salinan 1 dan 2, muncul sebagai S05 dan S02). Dipasang model:

> **θ(S02) − θ(S05) = +1,9400 ± 1,0525**, sementara **rentang seluruh komponen =
> 1,9400**.

Jadi jarak antara dua berkas yang **secara konstruksi tidak berbeda** menghabiskan
**100 % rentang skala** — dan besarnya ~1,8 galat baku, yaitu hampir "signifikan".
Model yang diberi data ini akan melaporkan selisih hampir nyata antara dua berkas
yang sama persis.

Sel §6 yang dikunci sebelum angka ada menyala:

> jangkar ≥ rentang komponennya → **tidak satu pun selisih di ronde itu bertahan**;
> seluruh pembacaan lama atas PADAT-01 turun menjadi deskriptif, **termasuk
> pembacaan saya**.

Ini memperkuat F254 dengan satuan: yang dulu dinyatakan "lantai maksimum" kini
punya angka pada skala yang sama dengan yang dipakai membandingkan lengan.

## 3. Plafon atenuasi — batas atas untuk hakim apa pun

| pasangan | modus | p | CI 95% Wilson | **plafon hakim** |
|---|---|---:|---|---:|
| J (jauh) | `B2-K` | 7/9 = **0,7778** | [0,4526 · 0,9368] | **0,7778** |
| D (dekat) | `G-K` | 6/9 = **0,6667** | [0,3542 · 0,8794] | **0,6667** |

Kalau manusia menjawab arah stabil dengan peluang p per penyajian, **hakim
sempurna pun hanya cocok sebesar p**. Maka:

- bar hakim **tidak boleh** dipasang di atas 0,78 pada pasangan sekelas J;
- **skor hakim di atas plafon adalah bendera merah, bukan prestasi** — ia sedang
  mencocoki derau penilai, bukan menemukan preferensinya.

Bar 0,72 yang saya usulkan dua giliran lalu ternyata duduk tepat di bawah plafon
J. Sekarang ia **diturunkan dari teori**, bukan ditebak.

## 4. Ramalan reproduksibilitas — model koin berbias tidak tertolak

| pasangan | p | ramalan `p²+(1−p)²` | teramati | selisih |
|---|---:|---:|---:|---:|
| J | 0,7778 | 0,6543 | 22/36 = 0,6111 | **−0,0432** |
| D | 0,6667 | 0,5556 | 18/36 = 0,5000 | **−0,0556** |

Keduanya meleset ke arah yang **memang diharapkan** — p ditaksir dari data yang
sama, jadi kecocokan teramati bias turun menurut konstruksi. Sel §6 menyala:

> **model koin berbias per-pasangan cukup**; cerita efek-sesi F263 tidak
> dibutuhkan untuk menjelaskan data ini.

**Dan batasnya wajib ikut, sesuai F196:** ini **bukan** bukti bahwa efek sesi
tidak ada. Dispersi antar-sesi ditaksir dari **tiga** titik; dayanya nol.
F263 dan F265 tetap berdiri. Yang berubah hanya ini: ada hipotesis tandingan
yang menjelaskan data sama baiknya dengan satu parameter lebih sedikit, dan kalau
ia benar, obatnya bukan lebih banyak **hari**, melainkan lebih banyak
**penyajian, penilai, atau jarak antar-lengan**.

## 5. Berapa penyajian yang sebenarnya dibutuhkan

Peluang modus menunjuk arah yang benar:

| p | N=3 | N=5 | N=7 | N=9 | N=15 | N=21 | **N agar CI Wilson > 0,5** |
|---|---:|---:|---:|---:|---:|---:|---:|
| 0,60 | 0,648 | 0,683 | 0,710 | 0,733 | 0,787 | 0,826 | **100** |
| 0,70 | 0,784 | 0,837 | 0,874 | 0,901 | 0,950 | 0,974 | **24** |
| **0,78** | 0,876 | 0,926 | 0,954 | 0,971 | 0,992 | 0,998 | **14** |
| 0,90 | 0,972 | 0,991 | 0,997 | 0,999 | 1,000 | 1,000 | **8** |

**Satu goyangan yang wajib saya akui.** Versi pertama mencari N pertama yang
melewati ambang dan memberi **11** pada p = 0,78. Karena pembulatan membuat
kriteria itu tidak monoton, saya perketat menjadi "harus bertahan pada N, N+1,
N+2" → **14**. Perubahan itu saya lakukan **sesudah melihat angka 11**. Sel §6
dikunci pada "N > 12", jadi ia **menyala pada konvensi ketat (14) dan tidak
menyala pada konvensi longgar (11)**. Kesimpulan isinya tidak berubah pada
konvensi mana pun: **6 penyajian per pasangan berada di bawah keduanya.**

Maka dinyatakan sekarang, sebelum vonisnya masuk: **rancangan KONSEP-01 (6
penyajian per pasangan) tidak dapat menghasilkan klaim berbasis selang.** Ia
memang tidak dirancang untuk itu — aturan F265 berbasis modus — tetapi biayanya
kini diketahui: menaikkannya menjadi klaim berbasis selang menuntut **14
penyajian per pasangan** pada p terbaik yang kita punya, yaitu ~42 perbandingan
untuk tiga pasangan.

## 6. Bias posisi

Kartu identik LANTAI, tiga sesi digabung: sisi **A 6 · B 6 dari 12**, p dua-sisi
**1,0**. Tidak ada bukti bias posisi, dan itu **bukan** bukti ketiadaannya.
PADAT-01 menyumbang bukti berbeda jenis: dua salinan identik mendarat di
peringkat 1 dan 5 dari 5 — jarak maksimum.

## 7. Karakteristik operasi aturan vonis yang benar-benar kita pakai

Aturan F265: modus 3 penyajian pada **dua** sesi harus sama, kalau tidak **SERI**.

| p | P(modus-3 benar) | P(dua sesi sepakat) | P(sepakat **dan** benar) | **P(benar bila ada arah)** |
|---|---:|---:|---:|---:|
| 0,600 | 0,648 | 0,544 | 0,420 | **0,772** |
| 0,667 | 0,741 | 0,616 | 0,549 | **0,891** |
| 0,700 | 0,784 | 0,661 | 0,615 | **0,929** |
| **0,778** | 0,874 | 0,780 | 0,764 | **0,980** |
| 0,900 | 0,972 | 0,946 | 0,945 | **0,999** |

Ini pembelaan terbaik yang pernah aturan itu dapat: **ia konservatif.** Pada
p = 0,778 ia hanya memberi arah **78 %** dari waktu, tetapi ketika memberi arah,
arah itu benar **98 %**. Biayanya bukan salah arah melainkan **sering menolak
memutuskan** — dan untuk proyek yang sudah tiga kali membangun di atas klaim
lemah, itu biaya yang tepat.

Untuk KONSEP-01: bila selisih sebenarnya antar-lengan ada di wilayah p ≈ 0,6–0,7,
peluang mendapat **SERI** pada sebuah pasangan sekitar **34–46 %**. Seri sudah
dinyatakan hasil yang sah di `KONSEP-01/protocol.md` §9 sebelum satu halaman ada;
sekarang angkanya diketahui juga.

## 8. Yang ronde ini TIDAK bisa lakukan

- **Tidak ada peringkat global.** Graf perbandingan terputus per brief; θ hanya
  teridentifikasi di dalam komponen.
- **Tidak ada uji intransitivitas.** Seluruh data berperingkat transitif menurut
  konstruksi. Segitiga sejati pertama proyek ini adalah K–P–E di KONSEP-01, dan
  vonisnya belum ada.
- **Satu penilai di seluruh korpus.** Tidak ada reliabilitas antar-penilai yang
  bisa dihitung, berapa pun modelnya.
- **Tidak ada klaim tentang lengan mana yang lebih baik.** §7 melarangnya.

## Berkas

`protocol.md` sha `a275c6bf…` · `model.py` · `hasil.json` (memuat sha256 tiap
berkas sumber, θ pada tiga nilai τ, kovarians, dan seluruh tabel).
