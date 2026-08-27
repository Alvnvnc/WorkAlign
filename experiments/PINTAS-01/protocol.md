# PINTAS-01 — praregistrasi

Ditulis 21 Agustus 2026, **sebelum** satu ciri dihitung. Jurnal pembuka
`halusinasi/102.md` sha256
`561c64228e4cb3780236d542eb11cab41d8aefeb9837043b22cb647bea7241aa`.

Tidak ada data baru, tidak ada agent, tidak ada manusia ditanya. Tidak satu berkas
ronde lain disunting.

## 1. Pertanyaan

**Apakah tugas yang F227 menangkan dapat diselesaikan oleh ciri piksel yang
sepele — yaitu tanpa menyentuh taste sama sekali.**

Bukan "apakah hakim memakai pintasan". Ronde ini menguji **apakah buktinya bisa
membedakan** antara hakim yang menilai taste dan hakim yang menghitung foto.

## 2. Populasi — persis milik F227, tidak diubah

57 tangkapan yang didaftar `JUDGE-03/kunci-buta.json`: **17 provenans H** (situs
produksi) lawan **40 provenans T** (templat pasar), sumbernya
`TASTE-01/capture-v3/{pos,neg}/*.png`.

Hakim JUDGE-03 **hanya melihat PNG ini**. Maka setiap ciri yang dapat dihitung
dari PNG adalah pintasan yang benar-benar tersedia baginya.

## 3. Mesin AUC — disalin, bukan ditulis ulang

Fungsi `auc(a, b)` dan bootstrapnya diambil **apa adanya** dari
`JUDGE-03/analyze-hakim.py`: benih **20260809**, **B = 4000**, resampling H dan T
dengan pengembalian, selang persentil 2,5–97,5.

**Penjaga reproduksi, wajib lulus sebelum satu ciri baru dilaporkan:**

> Pipeline ini harus mereproduksi baseline density F227: **AUC 0,7853**.
> Toleransi **±0,0002**. Meleset → tidak ada angka baru ditulis, dan yang
> dilaporkan adalah kegagalan pipeline.

## 4. Delapan ciri sepele — dikunci di sini, sebelum satu dihitung

Semuanya statistik piksel satu baris. Tidak satu pun memuat gagasan tentang mutu.

| kode | ciri | dugaan kenapa ia bisa memisahkan |
|---|---|---|
| P1 | jumlah warna berbeda (kuantisasi 4 bit/kanal, 4096 bin) | foto memakai banyak warna, UI datar memakai sedikit |
| P2 | entropi Shannon histogram warna itu | sama, bentuk lain |
| P3 | fraksi piksel **bergradien halus** (sd 3×3 luminans dalam 0,002–0,02) | nada menerus = foto/render |
| P4 | fraksi piksel **rata** (sd 3×3 < 0,002) | bidang isian datar = UI |
| P5 | rata saturasi HSL | — |
| P6 | fraksi piksel nyaris putih (luminans > 0,95) | templat pasar sering berlatar putih |
| P7 | entropi histogram luminans (32 bin) | — |
| P8 | gini kepadatan tepi (`detail-density.js`) | — |

Acuan pembanding: **density** (baseline F227) dan **AUC hakim 0,9831
[0,9529 · 1,0000]**.

Tiap ciri dinilai **dua arah** (AUC dan 1−AUC dilaporkan; yang dipakai arah yang
memisahkan), karena arah tanda bukan bagian hipotesisnya.

## 5. Sel tafsir — dikunci sebelum angka ada

| pola | tafsir |
|---|---|
| selang AUC sebuah ciri sepele **bertumpang tindih** dengan selang hakim [0,9529 · 1,0000] | tugas itu **dapat diselesaikan tanpa taste**. Angka F227 **tetap berdiri**; **tafsirnya turun** — ia berhenti menjadi bukti diskriminasi taste, dan menjadi bukti bahwa hakim mengalahkan density pada tugas yang punya pintasan |
| ciri terbaik **jelas di bawah** selang hakim | pintasan dalam daftar ini tidak menjelaskan keunggulan hakim. **Bukti lemah** (§6): daftar saya tidak lengkap. F227 menguat tetapi tidak menjadi bukti taste |
| ciri terbaik mengalahkan **density** (0,7853) tetapi di bawah hakim | baseline yang F227 pakai **terlalu lemah**; perbandingan yang adil seharusnya melawan ciri sepele terbaik, bukan melawan density |
| penjaga §3 gagal | tidak ada angka baru dilaporkan |

## 6. Asimetri bukti, dinyatakan di muka

Daftar ciri §4 **saya pilih sesudah** mengetahui hasil F227, dan tidak pernah bisa
lengkap. Maka:

- **menemukan pintasan = bukti kuat**, sebab ia melawan hasil terbaik saya sendiri;
- **tidak menemukan pintasan = bukti lemah**, dan dilarang dilaporkan sebagai
  "tidak ada pintasan".

## 7. Larangan

- Mengubah populasi, fungsi AUC, benih, atau jumlah bootstrap.
- Menambah, mengganti, atau membuang ciri sesudah hasilnya terlihat.
- Menyimpulkan apa pun tentang isi kepala hakim.
- Memakai hasil ronde ini untuk menghidupkan atau mematikan klaim taste mana pun.
