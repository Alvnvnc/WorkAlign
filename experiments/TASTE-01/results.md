# TASTE-01 — hasil

**Dijalankan:** 7 Agustus 2026 · praregistrasi `protocol.md` dikunci sebelum satu
situs kutub-negatif pun ditangkap · nol invokasi agent

---

## 1. Yang benar-benar ditangkap

| | kutub positif (H) | kutub negatif (T) |
|---|---|---|
| apa | situs produksi bespoke, iklim/karbon | demo templat pasar Framer |
| n | 13 | 20 |
| bingkai sampel | pengetahuan domain (batas §7 CORPUS-H01) | mekanis: irisan kategori `saas ∩ startup`, 60 templat, 20 diambil menurut `sha256` |
| instrumen | `shot.js … nocmp,nobadge,hero2` | sama persis |
| replikat | 2 | 2 |

Semua 66 tangkapan lolos saringan halaman-galat (`tools/error-screen.py`).
Deteksi chrome **stabil di kedua replikat** untuk ketiga puluh tiga situs.
Lantai ekstraksi kedua alat ukur: **nol persis**.

Lantai tangkapan (maksimum antar situs — operatif, bukan median, VIS-01/F90):

| | density | persistence |
|---|---|---|
| H | 0,01178 | 0,01240 |
| T | 0,00182 | 0,02700 |

## 2. Gerbang dihitung ulang — dan hampir tak bergerak

Aturan yang sama (`compute-gate.py`) atas korpus positif yang ditangkap ulang
dengan instrumen v2:

| | v1 (tangkapan lama) | v2 (tangkapan baru) |
|---|---|---|
| lantai `density ≥ Q1(H)` | 0,0759 | **0,0758** |
| langit `density ≤ Q3(H)` | 0,1815 | 0,1800 |
| penjaga `persistence ≥ min(H)` | 0,1497 | **0,1484** |

Selisihnya 0,0001 pada lantai. Itu **pemeriksaan yang lulus**: perbaikan deteksi
chrome (F205) dan penyembunyian lencana (F206) tidak menggeser kutub positif —
keduanya memang menyasar hal yang hanya ada di kutub negatif.

## 3. Vonis primer

**9 dari 20 templat lolos gerbang = 45,0% · CI 95% Wilson [25,8%, 65,8%]**

Sel tafsir terpraregistrasi §7 yang kena: **31–59% → "gerbang menyaring
sebagian"**.

**Tetapi selangnya tidak mengecualikan tetangganya.** [25,8%, 65,8%] menyentuh
sel "≤30% gerbang menolak generik" **dan** sel "≥60% gerbang tidak bisa
membedakan". Batas itu sudah dinyatakan di §6 sebelum data ada: pada n=20, CI
Wilson lebarnya ±20 poin persen. Jadi vonisnya adalah **titik taksir jatuh di
sel tengah, dan n=20 tidak cukup untuk mengeluarkan dua sel lainnya.**

Laju lolos kutub positif 10/13 = 76,9% — **menurut konstruksi ~75%**, dicetak
hanya sebagai pemeriksaan bahwa aturannya diterapkan benar. Ia bukan pembanding.

## 4. Kekokohan — dan di sinilah temuannya yang sebenarnya

`robustness.py`, bootstrap 20.000, seed 20260807.

**(a) Ambangnya sendiri taksiran.** Lantai Q1(H) = 0,0758, **bootstrap CI 95%
[0,0659, 0,0992]**. Digoyang sepanjang selang itu, jumlah templat yang lolos
bergerak **3 sampai 10 dari 20 — 15% sampai 50%**. Melaporkan "45%" seolah
ambangnya persis adalah kesalahan yang sama bentuknya dengan melaporkan median
telanjang tanpa selang (F199).

**(b) Tujuh dari dua puluh vonis tak layak dipercaya.** Jarak density-nya ke
lantai lebih kecil daripada setengah lebar CI ambang (0,0166):

| situs | density | jarak ke lantai | vonis |
|---|---|---|---|
| finsaro | 0,0684 | −0,0075 | gagal |
| slate-template | 0,0849 | +0,0091 | lolos |
| mobiapp | 0,0896 | +0,0138 | lolos |
| dreelio | 0,0619 | −0,0139 | gagal |
| makro | 0,0905 | +0,0147 | lolos |
| zenvix | 0,0608 | −0,0150 | gagal |
| appminimal | 0,0915 | +0,0156 | lolos |

**(c) Penjaga persistence ditetapkan SATU situs.** Aturannya `min(H)`, jadi
seluruh penjaga bergantung pada satu nilai terendah di korpus. Bootstrap CI-nya
**[0,1484, 0,5430]** — lebar hampir empat kali lipat nilainya. Dan itu bukan
derau pengukuran melainkan **kerapuhan bentuk aturannya**.

