# BUILD-01 — hasil

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum render pertama)
**Artefak:** `runs/v1/`, `runs/v2/` · **Aturan:** `design-rules.json` · **Referensi:** `refs/*.json`

> **Catatan skala (ditambahkan 6 Agustus 2026, F62).** Angka `KHAS x/4` di dokumen ini memakai skala 4 sinyal yang berlaku saat itu. Sumbu KHAS kini punya 5 sinyal (`huruf bernama` dipromosikan) dan ambang gerbangnya 4/5. Dokumen ini sengaja **tidak** ditulis ulang — ia catatan pengukuran pada tanggalnya. Kalibrasi ulang penuh ada di F62.
>
> Skor ulang skala-5: **v1 dan v2 keduanya KHAS 5/5 · BERISISTEM 4/4** — satu-satunya artefak lokal yang mencapai langit-langit, bersama alethia dan watershed (F62).

---

## 1. Jawaban singkat

**Bisa.** Halaman pertama yang benar-benar **dibangun** lewat pipeline ini —
bukan mereproduksi referensi — lolos keempat gerbang, dan tak satu pun kriteria
gagal yang ditulis di muka terpicu.

| gerbang | hasil v2 | kriteria gagal |
|---|---|---|
| **G4** khas + berisistem | **4/4 · 4/4** | FC1 <3/4 · FC2 <3/4 — tidak terpicu |
| **G2** mekanisme | nol temuan tinggi | FC3 — tidak terpicu |
| **G3** holdout | **0 patah / 69 keadaan** | FC4 — tidak terpicu |
| **FC5** kepatuhan aturan | **8/8** | FC5 — tidak terpicu |

Kedua prediksi yang ditulis di muka bertahan: `ritme spasi` lulus (halaman
pertama di seluruh korpus yang begitu), dan measure mendarat **47**, di dalam
pita 44–50 yang diprediksi dari data referensi.

## 2. Aturannya benar-benar turunan data

Tiga situs produksi sedomain, semuanya lolos penjaga validitas:

| | measure | rasio skala | tracking display |
|---|---|---|---|
| alethia.earth | 42 | 1,15 | −0,02 → −0,05 |
| pachama.com | 41 | 1,15 | ~0 → −0,01 |
| watershed.com | 42 | 1,125 | −0,01 → −0,035 |

Konvergensi measure (41/42/42) cukup sempit untuk jadi aturan, dan ia **jauh
lebih sempit dari HERO-01 kami sendiri (59)** — artinya aturan ini membawa
informasi yang tidak akan kami tebak sendiri. **F50.**

Yang **tidak** konvergen ditandai sebagai keputusan proyek, bukan disamarkan
sebagai temuan. Yang paling penting: `baseUnit` **tak terdeteksi di satu pun dari
empat** situs produksi yang pernah kami ukur (**F49**), jadi unit dasar 6px di
`design-rules.json` ditandai `"provenance": "pilihan"`, bukan `"data"`.

## 3. Dua cacat instrumen yang ditemukan lebih dulu

Keduanya ditemukan **sebelum** dipakai menilai, oleh kontrol.

**F47 — tidak ada penjaga kekosongan.** gionatannese.com pada 4 detik masih di
layar loader: 99,88% putih, 3 ukuran font, area teks 0,4%. `design-rules.js`
memberinya **KHAS 3/4** — karena tiap sinyal "pangsa non-stok" lulus telak pada
segelintir nilai yang kebetulan ada. Penjaga ditambahkan. Ambang pertama (≥12
elemen teks) **menolak seluruh set kalibrasi** — dan yang salah memang ambangnya:
sebuah hero sengaja hanya 7 elemen teks, jadi jumlah elemen tidak bisa mengukur
"apakah halaman termuat". Area teks bisa, dan memisahkan ~9×: loader 1,26% vs
tiap kontrol terender 11,6–14,3%.

**F48 — rasio yang dilaporkan tidak teridentifikasi.** Halaman ini dibangun pada
rasio 1,15; alat melaporkan **1,125**. Sebabnya: dengan 4 ukuran, kedua rasio
muat 4/4, dan pemutus serinya adalah **urutan array**. Diperbaiki jadi residu
terkecil (1,15 residunya 0,0071 vs 0,032), dan sekarang alat menandai sendiri
`identified: false` bila rasio lain juga muat. FC5 memakai tanda itu untuk
**menolak mengklaim** rasio sebagai bukti.

Ketiga skor kalibrasi (generik 0/4·4/4, hero-ref 4/4·4/4, B3-struct 4/4·3/4)
tidak bergeser sesudah kedua perbaikan.

## 4. Temuan sedang G2, dijawab dengan pengukuran

