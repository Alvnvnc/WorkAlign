# LANTAI-03 — hasil

20 Agustus 2026. Praregistrasi `protocol.md` sha
`8416bfb4e785af2a6c1f293cf2b24504458139cb3421945d81c40af40458e37d`, ditulis
sebelum board dibuat. Jurnal pembuka `halusinasi/97.md` sha `a31e7b8d…`.
**Tidak ada halaman baru dibangun**; seluruh materi artefak lama yang tidak
disunting, instrumen identik dengan F258, F262, F263, dan F264.

## Syarat rancangan yang untuk pertama kalinya TERPENUHI

§1 menuntut hari kalender berbeda. Sesi hari-1 **2026-08-18** (LANTAI-01 dan
LANTAI-02, keduanya hari itu); sesi ini **2026-08-20**, jarak **dua hari**.

Tanggalnya tidak saya klaim: papan menuliskan stempel waktu peramban ke dalam
teks yang disalin (`verdict.json` `_stempel_peramban` = `2026-08-20T23:15:59+07:00`),
dan `analyze-lantai3.py` menghitung ulang syaratnya dari situ
(`decision.json` `syarat_hari_berbeda_terpenuhi: true`, `jarak_hari_terkecil: 2`).
Skrip itu di-hash **sebelum** satu jawaban masuk:
`board/board-receipt.json` `analyzer_sha256_sebelum_vonis` = `f3d31fb0…`.

**Ini pengukuran antar-hari pertama yang sah di proyek ini.** Pertanyaan yang
membuka LANTAI-01 pada 18 Agustus akhirnya punya jawaban.

## Hasil

Sepuluh perbandingan, satu penilai, pilihan biner tanpa opsi "sama".
`verdict.json` sha `eb69a37a93d506ba5a6673b27df8e2b3443de446f778169e69c368b8b63bdb8e`.

| pasangan | hari-1 (18 Agu, 2 sesi) | LANTAI-03 (20 Agu) | modus antar-hari |
|---|---|---|---|
| **J — jauh** (`B2-K` lawan `B2-H`) | 4/6 → `B2-K` (2/3 · 2/3) | **3/3 → `B2-K`** | **COCOK** |
| **D — dekat** (`G-K` lawan `G-E`) | 5/6 → `G-K` (3/3 · 2/3) | **2/3 → `G-E`** | **BERBALIK** |
| **I — identik** | sisi A 5 · B 3 | sisi A 1 · B 3 | — |

- Laju kecocokan per penyajian terhadap modus gabungan tiga sesi, pasangan
  tak-identik: **13 dari 18**.
- Sisi pada pasangan identik, digabung tiga sesi: **A 6 · B 6 dari 12**.
- Riwayat penuh pasangan D termasuk dua penyajian EXPERT-PAIR-03 (deskriptif;
  board itu menanyakan dua pertanyaan, jadi hanya pertanyaan authored yang
  sebanding): **7 dari 11** ke `G-K`.

## Sel yang menyala — dikunci di §4 sebelum satu jawaban ada

> **modus D berbalik, J cocok** → pasangan berselisih kecil tidak dapat
> diputuskan tugas ini pada jumlah penyajian yang praktis. Pasangan seperti itu
> wajib dilaporkan **seri**, bukan kemenangan. Alat boleh dipakai **hanya** untuk
> pasangan berselisih besar, dan "besar" wajib didefinisikan **sebelum** run.

Sel kedua yang ikut menyala, dan sengaja dilucuti daya klaimnya di muka:

> **J unanim 3/3 pada sesi ini** → dicatat, **tidak dipakai**. Peluangnya 0,25
> pada lemparan koin.

Ini kali pertama J unanim dalam tiga sesi (2/3 · 2/3 · 3/3). Menariknya justru
sesi dengan ingatan paling lemah yang paling mantap — tetapi tiga penyajian
tidak bisa membedakan itu dari kebetulan, dan selnya sudah bilang begitu sebelum
angkanya ada.

## Audit proporsi pasca-data — supaya angka modus tidak dibaca terlalu besar

`audit-proporsi.py` → `audit-proporsi.json`. **Ditulis sesudah data**, deskriptif,
dan **tidak dapat mengubah vonis**: sel keputusan §4 berbasis modus dan sudah
dijalankan oleh skrip yang di-hash sebelum vonis. Bentuknya meniru audit pasca-data
JUDGE-03 (F234). Null yang dipakai adalah yang paling murah hati kepada alat ini:
lemparan koin adil.

| proporsi | k/n | CI 95% (Wilson) | p dua-sisi vs koin |
|---|---|---|---|
| J, gabungan 3 sesi | 7/9 = 0,7778 | **[0,4526 · 0,9368]** | 0,1797 |
| D, gabungan 3 sesi | 6/9 = 0,6667 | **[0,3542 · 0,8794]** | 0,5078 |
| I, sisi terbanyak | 6/12 = 0,5000 | **[0,2538 · 0,7462]** | 1,0 |
| laju kecocokan penyajian | 13/18 = 0,7222 | [0,4913 · 0,8750] | — |

