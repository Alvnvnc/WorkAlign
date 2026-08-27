# PADAT-01 — brief keempat dan materi publik yang menopangnya

Ditulis 13 Agustus 2026, **sebelum** `protocol.md` dan sebelum satu baris halaman
mana pun ada. Jurnal pembuka: `halusinasi/89.md`.

Aturan materi sama seperti `EXPERT-PAIR-02/briefs.md`: domain, proses, kosakata,
dan angka acuan nyata dan terbit; entitas pengoperasi fiktif dan dilabeli;
angka operasional fiktif berlabel demonstrasi di tempat ia muncul; tanpa foto.

## Brief — sortasi dan penilaian mutu biji kopi

Entitas fiktif: jasa sortasi dan penilaian mutu untuk kebun kopi rakyat.
Keputusan pembaca: menyerahkan satu lot untuk dinilai dan disortir sebelum
dijual, alih-alih menjual apa adanya.

Domain ini sengaja jauh dari ketiga brief EXPERT-PAIR-02 dan dari Rimbun.
Geometri buktinya juga baru: **tally aritmetika**, bukan deret waktu, bukan
matriks warna, bukan inventaris lembar.

## Sumber primer — terkuat yang proyek ini punya sejauh ini

**SNI 01-2907-2008, Biji kopi**, Badan Standardisasi Nasional, ICS 67.140.20,
revisi SNI 01-2907-1999. Teks standar diambil sebagai PDF dan **diekstraksi
sendiri**, bukan lewat ringkasan pihak ketiga.

PDF sha256 `4bfaf727a869c3bebaeb3935f49826096b999d545c31c672a07cdfc6eb4110ab`.

Berbeda dari brief 3 EXPERT-PAIR-02 yang sumber primernya HTTP 403, di sini
angka dibaca langsung dari tabel standarnya.

### Tabel 1 — syarat mutu umum

| kriteria | satuan | persyaratan |
|---|---|---|
| serangga hidup | — | tidak ada |
| biji berbau busuk dan atau berbau kapang | — | tidak ada |
| kadar air | % fraksi massa | maks. 12,5 |
| kadar kotoran | % fraksi massa | maks. 0,5 |

### Tabel 6 — penggolongan mutu menurut nilai cacat

| mutu | jumlah nilai cacat |
|---|---|
| Mutu 1 | maksimum 11 |
| Mutu 2 | 12 sampai dengan 25 |
| Mutu 3 | 26 sampai dengan 44 |
| Mutu 4a | 45 sampai dengan 60 |
| Mutu 4b | 61 sampai dengan 80 |
| Mutu 5 | 81 sampai dengan 150 |
| Mutu 6 | 151 sampai dengan 225 |

Catatan standar: untuk kopi arabika mutu 4 tidak dibagi menjadi 4a dan 4b.

### Tabel 7 — nilai cacat per jenis (dipakai di halaman)

| jenis cacat | nilai cacat |
|---|---|
| 1 biji hitam | 1 |
| 1 biji hitam sebagian | ½ |
| 1 biji hitam pecah | ½ |
| 1 kopi gelondong | 1 |
| 1 biji coklat | ¼ |
| 1 kulit kopi ukuran besar | 1 |
| 1 kulit kopi ukuran sedang | ½ |
| 1 kulit kopi ukuran kecil | 1/5 |
| 1 biji berkulit tanduk | ½ |
| 1 kulit tanduk ukuran sedang | 1/5 |
| 1 kulit tanduk ukuran kecil | 1/10 |
| 1 biji pecah | 1/5 |
| 1 biji muda | 1/5 |
| 1 biji berlubang satu | 1/10 |
| 1 biji berlubang lebih dari satu | 1/5 |
| 1 biji bertutul-tutul | 1/10 |
| 1 ranting, tanah atau batu besar | 5 |
| 1 ranting, tanah atau batu sedang | 2 |
| 1 ranting, tanah atau batu kecil | 1 |

Keterangan standar, dipakai apa adanya: **jumlah nilai cacat dihitung dari
contoh uji seberat 300 g**; bila satu biji punya lebih dari satu jenis cacat,
yang dipakai adalah bobot nilai cacat terbesar.

## Tally yang dipakai halaman — skenario, dan aritmetikanya wajib benar

Angka **hitungan biji** di bawah ini data demonstrasi; **bobot** dan **ambang
mutu** berasal dari SNI di atas.

| jenis cacat | jumlah | bobot | nilai |
|---|---|---|---|
| biji hitam | 6 | 1 | 6,0 |
| biji hitam sebagian | 5 | ½ | 2,5 |
| biji coklat | 12 | ¼ | 3,0 |
| biji pecah | 14 | 1/5 | 2,8 |
| biji muda | 9 | 1/5 | 1,8 |
| biji berlubang satu | 8 | 1/10 | 0,8 |
| kulit tanduk ukuran sedang | 3 | 1/5 | 0,6 |
| ranting, tanah atau batu kecil | 1 | 1 | 1,0 |
| **jumlah** | | | **18,5** |

18,5 jatuh di **Mutu 2** (12–25). Konsekuensi yang halaman boleh nyatakan,
karena ia jatuh langsung dari aritmetika di atas: membuang biji hitam dan biji
hitam sebagian saja mengurangi 8,5 dan membawa lot ini ke **10,0**, yaitu Mutu 1
(maksimum 11). Angka itu wajib cocok dengan tabel di halaman; bila tidak, itu
kelas cacat F230 dan halaman yang salah, bukan standarnya.

## Sumber

- SNI 01-2907-2008, Biji kopi, BSN — PDF diekstraksi lokal, sha256 di atas;
  salinan daring: https://www.cctcid.com/wp-content/uploads/2018/08/SNI_2907-2008_Biji_Kopi-1.pdf
- Balai Besar Pengujian Standar Instrumen Pertanian Bali, Kementerian Pertanian,
  "Cara penentuan kualitas mutu biji kopi berdasarkan nilai cacat (defect)" —
  https://bali.brmp.pertanian.go.id/berita/cara-penentuan-kualitas-mutu-biji-kopi-berdasarkan-nilai-cacat-defect
  (terambil; angkanya cocok dengan teks SNI, dipakai sebagai silang-periksa)
