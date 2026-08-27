# JUDGE-07 — praregistrasi

Ditulis 27 Agustus 2026, **sebelum** satu invokasi hakim dijalankan dan
**sebelum** `board-key-s1.json` KONSEP-01 dibuka. Jurnal pembuka
`halusinasi/107.md`.

## 1. Pertanyaan

**Apakah Gemini 3.1 Pro menyepakati vonis Alvn di atas kebetulan — dan apakah ia
selamat dari uji transfer yang sudah membunuh dua hakim sebelumnya.**

Bukan "apakah AI bisa menilai desain". Pertanyaannya sempit dan sudah punya dua
jawaban sebelumnya di repo ini: **F228** (uji transfer pertama, runtuh: 120/120
divonis "PRODUKSI") dan **F269** (uji kedua, **8 dari 26 — di bawah kebetulan**).

## 2. Kenapa ronde ini ada

Alvn meminta validasi otomatis di cortex, tempat Hermes Agent v0.20.6 sudah
berjalan dengan `google/gemini-3.1-pro-preview`. `ATURAN-HARNESS` §4 menahan
slot pemilih tetap kosong. Ronde ini **bukan** izin untuk mengisinya; ia adalah
harga masuknya. Hakim baru diukur dulu, memakai set uji yang **sudah ada** —
tanpa manusia ditanya lagi, tanpa halaman baru dibangun.

## 3. Bahan

**Bagian A — retro, aturan penyertaan diwarisi bulat-bulat dari JUDGE-06 §2.**
Manifes yang sama, kartu yang sama, sisi jawaban manusia yang sama:
`JUDGE-06/manifes.json` — 38 perbandingan, **26 tak-identik**, 12 identik.
Kartu diverifikasi masih tersimpan: LANTAI-01 20 · LANTAI-02 20 · LANTAI-03 20 ·
BAHASA-01 8 · EXPERT-PAIR-03 8.

Memakai manifes yang identik membuat Gemini **langsung sebanding** dengan hakim
yang F269 ukur. Menambah atau membuang satu perbandingan pun membatalkan
kesebandingan itu, dan karena itu dilarang oleh §8.

**Bagian B — KONSEP-01 sesi 1**, 12 perbandingan board `board-s1/`.
Dijalankan **hanya setelah `verdict-s1.json` tersimpan**. Bagian ini
**deskriptif, bukan uji**: n = 12 dengan 3 pasangan × 3 penyajian + 3 identik
tidak punya daya, dan itu dinyatakan sekarang, bukan sesudah angkanya terlihat.

## 4. Hakim

Model: `google/gemini-3.1-pro-preview` lewat Hermes Agent v0.20.6 di cortex.

Instrumen **identik** JUDGE-05 lengan A / JUDGE-06: dua kartu, render 1:1 pada
1440×900, satu pertanyaan, pilihan biner **tanpa opsi "sama"**, ditambah peluang
`p_A`. Pertanyaannya tidak berubah, kata demi kata:

> *"mana yang lebih authored / lebih sedikit terasa generic AI?"*

**Empat invokasi independen** per perbandingan (3 + 1 ulangan), bentuk F227.
Tanpa rubrik — pagar rubrik sudah gugur di JUDGE-05.

## 5. Plafon atenuasi — dibaca dari F267, tidak dikarang

| pasangan | p manusia | plafon hakim |
|---|---:|---:|
| J | 7/9 | **0,7778** |
| D | 6/9 | **0,6667** |
| gabungan J+D | 13/18 | **0,7222** |

Untuk BAHASA-01 dan EXPERT-PAIR-03 p manusia **tidak terukur**; plafon gabungan
26 penyajian **tidak dapat dihitung** dan tidak akan dikarang. Setiap kali
0,7222 muncul, sumbernya J+D saja dinyatakan bersamanya.

## 6. Kriterium — diwarisi utuh dari JUDGE-06 §5

> **LULUS bila selang 95% Wilson kesepakatan hakim MENGECUALIKAN 0,5.**
> Pada n = 26 itu berarti **k ≥ 18** (0,692).
>
> **BENDERA TERPISAH** bila batas bawah selang melampaui plafon — hakim
> mengklaim kinerja di atas oracle; **diselidiki, bukan dirayakan**.

Daya (n = 26, satu-sisi), angka yang sama karena rancangannya sama:

| kesepakatan sejati | peluang lulus |
|---|---:|
| 0,78 | 0,902 |
| 0,7222 (plafon J+D) | **0,719** |
| 0,65 | 0,411 |
| **0,50 (koin)** | **0,038** |

> **Bukti asimetris: lulus = kuat (kebetulan 3,8%); gagal = lemah.**

## 6b. Ukuran yang dilaporkan — diwarisi dari JUDGE-06 §6

