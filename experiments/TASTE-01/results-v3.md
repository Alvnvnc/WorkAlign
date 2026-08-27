# TASTE-01 v3 — hasil setelah tiga peningkatan

**Dijalankan:** 8 Agustus 2026 · lanjutan `results.md` (v2) · nol invokasi agent

Tiga hal ditingkatkan, dan **dua berhasil, satu tidak.** Yang tidak dilaporkan
lebih dulu.

---

## 1. Yang GAGAL: memperbesar korpus positif tidak menstabilkan ambang

Alasan saya memperbesar korpus 13 → 17 dinyatakan di muka: F208 menunjukkan
ketidakpastian ambang adalah leher botolnya, dan menambah situs referensi
seharusnya menyempitkannya.

**Tidak terjadi.**

| | bootstrap CI 95% lantai | lebar |
|---|---|---|
| n=13 (v2) | [0,0659 · 0,0992] | 0,0333 |
| **n=17 (v3)** | **[0,0602 · 0,0994]** | **0,0392** |

Selangnya **melebar 18%**, bukan menyempit. Sebabnya: keempat situs baru
(agreena, isometric, perennial, charm) menambah sebaran di ekor bawah, dan Q1
adalah kuantil ekor. Menambah n memang mengurangi galat baku, tapi menambah
**heterogenitas** menambah ragam — dan di sini yang kedua menang.

Catatan kejujuran: perbandingannya tidak murni soal n. Tangkapan v3 memakai
`hero3`, v2 memakai `hero2`, jadi sebagian selisih ini instrumen, bukan korpus.
Yang bisa dikatakan pasti: **memperbesar korpus tidak membeli stabilitas ambang
yang saya harapkan.**

## 2. Yang BERHASIL: memperbesar kutub negatif menyingkirkan satu sel tafsir

| himpunan | laju lolos | CI 95% Wilson | sel §7 |
|---|---|---|---|
| **n=19 terpraregistrasi** | 9/19 = **47,4%** | [27,3% · 68,3%] | menyaring sebagian |
| **n=40 diperbesar** | 13/40 = **32,5%** | **[20,1% · 48,0%]** | menyaring sebagian |

Batas atasnya turun dari 68,3% ke **48,0%**. Artinya sel **"≥60% — gerbang tidak
bisa membedakan generik dari ahli" kini TERSINGKIR.** Itu yang dibeli oleh
perluasan, dan itu memang yang dituju.

Titik taksirnya bergerak 47,4% → 32,5%: dua puluh satu templat berikutnya lolos
pada laju lebih rendah daripada sembilan belas pertama. Selangnya bertindih lebar,
jadi itu ragam pengambilan sampel, bukan temuan. Keduanya dilaporkan berdampingan
dan yang terpraregistrasi tidak diganti.

Kutub positif 13/17 = 76,5% — **~75% menurut konstruksi**, dicetak sebagai
pemeriksaan penerapan aturan, bukan pembanding.

## 3. Yang BERHASIL: penjaga diganti dan sekarang benar-benar menjaga

Diuraikan penuh di `guard-calibration.py` dan F209/F210. Ringkasnya:

| | penjaga lama | penjaga baru |
|---|---|---|
| aturan | `persistence ≥ min(H)` | `gini ≥ tengah-celah(degenerat, nyata)` |
| nilai | 0,1484 | **0,1887** · celah kosong [0,0408 · 0,3365] |
| bootstrap CI | [0,1484 · 0,5430] = **266%** nilainya | [0,1887 · 0,2546] = **35%** |
| menangkap kecurangan | **1 dari 5** | **5 dari 5** |
| mengubah vonis data nyata | — | **0 H, 0 T** |

Baris terakhir itu syarat, bukan kebetulan: penjaga menyaring **derau**, bukan
generik. Kalau penggantiannya menggeser laju lolos, itu tanda gerbang disetel ke
jawaban yang diinginkan.

## 4. Pengeluaran mekanis — dicatat, tidak disembunyikan

