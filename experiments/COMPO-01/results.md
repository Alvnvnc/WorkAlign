# COMPO-01 — hasil: kerangka tunggal itu buatan aturan kami sendiri

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md`, label mata dikunci sebelum alat ditulis
**Artefak angka:** `measure/composition-shape.json` · alat baru `tools/composition-shape.js`
**Invokasi agent: NOL.** Lantai ekstraksi **nol persis**; lantai tangkapan operatif (maks) **0,0092**.

---

## 0. Vonis satu paragraf

Instrumen v1 **gagal kalibrasi** terhadap label mata yang dikunci lebih dulu, dan
itu dilaporkan apa adanya. v2 mengganti basisnya dan **lolos terpisah penuh**.
Hasilnya: situs referensi memang beragam kerangkanya — 6 dua-kolom, 4 terpusat,
2 full-bleed, 1 bertumpuk — sementara **nol dari 20 artefak beraturan pernah
mencapai wilayah terpusat**. Yang tidak saya duga: **baseline tanpa aturan sama
sekali (N) justru DUDUK di wilayah terpusat** (median `split` 0,0125 lawan
0,0501–0,1445 pada semua kondisi beraturan). Kerangka tunggal yang F159/F167/F181
laporkan tiga percobaan berturut-turut **bukan gaya rumah model — ia dibuat oleh
blok `composition` kami sendiri**, dan mekanismenya terbaca telanjang di berkas
aturan.

## 1. v1 gagal kalibrasi — dilaporkan, tidak disetel

Praregistrasi §5 menetapkan: kalau alat tidak bisa memisahkan label mata §2,
**yang gagal alatnya**.

| | terpusat | dua-kolom | terpisah? |
|---|---|---|---|
| `symX` (simetri luminansi) | 0,0374 – 0,0970 | 0,0535 – 0,1684 | **tidak** |
| `seam` (lompatan rerata kolom) | 0,0080 – 0,0401 | 0,0057 – 0,0417 | **tidak** |

Sebabnya, dan buktinya ada di artefak: **FR2 `symX` 0,4964 lawan FR4 0,0627
dengan susunan identik** — selisih 8× yang seluruhnya berasal dari gelap-terang
panel. Luminansi bukan susunan: hero terpusat di atas **foto** tidak simetris
secara luminansi, dan dua-kolom berpanel **terang** justru simetris. `seam` gagal
karena merata-ratakan L\* sepanjang 900 px kolom mencuci tepi panel yang hanya
menempati sebagian tinggi.

Kedua saluran **tetap dihitung dan dilaporkan** supaya klaim ini bisa diperiksa
ulang, dan cacatnya ditulis di kepala `composition-shape.js`.

## 2. v2 lolos — basis diganti, bukan ambang disetel

Massa gradien dipisah **halus** (goresan teks; hilang oleh erosi 4-tetangga 1 px)
dan **kasar** (bidang, panel, foto), lalu `split` = |textX − imgX|. Tidak ada
ambang baru: maskernya masker gradien T=16 yang sama, diwarisi dari
`detail-density.js` v2.

| label mata (dikunci §2) | situs | `split` |
|---|---|---|
| **terpusat** | varaha · sylvera · cur8 · terraformation | **0,0012 – 0,0106** |
| **dua-kolom** | pachama · regrow · boomitra · persefoni · sweep · greenly | **0,0383 – 0,1492** |
| full-bleed | alethia 0,0688 · patch 0,0340 | — |
| bertumpuk | watershed 0,0461 | — |

**Terpisah penuh**, jurang 0,0106 → 0,0383 (3,6×), dan itu **44× lantai tangkapan
operatif** (0,0092).

## 3. Referensi memang beragam — dan artefak terkunci di luar satu wilayahnya

| kondisi | `split` per artefak | median | dalam rentang terpusat referensi (≤0,0106) |
|---|---|---|---|
| **N — tanpa aturan sama sekali** | 0,0016 · 0,0151 · **0,1023** · 0,0087 · 0,0125 | **0,0125** | **2 dari 5** |
| FR | 0,1310 · 0,1255 · 0,0499 · 0,0861 · 0,1698 | 0,1255 | 0 dari 5 |
| BR | 0,2518 · 0,1923 · 0,0607 · 0,1151 · 0,1031 | 0,1151 | 0 dari 5 |
| FT | 0,0126 · 0,1445 · 0,1263 · 0,1856 · 0,1615 | 0,1445 | 0 dari 5 |
| BT | 0,0381 · 0,1145 · 0,0501 · 0,0237 · 0,1113 | 0,0501 | 0 dari 5 |

**Nol dari 20 artefak beraturan.** Dan baseline tanpa aturan 4–11× lebih rendah
medianya daripada setiap kondisi beraturan.

## 4. Mekanismenya terbaca di berkas aturan, bukan disimpulkan dari korelasi

`DETAIL-04/design-rules-agent-v3.json`, blok `composition.halves`:

```json
{ "rightHalfAreaShare": { "min": 0.3 },
  "rule": "Minimal 30% luas atom isi berpusat di paruh kanan viewport (x > 720).",
  "why": "referensi 0,34 · 0,31 · 0,53 — paruh kanan tidak pernah kosong di satu pun dari tiga situs" }
