# UNPIN-02 — replikasi F157, dengan kontrol berpasangan dalam satu batch

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — ditulis dan dikunci **sebelum** satu artefak pun dibuat
**Prasyarat baca:** F156, F157, F158 (`UNPIN-01/results.md`), F135, F155, `LOOP-PROTOCOL.md` §G5 §G6

---

## 1. Kenapa percobaan ini ada

F157 berdiri dengan status **"belum direplikasi"**, dan ia adalah satu-satunya
hasil yang pernah menggerakkan sumbu utama proyek ini:

> Kepadatan detail masuk pita referensi untuk pertama kalinya — RF 0 dari 5 lolos
> (median 0,0833) → arm A 5 dari 5 (0,1362) → arm B 5 dari 5 (0,1882) — dengan
> **menghapus** blok aturan.

Dua hal membuatnya belum boleh dipakai sebagai landasan:

1. **Tidak dipraregistrasi.** Kenaikan itu datang dari ukuran sekunder. Ia
   ditemukan, bukan diprediksi. Kelas klaim yang paling mudah jadi kebetulan.
2. **Kontrolnya lintas-sesi.** A dan B berjalan berdampingan dalam satu sesi;
   RF berasal dari batch DETAIL-04 di sesi lain. Batas ini ditulis sendiri di
   `UNPIN-01/protocol.md` §7 dan `results.md` §8.

Konsekuensi butir 2 tajam dan belum tertutup: **kalau sesi UNPIN-01 kebetulan
menghasilkan halaman lebih padat apa pun aturannya, A dan B dua-duanya akan
tinggi dan RF tetap rendah — persis pola yang teramati** — tanpa blok `colour`
berperan sama sekali. Mereplikasi arm B sendirian tidak menutup ini; ia hanya
menunjukkan arm B stabil.

Karena itu percobaan ini menjalankan **dua arm berpasangan dalam satu batch**.

## 2. Dua kondisi, satu variabel, satu sesi

| kondisi | blok `colour` | berkas prompt | n |
|---|---|---|---|
| **FR** — nilai dipaku (kontrol) | nilai eksplisit ground/ink/muted/accent | `DETAIL-04/agent-prompt.md` verbatim | 5 |
| **BR** — tuntutan (replikasi arm B) | kanal sama, nilai dihapus, batasan dipertahankan | `UNPIN-01/agent-prompt-B.md` verbatim | 5 |

**Verifikasi variabel tunggal, mekanis, sudah dijalankan sebelum berkas ini
ditulis:** `diff DETAIL-04/agent-prompt.md UNPIN-01/agent-prompt-B.md` mengembalikan
tepat dua blok isi yang berbeda — `colour` dan satu baris
`unverifiableFromRender` yang wajib ikut berubah karena berbunyi *"alasan semantik
aksen laterit"*, menunjuk nilai yang sudah tidak ada (rujukan menggantung, kelas
cacat F112/F119). Sisanya identik baris-demi-baris. Sama persis dengan verifikasi
UNPIN-01, diulang di sini karena kedua prompt disalin ulang.

Model: **sonnet**, sama untuk kedua arm (F14 melarang ganti model dalam satu
perbandingan). Brief: Rimbun, sama. Harness: sama.

## 3. UKURAN UTAMA — dipraregistrasi, tidak seperti UNPIN-01

**G6 kepadatan detail** (`tools/detail-density.js`), median per arm + jumlah
artefak yang melewati ambang **0,1191**, dibaca **berpasangan dengan penjaga
`contrastPersistence`** (pita referensi 0,685–0,807; apa pun jauh di bawahnya
adalah tekstur di bawah ambang lihat, kelas cacat F97/R5).

Titik acuan yang sudah terbit:

| grup | median density | lolos 0,1191 | persistence |
|---|---|---|---|
| H (referensi, n=3) | 0,1429 | 2 dari 3 | 0,7258 |
| N (tanpa aturan) | 0,0761 | — | 0,6014 |
| RF (UNPIN-01, lintas-sesi) | **0,0833** | **0 dari 5** | 0,8467 |
| A (bisu) | 0,1362 | 5 dari 5 | 0,8613 |
| B (tuntutan) | **0,1882** | **5 dari 5** | 0,8670 |

## 4. PREDIKSI — dikunci sekarang

| besaran | prediksi |
|---|---|
| median density **BR** | **0,13 – 0,24**, dan **≥ 4 dari 5** melewati 0,1191 |
| median density **FR** | **0,06 – 0,11**, dan **≤ 1 dari 5** melewati 0,1191 |
| selisih **BR − FR** | **≥ 0,04** (UNPIN-01 mengamati 0,1049) |
| persistence kedua arm | **≥ 0,68** — di bawah itu, kenaikan density tidak sah dibaca |
| sebaran `chroma` BR | 0,40 – 0,62 · **FR** 0,20 – 0,38 |
| lantai cacat | **BR lebih buruk daripada FR** — cacat render dan teks sulit dibaca lebih banyak |

### Arti tiap hasil, ditetapkan sekarang supaya tidak dipilih setelah melihat angka

