# BAHASA-01 — hasil

Praregistrasi `protocol.md` sha256 `86fda9f7…8d536a13`.
Brief `briefs.md` sha256 `1115b29a…0dacdfbf`.
Vonis `verdict.json` sha256 `565b8bc7…bdbd36fb`, disimpan sebelum
`blind-key.json` dibaca. Jurnal `halusinasi/91.md`.

## 1. Lantai lulus — pertama kali di proyek ini

Satu pasangan disajikan dua kali dengan **sisi benar-benar tertukar**: pada
penyajian pertama sisi A adalah lengan K, pada penyajian kedua sisi A adalah
lengan S. Penilai memilih **1A** lalu **4B** — yaitu **lengan yang sama, K,
pada kedua penyajian**.

**Jawaban tidak berbalik. Lantai lulus, dan run ini berdaya.**

Ini kali pertama uji lantai lulus di proyek ini. F254 mengukur lantai pada tugas
**peringkat** dan hasilnya maksimum — halaman identik byte mendarat di posisi 1
dan 5 dari lima. Keputusan §2 run ini untuk berpindah ke **perbandingan
berpasangan** karena itu terbayar: pada tugas dua-pilihan penilaiannya stabil,
pada tugas peringkat tidak.

## 2. Hasil primer

| brief | domain | pemenang |
|---|---|---|
| B | sertifikasi benih padi | **K** (dua kali, sisi tertukar) |
| M | mutu madu | **S** |
| W | pengawetan bambu | **K** |

**K menang 2 dari 3. Sekunder identik dengan primer pada keempat perbandingan.**

Sel §7 yang terpicu tunggal: **K menang 2/3 → bahasa desain DITOLAK.**

Kekuatannya sudah ditetapkan §7 sebelum data ada. Keempat bias — pengarang tahu
hipotesis, lengan baru mendapat usaha lebih, bahasanya disusun dari preferensi
penilainya sendiri, dan kebaruan — seluruhnya menguntungkan S. Kemenangan K
melawan arah keempatnya, jadi dihitung **bukti kuat**.

## 3. Langkah inferensi saya yang terbukti salah

Ini inti pelajarannya, dan ia bukan tentang Alvn.

BENTUK-01 memeringkat **lima idiom satu sama lain**. House UI lama **tidak ikut**
dalam perbandingan itu. Dari urutan 3 > 5b > 4 > 5 > 2 saya menyusun bahasa
desain, lalu memperlakukannya seolah ia lebih baik daripada house UI — padahal
perbandingan itu tidak pernah dilakukan.

Diuji sekarang, buta, pada materi baru, dengan copy ditahan identik sampai
multiset kata: **house UI menang 2 dari 3.**

Jadi yang gugur bukan urutan Alvn, melainkan **ekstrapolasi saya dari urutan
itu**. Preferensi antar-idiom-baru tidak memberi tahu apa pun tentang idiom baru
lawan idiom lama. Itu langkah yang tidak pernah diuji dan saya perlakukan sebagai
sudah benar selama dua ronde penuh.

## 4. Validitas teknis

Keenam halaman lolos `vet.js` **kode 0**. Titik kerja K 0,0841 · 0,0819 ·
0,0730 dan S 0,0737 · 0,0861 · 0,0840 terhadap 0,0600 dari
`TASTE-01/gate-g6-v3.json`; delta replikat 0,00000 terhadap 0,04523 dari
`REF-01/replicate-guard.json`. Pengecualian §9 tidak terpakai.

`manipulation-receipt.json` menguji empat hal per brief dan ketiganya lulus
keempatnya, termasuk **arah negatifnya**: lengan S lolos `cek-bahasa.js`, lengan
K **gagal** pemeriksa yang sama, copy identik sebagai multiset, `aria-label`
identik. Kotak lengan K 42,5 · 44,2 · 48,8 persen terhadap batas 10; rentang
tipe lengan S 9,2 · 8,35 · 8,5 lawan 3,81 · 4 · 3,81 pada K.

Board tidak membocorkan nama lengan: kartu disalin ke direktori berkode, dan
pemeriksaan pola pada `blind/judge.html` mengembalikan nol. Kunci buta tidak
bergeser saat board dibangun ulang untuk menambah tombol jawaban — sha256
`4afc69d7…` identik sebelum dan sesudah.

## 5. Keputusan

- **Bahasa desain tidak dipromosikan.**
- `cek-bahasa.js` tetap dipakai sebagai pemeriksa **deskriptif**, bukan sebagai
  syarat mutu. Ia memang memisahkan idiom baru dari house UI dengan bersih —
  tetapi run ini menunjukkan pemisahan itu tidak searah dengan penilaian manusia.
- Amandemen A5 (`BENTUK-01/amandemen-tertunda.md`) boleh dijalankan sekarang,
  karena run yang menguncinya sudah selesai.

## 6. Batas

Satu penilai; tiga brief; studi kasus, bukan uji statistik — tanpa p, tanpa CI.

Pengarang keenam halaman sama dengan pengukur **dan** penyusun bahasanya.

Brief W sumbernya paling lemah dan bukan standar; W jatuh ke K, jadi kekuatan
sumber tetap tersangka untuk brief itu dan tidak dapat dipisahkan dari idiomnya.

Satu-satunya kemenangan S ada pada brief M, satu-satunya brief yang materinya
berupa **bidang berulang** (sarang heksagon). Apakah itu sebab atau kebetulan
belum diuji.

Lantai diukur dari **satu** pasangan ulangan. "Tidak berbalik" adalah satu
pemeriksaan yang lulus, bukan taksiran presisi menyeluruh.