```

Aturan itu **menuntut massa isi berada di paruh kanan**. Digabung dengan
`measure.descriptionMaxWidth 420` dan `composition.headingBand.maxWidthPx 760`
yang mengurung teks ke pita sempit, jalan termudah memenuhinya adalah **teks
kiri, panel kanan** — persis kerangka yang muncul 29 dari 30 kali.

Dan lingkarannya tertutup di baris `why`-nya sendiri: **pembenarannya diturunkan
dari n=3**, ketiga situs yang CORPUS-H01 tunjukkan tidak mewakili. Pada n=13,
**4 dari 13 situs produksi terpusat** — pada halaman terpusat "paruh kanan" bukan
zona tersendiri sama sekali, jadi tuntutan itu tidak berlaku bagi mereka.

Ini menajamkan F80: blok komposisi **bukan** hanya mengkodekan keputusan yang
model sudah ambil sendiri. Pada sumbu ini ia **mengubahnya**.

## 5. Confound v2 yang diketahui — dua instans, dilaporkan

`split` rendah pada **BT4 (0,0237)** dan **FT1 (0,0126)** padahal mata membaca
keduanya dua-kolom dan full-bleed.

Sebabnya: panel bertitik rapat. Tiap titik kecil punya tepi tipis, jadi masuk
kelas **halus** dan menarik `textX` ke kanan (BT4 textX 0,5090 · imgX 0,4853).
**Tekstur mikro menyamar sebagai teks.**

Konsekuensinya melawan arah kesimpulan §3, bukan mendukungnya: mengoreksi
confound ini akan menaikkan `split` BT4 dan FT1, **menjauhkan** keduanya dari
wilayah terpusat. Klaim "nol dari 20" karenanya konservatif.

Tak satu situs referensi pun memakai panel bertitik rapat, jadi kalibrasi §2 tidak
tersentuh confound ini.

## 6. Vonis terhadap keempat prediksi

| prediksi §5 | hasil |
|---|---|
| `symX` memisahkan terpusat dari dua-kolom | **MELESET** — v1 gagal |
| `seam` lebih tinggi pada dua-kolom | **MELESET** — v1 gagal |
| sebaran dalam-H > sebaran dalam-artefak | **kena, tetapi lemah** — 0,25302 lawan 0,22262 (1,14×) |
| artefak menempati satu klaster sempit | **tidak** — sebaran artefak 0,223 lawan sub-himpunan dua-kolom referensi 0,243; artefak **tidak** lebih sempit |

Dua dari empat meleset, dan yang ketiga jauh lebih lemah daripada yang saya duga.
**Hasil tajamnya ada pada satu saluran (`split`), bukan pada jarak lima-saluran** —
artefak kami beragam pada sumbu-sumbu lain dan terkunci hanya pada satu.

## 7. Yang percobaan ini hasilkan dan tidak

**Menghasilkan:** instrumen susunan bebas-markup yang tervalidasi terhadap label
mata yang dikunci lebih dulu; bukti bahwa referensi beragam kerangkanya; dan
penyebab kerangka tunggal kami, dengan mekanisme yang bisa dibaca di berkas
aturan.

**TIDAK menghasilkan: gerbang.** Empat percobaan gerbang komposisi sudah gagal,
dua pada data referensi. Ini pengukuran. Dan pelajaran F175 berlaku: kalau nanti
ada gerbang, ia lahir dari percobaan lain dengan kriterianya sendiri.

**Tidak diklaim:** bahwa dua-kolom lebih buruk. Enam dari 13 situs produksi
memakainya. Yang terukur adalah **artefak kami tidak pernah mencoba yang lain**,
dan sebabnya aturan kami.

## 8. Batas

- **N adalah kontrol lintas-sesi**, bukan berpasangan — batch BUILD-03, jauh
  lebih tua. Perbedaan N lawan kondisi beraturan **tidak terkontrol penuh**;
  yang menguatkannya adalah mekanisme di §4 yang terbaca langsung di berkas
  aturan, bukan angkanya sendiri.
- Label §2 penilaian saya, bukan juri manusia. Proyek ini tidak punya juri
  manusia, dan tak satu instrumen pun bisa menutup itu.
- n=13 dengan bias seleksi yang tidak hilang dengan menaikkan n (F174).
- Lima saluran ini saya pilih untuk menangkap perbedaan yang **sudah saya lihat**.
  Kalibrasinya kuat; jaminan bahwa ia menangkap sumbu susunan yang **belum** saya
  lihat, tidak ada.
- Hero-only, satu viewport, satu waktu tangkap.