Akibatnya terlihat langsung: **orchestrix lolos penjaga dengan persistence
0,1496, hanya 0,0012 di atas ambang 0,1484.** Satu situs referensi menentukan
vonis situs lain. Kalau situs terendah itu tidak ada di korpus, orchestrix gagal.

## 5. Sekunder — berdampingan, tanpa skor gabungan (F43)

Welch, ragam tidak diandaikan sama. **Semuanya kandidat replikasi, bukan
temuan** (§5a butir 6): tak satu pun dipraregistrasi berarah, dan sebelas
saluran diuji.

| saluran | mean H | mean T | T − H | CI 95% | MDE | |
|---|---|---|---|---|---|---|
| **density** | 0,1342 | 0,0758 | **−0,0583** | [−0,1104, −0,0063] | 0,0521 | **BEDA NYATA** |
| **fineGrain** | 0,0026 | −0,2840 | **−0,2866** | [−0,5415, −0,0317] | 0,2549 | **BEDA NYATA** |
| coverage | 0,5842 | 0,4891 | −0,0951 | [−0,1968, +0,0066] | 0,1017 | di bawah ambang |
| gini | 0,5522 | 0,6253 | +0,0731 | [−0,0109, +0,1571] | 0,0840 | di bawah ambang |
| top8share | 0,2987 | 0,3508 | +0,0521 | [−0,0220, +0,1262] | 0,0741 | di bawah ambang |
| persistence | 0,6044 | 0,5741 | −0,0303 | [−0,1932, +0,1326] | 0,1629 | di bawah ambang |
| split | 0,0467 | 0,0454 | −0,0013 | [−0,0432, +0,0405] | 0,0418 | di bawah ambang |
| textX | 0,4881 | 0,4794 | −0,0087 | [−0,0425, +0,0252] | 0,0338 | di bawah ambang |
| imgX | 0,4487 | 0,4643 | +0,0157 | [−0,0376, +0,0690] | 0,0533 | di bawah ambang |
| massY | 0,4914 | 0,5084 | +0,0170 | [−0,0348, +0,0689] | 0,0519 | di bawah ambang |
| bleed | 0,3368 | 0,2003 | −0,1365 | [−0,3618, +0,0889] | 0,2254 | di bawah ambang |

Arah density-nya searah dengan anggapan gerbang — **templat lebih lapang
daripada bespoke** — dan selangnya nyaris menyentuh nol (batas atas −0,0063).
Dengan sebelas saluran diuji, satu hasil sepinggir seperti ini adalah persis
yang diperkirakan muncul karena kebetulan. Karena itu ia kandidat replikasi.

## 6. Apa yang sebenarnya dijawab

**Terjawab:** gerbang G6 v2 **tidak** memisahkan generik dari ahli secara tegas.
Titik taksirnya 45%, dan bahkan batas paling ramah dari analisis kekokohan (15%)
tetap berarti sebagian templat lolos.

**Tidak terjawab:** apakah ia menyaring "sebagian" (31–59%) atau "gagal total"
(≥60%). n=20 tidak cukup, dan itu sudah tertulis sebelum datanya ada.

**Terjawab, dan tak terduga:** **bentuk aturan penjaganya rapuh.** `min(korpus)`
membuat satu situs menentukan vonis semua situs lain, dengan bootstrap CI
[0,1484, 0,5430]. Ini tidak dicari, tidak dipraregistrasi, dan lebih dapat
ditindaklanjuti daripada vonis primernya sendiri.

## 7. Konsekuensi untuk JUDGE-01

Sel §7 yang memicu penarikan bukti mutu adalah **≥60%**, dan titik taksirnya
45%. Jadi **lolos-gerbang tidak ditarik** sebagai bukti mutu untuk ketujuh hero
JUDGE-01 — tapi ia juga tidak dikuatkan. Selang [25,8%, 65,8%] menyentuh sel itu,
jadi kemungkinan gerbang meloloskan barang generik pada laju yang sama dengan
barang ahli **belum tersingkir**.

Yang berubah konkret: klaim "ketujuh hero ini lolos gerbang" sekarang harus
selalu dibaca bersama angka **45% templat juga lolos**.

## 8. Batas yang tetap berdiri

- Mengukur **genericness**, bukan keindahan.
- Demo templat memakai isi pengganti; pengaruhnya kecil untuk ukuran gradien,
  tapi tidak nol dan tidak diukur.
- **Asimetri bingkai:** kutub negatif punya bingkai mekanis, kutub positif tidak.
- Vertikal tidak persis sama (iklim/karbon vs SaaS umum).
- Grid pengukurnya 12×8 = 96 sel — kasar. Dua templat berbeda bisa mendarat pada
  density yang sama sampai empat desimal (reson/qarin; nyatanya tetap berbeda
  pada `deadCells` 34 vs 35 dan `gini` 0,6342 vs 0,6501). Bukan cacat, tapi
  batas resolusi yang harus diingat saat membaca jarak-ke-ambang di §4(b).
