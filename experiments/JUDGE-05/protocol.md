# JUDGE-05 — praregistrasi

Ditulis 21 Agustus 2026, **sebelum** satu hakim dijalankan dan **sebelum** vonis
sesi 1 KONSEP-01 ada. Jurnal pembuka `halusinasi/101.md` sha256
`c29807330dc2f32bcad85ad5ac700334c7c60e3da8973aa1bd4f6aa4c00b1dae`.

## 1. Pertanyaan

**Apakah rubrik konkret membuat hakim lebih sepakat dengan manusia daripada hakim
tanpa rubrik — dan bisakah salah satunya meramalkan jawaban Alvn sebelum jawaban
itu ada.**

Bukan "seberapa bagus hakim AI". Rubrik di sini adalah **lengan perlakuan**, bukan
pedoman. Dasarnya F150–F153: berkas aturan yang terlihat pembangun dipenuhi
dengan menyalinnya, 15 dari 15 — jadi klaim bahwa rubrik membantu wajib diuji,
bukan diasumsikan.

## 2. Kejujuran urutan — satu bagian bersih, satu bagian kotor

**Bersih menurut waktu.** Ketiga lengan KONSEP-01 dibangun, divet, dan di-hash
**sebelum** berkas ini ada: `K 1f07d9a4…` · `P 7a6e6a61…` · `E e7e29911…`
(`KONSEP-01/board-s1/board-receipt.json`). Rubrik §4 karena itu **tidak mungkin**
bocor ke pembangunan lengan. Dijamin urutan, bukan kebijakan.

**Kotor, dan tidak dapat dibersihkan.** Saya sudah melihat hampir seluruh label
manusia lama (J, D, BAHASA-01, EXPERT-PAIR-01/02/03, PADAT-01, THEME-TYPE-01/02/03,
TYPE-COLOR-02). Rubrik yang saya tulis tidak buta terhadapnya. **Karena itu label
lama berstatus SEKUNDER**, dan primer diberikan kepada satu-satunya hal yang belum
ada di dunia: **jawaban Alvn pada sesi 1 KONSEP-01.**

## 3. Bahan

| set | isi | status |
|---|---|---|
| **Primer — prospektif** | kartu `KONSEP-01/board-s1` dan `board-s2`, **18 perbandingan tak-identik** (9 per sesi) | jawaban manusianya **belum ada** untuk sesi 1 |
| **Lantai hakim** | **6 perbandingan identik** (3 per sesi) dari board yang sama | jawaban benar tidak ada menurut konstruksi |
| **Sekunder — retrospektif** | J (9) · D (9) dari LANTAI-01/02/03; BAHASA-01 (4×2); EXPERT-PAIR-03 (4) | **terkontaminasi**: saya sudah melihatnya |
| **Tersier — label eksternal** | 11 situs galeri yang lolos saringan `KONSEP-01/exemplar/saring.json` lawan artefak kita | kurator manusia, bukan Alvn, bukan saya |
| **Kalibrasi preferensi-diri** | artefak yang **bukan saya bangun**: exemplar galeri + referensi EXPERT-REF-01/02 | wajib, lihat §8 |

Tidak satu berkas ronde lain disunting. Kartu dipakai apa adanya, sudah seragam
16 000 bita dan sudah berkode buta.

## 4. Dua lengan hakim

| lengan | isi promptnya | diturunkan dari |
|---|---|---|
| **A — holistik** | pertanyaan + pasangan kartu saja. Tanpa satu pun aturan gaya. Bentuk F227 | — |
| **B — rubrik** | pertanyaan yang sama + daftar periksa konkret di `rubrik.md` | **hanya dari referensi eksternal** — tangkapan noomo, dontboardme, chungiyoo, lisa.locomotive.ca dan EXPERT-REF-01. **Dilarang** diturunkan dari pasangan berlabel Alvn |

`rubrik.md` ditulis dan di-hash **sebelum** hakim dijalankan; sha-nya dicatat di
kuitansi run. **Dilarang disunting sesudah vonis mana pun terlihat.**

**Pagar rubrik yang wajib lulus lebih dulu** (dasar: F108, F141, F220 — gerbang
yang menggagalkan referensinya sendiri sudah terjadi lima kali; F255, F260 —
gerbang kepadatan menolak **setiap** referensi yang pernah diberikan kepadanya):

> Rubrik B wajib **meloloskan** kelima referensi eksternal di atas ketika
> dijalankan atasnya. Rubrik yang menolak referensinya sendiri **dibatalkan**, dan
> lengan B dilaporkan gugur sebelum menilai apa pun.

