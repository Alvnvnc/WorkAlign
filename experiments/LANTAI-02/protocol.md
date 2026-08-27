# LANTAI-02 — praregistrasi

Ditulis 18 Agustus 2026, **sebelum** board dibuat dan sebelum satu jawaban ada.
Jurnal pembuka `halusinasi/95.md`, sha256
`c82c79bfc260dec0bea51a45071cabce211641e10d3d8c7743fb407638cc84e0`.

**Sesi ini wajib dijalankan pada hari kalender yang berbeda dari LANTAI-01
(18 Agustus 2026).** Bila dijalankan pada hari yang sama, ia **bukan** pengukuran
antar-sesi dan wajib dilaporkan begitu — tanggal pengisian dicatat di
`verdict.json` saat vonis disimpan.

Tidak ada halaman baru. Seluruh materi artefak lama yang tidak disunting.

## 1. Pertanyaan

**Apakah jawaban yang sama muncul lagi pada hari yang berbeda.**

F263 menemukan bahwa pasangan yang sama berbalik di dalam sesi EXPERT-PAIR-03
lalu dijawab sama tiga kali di LANTAI-01. Rancangan lantai proyek ini (F258,
F262) menaruh kedua penyajian dalam satu sesi, jadi ia tidak pernah bisa melihat
efek kesempatan. Ronde ini melihatnya.

## 2. Rancangan — identik dengan LANTAI-01 kecuali harinya

| pasangan | isi | penyajian |
|---|---|---|
| **I — identik** | `BAHASA-01/runs/W-K/index.html` melawan salinannya sendiri | 4 |
| **J — jauh** | `EXPERT-PAIR-02/runs/B2-K` melawan `B2-H` | 3 |
| **D — dekat** | `EXPERT-PAIR-03/runs/G-K` melawan `G-E` | 3 |

Pertanyaan, opsi, dan ukuran render **tidak berubah**: satu pertanyaan, pilihan
biner tanpa opsi "sama", render 1:1. ATURAN-HARNESS §4 (amandemen 18 Agustus
2026) melarang mengubahnya untuk membuat jawaban terasa lebih mantap.

Yang berubah hanya kode, urutan, sisi, dan hari. Benih:
`sha256("LANTAI-02|" + sha256(protocol.md))`. Sisi bergantian antar-penyajian;
dua penyajian pasangan yang sama tidak pernah berdempetan; kartu ditambal ke
ukuran bita seragam.

## 3. Ukuran

1. **Modus tiap pasangan per sesi** — anggota mana yang dipilih terbanyak.
2. **Kecocokan modus antar-sesi** — apakah modus LANTAI-02 sama dengan LANTAI-01.
3. **Laju kecocokan per penyajian** terhadap modus gabungan kedua sesi, dihitung
   pada pasangan tak-identik saja (12 penyajian gabungan).
4. **Sisi pada pasangan identik**, digabung kedua sesi (8 penyajian).

## 4. Sel tafsir — dikunci sebelum data ada

| pola | tafsir |
|---|---|
| modus **J berbalik** antar-sesi | ketidakstabilan antar-sesi terbukti pada jarak preferensi terbesar yang proyek ini punya. Tiga penyajian dalam satu sesi **tidak cukup**, dan langkah berikutnya harus **mengganti tugasnya**, bukan menambah halaman |
| modus **D berbalik** antar-sesi | pasangan berselisih kecil tidak dapat diputuskan oleh tugas ini pada jumlah penyajian mana pun yang praktis; pasangan seperti itu wajib dilaporkan sebagai **seri**, bukan sebagai kemenangan |
| modus J **dan** D sama di kedua sesi | modusnya stabil walau penyajian tunggalnya berderau. Aturan yang mengikat run berikutnya: satu klaim menuntut **kesepakatan modus pada ≥ 2 sesi berbeda hari, masing-masing ≥ 3 penyajian** — yakni ≥ 6 penyajian, bukan satu pilihan tunggal |
| J unanim 3/3 di sesi ini | 2/3 pada LANTAI-01 adalah efek kesempatan; syarat dua sesi **tetap berlaku**, karena satu sesi unanim tidak dapat membedakan dirinya dari kebetulan |
| pasangan identik ≥ 7 dari 8 pada satu sisi | tanda **bias posisi** (peluang ≈ 0,07 bila fair — **lemah**, dan dinyatakan lemah sekarang). 8 dari 8 ≈ 0,008 — masih satu penilai |
| pasangan identik terbelah | tidak ada bukti bias posisi pada n = 8. **Bukan** bukti ketiadaan bias |

Satu penilai, dua sesi, sepuluh perbandingan per sesi: **studi kasus**, tanpa p,
tanpa CI. Angka "≈ 0,07" di atas adalah peluang binomial murni untuk membaca
sebuah bendera, bukan uji hipotesis atas manusia.

## 5. Deklarasi arah kontaminasi

Penilai sudah melihat ketiga pasangan ini sekali di LANTAI-01. **Ingatan
menaikkan kekonsistenan semu.** Maka:

- **hasil tidak stabil = bukti kuat** bahwa alatnya berderau (ia melawan bantuan
  ingatan);
- **hasil stabil = bukti lemah** (ingatan sudah menguntungkannya).

Konsekuensinya keras dan ditulis di muka: bahkan bila kedua sesi sepakat penuh,
itu **tidak** cukup untuk menyebut tugas dua-pilihan andal — ia hanya cukup untuk
menaikkan syaratnya menjadi dua sesi.

## 6. Larangan

- Mengubah pertanyaan, menambah opsi "sama", atau mengubah ukuran render.
- Menjalankan sesi ini pada hari yang sama dengan LANTAI-01 lalu menyebutnya
  antar-sesi.
- Memakai hasilnya untuk mengatakan apa pun tentang halaman, lengan, atau aturan
  desain mana pun.
- Menyunting artefak run lain.
- Membuka `board-key.json` sebelum `verdict.json` tersimpan.
