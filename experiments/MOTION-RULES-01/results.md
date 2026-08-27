# MOTION-RULES-01 — hasil

**Tanggal:** 6–7 Agustus 2026 · **Protokol:** `protocol.md` (praregistrasi + adendum §5b)
**Alat:** `tools/scroll-eyes-hero.js` · `tools/motion-compliance.js` · `MOTION-RULES-01/analyze.js`
**Artefak angka:** `analysis.json`, `<situs>-rep1|rep2|fine/{spec-v5,series,hold,verdict}.json`, `control/verdict-*.json`

> **Revisi 7 Agustus.** Versi pertama laporan ini menyatakan **3/3 dan nol** untuk
> parallax maupun scale. Itu salah pada dua kanal, dan yang membongkarnya adalah
> kontrol negatif yang dibuat belakangan. Angka lama dan sebab kesalahannya
> disimpan di §10 — tidak dihapus.

---

## 0. Ringkasan satu paragraf

Tiga situs produksi expert diukur pada sumbu gerak, hero-scoped, dua replikat
penuh masing-masing, lalu blok aturannya diperiksa balik dengan pemeriksa yang
dikalibrasi kontrol positif **dan** negatif. **Empat puluh enam elemen isi hero.
Tiga puluh tiga di antaranya — pachama (10) dan watershed (23), dua situs penuh —
tidak memakai satu pun gerak terkendali-scroll pada kelima kanal yang diukur:
rasio, skala, rotasi, opacity, posisi mendatar.** Jumlah keputusan gerak
independen di kedua situs itu adalah **1**: isinya tergulir, titik. Tiga belas
sisanya milik alethia, yang arsitekturnya scroll-story dan memakai empat dari
lima kanal. Konvergensi 3/3 tinggal dua hal — **tidak ada rotasi
terkendali-scroll** (0 dari 46) dan **chrome beku sesudah 50px** — dan sisanya
2/3 dengan penyimpang yang selalu situs yang sama.

## 1. Gerbang instrumen (protokol §5) — lulus, dan mengikat

| jalan | berkas | hasil |
|---|---|---|
| langkah 50 (dipakai untuk situs) | `validate/spec-v5.json` vs `validate/truth.json` | **23 lulus / 0 gagal** |
| langkah 100 (titik kerja v1, cek netralitas surut) | `validate-step100/` | **23 lulus / 0 gagal** |

Toleransi diambil apa adanya dari SCROLL-EYES-01 §5. Gerbang dijalankan ulang
setelah **setiap** perubahan instrumen (lima kali, §2); angka di bawah berasal
dari eksekusi setelah yang terakhir.

## 2. Lima cacat instrumen yang tertangkap sebelum angkanya dipakai

Tak satu pun ditemukan dengan mencurigai hasil. Tiga dibongkar kontrol saat
membangun alat, **dua dibongkar kontrol negatif** — dan dua yang terakhir itu
mengubah hasil pada data referensi.

**(a) Epsilon penggabungan segmen di bawah lantai kuantisasi alatnya sendiri.**
`pwfit` v1 menggabungkan segmen bertetangga bila `|m₁−m₂| ≤ 1e−9`, sementara
`getComputedStyle` mengembalikan opacity terkuantisasi 6 desimal. Dua paruh dari
**satu** ramp lurus kembali berselisih **7,43e−9** dan tetap terpisah: ramp
300→600 terbaca 300→550, dan validator gagal pada breakpoint yang tidak ada.
Kriteria sekarang: gabungkan bila **fit ulang gabungannya** masih di dalam
toleransi kanal. Di langkah 100 tak pernah terpicu.

**(b) Alat membaca opacity elemen, bukan opacity efektif.** alethia memudarkan
seluruh scene dengan menganimasi satu wrapper: **13 dari 42** kandidat pita hero
duduk pada opacity efektif **0** sambil melaporkan opacity sendiri 1. Akibatnya
dua dan berlawanan arah: alat buta pada koreografi pudar yang ingin diukurnya,
**dan** elemen scene-2 masuk korpus hero.

