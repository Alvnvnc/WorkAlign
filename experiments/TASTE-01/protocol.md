# TASTE-01 — apakah gerbang bisa membedakan ahli dari generik?

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — dikunci **sebelum** satu
situs kutub-negatif pun ditangkap
**Prasyarat baca:** F90 (pemotongan chrome), F173 (layar halaman galat), F198
(jebakan kovariat pasca-perlakuan), F201 (MDE dihitung sebelum data)

---

## 1. Kenapa

Gerbang G6 v2 dibangun dari 13 situs produksi nyata: lantai `density ≥ Q1(H)`,
penjaga `persistence ≥ min(H)`. Tugasnya menolak keluaran generik.

**Ia belum pernah diuji terhadap satu pun barang generik.** Seluruh
kalibrasinya berasal dari satu kutub. Kutub yang semuanya positif memberi
wilayah, bukan arah — dan tanpa kutub kedua, "lolos gerbang" cuma berarti "berada
di tempat situs nyata berada", bukan "tidak generik".

## 2. Kenapa kutub negatifnya BUKAN situs bertemplat WordPress

Rancangan pertama saya: ambil situs produksi yang memakai tema pasar. Provenans
ke-13 situs acuan dibaca lebih dulu (`CORPUS-H01/provenance/`) dan
membatalkannya:

| builder | situs | n |
|---|---|---|
| Webflow | cur8, patch, persefoni, regrow, sylvera, terraformation | 6 |
| Framer | alethia, pachama | 2 |
| Next | greenly, watershed | 2 |
| Astro | sweep | 1 |
| WordPress, tema bikin sendiri (`Boomitra`) | boomitra | 1 |
| tanpa jejak | varaha | 1 |
| **templat pasar** | **tak satu pun** | **0** |

**8 dari 13 berdiri di atas builder visual, dan nol memakai tema rak.** Situs
bertemplat pasar hampir seluruhnya WordPress/Wix, jadi **builder akan identik
dengan label**: pemisahan apa pun bisa berarti "WordPress merender beda", bukan
"generik terlihat beda". Itu jebakan yang sama dengan F198, memakai topi baru.

**Maka builder dikunci.** Kutub negatif diambil dari pasar templat **Framer** —
builder yang sama dengan 2 anggota kutub positif dan sekelas dengan 6 Webflow.
Labelnya kebenaran-dasar **menurut sumber**: halaman yang diterbitkan sebagai
demo templat pasar *adalah* templat, tanpa endus DOM dan tanpa opini siapa pun.

Konsekuensi yang disengaja: ujiannya jadi **sukar**. Templat Framer itu rapi.
Kalau instrumen tak bisa memisahkan bespoke-ahli dari templat-rapi, yang kita
pelajari adalah instrumennya mengukur **kerapian, bukan keahlian** — dan itu
persis mode gagal artefak agent kita: kompeten tapi generik.

## 3. Bingkai sampel — mekanis, dinyatakan, bisa diulang

`CORPUS-H01/protocol.md` §7 mencatat batas korpus positif: situsnya dipilih dari
pengetahuan saya, bukan dari daftar berperingkat. Kutub negatif tidak boleh
mewarisi cacat itu.

- Halaman daftar dipanen dengan `tools/page-html.js` (HTML mentah disimpan di
  `frame/`, bisa diperiksa ulang tanpa menembak ulang).
- Sumber: kategori `saas`, `startup`, `business`, `professional-services` di
  `framer.com/community/marketplace/templates/categories/…`, dipanen 7 Agustus 2026.
- **Aturan bingkai:** host demo yang muncul di kategori `saas` **DAN** `startup`
  — irisan, bukan gabungan, supaya vertikalnya rapat dengan korpus positif.
  Hasilnya **60 templat**.
- **Aturan pengambilan:** `sha256('taste01:' + host)` menaik, ambil 20 pertama.
  Bukan pilihan saya, dan tak berkorelasi dengan apa pun yang terlihat.
- Cadangan (peringkat 21–26) dipakai berurutan hanya untuk mengganti yang gagal
  tangkap secara **mekanis** (§5), dan penggantiannya dilaporkan.

Catatan parser yang dicatat sebelum pengambilan: escape `\uXXXX` dan entitas HTML
dinormalkan lebih dulu; tanpa itu muncul host hantu `u003esunbeam` yang juga
menduplikasi `sunbeam`. Bingkai dibangun ulang setelah perbaikan, **sebelum**
satu pun penangkapan. Berkas: `frame/kutub-negatif.json`.

## 4. Penangkapan — identik dengan korpus positif