| situs | sebab |
|---|---|
| sentinel-security (#2) | frame 1440×891 — halaman lebih pendek dari chrome+900 |
| reelai (#25) | frame 1440×893 — sama |
| climeworks, normative | halaman verifikasi bot (dominan 97,3%) |
| alethia rep-1 | termuat separuh (dominan 100%, 164 warna) — **ditangkap ulang**, bukan dibuang |

Pengganti diambil berurutan dari urutan `sha256` yang sama: #41 agen-ai, #42
monoshift. Tak satu pun dikeluarkan karena nilai terukurnya.

Himpunan terpraregistrasi **tidak ditambal** dari cadangan perluasan — karena itu
ia 19, bukan 20. Menambalnya dengan anggota perluasan akan mencampur dua analisis
yang statusnya berbeda.

## 5. Saringan halaman-galat dikalibrasi ulang — ia menolak halaman sah

Kriteria F173 (`dominan ≥ 90% ATAU warna < 400`) dikalibrasi pada **satu** halaman
galat CloudFront. Ia menolak **hypersonic**, hero minimalis berlatar rata: dominan
93,8% tapi **6745 warna unik**. Itu desain, bukan galat.

Dikalibrasi ulang ke celah terukur pada dua saluran sekaligus:

| | halaman galat diketahui | halaman nyata terendah | ambang |
|---|---|---|---|
| dominan | 96,4%–100% | ≤93,8% (hypersonic) | **0,951** |
| warna unik | 164–776 | ≥939 (jet) | **858** |

Dan kriterianya jadi **DAN**, bukan **ATAU**: halaman galat punya kedua sifat,
halaman nyata paling banyak satu. DAN dipilih karena pengeluaran palsu lebih
berbahaya di sini — ia menyasar desain minimalis, dan minimalis berkorelasi
dengan kutub templat. Halaman galat yang lolos saringan toh gagal di lantai
density.

Setelah kalibrasi ulang: hypersonic dan corekits kembali masuk; mombak,
climeworks, normative, alethia-separuh, reelai tetap tertolak.

## 6. Sekunder — berdampingan, tanpa skor gabungan (F43)

| saluran | mean H | mean T | T − H | CI 95% | MDE | |
|---|---|---|---|---|---|---|
| **density** | 0,1389 | 0,0721 | **−0,0668** | [−0,1167 · −0,0170] | 0,0499 | **BEDA NYATA** |
| **fineGrain** | −0,0054 | −0,3205 | **−0,3151** | [−0,5603 · −0,0699] | 0,2452 | **BEDA NYATA** |
| coverage | 0,5735 | 0,4776 | −0,0959 | [−0,1998 · +0,0080] | 0,1039 | di bawah ambang |
| gini | 0,5678 | 0,6337 | +0,0660 | [−0,0161 · +0,1481] | 0,0821 | di bawah ambang |
| top8share | 0,3225 | 0,3532 | +0,0307 | [−0,0472 · +0,1086] | 0,0779 | di bawah ambang |
| persistence | 0,6235 | 0,6162 | −0,0073 | [−0,1217 · +0,1071] | 0,1144 | di bawah ambang |

density menguat dari v2 (−0,0583 → −0,0668) dan selangnya menjauh dari nol
(batas atas −0,0063 → −0,0170). Statusnya **naik dari kandidat replikasi menjadi
replikasi yang berhasil**: efeknya dipraregistrasi arahnya sejak v2, diuji pada
kutub negatif yang **dua kali lebih besar**, dan bertahan dengan arah yang sama.

fineGrain juga bertahan, tetapi arahnya tidak pernah dipraregistrasi — ia tetap
kandidat replikasi.

## 7. Di mana kita sekarang

**Terjawab lebih tegas dari v2:** gerbang G6 menyaring sebagian barang generik,
dan **bukan** tidak bisa membedakan sama sekali — sel ≥60% tersingkir.

**Terjawab:** templat memang lebih lapang daripada bespoke, direplikasi pada n
dua kali lipat.

**Belum terjawab:** apakah 32,5% itu "cukup baik" — itu keputusan produk, bukan
statistik.

**Gagal:** memperbesar korpus referensi tidak menstabilkan ambang. Kalau ambang
yang lebih stabil yang dicari, jalannya bukan menambah situs melainkan mengganti
BENTUK aturannya — persis seperti yang berhasil pada penjaga.