**(c) Kriteria "berbasis waktu" buta pada gerak berulang.** Probe tahan-diam
membandingkan sampel pertama dengan terakhir; yang pergi dan kembali di dalam
jendela itu tak terlihat. Ketahuan dari inkonsistensi **di dalam satu berkas**:
`holdFloor.dyPx` membaca 113,79 sementara daftar `timeDriven` kosong untuk `dy`.

**(d) Pembawa gerak berada pada identitas di `scrollY = 0`, jadi tak pernah
terpilih.** Elemen yang transform-nya digerakkan scroll **selalu** identitas saat
diam — itu definisinya. Pemindaian yang hanya berjalan saat diam melewatkan
persis elemen yang paling mungkin melanggar M1/M2. Kontrol negatif membongkarnya:
panel push-in menggerakkan seluruh subtree-nya dan tidak terlacak sama sekali.
Sekarang ada probe: gulir ke 300, tandai yang bertransform, **muat ulang**, lalu
pilih. Muat ulang, bukan gulir balik — alethia meninggalkan 12–14 elemen dalam
keadaan berbeda setelah perjalanan pulang-pergi (histeresis), jadi menggulir
balik berarti memilih korpus dari halaman yang sudah tergeser dari keadaan
awalnya. Pembawa dibawa lintas muat ulang sebagai jalur DOM; tingkat resolusinya
dilaporkan: alethia **99/103**, pachama **11/11**, watershed **85/85**.

**(e) `hypot(a,b)` hanya membaca matriks elemen sendiri.** Push-in yang dipasang
pada leluhur tidak muncul di matriks anaknya — bentuk kebutaan yang persis sama
dengan (b). SCROLL-EYES-01 §2 sudah menyebut `w/w0` sebagai cross-check dan tak
pernah menyambungkannya. Sekarang ada kanal `wscale` (lebar kotak relatif
terhadap lebar awal), dan pemeriksa membaca keduanya.

## 3. Dua lantai (protokol §6)

### 3a. Lantai tahan-diam — apa yang bergerak tanpa digulir sama sekali

`<situs>-rep*/hold.json` → `holdFloor`, `timeDriven`

| situs | Δy diam | Δscale diam | elemen berbasis waktu (rep1/rep2) |
|---|---|---|---|
| alethia | 3,05e−5 px | **0,0171** | **3 / 3** |
| pachama | 0,00 | 0,000 | 0 / 0 |
| watershed | **1,24 px** | 0,000 | 3 / 0 |

alethia menggerakkan ornamennya terus-menerus tanpa input pengguna; salah satunya
melayang **86,41 px** mendatar saat halaman diam. watershed memunculkan modul
promo yang tidak selalu ada — di satu jalan ia menyumbang Δopacity 1,000, di
jalan lain nol. **Tanpa probe ini ornamen alethia sendirian membalik jawaban
"adakah rotasi terkendali-scroll" dari 0/3 jadi 1/3.**

### 3b. Lantai replikat — muat ulang penuh, rep1 vs rep2

Pada sampel mentah (`series.json`):

| situs | berkas SPEC | sampel bersama | Δy | Δx | Δopacity | Δscale (semua) | Δscale (tanpa berbasis-waktu) |
|---|---|---|---|---|---|---|---|
| alethia | md5 berbeda | 1.353 | 0,70 px | 1,92 px | 0,0024 | 0,0170 | **0,00115** |
| pachama | **md5 identik** | 1.189 | 0,00 | 0,00 | 0,0000 | 0,00000 | 0,00000 |
| watershed | md5 berbeda (modul promo) | 1.476 | 1,00 px | 0,00 | 0,0000 | 0,00000 | 0,00000 |

Pada tingkat SPEC-v5 (`analysis.json` → `replicateFloor`): kelas cocok persis
**24/24 · 29/29 · 36/36**, `Δ|ratio| = 0`, `Δbreakpoint = 0 px`, `Δorigin = 0 px`.

