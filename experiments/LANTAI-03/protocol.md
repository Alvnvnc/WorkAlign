# LANTAI-03 — praregistrasi

Ditulis 20 Agustus 2026, **sebelum** board dibuat dan sebelum satu jawaban ada.
Jurnal pembuka `halusinasi/97.md`, sha256
`a31e7b8dc0fb849a7ad373bd3131f38a38fd0b3b17909ac9b326e7b436147050`.

**Tidak ada halaman baru dibangun.** Seluruh materi adalah artefak lama yang
tidak disunting, sama persis dengan LANTAI-01 dan LANTAI-02.

## 1. Pertanyaan

**Apakah modus jawaban bertahan melintasi hari kalender.**

LANTAI-02 dirancang untuk menjawab ini dan gagal pada syaratnya sendiri: kedua
sesi jatuh pada 18 Agustus 2026, terpisah 20 menit (F264). Ronde ini menjawabnya
dengan jarak **dua hari** — sesi hari-1 pada 18 Agustus, sesi ini pada 20 Agustus
atau sesudahnya.

Syarat hari **diperiksa mesin** oleh `analyze-lantai3.py`, memakai stempel waktu
yang ditulis papan itu sendiri saat jawaban disalin, dengan mtime `verdict.json`
sebagai pembanding. Bila syarat gagal, skrip menolak menyebut hasilnya
antar-hari — persis seperti `analyze-lantai2.py` menolak.

## 2. Rancangan — identik dengan LANTAI-01 dan LANTAI-02 kecuali harinya

| pasangan | isi | penyajian |
|---|---|---|
| **I — identik** | `BAHASA-01/runs/W-K/index.html` melawan salinannya sendiri | 4 |
| **J — jauh** | `EXPERT-PAIR-02/runs/B2-K` melawan `B2-H` | 3 |
| **D — dekat** | `EXPERT-PAIR-03/runs/G-K` melawan `G-E` | 3 |

Pertanyaan, opsi, dan ukuran render **tidak berubah**: satu pertanyaan
(*"mana yang lebih authored / lebih sedikit terasa generic AI?"*), pilihan biner
tanpa opsi "sama", render 1:1 pada 1440×900. ATURAN-HARNESS §4 melarang
mengubahnya untuk membuat jawaban terasa lebih mantap; mengubahnya memutus
kesebandingan dengan F258, F262, F263, dan F264.

Yang berubah hanya kode, urutan, sisi, dan hari. Benih:
`sha256("LANTAI-03|" + sha256(protocol.md))`. Sisi bergantian antar-penyajian;
dua penyajian pasangan yang sama tidak pernah berdempetan; kartu ditambal ke
ukuran bita seragam (16 000).

**Dua penguatan di luar instrumen**, keduanya tidak menyentuh apa yang dilihat
atau ditanyakan kepada penilai:

1. `analyze-lantai3.py` ditulis dan di-hash **sebelum** vonis masuk. Di LANTAI-01
   dan LANTAI-02 ia ditulis sesudah vonis, sehingga tidak ada yang mencegah
   skripnya disetel pada datanya.
2. Papan menuliskan **stempel waktu pengisian** ke dalam teks yang disalin
   (jam peramban penilai). Sebelumnya tanggal ditulis oleh saya saat menyimpan.

## 3. Ukuran

Dihitung pada pasangan tak-identik (J, D) kecuali disebut lain.

1. **Modus tiap pasangan pada sesi ini** — anggota mana yang dipilih terbanyak
   dari tiga penyajian. Tiga ganjil, jadi tidak ada seri.
2. **Modus hari-1** — modus gabungan LANTAI-01 + LANTAI-02 (enam penyajian per
   pasangan, keduanya 18 Agustus). Ini pembanding utamanya, karena kedua sesi itu
   berbagi hari dan karena itu berbagi kesempatan.
3. **Kecocokan modus antar-hari** — apakah modus sesi ini sama dengan modus
   hari-1. Dilaporkan juga terhadap LANTAI-01 dan LANTAI-02 satu per satu.
4. **Laju kecocokan per penyajian** terhadap modus gabungan tiga sesi
   (18 penyajian tak-identik).
5. **Sisi pada pasangan identik**, digabung tiga sesi (12 penyajian).
6. **Riwayat penuh pasangan D**, termasuk dua penyajian EXPERT-PAIR-03 (F262):
   11 penyajian. Dilaporkan deskriptif; EXPERT-PAIR-03 memakai board lain, jadi
   ia bukan bagian dari perbandingan antar-sesi yang dikunci di §4.

## 4. Sel tafsir — dikunci sebelum data ada

Pembanding pada semua sel adalah **modus hari-1** (§3 ukuran 2).

