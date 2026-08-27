# EXPERT-PAIR-03 — tiga brief baru dan materi publik yang menopangnya

Ditulis 18 Agustus 2026, **sebelum** `protocol.md` dan sebelum satu baris halaman
mana pun ada. Jurnal pembuka: `halusinasi/93.md`.

Aturan materi sama seperti `BAHASA-01/briefs.md`: domain, proses, kosakata, dan
angka acuan nyata dan terbit; entitas pengoperasi fiktif dan dilabeli; angka
operasional fiktif berlabel demonstrasi di tempat ia muncul; tanpa foto.

Ketiganya wajib **belum pernah Alvn lihat**. Tujuh brief terdahulu — rantai
dingin ikan, celup batik warna alam, konservasi lontar, sortasi kopi, mutu madu,
sertifikasi benih padi, pengawetan bambu — seluruhnya terbakar untuk keperluan
kebutaan, termasuk halaman house UI-nya.

## Kekuatan sumber, dinyatakan di muka

| brief | dokumen | asal unduhan | lapisan teks | kekuatan |
|---|---|---|---|---|
| T | OIML R 76-1:2006 (E) | `oiml.org` (situs penerbitnya sendiri) | ada — diekstraksi `pdftotext -layout` | **terkuat**: primer, dari penerbitnya, angka dibaca dari tabelnya |
| G | SNI 6789:2017 | salinan koleksi BSN di Internet Archive | **tidak ada** — pindaian | sedang: primer tetapi bukan dari server BSN, dan halamannya saya baca sebagai gambar |
| K | SNI 7210:2017 | salinan koleksi BSN di Internet Archive | **tidak ada** — pindaian | sedang, sama seperti G |

sha256 berkas yang benar-benar saya baca:

- OIML R 76-1:2006 — `06d9674f4f557ea053482960472db560aaedcc7665e6dabb4b4012333f3e068b`
  (1 511 933 bita, 457 halaman)
- SNI 6789:2017 — `bffcc553976b1bdbf73105213031d1ca221ab83879f38a9e7d9e652df8f04f16`
  (4 897 207 bita, 19 halaman)
- SNI 7210:2017 — `c101066bbfc5a72c207b581761d501176682f974d6b70e2c1ac43ecf9a3d717d`
  (10 939 173 bita, 29 halaman)

Ketiga berkas **tidak** disalin ke repo ini. Yang dipakai hanya faktanya: angka,
istilah, dan aturan. Kedua pindaian SNI membawa peringatan hak cipta BSN di tepi
halaman, dan itu satu alasan lagi berkasnya tidak ikut masuk.

## Brief T — tera ulang timbangan pasar

Entitas fiktif: unit pelayanan tera ulang milik daerah yang berkeliling ke pasar.
Keputusan pembaca: **membawa timbangannya ke sidang tera ulang**, dan memahami
apa arti "lulus" ketika alatnya sudah tua.

Geometri buktinya: **amplop galat bertanda**. Bukan lulus/gagal satu ambang,
melainkan pita ± yang **melebar bertingkat** seiring beban naik, dan galat
bertanda jatuh di dalam atau di luar pita itu.

Angka acuan nyata, seluruhnya dari OIML R 76-1:2006:

| beban m, dalam kelipatan e | galat maksimum diizinkan (mpe), tera awal |
|---|---|
| 0 ≤ m ≤ 500 e | ± 0,5 e |
| 500 e < m ≤ 2 000 e | ± 1,0 e |
| 2 000 e < m ≤ 10 000 e | ± 1,5 e |

Kolom di atas adalah kolom **kelas III**, kelas untuk timbangan perdagangan
umum; kelas I, II, dan IIII punya batas berbeda pada tabel yang sama (Tabel 6,
subpasal 3.5.1). Nilai mpe adalah nilai mutlak — tanda + atau − tidak melekat
padanya (Catatan pada Tabel 6).

Aturan lain yang dipakai, dari dokumen yang sama:

- **mpe dalam pemakaian = 2 × mpe tera awal** (subpasal 3.5.2, merujuk 8.4.2).
- Kelas III (Tabel 3): untuk 0,1 g ≤ e ≤ 2 g, n = Max/e antara 100 dan 10 000;
  untuk e ≥ 5 g, n antara 500 dan 10 000. **Min = 20 e** pada kedua baris.
