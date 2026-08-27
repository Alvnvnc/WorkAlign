# SELISIH-01 — hasil

20 Agustus 2026. Praregistrasi `protocol.md` sha
`61b053e1f45a77bf1f78674c12f63713443465f93f500ff72e6ba385cb357deb`, ditulis
sebelum satu angka dihitung. Jurnal pembuka `halusinasi/98.md` sha `5e7cb249…`.

Tidak ada halaman dibangun, tidak ada tangkapan baru, tidak ada manusia ditanya.
Keempat artefak dipakai sebagai **batu ukur**, bukan peserta.

## Lantai lebih dulu

| lantai | nilai | asalnya |
|---|---|---|
| ekstraksi | **0,00000 di enam saluran** | `jarak.json` blok `floor` — berkas yang sama dihitung dua kali |
| tangkapan | **0,00000 di enam saluran** | `rep1.png` dan `rep2.png` tiap lengan **byte-identik** (sha256 sama), dan keduanya tetap dimasukkan sebagai `controlPairs` supaya nolnya muncul di keluaran |

Kedua lantai nol persis, jadi setiap angka di bawah ini nyata sampai digit
terakhir yang dicetak. Alat `tools/visual-distance.js` dipakai apa adanya.

## Angka

Jangkar: **J** = `B2-K` lawan `B2-H` (tugas dua-pilihan **bisa** pegang
lintas-hari, 7/9 penyajian, F265) · **D** = `G-K` lawan `G-E` (modusnya
**berbalik** lintas-hari, F265).

| sumbu | J | D | J/D | informatif (J > D)? |
|---|---:|---:|---:|---|
| neural — rupa global (DINOv2) | 0,02695 | 0,07151 | 0,38 | — |
| **ink — sebaran terang spasial** | **0,06206** | 0,04494 | 1,38 | **ya** |
| tone — distribusi terang global | 0,04075 | 0,09230 | 0,44 | — |
| chroma — palet terlihat | 0,01612 | 0,08844 | 0,18 | — |
| **edge — kepadatan detail (linear)** | **0,10429** | 0,07070 | 1,48 | **ya** |
| **edgeVis — kepadatan detail terlihat** | **0,04997** | 0,03511 | 1,42 | **ya** |
| M4 — rentang tipe (DOM, definisi F261) | 0,19 | 8,76 | **0,02** | — |

Sumber: `jarak.json` · `m4.json` · penerapan aturan oleh mesin di
`terapkan-aturan.py` → `usulan.json`.

**Penjaga reproduksi M4 lulus 4/4.** Fungsi pengukurnya tidak diketik ulang — ia
dipotong dari teks `EXPERT-REF-02/uji-mekanisme.js` saat jalan — dan wajib
mereproduksi keempat angka negatif F261 sebelum angka jangkar boleh ditulis:
A1 **5,20** · N4 **5,44** · B5 **5,20** · X1 **5,04**, keempatnya cocok persis.
Rentang tipe tiap lengan: `B2-K` 3,81 · `B2-H` 4,00 · `G-K` 3,81 · `G-E` 12,57.

## Aturan §4 diterapkan mesin

Tiga saluran informatif: **ink, edge, edgeVis**. Ambang **usulan** untuk kata
"besar" = nilai J pada ketiganya:

> **ink ≥ 0,06206 · edge ≥ 0,10429 · edgeVis ≥ 0,04997**

## Dan sekarang bagian yang melucuti ambang itu

**Tiga dari tujuh sumbu adalah persis harapan kebetulan.** Setiap sumbu punya
peluang 0,5 memberi J > D bila tidak ada kaitan sama sekali; harapannya **3,5
dari 7**, dan peluang mendapat **sekurangnya** 3 adalah **0,7734**
(`usulan.json → lantai_kebetulan`). Pemilihan saluran ini **tidak membawa bukti**.

Lebih buruk daripada itu: **sumbu yang tidak setuju, tidak setujunya lebih
keras.** Yang informatif setuju pada faktor 1,38–1,48×; yang membalik membalik
pada 0,38 · 0,44 · **0,18** · **0,02**. Kalau ada sumbu yang "menjelaskan"
keterputusan, ia tidak terlihat di sini.

