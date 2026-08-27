# G4-DISCRIMINATE — apakah gerbang keempat masih memisahkan?

**Tanggal:** 7 Agustus 2026 · **Alat:** `tools/design-rules.js` (tidak diubah), `G4-DISCRIMINATE/analyze.py`
**Korpus:** 3 situs referensi diukur ulang hari ini (`ref/`) + kontrol generik + **15 artefak agent** dari DETAIL-02 (RD1–5), DETAIL-03 (RE1–5), DETAIL-04 (RF1–5), dibaca apa adanya dari `measure/` masing-masing

---

## 1. Kenapa pertanyaannya diajukan

15 dari 15 artefak agent mendapat **KHAS 5/5**; 12 dari 15 mendapat **BERISISTEM
4/4**. Ambang kelulusan G4 adalah ≥4/5 dan ≥3/4. Semuanya lewat, telak.

Sebuah gerbang yang dilewati semua orang bukan bukti mutu. Ia bisa juga gerbang
yang berhenti mengukur — dan sejarah proyek ini menyuruh curiga lebih dulu: F43
(skor tunggal memberi situs produksi expert nilai sama dengan kontrol generik),
F55 (empat dari lima sinyal berhenti memisahkan pada agent yang menulis CSS
mentah), F52 (G4 buta pada komposisi).

Dua pertanyaan, sengaja dipisah:

1. **Tingkat sinyal:** berapa dari sembilan sinyal yang masih memisahkan?
2. **Tingkat besaran mentah:** kalau jawabannya nol, apakah kuantitas di
   baliknya masih berjauhan? Kalau ya, G4 butuh sinyal baru, bukan dipensiunkan.

## 2. Tingkat sinyal — nol dari sembilan memisahkan ke arah yang diharapkan

| sinyal | referensi (3) | artefak (15) | generik | memisahkan? |
|---|---|---|---|---|
| font non-stok | **2/3 lulus** | 15/15 lulus | 0/1 | — |
| spasi non-stok | 3/3 | 15/15 | 0/1 | — |
| radius non-stok | 3/3 | 15/15 | 0/1 | — |
| tracking optis | **2/3 lulus** | 15/15 lulus | 0/1 | — |
| huruf bernama | 3/3 | 15/15 | 0/1 | — |
| skala geometrik | 2/3 | 14/15 | 1/1 | — |
| ritme spasi | **0/3 lulus** | **15/15 lulus** | 1/1 | **YA — terbalik** |
| kehematan aksen | 3/3 | 15/15 | 1/1 | — |
| measure terkendali | 3/3 | 13/15 | 1/1 | — |

Pada dua sinyal, **artefak kami lulus lebih sering daripada situs produksi**
(font non-stok, tracking optis). Satu-satunya sinyal yang benar-benar memisahkan
adalah `ritme spasi`, dan arahnya terbalik: **nol dari tiga situs produksi
mematuhi ritme spasi, lima belas dari lima belas artefak kami mematuhinya.**

Sinyal-sinyal ini masih memisahkan kontrol generik (0/5 KHAS) — jadi ia belum
mati sepenuhnya. Ia mati sebagai pembeda **artefak-vs-produksi**, yang adalah
satu-satunya pekerjaan yang tersisa untuknya.

## 3. Besaran mentah — masih terpisah, dan itu kabar buruk

| besaran | referensi (min–maks) | artefak (min–maks) | generik | vonis |
|---|---|---|---|---|
| pangsa ukuran font **stok** (%) | **47 – 82** | **0 – 17** | 100 | terpisah penuh |
| pangsa spasi **stok** (%) | 44 – 50 | 17 – 43 | 100 | terpisah penuh |
| tracking optis (Δ em) | **0,0034 – 0,0391** | **0,0622 – 0,12** | 0 | terpisah penuh |
| jumlah radius berbeda | 6 – 15 | **2 – 2** | 1 | terpisah penuh¹ |
| jumlah ukuran font | 11 – 15 | 4 – 7 | 5 | terpisah penuh¹ |
| jumlah nilai spasi unik | 16 – 28 | 4 – 8 | 4 | terpisah penuh¹ |
| jumlah warna palet | 10 – 10 | 2 – 8 | 3 | terpisah penuh¹ |
| elemen teks | 105 – 165 | 14 – 27 | 11 | terpisah¹ — **tidak sah** |
| pangsa area teks | 1,36 – 1,66 | 0,15 – 0,22 | 0,14 | terpisah¹ — **tidak sah** |
| pangsa area aksen (%) | 1,65 – 11,24 | 0,24 – 5,48 | 1,19 | tumpang tindih |
| kecocokan tangga (%) | 73 – 82 | 71 – 100 | 80 | tumpang tindih |
| measure (karakter/baris) | 41 – 61 | 39 – 64 | 65 | tumpang tindih |