Sama persis dengan CORPUS-H01, supaya satu-satunya yang berbeda adalah
situsnya: 1440×900, **hero-only** (pita chrome diukur lalu dibuang, F90),
overlay persetujuan **disembunyikan lewat CSS, tidak pernah diklik**, **dua
replikat per situs** untuk lantai tangkapan. Lantai tangkapan operatif =
**maksimum**, bukan median (VIS-01/F90).

## 5. Kriteria pengeluaran — dikunci sekarang, seluruhnya MEKANIS

1. Halaman tak terjangkau / galat HTTP.
2. **Layar halaman galat** (F173): satu warna ≥ 90% bidang, atau warna unik < 400.
3. Chrome terdeteksi > 200px (pemotongan tak bisa dipercaya).
4. Lantai tangkapan per situs > 0,02 pada `density` — dilaporkan bersama
   angkanya, **tidak** dipakai mengeluarkan.

Setiap kandidat yang gagal dilaporkan dengan sebabnya, termasuk yang diganti.

## 6. Vonis utama — laju lolos, bukan kontras rata-rata

**Kenapa bukan kontras rata-rata:** sebaran dalam kutub positif besar sekali
(density 0,0612–0,3570, sd 0,0871). MDE untuk 13 lawan 20 = **0,0633** pada
density, dan **10–24% dari rentang seluruh proyek** untuk kesebelas saluran —
tak ada satu pun saluran yang memberi makan siang gratis. Kontras rata-rata
karena itu hanya bisa menangkap efek besar, dan itu dinyatakan di muka, bukan
ditemukan sesudahnya.

**Primer:** *berapa persen dari 20 hero templat yang lolos lantai G6 v2?*

Baselinenya **analitik, bukan empiris**, dan itu harus dinyatakan supaya tidak
disalahbaca: lantai = Q1(H) berarti **~75% korpus positif lolos menurut
konstruksi**, dan penjaga persistence = min(H) berarti **13 dari 13 lolos menurut
konstruksi**. Jadi tak ada gunanya membandingkan laju lolos H secara empiris —
yang ditanya cuma laju lolos kutub negatif terhadap ambang yang dikalibrasi dari
kutub positif.

Dilaporkan sebagai proporsi dengan CI 95% (Wilson). Pada n=20 lebar CI-nya
≈ ±20 poin persen — cukup memisahkan 20% dari 75%, tidak cukup memisahkan 60%
dari 75%. Itu batasnya, dinyatakan sekarang.

**Sekunder:** kontras per saluran, berdampingan, dalam satuan masing-masing,
masing-masing dengan CI 95% dan MDE-nya. **Tanpa skor gabungan (F43).** Temuan
pada yang sekunder = kandidat replikasi, bukan temuan (§5a butir 6).

## 7. Sel tafsir — dikunci sebelum datanya ada

| laju lolos kutub negatif | tafsirnya |
|---|---|
| **≤ 30%** | gerbangnya memang menolak generik. G6 sah sebagai saringan genericness, dan sekunder yang signifikan jadi kandidat aturan berarah |
| **31–59%** | gerbangnya menyaring sebagian. Perlu saluran tambahan; G6 sendirian tidak cukup |
| **≥ 60%** | **gerbangnya tidak bisa membedakan generik dari ahli.** Ia mengukur "berada di wilayah situs nyata", dan itu saja. Lolos-gerbang berhenti dipakai sebagai bukti mutu, termasuk untuk ketujuh hero JUDGE-01 |
| ≥ 75% (di atas laju konstruksi kutub positif) | templat justru lebih sesuai gerbang daripada situs bespoke — gerbangnya harus dirombak, bukan ditambal |

Sel-sel ini maju semuanya. Tidak ada hasil yang membuang pekerjaannya.

## 8. Batas yang sudah diketahui sekarang

- **Ini mengukur genericness, bukan keindahan.** Sasaran proyek memang "tidak
  generik", jadi validitas konstruknya baik — tapi tidak lengkap.
- **Demo templat memakai isi pengganti** (nama perusahaan karangan, teks
  contoh). Instrumen kita membaca sebaran gradien, bukan makna teks, jadi
  pengaruhnya kecil — tapi tidak nol, dan tidak diukur.
- **Asimetri bingkai:** kutub negatif punya bingkai sampel mekanis; kutub positif
  tidak. Itu membuat kutub positif tetap membawa batas §7 CORPUS-H01.
- Vertikalnya tidak persis sama: kutub positif iklim/karbon, kutub negatif SaaS
  umum. Irisan `saas ∩ startup` mengecilkan jaraknya, tidak menutupnya.