- Galat pembulatan indikasi digital dibuang bila d > 0,2 e (subpasal 3.5.3.2).
- mpe berlaku pada **nilai neto untuk setiap tara yang mungkin**, kecuali tara
  prasetel (subpasal 3.5.3.3).

Kosakata nyata: tera, tera ulang, e (verification scale interval), d (skala
nyata), Max, Min, n, mpe, tara, kelas III.

**Friksi nyata yang dibawa dari sumber:** alat yang lulus tera awal belum tentu
lulus sesudahnya, dan sebaliknya alat yang gagal tera awal masih bisa berada di
dalam pita pemakaian yang dua kali lebih longgar. Dua pita untuk satu alat adalah
sesuatu yang harus dijelaskan, bukan disembunyikan.

Angka operasional halaman (jumlah pasar, jadwal keliling, hasil sidang) **fiktif
dan berlabel demonstrasi** di tempatnya muncul.

## Brief G — pendugaan ketebalan deposit gambut

Entitas fiktif: tim survei lapangan yang mengukur tebal gambut sebelum rancangan
tata air (sekat kanal) dibuat. Keputusan pembaca: **memesan survei penetrasi
sebelum menggambar rancangan**, bukan sesudahnya.

Geometri buktinya: **penampang tegak sepanjang transek**. Tiap titik duga adalah
satu batang yang turun sampai tahanan naik tajam; yang dibaca bukan satu angka
melainkan garis bawah yang naik-turun di bawah permukaan.

Angka dan prosedur acuan nyata, seluruhnya dari SNI 6789:2017 (adopsi identik
ASTM D4544-12):

- Batang baja berskala **Ø 9,5 mm ± 1,0 mm**, panjang **1,0 m atau 1,2 m**, dapat
  dirangkai; **bercincin tiap 200 mm** untuk memudahkan pembacaan kedalaman
  (subpasal 7.1).
- Ketebalan dibaca **sampai ketelitian 0,1 m**, pada saat tahanan penetrasi naik
  tajam karena material di bawah gambut (subpasal 8.3).
- Verifikasi tidak boleh berhenti di rasa tangan: batang **ditarik dan ulir di
  bagian bawahnya diperiksa** apakah membawa material mineral (subpasal 8.4).
- **Posisi lateral tiap titik duga dicatat** (subpasal 8.5), dan laporan wajib
  memuat **peta posisi penetrasi beserta elevasi permukaan dan muka air bila
  tersedia** (subpasal 9.2.1) serta **tabel kedalaman yang menyebut apakah angka
  itu dari penetrasi atau dari pemercontohan** (subpasal 9.2.2).
- Pengambilan contoh zona kontak biasanya diperlukan untuk memeriksa tafsir
  perubahan material (subpasal 6.1).

**Friksi nyata yang dibawa dari sumber**, dan ini kekuatan brief ini:

- **Potongan kayu di dalam gambut dapat menahan batang** sehingga angkanya palsu;
  standarnya menyuruh data dicurigai dan diperiksa ulang (subpasal 6.4).
- Bila gambut dialasi **lempung lunak atau napal**, atau zona transisinya tebal,
  penetrasi saja tidak cukup dan pengujian lanjutan diperlukan (subpasal 6.2).
- **Sifat batang yang tipis dan lentur membatasi kedalaman** yang bisa dicapai
  (subpasal 6.5).
- Standarnya sendiri menyebut dirinya **pengukuran awal** menuju pemetaan yang
  lebih lanjut (Pendahuluan).

Kosakata nyata: batang pengukur berskala, pengambil contoh tipe piston, zona
kontak, tanah mineral, batuan dasar, penetrasi, pemercontohan, transek.

Angka operasional halaman (nama lokasi, jumlah titik, kedalaman terukur) **fiktif
dan berlabel demonstrasi**.

## Brief K — pemilihan kayu untuk kapal kayu

Entitas fiktif: galangan kapal kayu rakyat yang menerima pesanan dan memilih
kayu per komponen. Keputusan pembaca: **menetapkan jenis kayu per bagian kapal**,
dan tahu bagian mana yang wajib diawetkan.

Geometri buktinya: **pemetaan bagian ke bahan**. Rangka kapal punya nama-nama
bagian yang berbeda tugas — lunas, gading-gading, galar bilga, balok geladak,
kulit luar — dan tiap bagian menuntut angka kerapatan minimum sendiri.