¹ **Terkena confound lingkup.** Referensi diukur sebagai **halaman penuh**,
artefak sebagai **hero tunggal**. Setiap besaran berupa CACAHAN nilai berbeda
otomatis lebih besar pada halaman penuh. F102 sudah mencatat kelas kesalahan ini
persis (teks harus dibatasi viewport pertama; sebelum dibatasi, bigram bersama H
turun 7 → 1 dan angka pertamanya palsu). Dua baris terakhir dinyatakan **tidak
sah** dan tidak dipakai; empat baris cacahan lain dipakai hanya sebagai indikasi,
bukan bukti.

**Yang tersisa setelah confound dibuang** — tiga besaran berupa pangsa atau
selisih, bukan cacahan, jadi kebal terhadap perbedaan lingkup:

- pangsa ukuran font stok: referensi **47–82%**, artefak **0–17%**
- pangsa spasi stok: referensi **44–50%**, artefak **17–43%**
- tracking optis: referensi **Δ0,0034–0,0391 em**, artefak **Δ0,0622–0,12 em**

**Ketiganya memisahkan ke arah yang sama, dan arahnya bukan yang kami harapkan.**
Situs produksi expert memakai nilai biasa dengan santai — pachama 82% ukuran
fontnya adalah default Tailwind. Artefak kami nyaris tidak memakai satu pun.
alethia melakukan tracking optis sebesar 0,0391 em; artefak kami 0,12 em, **tiga
sampai tiga puluh lima kali lipat**.

## 4. Sebabnya, dan ia terbaca telanjang di angkanya

RF1–RF5 — lima agent independen, satu brief:

| | RF1 | RF2 | RF3 | RF4 | RF5 |
|---|---|---|---|---|---|
| tracking Δ | 0,12 | 0,12 | 0,12 | 0,12 | 0,12 |
| jumlah radius | 2 | 2 | 2 | 2 | 2 |
| ritme spasi | kelipatan 6px | 6px | 6px | 6px | 6px |

Nilai yang identik pada lima agent independen bukan lima perancang yang
kebetulan sepakat. Itu **berkas aturan yang disalin** — tabel `tracking`,
`radius: [5, 999]`, `spacing.baseUnit: 6`. Dan nilai-nilai itu ditandai di berkas
aturannya sendiri sebagai **keputusan proyek, bukan turunan data**.

Jadi rantainya lengkap: sumbu KHAS mengukur **jarak dari default framework**.
Kami menyerahkan ke agent sebuah berkas penuh nilai non-default. Agent
menyalinnya. KHAS terbaca 5/5.

**Sumbu KHAS kini mengukur kepatuhan pada berkas aturan kami — pekerjaan yang
sudah dikerjakan FC5 — bukan kemampuan desain agent.** Ini bentuk lain dari F147
di domain berbeda: aturan tidak mengatur, aturan **menyumbang**; setiap nilai
yang dipasok muncul apa adanya di halaman.

## 5. Kesimpulan yang ditarik, dan yang TIDAK ditarik

**Ditarik:**

1. G4 sumbu KHAS **selesai sebagai pembeda artefak-vs-produksi**. Nol dari lima
   sinyalnya memisahkan; dua di antaranya menguntungkan artefak.
2. Kegagalannya **bukan "artefak kami generik"**. Kebalikannya: artefak kami
   lebih jauh dari default framework daripada situs produksi mana pun. Kelas
   cacatnya bukan generik melainkan **patuh secara mencolok** — seragam,
   sedikit nilai, ritme yang tak pernah dilanggar. G4 secara konstruksi tidak
   bisa melihat itu, karena ia hanya mengukur satu arah.
