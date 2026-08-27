# JUDGE-05 — Amandemen 01: sekunder tanda-terbalik

Ditulis **21 Agustus 2026 pukul 04:21**, dan keabsahannya bergantung pada satu
fakta yang diperiksa mesin saat berkas ini dibuat:

> `KONSEP-01/verdict-s1.json` **belum ada** dan `JUDGE-05/decision.json` **belum
> ada** — **segel masih utuh**. Diverifikasi `assert` sebelum satu baris di bawah
> ditulis.

## 1. Apa yang TIDAK diubah

**Kriterium primer §6 tidak disentuh.** Tetap: selang 95% Wilson kesepakatan
hakim **mengecualikan 0,5** DAN **memuat 0,78**; jendela k ∈ [14…17] dari 18;
daya 0,627 pada oracle, 0,015 pada koin. Asimetri §6 tetap: lulus kuat, gagal
lemah. Larangan §13 tetap berlaku seluruhnya.

Amandemen ini **menambah**, tidak mengganti.

## 2. Kenapa amandemen ini ada

F269 (JUDGE-06) menemukan hakim yang **sama**, dengan prompt yang **sama**,
menyepakati Alvn **8 dari 26** pada lima ronde berlabel — di bawah kebetulan,
dengan **2 dari 9** pada pasangan berjarak preferensi terbesar. Uji eksaknya
p = 0,0755, jadi ia **tidak dapat dibedakan dari kebetulan**, tetapi titik
taksirnya konsisten di bawah.

`JUDGE-06/results.md` mencatat bahwa membalik jawaban hakim memberi 18/26 =
0,6923, **lalu melarangnya dipakai** — membalik tanda sesudah melihat data adalah
jalur bercabang. Jalur sahnya dinyatakan di sana dalam satu kalimat:
**praregistrasikan hipotesis tanda-terbalik dan uji pada data BARU.**

Data itu **sudah ada dan tersegel.** Ramalan hakim atas kartu KONSEP-01 ditulis
sebelum F269 dijalankan, tidak pernah dibaca, dan jawaban manusianya belum ada.
Itu luar-sampel dalam arti yang paling ketat, dan kesempatan menguncinya hanya
ada **sekarang**.

## 3. Sekunder yang dikunci

> **H-terbalik:** pada 18 perbandingan tak-identik KONSEP-01, kesepakatan hakim
> dengan Alvn berada **di bawah** 0,5.
>
> **Terbukti bila** selang 95% Wilson **seluruhnya di bawah 0,5** → k ≤ **4**
> dari 18 (0,222).

**Daya, dihitung sebelum segel dibuka:**

| kesepakatan sejati | peluang terdeteksi |
|---|---:|
| 0,3077 (titik taksir F269) | **0,3073** |
| 0,35 | 0,1886 |
| 0,40 | 0,0942 |
| **0,50 (koin)** | **0,0154** |

Asimetri yang sama, dan dinyatakan sebelum datanya dibuka: **terdeteksi = bukti
kuat (kebetulan 1,5 %); tidak terdeteksi = lemah (daya 0,31 bahkan pada besaran
yang F269 taksir).**

## 4. Multiplisitas — dinyatakan, tidak dikendalikan

Dua hipotesis kini diuji pada **18 ramalan yang sama**: primer (arah lurus) dan
sekunder (arah terbalik). Keduanya saling eksklusif menurut arah, tetapi
keduanya bisa gagal sekaligus, dan menguji dua arah pada satu himpunan
**menaikkan peluang salah satu menyala**.

LOOP-PROTOCOL §5a butir 6 mengikat hasilnya:

> **Ukuran sekunder yang keluar signifikan bukan temuan, melainkan kandidat
> replikasi terpraregistrasi.**

Maka bila H-terbalik terdeteksi, ia **tidak** menjadi temuan; ia menjadi
hipotesis yang wajib direplikasi pada himpunan berlabel berikutnya, dan
**dilarang** dipakai membalik tanda hakim di pemakaian mana pun sebelum itu.

## 5. Bagaimana F269 mengubah pembacaan primer — dan bagaimana tidak

**Tidak mengubah:** kriteriumnya, jendelanya, dayanya, atau larangannya.

**Mengubah:** dugaan awal saya. Sesudah F269 saya **mengharapkan** primer gagal.
Itu dicatat di sini supaya, bila primer memang gagal, saya tidak dapat
menyajikannya sebagai konfirmasi cerdik atas dugaan yang sebenarnya baru saya
peroleh dari ronde lain — dan supaya, bila primer justru **lulus**, kejutannya
tercatat sebagai kejutan.

## 6. Urutan pembukaan, tidak berubah

1. `KONSEP-01/verdict-s1.json` tersimpan (hari kalender berbeda dari sesi 2).
2. Hasil manusia KONSEP-01 **ditulis lebih dulu**.
3. `JUDGE-05/analisis.py` dijalankan — ia menolak lewat `assert` bila langkah 1
   belum terjadi.
4. Primer dibaca menurut §6. Sekunder dibaca menurut §3 amandemen ini.