Syarat kerapatan nyata, dari SNI 7210:2017 subpasal 3.1, **pada kadar air 15 %**:

| bagian | ρ minimum |
|---|---|
| lunas, linggi haluan, linggi buritan, gading, balok buritan, tutup sisi geladak | 700 kg/m³ |
| kulit luar, balok geladak, galar balok, lutut balok, penumpu geladak, dudukan mesin, kayu mati | 560 kg/m³ |
| geladak, galar bilga | 450 kg/m³ |
| lapisan tengah gading berlapis (lamina) | 450 kg/m³, dan tebal seluruh lapisan tengah ≤ 30 % tebal gading |

Syarat mutu, subpasal 3.2: kayu untuk **konstruksi penting minimum kelas awet II
dan kelas kuat III** dengan cacat minimal; kayu **kelas awet rendah (III, IV, V)
wajib diawetkan**.

Aturan kompensasi, subpasal 3.1 f: bila kayu yang dipakai lebih ringan daripada
ketentuan, **ukuran konstruksinya diperbesar** menurut perbandingan kerapatan —
untuk papan yang diperbesar tebalnya, untuk gading/balok geladak/penguat sekat
modulus penampangnya, untuk lunas luas penampangnya.

Nama bagian rangka, dari Gambar 1 dan Gambar 2: penyokong pagar, tutup sisi
geladak, geladak, balok geladak, gading-gading, galar bilga, lunas dalam, lunas
luar, lajur lunas, lajur sisi atas.

Contoh baris nyata dari Tabel A (Lampiran A normatif), dipilih untuk memperlihat-
kan rentangnya, bukan untuk disalin utuh:

| nama daerah | nama latin | ρ kg/m³ | MOE MPa | MOR MPa | kuat | awet |
|---|---|---|---|---|---|---|
| Bangkirai | *Shorea laevis* | 910 | 18 700 | 124,3 | I | I–II |
| Balau | *Shorea maxwelliana* | 1 010 | 22 600 | 127,1 | I | I–II |
| Bitti, gofasa | *Vitex cofassus* | 740 | 9 600 | 85,1 | II | II |
| Agathis, damar | *Agathis alba* | 480 | 11 200 | 50,3 | III | V |
| Gmelina, ainus | *Gmelina moluccana* | 420 | 6 990 | 34,769 | III–IV | IV |

**Ketidaksesuaian sumber yang dinyatakan, bukan dirapikan** — tiga, dan ketiganya
tetap disebut di halaman bila angkanya dipakai:

1. Kolom "kegunaan" Tabel A kadang menyebut bagian yang **tidak mungkin dipenuhi**
   oleh kerapatan pada baris yang sama. Gmelina ρ 420 kg/m³ tercatat berguna
   untuk **gading**, sedangkan subpasal 3.1 a menuntut gading ρ ≥ 700 kg/m³.
   Yang menjembatani keduanya hanya subpasal 3.1 f (perbesar ukurannya), dan
   tabel itu tidak menyebutnya.
2. Ada salah ketik nyata di tabel: Bayur tercetak **ρ 53 000 kg/m³**, yang mustahil
   untuk kayu, hampir pasti 530.
3. Subpasal 3.1 e menyebut "sub pasal 4.1 a, 4.1 b, 4.1 c, dan 4.1 d" padahal
   butir-butir itu bernomor 3.1 — penomoran silangnya tidak konsisten.

Kosakata nyata: lunas, linggi, gading-gading, galar bilga, balok geladak, kulit
luar, kayu mati, lajur lunas, kelas awet, kelas kuat, MOE, MOR, kode mutu E.

Angka operasional halaman (nama galangan, panjang kapal pesanan, stok kayu)
**fiktif dan berlabel demonstrasi**.

## Yang berlaku untuk ketiganya

- Entitas pengoperasi fiktif dan dilabeli di halaman.
- Angka acuan nyata selalu muncul bersama nomor pasal/tabel sumbernya.
- Tidak ada foto; tidak ada logo BSN atau OIML; tidak ada klaim akreditasi.
- Ketiga brief punya geometri bukti yang berbeda: pita ± bertingkat (T),
  penampang tegak (G), pemetaan bagian ke bahan (K). Itu disengaja: P3 menuntut
  komposisi mengikuti geometri bukti, jadi brief yang geometrinya seragam akan
  menyembunyikan perbedaan antar-lengan.
