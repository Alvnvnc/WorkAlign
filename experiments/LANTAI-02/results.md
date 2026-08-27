# LANTAI-02 — hasil

Praregistrasi `protocol.md` sha
`ca9a0475f8637ad124042bac2a19d96187da474c809dbb6d5afa4b1d454e7d22`, ditulis
sebelum board dibuat. Jurnal pembuka `halusinasi/95.md`. Tidak ada halaman baru.

## Syarat rancangan yang GAGAL, dan itu hal pertama yang harus dibaca

§2 menuntut sesi ini dijalankan pada **hari kalender yang berbeda** dari
LANTAI-01. Ia tidak. Kedua vonis disimpan pada 18 Agustus 2026, terpisah
**sekitar 20 menit** (`../LANTAI-01/verdict.json` 20:20:01, `verdict.json`
20:39:50 — mtime, bukan klaim).

Maka menurut protokolnya sendiri: **ronde ini bukan pengukuran antar-sesi**, dan
seluruh sel §4 yang berbicara tentang "antar-sesi" **tidak berlaku**. Yang
terukur adalah pengulangan pada sesi kedua **di hari yang sama, 20 menit
kemudian** — yaitu kesempatan yang hampir seluruhnya berbagi keadaan dengan
sesi pertama.

Konsekuensi langsung: **amandemen ATURAN-HARNESS §4 yang baru dipasang hari ini
belum terpenuhi.** Ia menuntut keandalan antar-sesi terukur; ini bukan itu.

## Angka, apa adanya

| pasangan | sesi 1 | sesi 2 | modus cocok |
|---|---|---|---|
| **J — jauh** (`B2-K` lawan `B2-H`) | 2/3 → B2-K | 2/3 → B2-K | ya |
| **D — dekat** (`G-K` lawan `G-E`) | 3/3 → G-K | 2/3 → G-K | ya |
| **I — identik** | sisi A 3 · B 1 | sisi A 2 · B 2 | — |

- **Laju kecocokan per penyajian** terhadap modus gabungan, pasangan tak-identik:
  **9 dari 12**.
- **Sisi pada pasangan identik, digabung:** A 5 · B 3 dari 8 → tidak ada bukti
  bias posisi pada n = 8, dan itu **bukan** bukti ketiadaan bias.
- Pasangan D melintasi ketiga sesi yang pernah menanyakannya (F262, LANTAI-01,
  LANTAI-02): **6 dari 8** penyajian ke `G-K`. Pasangan J: **4 dari 6** ke `B2-K`.

## Apa yang boleh dibaca dari ini

**Boleh:** modus tiga penyajian ternyata **dapat diulang** pada sesi kedua di
hari yang sama, pada kedua pasangan tak-identik. Itu lebih baik daripada yang
saya duga sesudah F262.

**Tidak boleh:** menyebutnya stabilitas antar-hari. Dua deklarasi yang dikunci
sebelum data ada melawan pembacaan itu, dan keduanya menekan ke arah yang sama:

1. **§5 — ingatan menaikkan kekonsistenan semu.** Penilai sudah melihat ketiga
   pasangan ini 20 menit sebelumnya. Hasil stabil karena itu **bukti lemah**;
   hasil tidak stabil akan menjadi bukti kuat.
2. **§2 — syarat hari gagal.** Jarak 20 menit adalah kesempatan yang sama, bukan
   kesempatan lain.

Dan yang paling menentukan tetap tidak berubah: **J tidak pernah unanim.** Dua
sesi, dua kali 2/3, keduanya dengan satu penyajian yang membelot ke `B2-H` —
lengan yang pada F253 mendarat terakhir pada 3 dari 3 brief. Demosi F263 atas
F236, F253, dan F258 **tetap berdiri**.

## Berapa penyajian yang dibutuhkan — ilustrasi, bukan pengukuran

Laju kecocokan per penyajian **9/12 = 0,75**. Bila — dan ini pengandaian yang
hampir pasti salah — penyajian saling bebas dengan peluang cocok 0,75, maka:

| jumlah penyajian | peluang mayoritasnya menunjuk modus yang benar |
|---|---|
| 1 | 0,75 |
| 3 | 0,84 |
| 5 | 0,90 |
| 3, dan menuntut **unanim** | 0,42 |

Baris terakhir yang paling berguna: menuntut unanimitas pada tiga penyajian
akan **membuang lebih dari separuh** pasangan yang sebenarnya punya arah — persis
yang terjadi pada EXPERT-PAIR-03, yang dibatalkan oleh satu pembalikan.

**Kenapa tabel ini ilustrasi dan bukan hasil:** penyajian di dalam satu sesi jelas
tidak saling bebas (mereka berbagi kesempatan, urutan, dan kelelahan), 0,75
sendiri berasal dari 12 penyajian satu penilai, dan tabel ini tidak punya CI.
Ia dipasang untuk menunjukkan **bentuk** biayanya, bukan besarnya.

## Yang masih belum diukur, dan itu tetap yang paling penting

Keandalan **antar-hari**. Tiga sesi sudah dijalankan; ketiganya pada 18 Agustus
2026. Pertanyaan yang membuka LANTAI-01 masih terbuka.

Rancangan yang menutupnya tidak berubah dan sudah ada: board LANTAI-02 dapat
dibuat ulang dengan benih baru dan dijalankan pada hari lain. Ingatan penilai
akan lebih lemah pada jarak sehari, dan itu memperkuat, bukan memperlemah,
nilainya.

## Berkas

`protocol.md` · `generate-board.py` · `board/judge.html` · `board-key.json` ·
`verdict.json` sha `805fbc88ffdd59c17ecb1c1cd7df3f9469f973b8c57b1976e08a6f240eb058ac`
(memuat tanggal pengisian dan bendera syarat hari) · `analyze-lantai2.py` ·
`decision.json`.