| pola | tafsir |
|---|---|
| modus **J cocok** dan modus **D cocok** | Modus tiga penyajian bertahan melintasi jarak dua hari. Aturan yang mengikat run berikutnya: satu klaim menuntut **kesepakatan modus pada ≥ 2 sesi berbeda hari, masing-masing ≥ 3 penyajian** (≥ 6 penyajian). **Unanimitas tidak dituntut**: ilustrasi LANTAI-02 menunjukkan syarat unanim pada tiga penyajian membuang lebih dari separuh pasangan yang punya arah, dan itulah yang membatalkan EXPERT-PAIR-03. Status alat naik dari "tidak berdaya" menjadi **berdaya pada resolusi modus lintas-hari, untuk pasangan sekelas J dan D**. Ini **tidak** menghidupkan kembali F236, F253, atau F258 — ketiganya bersandar pada satu sesi dan tetap didemosi F263 |
| modus **J berbalik** | Ketidakstabilan antar-hari terbukti pada pasangan dengan jarak preferensi manusia terbesar yang proyek ini punya. Langkah berikutnya **mengganti tugasnya**, bukan menambah penyajian: tugas dua-pilihan dilarang dipakai sebagai pemilih sampai alat penggantinya dikarakterisasi lebih dulu. Pilot `96.md` tetap boleh dibangun, tetapi **tanpa vonis pemilih** — boardnya disimpan sampai ada alat yang sah |
| modus **D berbalik**, J cocok | Pasangan berselisih kecil tidak dapat diputuskan tugas ini pada jumlah penyajian yang praktis. Pasangan seperti itu wajib dilaporkan **seri**, bukan kemenangan. Alat boleh dipakai **hanya** untuk pasangan berselisih besar, dan "besar" wajib didefinisikan sebelum run — untuk pilot berikutnya definisinya: lengan yang berbeda pada M4 (rentang tipe) sekurangnya sebesar selisih positif-negatif EXPERT-REF-02, dibaca dari berkasnya, bukan disalin |
| **keduanya berbalik** | Sel "J berbalik" berlaku, diperkuat. Tidak ada pembacaan lain yang diizinkan |
| pasangan identik **≥ 10 dari 12** pada satu sisi | Tanda **bias posisi**. Peluang binomial bila fair: ≥10 = 0,0386 · ≥11 = 0,0063 · 12 = 0,00049. Ini **satu penilai**, jadi angka itu bendera, bukan uji hipotesis. Kewajiban yang mengikat: setiap run dua-pilihan berikutnya **menyeimbangkan sisi secara desain**, bukan mengacaknya saja |
| pasangan identik **terbelah** (< 10 dari 12) | Tidak ada bukti bias posisi pada n = 12. **Bukan** bukti ketiadaan bias |
| J **unanim 3/3** pada sesi ini | Dicatat, **tidak dipakai**. Satu sesi unanim tidak dapat membedakan dirinya dari kebetulan: peluangnya 0,25 pada lemparan koin |

**Kekuatan bukti, dinyatakan di muka.** Satu penilai, tiga sesi, sepuluh
perbandingan per sesi: **studi kasus**, tanpa p, tanpa CI. Kesepakatan modus pada
tiga sesi punya peluang 0,25 bila jawabannya lemparan koin — jadi kesepakatan
penuh sekalipun **bukan** bukti kuat, dan itu ditulis sebelum datanya ada supaya
tidak dibaca lebih besar daripada yang bisa ia tanggung.

## 5. Deklarasi arah kontaminasi

Penilai sudah melihat ketiga pasangan ini **dua kali** (18 Agustus). Ingatan dan
kebiasaan menjawab bekerja ke satu arah:

- **hasil tidak stabil = bukti kuat** bahwa alatnya berderau;
- **hasil stabil = bukti lemah**, karena ingatan sudah menguntungkannya.

Maka bahkan kesepakatan penuh **tidak** cukup menyebut tugas dua-pilihan andal.
Paling jauh ia menaikkan syarat pemakaiannya menjadi modus lintas-hari.

## 6. Aturan berhenti

**Ini ronde lantai terakhir pada ketiga pasangan ini.** Penyajian keempat dan
seterusnya akan lebih banyak mengukur ingatan daripada penilaian. Apa pun
hasilnya, langkah berikutnya adalah pilot `96.md`, dengan aturan pemakaian
penilai yang dipilih sel §4 — bukan oleh pembacaan saya sesudah melihat angkanya.

## 7. Larangan

- Mengubah pertanyaan, menambah opsi "sama", atau mengubah ukuran render.
- Menjalankan sesi ini pada 18 Agustus 2026 lalu menyebutnya antar-hari.
- Memakai hasilnya untuk mengatakan apa pun tentang halaman, lengan, atau aturan
  desain mana pun — termasuk M4+M5, bahasa desain, P1–P8, house UI, dan PROD-01.
- Menyunting artefak run lain. Kartu board adalah salinan; artefak asli milik
  BAHASA-01, EXPERT-PAIR-02, dan EXPERT-PAIR-03 tidak disentuh, sehingga vonis
  vet run-run itu tetap segar.
- Membuka `board-key.json` sebelum `verdict.json` tersimpan.
- Menyunting `analyze-lantai3.py` sesudah vonis masuk. Bila skripnya salah,
  perbaikannya dicatat sebagai audit terpisah dengan sha lama dan sha baru
  keduanya dilaporkan.
