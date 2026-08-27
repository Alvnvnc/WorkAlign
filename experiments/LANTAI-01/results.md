# LANTAI-01 — hasil

18 Agustus 2026. Praregistrasi `protocol.md` sha
`d6b2a76bb1a576abf4bb041ad540482d139896ade7e20d4cb2492c4641adc672`, ditulis
sebelum board dibuat. Jurnal pembuka `halusinasi/94.md`. **Tidak ada halaman baru
dibangun**; seluruh materi artefak lama yang tidak disunting.

## Hasil

Sepuluh perbandingan, satu penilai, satu sesi, pilihan biner tanpa opsi "sama" —
instrumen identik dengan F258 dan F262.

| pasangan | isi | penyajian | hasil |
|---|---|---|---|
| **J — jauh** | `EXPERT-PAIR-02/runs/B2-K` lawan `B2-H` | 3 | **2/3** ke B2-K — **TIDAK KONSISTEN** |
| **D — dekat** | `EXPERT-PAIR-03/runs/G-K` lawan `G-E` | 3 | **3/3** ke G-K — konsisten |
| **I — identik** | `BAHASA-01/runs/W-K` lawan salinannya sendiri | 4 | sisi **A 3, B 1** — terbelah |

Catatan pembacaan untuk I: karena kedua anggotanya berkas yang sama, "konsisten
menurut sumber" pada pasangan itu **4/4 menurut konstruksi** dan tidak berarti
apa-apa. Yang berarti hanya sisinya, dan sisinya terbelah 3–1.

## Sel yang menyala, dan ia yang paling mahal

Dikunci di §4 sebelum satu jawaban ada:

> **J tidak konsisten** → tugas dua-pilihan tidak andal untuk apa pun. Seluruh
> klaim dua-pilihan proyek ini — F236, F253, F258 — **turun statusnya menjadi
> tidak berdaya** sampai alatnya diganti.

J adalah pasangan dengan **jarak preferensi manusia terbesar yang pernah
terdokumentasi** di proyek ini: pada F253 lengan H mendarat terakhir pada **3 dari
3 brief**. Pasangan itulah yang hari ini goyah, sementara pasangan **dekat** yang
baru saja membatalkan sebuah run justru dijawab 3/3 sama.

Sel kedua: **I terbelah 3–1**, jadi tidak ada bukti bias posisi pada n = 4 — dan
itu **bukan** bukti ketiadaan bias.

## Yang ini katakan, dan seberapa kuat

Angka mentahnya, semuanya:

- pasangan tak-identik, dalam sesi ini: **5 dari 6** penyajian jatuh pada anggota
  yang sama dengan jawaban terbanyak pasangannya.
- pasangan D melintasi dua sesi: F262 menjawab K lalu E (1–1), LANTAI-01 menjawab
  K tiga kali. Total **4 dari 5** penyajian ke G-K.
- pasangan I: sisi A **3 dari 4**.

Kekuatan bukti, dinyatakan tanpa dilunakkan: **satu penilai, satu sesi, tiga
sampai empat penyajian per pasangan.** Ini studi kasus, bukan uji statistik;
tanpa p, tanpa CI. Sebuah 2/3 bukan pengukuran presisi tentang keandalan — ia
satu kegagalan konsistensi pada pasangan yang paling seharusnya konsisten.

Yang membuatnya tetap mengikat: **selnya dikunci sebelum datanya ada, justru
supaya saya tidak bisa berdiri di sini dan berkata "2/3 kan tidak buruk".**
Kalau ambangnya mau lebih longgar, tempat mengubahnya adalah praregistrasi
berikutnya, bukan paragraf ini.

## Yang paling penting, dan ia tidak ada di sel mana pun

**Konsistensi di dalam satu sesi tidak meramalkan konsistensi antar-sesi.**
Pasangan D berbalik di dalam sesi EXPERT-PAIR-03, lalu dijawab sama tiga kali
berturut-turut di sesi ini. Pasangan yang sama, penilai yang sama, halaman yang
sama byte-nya.

Artinya sumber goyangnya bukan (hanya) sifat pasangan itu, melainkan **kesempatan
menilainya**. Satu ulangan dalam satu sesi — persis rancangan lantai F258 dan
F262 — tidak dapat menangkap itu, karena kedua penyajiannya berbagi kesempatan
yang sama.

## Konsekuensi untuk cara kerja proyek

1. **Klaim dua-pilihan terdahulu didemosi** sesuai sel §4: F236, F253, F258 —
   dan vonis EXPERT-PAIR-03 memang sudah mati lebih dulu lewat lantainya sendiri
   (F262).
2. **Rancangan lantai satu-ulangan-satu-sesi tidak memadai.** Ia menguji apakah
   jawaban stabil terhadap penukaran sisi, bukan apakah jawaban stabil sama
   sekali.
3. **Yang dibutuhkan sebelum klaim taste berikutnya**: pengukuran keandalan
   **antar-sesi** — pasangan yang sama, hari yang berbeda — dan bila memang
   dipakai untuk memutuskan, unanimitas pada beberapa penyajian yang tersebar,
   bukan satu pilihan tunggal.
4. **Yang tidak boleh dilakukan**: menambah opsi "sama", mengubah pertanyaan,
   atau memperkecil render supaya jawabannya terasa lebih mantap. Ketiganya
   membuat angkanya tidak sebanding dengan seluruh riwayat yang ada.

## Usul amandemen ATURAN-HARNESS — untuk keputusan Alvn, bukan untuk saya putuskan

§4 berkata slot pemilih diisi manusia. Hasil hari ini tidak membatalkan itu,
tetapi menambahkan syarat yang belum tertulis: **penilaian manusia pada tugas
dua-pilihan punya derau yang terukur dan belum dikendalikan.** Kalimat yang saya
usulkan ditambahkan — dan tidak saya tambahkan sendiri, karena mengubah hukum
harness dari dalam loop adalah persis yang dilarang:

> Klaim yang bersandar pada satu sesi penilaian manusia berstatus **belum
> berdaya** sampai keandalan antar-sesi tugas itu terukur (LANTAI-01, F263).

## Berkas

`protocol.md` · `generate-board.py` · `board/judge.html` · `board-key.json`
(dibuka sesudah vonis) · `verdict.json` sha
`507ac21ab55d3de307fb794c5b63a007efcf5df39e6e7deb68803d056e926b77` ·
`analyze-lantai.py` · `decision.json`.