## 5. Cara menjalankan

Instrumen **identik** dengan yang dipakai manusia: dua kartu, render 1:1 pada
1440×900, satu pertanyaan, pilihan biner **tanpa opsi "sama"**. Pertanyaannya
tidak berubah: *"mana yang lebih authored / lebih sedikit terasa generic AI?"*

Beda dari manusia hanya satu, dan itu keluaran tambahan: hakim juga memberi
**peluang** (0–1) untuk pilihannya. Vonis binernya tetap dicatat terpisah, karena
F228 menemukan yang biner jenuh sementara keyakinannya bertahan.

**Empat invokasi independen per lengan** (3 + 1 ulangan), mengikuti bentuk F227.
Bagi mesin, "kesempatan lain" adalah **invokasi independen**, bukan hari lain —
itu satu-satunya tempat ronde ini boleh lebih cepat daripada manusia.

Urutan kartu, sisi, dan kode **tidak diubah** dari board manusia. Mengubahnya
memutus kesebandingan.

## 6. Bar 0,78 — dan apa artinya persis

Dari F267: bila manusia menjawab arah stabil dengan peluang p per penyajian,
**hakim sempurna pun hanya cocok sebesar p**. Pada pasangan terbaik proyek ini
p = **0,7778** [0,4526 · 0,9368].

Bacaan naif — "hakim harus mencapai 0,78" — **salah**, karena 0,78 adalah kinerja
oracle, bukan ambang lulus. Operasionalisasi yang dikunci:

> **Kriteria lulus:** selang 95% Wilson kesepakatan hakim dengan jawaban manusia
> **mengecualikan 0,5** DAN **memuat 0,78**.

Dua sisi, dan sisi atas sama pentingnya: selang yang seluruhnya **di atas** 0,78
berarti hakim mengklaim kinerja **di atas oracle** — itu **bendera merah**,
bukan prestasi, dan wajib diselidiki sebagai kecocokan terhadap derau penilai
atau kebocoran.

**Daya, dihitung sebelum dijalankan** (n = 18 primer):

| | |
|---|---|
| jendela lulus | k ∈ **[14 … 17]** dari 18 = 0,778 … 0,944 |
| peluang lulus bila kesepakatan sejati **0,78** | **0,627** |
| bila 0,70 | 0,331 |
| bila 0,60 | 0,094 |
| bila **0,50** (koin) | **0,015** |

Konsekuensi yang dikunci sebagai tafsir, bukan disesali nanti:

> **Bukti ronde ini ASIMETRIS. Lulus = bukti kuat (peluang lolos kebetulan 1,5 %).
> Gagal = TIDAK informatif (dayanya hanya 63 % bahkan bila hakim seakurat oracle).**
> Ronde ini dapat **menjatuhkan** hakim; ia **tidak dapat mempromosikannya
> sendirian.**

## 7. Skor — dan ruang yang sempit

Selain kesepakatan biner, dilaporkan **skor Brier** atas peluang yang hakim
berikan, didekomposisi Murphy: **ketidakpastian − resolusi + kalibrasi**.
Alasannya F228: yang biner jenuh, yang bergradasi bertahan. Dekomposisi memisahkan
"hakim buruk kalibrasinya" dari "hakim tidak membedakan" — yang pertama dapat
diperbaiki rekalibrasi tanpa menyentuh hakimnya.

Acuan yang wajib dicetak berdampingan:

| pemeramal | Brier |
|---|---|
| tetap 0,5 | **0,2500** |
| oracle pada p = 0,78 | **0,1728** |
| oracle pada p = 0,667 | 0,2222 |

**Seluruh jarak antara tidak-berguna dan sesempurna-yang-mungkin adalah 0,077
satuan Brier.** Setiap selisih Brier di bawah itu dilaporkan bersama kalimat ini.

## 8. Lantai hakim dan tiga bias yang wajib diukur

Dijalankan **lebih dulu**; kalau lantai gagal, tidak ada yang boleh dibaca dari
§6 dan §7 — aturan yang sama yang membatalkan EXPERT-PAIR-03.

1. **Bias posisi** — 6 perbandingan kartu identik. Hakim yang memilih satu sisi
   pada halaman byte-identik berbias; dilaporkan dengan peluang binomialnya.
2. **Test-retest antar-invokasi** — sebaran jawaban dan peluang pada 4 invokasi.
   Ini lantai hakim, sepadan LANTAI untuk manusia.
