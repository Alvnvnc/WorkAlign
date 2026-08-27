# Bahasa desain Keropak — aturan yang bisa diperiksa

Diturunkan dari urutan Alvn **3 > 5b > 4 > 5 > 2** pada ronde terbuka BENTUK-01,
dan dari enam mekanisme exemplar F231. Sintesisnya `runs/S1-bahasa`.

**Status: DITOLAK sebagai sistem (F258), dipertahankan sebagai pemeriksa
deskriptif.** Diuji buta pada tiga brief baru dengan copy ditahan identik,
halaman dalam bahasa ini **kalah 1 lawan 2** dari house UI lama. Aturan di bawah
tetap memisahkan idiom baru dari house UI dengan bersih, tetapi pemisahan itu
**tidak searah dengan penilaian manusia**. Dilarang dipakai sebagai syarat mutu.

## Kenapa aturannya tidak tunggal

Percobaan pertama menyusun aturan tunggal gagal seketika: **I4 yang Alvn sebut
benar punya rentang tipe 1,81 dan nol tembus tepi**, sehingga aturan berbasis
skala dan tepi akan menggugurkan halaman yang penilai dukung.

Itu bukan cacat aturannya melainkan fakta tentang bahasanya: ada **dua register
yang sah**, dan keduanya lolos lewat jalan berbeda.

- **Register materi** — I3, I5b, S1. Materi digambar pada geometrinya sendiri,
  menembus tepi, skala ekstrem, anotasi rambut.
- **Register dokumen** — I4. Variasi datang dari tipografi dan kertas kerja,
  bukan bentuk: monospasi, bergaris, tinta di atas kertas, rentang tipe sempit.

Yang mengikat keduanya adalah larangannya, bukan kewajibannya.

## Bagian A — larangan, berlaku pada keduanya

| kode | larangan | dasar |
|---|---|---|
| A1 | Tidak ada kartu berbingkai sebagai wadah bukti. Elemen berbingkai yang punya latar sendiri boleh ada, tetapi luasnya di layar pertama **maksimum 10 %** | F231: materi dipaksa ke kartu = ciri kasus generic; house UI lama 47,1 % |
| A2 | Tidak ada `border-radius` seragam bukan-nol. Lingkaran penuh (50 %) dan bentuk organik empat-nilai boleh | teguran Alvn 13 Agu: "jangan selalu kotak-kotak" |
| A3 | Tidak ada pasangan Georgia display + `system-ui` body | F231 mendaftarkannya sebagai ciri **lawan**, dan 13 halaman saya memakainya |
| A4 | Tidak ada blok tiga kolom `h3`+`p` seragam | skeleton yang dipindah utuh lintas empat brief |
| ~~A5~~ | ~~Ground tidak gelap~~ **DICABUT 13 Agu 2026, lihat di bawah** | — |

### A5 dicabut — dan sebabnya layak dibaca

A5 disusun dari **satu** titik data: I2 mendarat terakhir dari lima idiom, pada
satu materi, dalam ronde terbuka, oleh satu penilai. Lalu ia digeneralisasi jadi
larangan universal.

Diuji melawan sumbernya sendiri (F257), exemplar **Koto** punya luminans ground
terukur **0,000** dan akan ditolak aturan ini. Tangkapan Koto memang sudah
ditandai "stabil tetapi parsial" oleh `EXPERT-REF-01/results.md`, jadi ini bukan
falsifikasi bersih — tetapi **F231 sudah menolak klaim "ground hitam bukan resep
taste" sebelum saya menuliskannya sebagai aturan**. Kegagalannya bukan kekurangan
data, melainkan saya tidak membaca peringatan yang sudah ada di repo.

Luminans ground tetap **dilaporkan** pemeriksa, dan tidak lagi menggagalkan.
Menguji ground gelap sungguhan butuh run buta berlantai dengan idiom identik
kecuali ground-nya.

## Bagian B — sekurangnya satu register wajib terpenuhi

**B-materi** — ketiganya wajib:

1. sekurangnya satu elemen penuh-lebar atau menembus tepi viewport;
2. rentang tipe (font terbesar ÷ terkecil pada elemen berteks) **≥ 4,0**;
3. sekurangnya satu bidang materi terpaint, bukan hanya teks.

**B-dokumen** — ketiganya wajib:

1. seluruh tumpukan font utama monospasi;
2. rentang tipe **≤ 2,5**;
3. tanpa bidang materi terpaint besar — kertas dan tinta saja.

## Bagian C — yang tidak bisa diperiksa mesin, dan tetap mengikat

Ditulis supaya tidak hilang hanya karena tidak terukur:

- **geometri komposisi diturunkan dari geometri materi**, dan alasannya ditulis
  sebagai komentar di kepala berkas — bilah panjang jadi pita, tumpukan jadi
  sisi tebal, hitungan butir jadi sebaran butir;
- **bukti bernama mendahului klaim layanan** (mekanisme exemplar F231 yang
  paling sering saya langgar);
- **tiap entri memakai grid dan bidangnya sendiri**, bukan kartu identik
  berulang;
- **metadata membawa provenance**, dan angka tanpa sumber tidak masuk halaman;
- **satu friksi nyata terlihat**, termasuk ketika ia merugikan penjualnya.

## Yang aturan ini TIDAK klaim

Ia **syarat perlu, bukan syarat cukup**. Tidak ada satu pun aturan di atas yang
pernah diuji melawan penilaian manusia yang belum melihatnya; seluruhnya
**diturunkan dari** urutan Alvn, jadi kesesuaian pemeriksa dengan urutan itu
adalah pemasangan, bukan bukti. **Lolos ≠ bagus.**

Dua hal yang bukan pemasangan, dan hanya dua ini:

1. **Kontrol negatif.** Tiga halaman house-UI lama — `B3-K`, `B1-K`, dan
   `PADAT-01/K` — gagal **A1, A2, A3, dan A4** sekaligus, yaitu persis empat
   mekanisme yang F231 daftarkan sebagai ciri kasus generic dan yang Alvn tegur.
   Kotaknya 47,1 · 46,7 · 44,2 persen terhadap batas 10.
2. **Satu prediksi yang meleset, lalu benar lagi lewat jalan lain.** Draf
   pertama menulis bahwa pemeriksa akan meloloskan `I1-bilah` yang Alvn buang,
   sebagai contoh ketidakcukupannya. Itu dikoreksi karena I1 ternyata gagal A5.
   Sesudah A5 dicabut, I1 **lolos kembali** — jadi contoh ketidakcukupannya sah,
   lewat alasan yang sama sekali berbeda dari yang semula saya kira.

Ketidakcukupan tetap berlaku sebagai prinsip meski contohnya gugur: aturan ini
hanya memeriksa apa yang dapat dibaca dari DOM, sedangkan Bagian C — yang
memuat sebagian besar alasan sebuah halaman terasa dikerjakan orang — tidak
dapat diperiksa mesin sama sekali.

Pemeriksa tidak boleh dipakai memilih best-of-n. Pemilihnya manusia.