Auditor menandai section: memusatkan dengan flex **dan** punya padding 78px —
"campuran, periksa mana yang menentukan". Dijawab dengan probe, bukan argumen:
ubah tinggi viewport dan tinggi konten, lihat apakah offset bergeser.

| | tanggap tinggi konten | tanggap tinggi viewport | vonis |
|---|---|---|---|
| **Rimbun v2** | ya | ya (6/6 cocok prediksi) | **dihitung** |
| referensi HERO-01 | ya | tidak (section tinggi-tetap 720px) | dihitung, dalam kotaknya sendiri |
| B2 (kontrol negatif) | tidak | tidak (`top`=0 selalu) | **dipaku** |

Padding 78px hanya berlaku sebagai **lantai** saat konten melebihi layar. Efek
sampingannya tak direncanakan tapi nyata: pada konten panjang, referensi HERO-01
mendorong isinya ke `top = −41` — keluar ke atas viewport — sementara artefak ini
tidak pernah.

## 5. G4 buta terhadap komposisi — F52

Ini hasil yang paling berguna, dan datang dari melihat halamannya, bukan dari
angka.

v1 lolos semua gerbang sambil menyisakan **separuh kanan halaman kosong**. Itu
tidak terbaca sebagai keputusan; terbaca sebagai belum jadi. v2 mengisinya dengan
panel profil inti tanah — **setiap nilai sistem desain identik** (ukuran,
tracking, tangga spasi, radius, warna, measure).

| | KHAS | BERISISTEM | komposisi |
|---|---|---|---|
| v1 (separuh kanan kosong) | 4/4 | 4/4 | belum selesai |
| v2 (komposisi selesai) | 4/4 | 4/4 | selesai |

**Skornya identik.** G4 mengukur apakah nilai-nilainya dipilih dan membentuk
sistem; ia tidak melihat ke mana nilai itu diletakkan. Ini bukan bug — ini batas
yang sudah dinyatakan di `DESIGN-RULES.md` §6 ("sumbu KHAS tidak menilai apakah
nilainya bagus"), sekarang dengan bukti terukur alih-alih peringatan.

## 6. Batas hasil ini — jangan dibaca melampaui ini

- **Yang membangun halaman ini adalah saya, bukan agent yang dijalankan buta.**
  Jadi yang terbukti: aturannya **cukup dan bisa diikuti** sampai lolos empat
  gerbang. Yang **tidak** terbukti: bahwa agent sembarang akan mematuhinya.
- **G3 memisahkan lemah di testbed ini.** Dari 31 kegagalan tiap artefak HERO-01,
  31-nya di lebar <1440 — keluarga itu memang dibangun lebar-tetap 1440px. Hanya
  3 kegagalan (`head@1440` pada B2, cacat `nowrap`) yang benar-benar membedakan.
  Dibatasi pada lebar rancangannya, kontrolnya berperilaku benar: referensi 0,
  B3-struct 0, B2 3, Rimbun 0.
- **Rasio skala tidak teridentifikasi** (F48) — 1,125 juga muat. Kepatuhan pada
  1,15 tidak boleh diklaim sebagai bukti dari render.
- **Produknya dummy.** Yang diuji kelayakan pipeline, bukan kecocokan pasar.

## 7. Yang jadi jelas untuk langkah berikut

Gerbang kelima yang hilang bukan "kekhasan" lagi — itu sudah ada. Yang hilang
**komposisi**: apakah bidang halaman terpakai, apakah ada pasangan visual bagi
measure sempit, apakah bobotnya seimbang. F52 memberi kasus ujinya secara gratis:
v1 dan v2 sudah berbeda persis pada sumbu itu dan tidak pada sumbu lain, jadi
setiap calon metrik komposisi **wajib memisahkan keduanya** — kalau tidak, ia
mengukur hal lain.

**Dua percobaan sudah dijalankan, dua-duanya gagal kriteria pra-registrasinya
(F54).** `fill` mati (keempat artefak berimpit dalam 0,03). `occupancy` memberi
urutan yang benar (v1 terendah dari lima) tapi selisihnya 0,137 terhadap ambang
0,15 yang didaftarkan di muka, dan v2 tetap jauh di bawah semua kontrol
satu-kolom — tanda ia mengukur jumlah kolom, bukan mutu komposisi. Tidak
dinaikkan jadi G5, dan tidak disetel sampai menang.

Konsekuensi metodologis yang mengikat: **v1/v2 sekarang bukan lagi pasangan
holdout.** Metrik komposisi berikutnya harus diuji pada pasangan yang belum
pernah dilihat, kalau tidak ia hanya mereproduksi apa yang sudah saya tahu
jawabannya.