**Nol seragam itu bendera merah menurut aturan kami sendiri, jadi diperiksa
sebelum dipakai.** Sebabnya nyata: pachama mengembalikan berkas SPEC
**byte-identik** karena sinyal mentahnya identik pada 1.189 sampel; pada alethia
dan watershed sinyalnya *tidak* identik (0,70 dan 1,00 px) tetapi sisa itu di
bawah toleransi fit kanal `cy` (2 px). Pernyataan yang benar bukan "lantainya
nol" melainkan **"di bawah resolusi pelaporan SPEC-v5"**. Seluruh selisih scale
alethia teratribusi ke ornamen berbasis waktu: dikeluarkan, 0,0170 → **0,00115**.

### 3c. Histeresis — keadaan yang bukan fungsi dari scrollY

alethia: **14 dan 13 elemen** (dua replikat) tidak kembali ke keadaan awal
setelah digulir balik ke 0, Δy maksimum **74 px** — persis besar runtuh
chrome-nya. pachama dan watershed: **0**, kedua replikat.

Konsekuensinya bukan hiasan: untuk chrome alethia, `state(scrollY)` — asumsi
dasar SPEC-v5 — **tidak berlaku**, dan itulah alasan probe pembawa harus memuat
ulang alih-alih menggulir balik (§2d).

## 4. Korpus hero

`analysis.json` → `counts`. Berbasis rep1, elemen berbasis-waktu dikeluarkan.

| situs | korpus | isi | chrome | overlay | **keputusan independen** |
|---|---|---|---|---|---|
| alethia | 24 | 13 | 10 | 1 | **10** |
| pachama | 29 | 10 | 17 | 2 | **1** |
| watershed | 36 | 23 | 8 | 5 | **1** |

"Keputusan independen" mengelompokkan elemen yang mengembalikan tanda tangan
parameter identik. Delapan elemen yang dibawa satu wrapper adalah **satu**
keputusan yang terukur delapan kali, bukan delapan bukti. Angka **1** untuk
pachama dan watershed bukan kemiskinan pengukuran — ia isi temuannya.

Overlay (banner persetujuan cookie) dikeluarkan dari penurunan aturan: itu UI
kepatuhan, bukan keputusan desain hero.

## 5. Gerak terkendali-scroll pada isi hero, per kanal

`analysis.json` → `contentWith*`

| situs | isi | rasio antara | skala (kotak) | skala (matriks sendiri) | rotasi | pudar | melayang mendatar |
|---|---|---|---|---|---|---|---|
| alethia | 13 | **5** | **5** | 1 | 0 | **8** | **3** |
| pachama | 10 | 0 | 0 | 0 | 0 | 0 | 0 |
| watershed | 23 | 0 | 0 | 0 | 0 | 0 | 0 |

Konvergensi terhadap kriteria §7 yang ditetapkan sebelum data:

| | pertanyaan | sepakat | jadi apa |
|---|---|---|---|
| Q4 | rotasi terkendali-scroll di isi hero? | **3/3 tidak** | **aturan (M2a)** |
| Q6 | chrome berhenti bereaksi terhadap scroll? | **3/3 ya** | **aturan (M3)** |
| Q1 | rasio antara (parallax)? | 2/3 tidak | pilihan (M1) |
| Q3 | scale terkendali-scroll? | 2/3 tidak | pilihan (M2b) |
| Q5 | isi hero memudar? | 2/3 tidak | pilihan (M4) |
| Q7 | isi hero melayang mendatar? | 2/3 tidak | pilihan (M4) |

**Penyimpangnya selalu alethia, dan itu bukan kebetulan.** M1, M2b, dan M4 adalah
satu pilihan arsitektur — halaman biasa versus scroll-story — bukan tiga lemparan
koin yang searah. Ditulis begitu di berkas aturan (`_polaYangDipilih`).