Maka status ambang di atas persis seperti yang §5 kunci sebelum angkanya ada:
**KEPUTUSAN, bukan pengukuran** — sekelas titik kerja kepadatan 0,0600 yang
ATURAN-HARNESS §4 sebut keputusan biaya Alvn. Ia ditulis sebagai *usulan* dan
menunggu pengesahan. Dua titik tidak punya selang kepercayaan dan tidak ada satu
pun dikarang di sini.

## Hasil paling tajam ronde ini, dan ia merugikan rencana saya sendiri

**M4 — mekanisme dengan pemisahan terbersih yang proyek ini pernah punya —
membalik pada dua jangkar ini, dan membaliknya 46×.**

F261 memberi M4 pemisahan tanpa tumpang tindih sama sekali: positif 10,00 ·
26,64 · 40,80 lawan negatif 5,20 · 5,44 · 5,20 · 5,04. Di sini:

- pasangan yang penilai **bisa** putuskan lintas-hari (J) berbeda **0,19** pada M4;
- pasangan yang penilai **tidak bisa** putuskan (D) berbeda **8,76**.

Dan D bukan pasangan sembarangan: `G-K` adalah house UI menurut P1–P8, `G-E`
adalah lengan yang **dibangun dari M4+M5** (EXPERT-PAIR-03). Jadi eksperimen
"naikkan rentang tipe sebesar-besarnya lalu tanyakan mana yang lebih authored"
**sudah pernah dijalankan**, dan jawabannya tidak dapat dipegang penilai.

Konsekuensi untuk pilot `96.md`, ditulis sebagai **peringatan arah, bukan
temuan**: membangun lengan exemplar dengan cara memaksimalkan M4 adalah
membangun menuju wilayah tempat penilai sudah pernah gagal memutuskan. Kalau
lengan pilot dibedakan terutama lewat rentang tipe, hasil yang paling mungkin
bukan kemenangan melainkan **seri** — dan seri itu sudah wajib dilaporkan
sebagai seri (F265).

## Yang TIDAK boleh dibaca dari ronde ini

1. **Bukan** "M4 tidak berguna". M4 memisahkan referensi expert dari kasus
   negatif (F261). Yang ronde ini tunjukkan lain: M4 tidak meramalkan apakah
   **sepasang halaman dapat diputuskan** oleh tugas dua-pilihan.
2. **Bukan** "ink dan edge adalah sumbu selera". Tiga dari tujuh adalah kebetulan.
3. **Bukan** klaim mutu apa pun tentang keempat halaman jangkar.
4. **Bukan** pengganti gerbang: densitas vet ikut dicatat sebagai konteks
   (`J` 0,08408 lawan 0,07267, selisih 0,01141; `D` 0,07100 lawan 0,06446,
   selisih 0,00654) dan **dilarang** jadi ambang oleh §4 butir 5.

## Kelemahan yang harus ikut dibaca

- **Dua pasangan.** Bukan kalibrasi; dua titik.
- **Jangkar dipilih sesudah hasil LANTAI-03 terlihat.** Dinyatakan di muka di §2.
- **J dan D berbeda pada lebih dari satu hal**: brief berbeda (B2 lawan G), ronde
  pembangunan berbeda (EXPERT-PAIR-02 lawan -03), dan definisi lengan berbeda.
  "J terputuskan, D tidak" karena itu bisa jadi soal **brief atau ronde**, bukan
  soal jarak antar-lengan. Ronde ini tidak dapat memisahkan ketiganya.
- **Tujuh sumbu, satu penilai, satu pasangan per kelas.** Tanpa p, tanpa CI.
- Angka G5 dalam `LOOP-PROTOCOL.md` (dalam-H ink 0,6807 dsb.) **tidak sebanding**
  dengan angka di sini: itu tangkapan hero-only, ini viewport penuh 1440×900.
  Jangan disandingkan sebagai skala.

## Berkas

`protocol.md` sha `61b053e1…` · `jangkar.json` (manifest) · `jarak.json` ·
`ukur-m4.js` + `m4.json` (penjaga reproduksi 4/4) · `terapkan-aturan.py` +
`usulan.json`.