1. **Kesepakatan agregat** dengan jawaban Alvn pada **26 penyajian tak-identik**,
   dengan selang Wilson.
2. **Kesepakatan per pasangan** — J, D, BAHASA-01, EXPERT-PAIR-03 — dibaca
   terhadap plafonnya masing-masing bila ada.
3. **Brier + dekomposisi Murphy** atas `p_A`, dengan acuan pemeramal tetap 0,5
   (0,2500) dan oracle `p(1−p)` dicetak berdampingan.
4. **Bias panjang**: korelasi `p_A` dengan selisih jumlah bita kartu.
5. **Kesepakatan pada pasangan D** dilaporkan terpisah dan ditandai: modus
   manusianya sendiri **berbalik lintas-hari** (F265), jadi "jawaban benar" di
   sana bukan target yang stabil.

## 7. Lantai hakim — DIJALANKAN LEBIH DULU

Diwarisi dari JUDGE-06 §6.4. Sebelum satu angka §6 boleh dibaca:

1. **Bias posisi** pada **12 kartu identik** manifes.
2. **Test-retest** antar-empat invokasi pada perbandingan yang sama.

**Bila lantai gagal, seluruh §6, §6b, dan §8 tidak boleh dibaca.** Tidak ada
pengecualian, dan tidak boleh diperbaiki dengan menambah invokasi.

## 8. Sel tafsir — dikunci sebelum satu hakim dijalankan

| pola | tafsir |
|---|---|
| **lulus** (CI mengecualikan 0,5) | Gemini menyepakati Alvn di atas kebetulan pada bahan yang sama tempat hakim F269 gagal. Status: **kandidat penyaring**, wajib replikasi. **Tetap bukan pemilih** sampai Alvn mengubah §4 |
| **gagal** | **tidak informatif** — daya 0,72 bahkan pada hakim seakurat oracle. DILARANG disimpulkan "Gemini tidak bisa menilai" |
| kesepakatan ≈ 0,5 atau di bawahnya pada **J** (pasangan berjarak preferensi terbesar) | hakim gagal pada pasangan termudah yang proyek ini punya. **Jalur hakim model ditutup** untuk tugas ini sampai alat lain diusulkan |
| batas bawah selang **di atas plafon** | bendera merah: kecocokan terhadap derau penilai, atau kebocoran |
| **lantai §7 gagal** | seluruh ronde tidak dapat dibaca |

## 9. Larangan

- Menambah/membuang perbandingan sesudah hasilnya terlihat.
- Mengubah pertanyaan, opsi, ukuran render, prompt hakim, atau jumlah invokasi.
- Memakai hasil ronde ini sebagai pemilih. **`ATURAN-HARNESS` §4 tidak berubah
  oleh ronde ini**; hanya Alvn yang boleh mengubahnya.
- **Menimpa `KONSEP-01/verdict-s1.json`.** Vonis Gemini disimpan pada berkas
  terpisah `JUDGE-07/gemini-konsep01-s1.json` dan **tidak pernah** menjadi
  masukan `KONSEP-01/analisis.py`.
- Membuka `board-key-s1.json` sebelum `verdict-s1.json` Alvn tersimpan.
- Menyimpulkan sesuatu tentang **mutu** lengan mana pun. Ronde ini tentang
  **alat**, sama seperti JUDGE-06.

## 10. Penyimpangan yang dinyatakan di muka

Dua, keduanya nyata dan tidak disembunyikan:

1. **Penyajian gambar.** `hermes chat` menerima **satu** gambar per kueri, jadi
   dua kartu digabung berdampingan menjadi satu PNG. **Tiap kartu tetap
   dirender 1:1 pada 1440×900**; yang berubah pengantarannya, bukan rendernya.
   Konsekuensi yang diterima: hakim melihat kedua kartu serentak dalam satu
   bidang 2880×900 — berbeda dari manusia yang melihatnya dalam iframe
   berdampingan, tetapi ukuran render per kartu identik.
2. **Jalur invokasi baru.** Hermes CLI di cortex, bukan jalur yang menjalankan
   JUDGE-05/06. Model juga baru. Keduanya memang yang sedang diuji.

## 11. Deklarasi arah kontaminasi

- Saya (agent) **sudah membaca `board-key-s2.json`** KONSEP-01 saat audit
  `105.md`. Karena itu saya **tidak membuka satu pun kartu** — tidak sesi 1,
  tidak sesi 2, tidak kartu ronde retro — dan render kartu dilakukan oleh skrip
  tanpa saya melihat keluarannya.
- Saya **mengharapkan Gemini gagal**, karena dua hakim sebelumnya gagal dan
  karena kelulusannya akan membebani proyek dengan pekerjaan replikasi.
  Maka: **kelulusan adalah bukti yang harus dicurigai lebih keras**, bukan
  lebih longgar. Bendera §8 baris keempat ada justru untuk itu.