Rincian penyimpangan alethia: rasio antara `0,41 · 0,90 · 1,40 · −0,20 · −0,55`
pada rentang panjang; laju tumbuh lebar-kotak `0,0046 · 0,0112 · 0,0056` per px.

## 6. Angka yang jadi isi aturan

**Chrome, resolusi 10 px** (`<situs>-fine/`):

| situs | pergeseran | selesai pada scrollY | caranya | keadaan akhir |
|---|---|---|---|---|
| alethia | 74,0 px | **≤10** | lompatan/transisi | parkir di luar layar (tepi bawah −17,5 px) |
| pachama | 152,0 px | **≤10** | lompatan/transisi | parkir di luar layar (tepi bawah 0,0 px) |
| watershed | 40,0 px | **40** | tergulir 1:1 lalu berlabuh | **bar 69 px tetap terlihat** |

Yang konvergen adalah **"selesai dalam 50 px pertama lalu beku"**; keadaan
akhirnya 2 lawan 1, dan besar pergeserannya (40 / 74 / 152) tidak konvergen sama
sekali — jadi tak ada nilai yang bisa diturunkan, hanya kewajiban menyatakannya.

**Pudar hero alethia** (`alethia-fine/series.json`): opacity efektif judul
1 → 0,8148 → 0,6296 → 0,4444 → 0,2593 → 0,0741 → 0 pada scrollY 0/10/20/30/40/50/60.
Linear, laju −1/54 per px, habis di **≈54 px**, sementara `cy` bergerak persis
−1,00. Judulnya tergulir *dan* padam sebelum menempuh 1/16 tinggi viewport.

**Ukuran huruf judul hero: 72 px di ketiga situs** (`fine/spec-v5.json`,
`fontPx`). Ditemukan alat gerak, bukan alat rupa. Di luar lingkup blok ini;
dicatat karena tangga tipe kami menaruh display heading di 52 px.

## 7. Satu aturan yang hendak saya tulis, dan datanya menolak

Titik potong yang dipraregistrasi di protokol §8: chrome berlabuh ×
`composition.verticalFill` ⇒ isi hero akan lewat di bawah chrome yang berlabuh.

Diukur: pada scrollY 200, judul hero watershed **memang** lewat di bawah bar
69 px-nya. watershed adalah situs 5/5 KHAS · 3/4 BERISISTEM. Aturan "isi hero
tidak boleh lewat di bawah chrome" akan **menggagalkan referensinya sendiri** —
pola F108 untuk keempat kalinya. Tidak ditulis.

## 8. Kalibrasi pemeriksa — dua sisi, dan keduanya wajib

`tools/motion-compliance.js` membaca apa yang sudah diukur ekstraktor dan
memutuskan M1–M4. Ia **menolak jalan** tanpa `hold.json`: probe tahan-diam adalah
prasyarat blok, bukan tambahan. M5 tidak diperiksa dan tidak bisa — "capai lewat
`position: sticky`, bukan scroll handler" adalah pernyataan tentang mekanisme,
dan LOOP-PROTOCOL §3 sudah mencatat mekanisme tak dapat ditentukan dari render.

| halaman | M1 | M2 | M3 | M4 |
|---|---|---|---|---|
| `control/hero-plain.html` (kontrol positif) | LULUS | LULUS | LULUS | LULUS |
| pachama | LULUS | LULUS | LULUS | LULUS |
| watershed | LULUS | LULUS | LULUS | LULUS |
| alethia | GAGAL (5) | GAGAL (5) | **LULUS** | MENYIMPANG (11) |
| `control/hero-motion-heavy.html` (kontrol negatif) | GAGAL (4) | GAGAL (4) | GAGAL (6) | MENYIMPANG (3) |

Kontrol negatif memakai DOM dan gaya **identik** dengan kontrol positif; satu-satunya
perbedaan blok `<script>` yang memasang parallax 0,6, push-in, rotasi
terkendali-scroll, nav yang terus bergeser, pudar, dan layang mendatar. Laju
push-in yang disuntikkan **0,00025/px terpulihkan persis** oleh kanal lebar-kotak.