3. **Bias panjang** — kesepakatan hakim diregresikan pada selisih jumlah kata dan
   jumlah simpul teks antar-kartu. Lengan kita **berbeda volume teks**, jadi ini
   bukan kekhawatiran teoretis.
4. **Preferensi-diri** — hakim sekeluarga dengan yang membangun lengannya, dan
   lengan E dibangun oleh pihak yang mengharapkannya menang (`KONSEP-01` §10).
   Diukur dengan menyisipkan artefak yang **bukan saya bangun** sebagai butir
   kalibrasi. Dinyatakan di muka: **panel empat invokasi mengurangi ragam, bukan
   bias** — bila keempatnya berbagi preferensi-diri, panelnya salah dengan
   percaya diri.

## 9. Segel ramalan — bagian yang membuat ronde ini bukan korelasi

1. Hakim dijalankan pada kartu KONSEP-01 **sekarang**, sebelum vonis sesi 1 ada.
2. Keluarannya ditulis ke `ramalan-tersegel.json` dan **tidak dicetak**, tidak
   dibaca, tidak diringkas — termasuk oleh saya.
3. `analisis.py` **menolak** membuka segel sampai `KONSEP-01/verdict-s1.json`
   **dan** `verdict-s2.json` keduanya ada; penolakannya `assert`, bukan ingatan.
4. Hasil manusia KONSEP-01 ditulis **lebih dulu**, baru segel dibuka.

Alasannya satu kalimat: jawaban hakim tidak boleh ada di kepala saya saat saya
menulis hasil manusianya.

## 10. Sel tafsir — dikunci sebelum satu hakim dijalankan

| pola | tafsir |
|---|---|
| **B lulus, A gagal** | rubrik konkret **membantu** — temuan yang proyek ini belum punya. Status: kandidat, wajib replikasi pada ronde berlabel berikutnya sebelum dipakai |
| **A lulus, B gagal** | rubrik adalah **derau**; berhenti membayarnya. Konsisten dengan klausul asimetri F58 dan dengan F227 yang tidak memakai rubrik |
| **keduanya lulus** | hakim sepakat dengan manusia pada resolusi ini; rubrik tidak menambah. Bar berikutnya replikasi, bukan promosi |
| **keduanya gagal** | **tidak informatif** (§6): daya 63 % bahkan pada hakim seakurat oracle. Dilarang disimpulkan sebagai "hakim AI tidak bekerja" |
| selang **seluruhnya di atas 0,78** | **bendera merah** — diselidiki sebagai kecocokan terhadap derau atau kebocoran, bukan dirayakan |
| **lantai §8 gagal** | seluruh §6 dan §7 **tidak boleh dibaca**. Ronde dinyatakan tidak berdaya |
| rubrik B **menolak referensinya sendiri** | lengan B **gugur sebelum menilai**, dan itu dilaporkan sebagai hasil tentang rubrik |

## 11. Pemakaian sesudahnya — pagar yang tidak boleh dilompati

Hakim boleh menjadi **penyaring** (membuang yang jelas generik) jauh sebelum
boleh menjadi **pemilih** — persis demosi G4 (F150–F153: *"memisahkan yang jelas
generik dengan bersih — pakai untuk itu saja"*).

**Slot pemilih tetap manusia.** ATURAN-HARNESS §4 tidak diubah oleh ronde ini,
dan tidak boleh diubah dari dalam loop.

## 12. Prasyarat menjalankan

1. **Izin invokasi agent dari Alvn** — presedennya F227 (4 invokasi, 575 692 token
   subagent, seizin Alvn). Tanpa izin, ronde ini berhenti di berkas ini.
2. `rubrik.md` ditulis dan di-hash sebelum invokasi pertama.
3. Kode buta KONSEP-01 **tidak dibuka** untuk hakim maupun untuk saya.

## 13. Larangan

- Mengubah pertanyaan, opsi, ukuran render, urutan, sisi, atau kode kartu.
- Menyunting `rubrik.md` sesudah vonis mana pun terlihat.
- Membuka `ramalan-tersegel.json` sebelum kedua vonis Alvn tersimpan.
- Memakai hasil ronde ini sebagai pemilih, atau menghidupkan klaim yang sudah
  didemosi F263/F265.
- Menyimpulkan "hakim AI tidak bekerja" dari kegagalan — §6 sudah menyatakan
  kegagalan tidak informatif.
- Menyunting berkas gerbang, ambang, atau instrumen (ATURAN-HARNESS §3).