| hasil | tafsir |
|---|---|
| **BR tinggi · FR rendah** (keduanya di dalam pita prediksi) | F157 **bereplikasi dan terkontrol berpasangan**. Hanyut antar-sesi tersingkir. Status F157 naik dari "belum direplikasi" jadi terkonfirmasi, dan arah program berkas aturan berubah resmi: **spesifikasikan lebih sedikit, tuntut lebih banyak** |
| **BR tinggi · FR JUGA tinggi** (≥ 0,1191, ≥ 3 dari 5) | kenaikan itu **bukan** akibat melepas pakuan warna melainkan tingkat batch/sesi. **F157 runtuh jadi artefak sesi.** Hasil paling merusak, dan satu-satunya yang hanya arm FR bisa deteksi — alasan arm ini ada |
| **BR rendah** (≤ 2 dari 5) **· FR rendah** | F157 **tidak bereplikasi**. Batch UNPIN-01 beruntung. Semua rencana yang bertumpu padanya batal |
| **BR rendah · FR tinggi** | tidak koheren — dugaan pertama **kesalahan manifest atau alat**, bukan temuan. Wajib periksa reproduksi grup kontrol dulu sebelum menafsir apa pun |

**Prediksi pribadi saya, dicatat supaya bisa salah di depan umum:** BR tinggi ·
FR rendah, selisih ≥ 0,06. Keyakinan sedang — pola A dan B yang sama-sama tinggi
di dua bentuk aturan berbeda sulit dijelaskan hanyut sesi, tetapi n=1 batch per
arm dan saya sudah sekali salah prediksi di UNPIN-01 (A ≈ B).

## 5. Ukuran sekunder — wajib, di batch yang sama

Kewajiban §G5×G6, dan F155 menunjukkan satu perubahan bisa membayar dua gerbang
sekaligus.

- **G5 sebaran rupa** (`visual-distance.js`, hero-only): `chroma` sebagai ukuran
  utama UNPIN-01, plus `ink`, `tone`, `neural`, `edge`, `edgeVis`.
- **Lantai cacat**: `render-defects.js` + `text-legibility.js` + **`mark-contrast.js`**
  (alat baru F161/F162 — dipakai pertama kali sebagai bagian lantai standar; cabang
  `zeroBox` pasti, cabang `faintFill` masih n=0 di korpus nyata dan dibaca sebagai
  informasi, bukan vonis).
- **G3 ketahanan** (`g3-robustness.js`) — dibaca **terpisah per `kind`**, tidak
  digabung (F122).
- **FC5 kepatuhan** (`rules-compliance.js`) — untuk FR terhadap v3; untuk BR blok
  `colour` tidak punya nilai untuk dicocokkan, jadi bidang itu dinyatakan **tidak
  berlaku**, bukan diberi angka.
- **Komposisi TANPA GERBANG**, dinilai mata, dan itu dinyatakan di hasil. F159
  menemukan 10 dari 10 memakai satu kerangka susunan; apakah itu terulang pada 10
  artefak baru adalah pengamatan yang paling saya tunggu, dan ia **bukan
  pengukuran**.

## 6. Kontrol yang wajib lulus sebelum angka mana pun ditafsir

H dan N memakai PNG yang sudah ada tanpa tangkapan baru. Angkanya **wajib**
mereproduksi terbitan sebelumnya sampai lima desimal. RF lama (DETAIL-04) juga
disertakan di manifest sebagai grup terpisah dari FR — kalau RF lama dan FR baru
berbeda jauh padahal berkas aturannya identik, itu sendiri temuannya.

## 7. Aturan main eksekusi

- Prompt **verbatim**; hanya `{{PATH}}` yang diganti.
- **Penyimpangan harness, dicatat seperti di UNPIN-01 §6:** prompt ditaruh di
  berkas di direktori scratchpad **di luar repositori**, agent diberi satu kalimat
  untuk membacanya. Larangan baca-repo tetap utuh. Salinan lengkap disimpan di
  `agent-prompt-BR.md` dan `agent-prompt-FR.md`.
- **Potret penjaga berkas diambil SETELAH seluruh penulisan persiapan** —
  termasuk berkas ini — karena penjaga tidak bisa mengatribusi kepengarangan
  (pelajaran DETAIL-02).
- `fs-guard.js diff --scope UNPIN-02/runs` — sesi paralel sedang berjalan.
- Sepuluh agent independen, tanpa melihat keluaran satu sama lain.

## 8. Batas yang sudah diketahui sekarang

- n=5 per arm. Median atas 5 artefak; sebaran antar-batch pada ukuran itu belum
  pernah dikarakterisasi di proyek ini, dan percobaan ini akan menghasilkan
  **titik data kedua** untuk itu (FR vs RF lama, aturan identik).
- Satu brief, satu model. Klaim apa pun terbatas pada keduanya.
- `chroma` jenuh di ujung atas (N 0,8858 dari pita H 0,9711).
- Percobaan ini **tidak** menguji apakah melepas pakuan bekerja pada kanal selain
  warna. Itu tetap terbuka setelah UNPIN-02, apa pun hasilnya.