Dua keputusan pemeriksa yang **dipaksa oleh kontrol, bukan oleh selera**:

1. **M3 dibaca dari sampel mentah, bukan dari segmen fit, dan hanya selama elemen
   masih di layar.** Versi pertama menggagalkan kontrol positif, dan kontrolnya
   yang benar: bar utilitas di aliran normal terus meluncur di koordinat viewport
   selamanya (slope −1 menuju −∞), sehingga "masih bergerak" menuduh bar yang
   sekadar sudah pergi. **Pergi bukan bergerak.**
2. **Lantai panjang segmen dihapus (dari 100 px jadi 0).** Diuji pada kelima
   halaman kalibrasi: ia tidak mengubah apa pun pada halaman yang seharusnya
   lulus, dan menyembunyikan pelanggaran nyata pada yang seharusnya tidak
   (alethia M2 3 → 5 elemen, M4 5 → 11). Ia juga akan melewatkan pudar paling
   mencolok di korpus — judul alethia 1 → 0 dalam 54 px — karena ramp itu dua
   segmen 50 px. **Ambang yang tidak dibutuhkan kontrol mana pun adalah ambang
   yang hanya menyembunyikan.**

## 9. Batas — apa yang instrumen ini tidak lihat

1. **Animasi masuk yang selesai sebelum sampel pertama.** Muat, `networkidle`,
   tunggu 6 detik, baru sampel.
2. **Gerak akibat interaksi** (hover, klik, kursor) tidak diukur sama sekali.
3. **Satu viewport saja: 1440×900.**
4. **Resolusi 50 px** pada sapuan utama; di luar 200 px, peristiwa <50 px luput.
5. **`prefers-reduced-motion` tidak diuji.**
6. **Probe pembawa memakai jalur DOM lintas muat ulang** dan tidak menyelesaikan
   seluruhnya pada situs yang DOM-nya berubah antar-muat: alethia 99/103. Empat
   pembawa tak terlacak; efeknya pada hasil tidak diketahui.
7. n = 3, satu domain. "Tidak pernah dipakai" berarti "tidak dipakai oleh tiga
   situs ini".

## 10. Koreksi laporan versi pertama

**Yang dinyatakan 6 Agustus:** 45 elemen isi, **3/3 dan nol** pada parallax dan
scale; blok `motion` v1 menulis M1 dan M2 sebagai aturan turunan data.

**Yang benar:** 2/3 pada keduanya. alethia memakai rasio antara pada 5 elemen dan
tumbuh mengikuti scroll pada 5 elemen.

**Kenapa salah, dua sebab yang berbeda:**

- Konvergensi dibaca dari **segmen terpanjang** tiap elemen, sehingga rasio
  antara yang hidup di sub-rentang tak pernah terlihat. Bukan cacat alat —
  cacat pertanyaan yang saya ajukan ke datanya.
- Skala dibaca dari **matriks elemen sendiri**, sehingga push-in pada leluhur
  tak terlihat (§2e).

**Yang bertahan:** rotasi 3/3 nol, chrome beku 3/3, tidak ada gerbang yang
berubah arah, dan pola praktisnya justru menguat — dua situs penuh tanpa satu pun
gerak terkendali-scroll, dan penyimpang tunggal yang konsisten di semua kanal.

**Yang berubah di berkas aturan:** M1, M2b, M4 turun dari `"provenance": "data"`
ke `"pilihan"`; M2 dipecah jadi M2a (rotasi, data) dan M2b (skala, pilihan);
ditambah `_polaYangDipilih` dan `_koreksiV1`.

**Pelajarannya, dan ini yang paling mahal:** kontrol negatif bukan formalitas
penutup. Ia mengubah angka **referensi**, bukan cuma angka artefak — dan tanpa
ia, blok ini akan menyatakan sebagai hukum data apa yang sebenarnya satu pilihan
arsitektur.