3. Sinyal pengganti harus **dua sisi**: menghukum yang terlalu stok **dan** yang
   terlalu seragam. Kandidat terkuat dari data ini — jumlah radius (referensi
   6–15, artefak tepat 2) dan jumlah ukuran font (11–15 vs 4–7) — **belum bisa
   dipakai** sampai `design-rules.js` bisa dilingkupi ke viewport pertama,
   karena sekarang keduanya terkena confound §3¹.

**Tidak ditarik:**

- Bukan "artefak kami sudah sebaik situs produksi". Sumbu yang masih memisahkan
  dengan sah — kepadatan detail (F98: H 0,1191–0,2452 vs terbaik kami 0,1106) —
  tetap belum pernah dilewati.
- Bukan "G4 harus dibuang". Ia masih memisahkan kontrol generik dengan bersih
  (0/5) dan tetap berguna sebagai penyaring dasar. Yang selesai adalah
  perannya sebagai **gerbang mutu** untuk artefak yang dibangun terhadap aturan.
- Bukan klaim apa pun tentang BERISISTEM sebagai sumbu. Ia tidak diuji terpisah
  di sini selain lewat sinyalnya.

## 6. Batas

- n=3 referensi, satu domain; 15 artefak dari satu brief (Rimbun) dan satu model.
- Referensi halaman penuh vs artefak hero tunggal (§3¹). **Uji lanjutan yang
  paling murah dan paling menentukan:** lingkupi `design-rules.js` ke viewport
  pertama, ukur ulang ketiganya, dan lihat apakah cacahan nilai berbeda masih
  memisahkan. Kalau ya, sinyal dua-sisi itu bisa ditulis dengan angka.
- Artefak dibaca dari `measure/` batch masing-masing, bukan diukur ulang; ketiga
  batch memakai `design-rules.js` versi yang sama dengan yang dipakai untuk
  referensi hari ini, tetapi kesamaan itu **tidak diverifikasi byte-per-byte**.

---

# Tahap 2 — diukur ulang pada lingkup viewport pertama (7 Agustus 2026)

**Alat:** `tools/design-rules-scoped.js` (varian baru; `design-rules.js` **tidak disunting**)
**Artefak angka:** `hero/*.json` (3 referensi + kontrol generik + 15 artefak), `neutral/*.json`, `analyze-hero.py`

## 7. Netralitas alat lebih dulu

Varian berlingkup dijalankan dengan `--viewport 0` (mode halaman penuh) dan
dibandingkan dengan `design-rules.js` asli pada dua halaman — satu situs live,
satu artefak lokal. **Keluarannya identik**, bidang demi bidang (`capturedAt`
memang selalu `null` di alat ini, jadi perbandingannya eksak). Tanpa ini, angka
mana pun di bawah tidak bisa dibedakan dari efek samping penulisan ulang.

## 8. Kontrol internal — pelingkupan memotong referensi, bukan menggeser dua-duanya

Artefak adalah halaman hero tunggal, jadi pelingkupan seharusnya hampir tidak
mengubah angkanya. Pergeseran relatif maksimum di 15 artefak:

| besaran | pergeseran maks |
|---|---|
| elemen teks | 8,7% |
| pangsa area teks | 1,6% |
| pangsa area aksen | 1,5% |
| tracking optis | 0,3% |
| **sembilan besaran lainnya** | **0,0%** |

Lulus. Yang dipotong memang referensinya.

## 9. Enam dari sepuluh "pemisahan" tahap 1 runtuh

| besaran | halaman penuh | hero |
|---|---|---|
| pangsa spasi stok | terpisah | **tumpang tindih** |
| jumlah ukuran font | terpisah | **tumpang tindih** |
| sebaran rasio tangga | terpisah | **tumpang tindih** |
| jumlah warna palet | terpisah | **tumpang tindih** |
| elemen teks | terpisah | **tumpang tindih** |
| pangsa area teks | terpisah | **tumpang tindih** |

Kalau enam baris itu dilaporkan tahap 1 sebagai temuan, enam-enamnya salah.
Confound lingkup (F102) bukan kehati-hatian berlebih; ia menyumbang **60%** dari
pemisahan yang terlihat.

## 10. Empat yang bertahan — dan dua di antaranya sinyal dua-sisi yang dicari

