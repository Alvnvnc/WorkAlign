# EXPERT-REF-02 fase 2 — hasil penurunan aturan

Praregistrasi `protocol-aturan.md` sha256 `cb97e46b…0102bfd9`, ditulis sebelum
satu perbandingan dijalankan. Alat `uji-mekanisme.js`.

Populasi positif: noomo, dontboardme, chungiyoo (`abeto` dikeluarkan sebagai
potret parsial, F260). Populasi negatif: A1, N4, B5, X1 — **empat artefak yang
sama persis** dengan yang EXPERT-REF-01 pakai, supaya sebanding dengan F231.

## Hasil filter

Filter §4, dikunci sebelum dijalankan: lolos hanya bila muncul pada ≥2 dari 3
positif **dan** kebalikannya muncul pada ≥3 dari 4 negatif.

| kode | mekanisme | positif | kebalikan pada negatif | vonis |
|---|---|---|---|---|
| M1 | satu kalimat dan satu benda | **0/3** | 4/4 | **gugur** |
| M2 | bukan huruf generik | 3/3 | **0/4** | **gugur** |
| M3 | tipe dan materi berbagi ruang | 3/3 | **0/4** | **gugur** |
| M4 | **rentang tipe ≥ 10** | **3/3** | **4/4** | **LOLOS** |
| M5 | **materi menembus tepi** | **2/3** | **3/4** | **LOLOS** |

Angka mentahnya:

| halaman | peran teks | materi | irisan | tembus tepi | rentang tipe | font teratas |
|---|---:|---:|---:|---:|---:|---|
| noomo | 3 | 14 | 31 | 1 | 10,00 | NeueRoman |
| dontboardme | 3 | 9 | 13 | 19 | 26,64 | Neue Montreal |
| chungiyoo | 5 | 4 | 6 | 0 | 40,80 | Voyage-Regular |
| A1 (L14) | 6 | 6 | 35 | 0 | 5,20 | Adwaita Sans |
| N4 (L15) | 5 | 8 | 15 | 2 | 5,44 | Helvetica Neue |
| B5 (L16) | 6 | 5 | 56 | 0 | 5,20 | Adwaita Sans |
| X1 (L18) | 7 | 7 | 18 | 0 | 5,04 | Trebuchet MS |

## Tiga kandidat yang mati, dan sebabnya berbeda-beda

Ini bagian yang paling berguna dari fase ini, dan seluruhnya merugikan bacaan
saya sendiri.

**M1 gugur 0/3 — bacaan mata saya tidak bertahan diukur.** Saya menulis di
`results.md` bahwa layar pertama ketiganya memuat "satu kalimat dan satu benda".
Diukur, tak satu pun memenuhinya: noomo punya 3 peran teks dan **14** kelompok
materi, dontboardme 3 dan 9, chungiyoo 5 dan 4. Halamannya **terasa** sesederhana
itu, tetapi kesederhanaan itu hasil komposisi, bukan hasil sedikitnya elemen.
Bacaan kualitatif saya keliru sebagai klaim terukur.

**M2 gugur karena definisi saya terlalu sempit.** Ketiga positif memakai huruf
khusus, tetapi keempat negatif **juga** tidak memakai huruf yang daftar saya
sebut generik — Adwaita Sans, Helvetica Neue, Trebuchet MS lolos regex saya.
Daftar itu dikunci sebelum dijalankan dan **tidak saya lebarkan sesudah melihat
hasilnya**; melebarkannya sekarang adalah menggeser ambang agar mekanismenya
selamat. Ia gugur dengan catatan definisi.

**M3 gugur karena operasionalisasinya terlalu longgar.** "Tipe dan materi
berbagi ruang" saya ukur sebagai irisan kotak, dan negatif justru punya irisan
**lebih banyak** daripada positif — B5 punya 56, sedangkan chungiyoo cuma 6.
Setiap teks di dalam wadah berlatar terhitung beririsan. Yang saya lihat di
tangkapan adalah tumpang tindih **yang disengaja dan terlihat**, dan itu tidak
sama dengan irisan kotak.

## Dua yang lolos

**M4 — rentang tipe ≥ 10.** Pemisahannya paling bersih dari seluruh proyek ini:
positif 10,00 · 26,64 · 40,80 lawan negatif 5,20 · 5,44 · 5,20 · 5,04. Tidak ada
tumpang tindih sama sekali.

Yang membuatnya menampar: **house UI saya 3,81**, dan halaman bahasa desain saya
yang paling ekstrem 9,6 — **masih di bawah lantai referensi**.

**M5 — materi menembus tepi viewport.** Positif 2/3 (noomo 1, dontboardme 19;
chungiyoo 0), negatif 3/4 nol (N4 punya 2).

## Status, dan apa yang dilarang

M4 dan M5 adalah **kandidat**, bukan temuan mutu — statusnya persis sama dengan
P1–P8 sesudah F231. F253 dan F258 sudah dua kali menunjukkan aturan yang masuk
akal kalah telak saat diuji buta.

**M6 (kepadatan) diukur dan dilaporkan tetapi dilarang jadi aturan pembangun**,
sesuai §4 yang dikunci sebelum angkanya terlihat. Menyuruh halaman menurunkan
kepadatan agar mirip referensi adalah memasang gerbang terbalik.

## Uji yang menyusul

Hipotesis F259 diuji dengan: satu lengan dibangun dari M4 dan M5, satu lengan
house UI menurut P1–P8, brief baru yang Alvn belum lihat, buta, berpasangan,
dengan pasangan ulangan bersisi tertukar untuk lantai.

Bila lengan exemplar kalah juga, F259 gugur — dan itu hasil yang sah.