**Keempat selang memuat 0,5.** Tidak satu pun proporsi di ronde ini memisahkan
dirinya dari lemparan koin pada n yang ada. Baris terakhir bahkan optimistis
menurut konstruksi: penyajian dalam satu sesi berbagi kesempatan, urutan, dan
kelelahan, dan modus pembandingnya diturunkan dari data yang sama.

Yang memisahkan J dari D **bukan** angka-angka itu, melainkan sel §4 yang dikunci
sebelum data ada. Aturan keputusan boleh mengikat tanpa signifikansi; yang tidak
boleh adalah menyebut aturan itu sebagai bukti keandalan.

Peluang kebetulan untuk kesepakatan modus sendiri tinggi: **0,5 untuk dua sesi,
0,25 untuk tiga**. Kesepakatan modus adalah bendera, bukan bukti.

## Arah kontaminasi — dan kenapa hasil D lebih berat daripada hasil J

§5 dikunci sebelum data: penilai sudah melihat ketiga pasangan **dua kali**, jadi
ingatan dan kebiasaan menjawab bekerja ke arah kestabilan.

- **J stabil = bukti LEMAH.** Ingatan sudah menguntungkannya.
- **D berbalik = bukti KUAT.** Ia melawan bantuan ingatan, dan tetap berbalik —
  pada pasangan yang di LANTAI-01 dijawab 3/3 sama.

Jadi pembacaan yang jujur bukan "alatnya lumayan stabil", melainkan: **selisih
sekecil D tidak dapat dipegang bahkan ketika ingatan membantu.** D sudah pernah
berbalik di dalam satu sesi (F262), lalu stabil dua sesi (F263, F264), lalu
berbalik lagi lintas-hari. Empat kesempatan, tiga arah berbeda.

## Bias posisi

Sisi pada pasangan identik **6–6 dari 12**, p dua-sisi 1,0. Tidak ada bukti bias
posisi pada n = 12, dan itu **bukan** bukti ketiadaan bias — n = 12 hanya bisa
menandai bias yang sangat besar (≥ 10 dari 12 baru menjadi bendera pada 0,0386).

## Apa yang ini ubah, dan apa yang TIDAK

**Berubah — alat penilaian punya aturan pemakaian untuk pertama kalinya:**

1. Tugas dua-pilihan boleh dipakai sebagai pemilih **hanya** untuk pasangan
   berselisih besar, dengan "besar" **didefinisikan sebelum run**.
2. Pasangan berselisih kecil dilaporkan **seri**. Bukan "menang tipis", bukan
   "arah menuju", bukan "cenderung".
3. Vonis menuntut **kesepakatan modus pada ≥ 2 sesi berbeda hari, masing-masing
   ≥ 3 penyajian**. Satu sesi tidak cukup, berapa pun unanimnya.
4. Menambah penyajian **bukan** obatnya. Yang perlu diperbesar adalah **selisih
   antar-lengan**, bukan jumlah pertanyaan — D punya sembilan penyajian dan tetap
   tidak terputuskan.

**Tidak berubah:**

- **F236, F253, dan F258 tetap didemosi.** Ketiganya bersandar pada satu sesi;
  demosi F263 berdiri.
- Gerbang tetap dilarang menjadi pemilih (ATURAN-HARNESS §4). Ronde ini menambah
  aturan pemakaian penilai manusia, bukan mengembalikan gerbang.
- Tidak ada klaim apa pun tentang M4+M5, bahasa desain, P1–P8, house UI, atau
  PROD-01. §7 melarangnya dan tidak ada di sini.

## Satu hutang yang harus dibayar sebelum pilot

§4 menuliskan definisi "besar" sebagai *"selisih M4 sekurangnya sebesar selisih
positif-negatif EXPERT-REF-02, dibaca dari berkasnya"*. Kalimat itu **ambigu**:
"selisih positif-negatif" bisa dibaca sebagai jarak antar-populasi
(min positif − maks negatif) atau sebagai selisih rata-rata. Saya menulisnya
sebelum data ada dan tidak menyadari ambiguitasnya.

Ia diselesaikan di praregistrasi pilot, **bukan di sini**, dan diselesaikan
dengan jangkar yang lebih dekat: J dan D sendiri sudah menjadi dua titik
kalibrasi — satu pasangan yang tugas ini **bisa** pegang lintas-hari dan satu
yang **tidak**. Mengukur keduanya pada sumbu yang sama memberi lantai empiris,
bukan lantai pinjaman. Bahwa jangkar itu dipilih **sesudah** melihat hasil
LANTAI-03 dinyatakan di muka di sana.

## Aturan berhenti dipatuhi

§6: ini ronde lantai terakhir pada ketiga pasangan ini. Penyajian keempat akan
lebih banyak mengukur ingatan daripada penilaian. Langkah berikutnya pilot
`96.md`, dengan aturan pemakaian penilai di atas.

## Berkas

`protocol.md` sha `8416bfb4…` · `analyze-lantai3.py` sha `f3d31fb0…` (di-hash
sebelum vonis) · `generate-board.py` sha `86d2a109…` · `board/judge.html` sha
`9ba31148…` · `board/board-receipt.json` · `board-key.json` (dibuka sesudah
vonis) · `verdict.json` sha `eb69a37a…` · `decision.json` · `audit-proporsi.py`
+ `audit-proporsi.json` (pasca-data, deskriptif).