| besaran | referensi (3) | artefak (15) | generik |
|---|---|---|---|
| pangsa ukuran font **stok** (%) | 43 – 80 | **0 – 17** | 100 |
| tracking optis (Δ em) | 0,010 – 0,0375 | **0,0622 – 0,12** | 0 |
| **jumlah radius berbeda** | **3 – 6** | **tepat 2, lima belas dari lima belas** | 1 |
| **jumlah nilai spasi unik** | **9 – 12** | 4 – 8 | 4 |

Daftarnya sendiri lebih fasih daripada rentangnya:

| | radius | nilai spasi unik |
|---|---|---|
| alethia | 3 · 4 · 5 · 8 · 16 · 53 | 6 · 7 · 8 · 10 · 16 · 18 · 30 · 40 · 141 |
| pachama | 8 · 10 · 29 · 80 · 800 | 4 · 5 · 8 · 10 · 11 · 12 · 16 · 20 · 24 |
| watershed | 2 · 4 · 6 | 1 · 3 · 4 · 6 · 8 · 10 · 12 · 16 · 20 · 24 · 32 · 80 |
| **RD1 / RE1 / RF1** | **5 · 999** | **kelipatan 6, tanpa kecuali** |

Ketiga referensi tidak sepakat pada nilai apa pun — dan ketiganya memakai
beberapa. Artefak kami memakai `[5, 999]`, **persis isi `radius.values` di berkas
aturan**, lima belas kali berturut-turut.

**Sinyal dua-sisi yang dicari di §5 kini punya angka.** Ia bukan "nilainya stok
atau tidak" melainkan **berapa banyak nilai berbeda yang dipakai per kanal**:
terlalu sedikit = patuh secara mekanis, terlalu banyak dan semuanya stok =
generik. Kedua ujungnya terlihat pada lingkup yang sama.

## 11. Yang paling telak: skor G4 pada perbandingan setara

Diukur like-for-like, hero lawan hero, alat yang sama:

| halaman | KHAS | BERISISTEM |
|---|---|---|
| **15 artefak agent** | **5/5 · lima belas dari lima belas** | 4/4 pada 12/15 |
| alethia (produksi) | 5/5 | **1/4** |
| pachama (produksi) | **4/5** | 2/4 |
| watershed (produksi) | **4/5** | 3/4 |
| kontrol generik (Tailwind stok) | 0/5 | **4/4** |

**Artefak agent kami mengungguli dua dari tiga situs produksi expert pada sumbu
KHAS, dan ketiga-tiganya pada sumbu BERISISTEM.** Kontrol generik mendapat
BERISISTEM sempurna — F43 kembali, empat bulan setelah pemisahan sumbu dibuat
untuk mengatasinya.

Sinyal `ritme spasi` gagal pada **ketiga** referensi juga di lingkup hero, dan
lulus pada 15/15 artefak. Bukan artefak lingkup; ia memang terbalik.

## 12. Kesimpulan tahap 2

1. Pertanyaan §5 terjawab: **sinyal pengganti dua-sisi bisa ditulis dengan
   angka** — jumlah nilai berbeda per kanal, radius (referensi 3–6 vs artefak
   tepat 2) dan spasi (9–12 vs 4–8). Keduanya bertahan pada lingkup setara.
2. Pemisahan spasi tipis (8 lawan 9) dan radius bertumpu pada tiga referensi
   yang tidak sepakat satu sama lain. **Ambangnya belum boleh ditetapkan dari
   n=3** — ini kandidat sinyal, bukan sinyal.
3. Sumbu KHAS pada perbandingan setara **tidak lagi bisa dipakai sebagai gerbang
   mutu**: artefak kami menang atas situs produksi. Ia masih menyaring generik
   (0/5), dan sebaiknya dipertahankan hanya untuk itu.
4. Sumbu BERISISTEM **lebih buruk lagi**: kontrol generik 4/4 mengalahkan ketiga
   situs produksi. Ia tidak mengukur koherensi desain; ia mengukur keseragaman,
   dan keseragaman maksimal justru milik default framework dan halaman yang
   dibangun terhadap berkas aturan.

**Batas.** n=3 referensi, satu domain, satu brief, satu model. Pita hero 900px
dipakai apa adanya untuk semua halaman; chrome tidak dipotong (berbeda dari
VIS-01 yang memotongnya), jadi nav ikut terukur pada ketiga referensi.
