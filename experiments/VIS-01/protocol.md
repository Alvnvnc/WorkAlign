# VIS-01 — jarak RUPA dari piksel render

**Tanggal:** 6 Agustus 2026 · **Alat:** `tools/visual-distance.js` (baru), `tools/shot.js` (diperluas)
**Status:** dieksekusi, hasil di `results.md`, ukuran mentah di `measure/visual-distance.json`

> Kejujuran urutan: protokol ini ditulis **setelah** eksekusi, jadi ia bukan
> praregistrasi. Yang praregistrasi hanyalah kriteria lantai instrumen (harus nol
> persis) yang ditanam di alat sebelum korpus dijalankan. Klaim mana pun di
> `results.md` yang bergantung pada ambang pilihan-pasca-data ditandai di sana.

## 1. Kenapa

Empat temuan mengatakan hal yang sama dari sudut berbeda: **alat ukur kami
membaca DOM, dan karena itu buta pada rupa.**

| | isi |
|---|---|
| F58 | Tiga agent independen memilih ground hijau-nyaris-hitam + aksen lime; ketiganya KHAS 4/4. Sumbu KHAS mengukur asal-usul nilai, bukan kekhasan visual |
| F70 | N4 dan N5 sama-sama KHAS 5/5 padahal ground, huruf, dan himpunan ukuran identik |
| F74 | `layout.centroid` memakai `CONTENT_ELS` yang seluruhnya elemen **teks** → panel, kartu, ilustrasi tak terhitung. Justru itu yang ditambahkan aturan BUILD-04/05 |
| F80 | Akibat F74, arah kesimpulan BUILD-05 **tak dapat ditentukan** pada instrumen yang ada |

Piksel tidak punya kategori elemen. Panel gradien, ilustrasi SVG, dan blok teks
sama-sama tinta. Instrumen yang membaca render karenanya tidak bisa buta dengan
cara F74.

Ini mengulang pola yang sudah berhasil sekali: `hero-composition.js` dibuat
**bebas-markup** supaya situs produksi bisa jadi sumber aturan (F76 → F77).
VIS-01 melakukan hal yang sama pada sumbu rupa.

## 2. Lima saluran, dilaporkan berdampingan

Tanpa skor gabungan, selamanya (F43). Satuan sengaja tidak diseragamkan.

| saluran | apa | satuan |
|---|---|---|
| `neural` | descriptor DINOv2-small (CLS ⊕ rerata patch, keduanya L2), cosine distance | 0..1 |
| `ink` | rerata luminansi per sel, grid 12×8; jarak = rerata \|Δ\| per sel | luminansi 0..1 |
| `tone` | histogram luminansi global 32 bin; jarak = total variation | 0..1 |
| `chroma` | histogram hue×saturasi (12×4 + 1 netral) tertimbang luas piksel; total variation | 0..1 |
| `edge` | magnitudo Sobel per sel pada grid yang sama; jarak = rerata \|Δ\| | luminansi/piksel |

`ink` menjawab *di mana tinta duduk*, `tone` *berapa banyak* (buta posisi),
`chroma` *palet yang benar-benar terlihat*, `edge` *kepadatan detail dan di mana
ia menumpuk*. `neural` mengikat semuanya tapi tak bisa diatribusikan.

## 3. Dua lantai, dan kenapa keduanya perlu

- **Lantai ekstraksi** — sampel pertama dihitung ulang dari berkas PNG yang sama.
  Ditanam di alat; jalan otomatis setiap eksekusi. Kriteria: **nol persis**.
- **Lantai tangkapan** — situs hidup ditangkap **dua kali** dan dipasangkan
  berpadanan (`controlPairs`). Ini kontrol berjawaban-diketahui yang diwajibkan
  aturan keterlacakan 6, dan satu-satunya angka yang sah untuk memutuskan jarak
  mana yang nyata pada situs hidup.

Lantai ekstraksi tidak menggantikan lantai tangkapan: webfont, animasi masuk, dan
gambar lazy bergerak antar tangkapan meski kodenya sama.

## 4. Korpus

Semua PNG 1440×900, deviceScaleFactor 1. Alat menolak jalan bila dimensi tak
seragam.

| grup | n | brief | aturan | sumber |
|---|---|---|---|---|
| **H** | 3 | — | — | situs produksi sedomain karbon: alethia.earth, pachama.com, watershed.com |
| **Hx2** | 3 | — | — | tangkapan **kedua** situs yang sama → lantai tangkapan |
| **N** | 5 | Rimbun | tanpa aturan | BUILD-03 |
| **R** | 5 | Rimbun | aturan proyek v1 | BUILD-03 |
| **S** | 3 | Rimbun | v2 + susunan/ornamen | BUILD-04 |
| **RC** | 5 | Rimbun | v1 + blok komposisi | BUILD-05 |
| **X** | 3 | Pinggan | tanpa aturan | BUILD-03 — kontrol domain |

N, R, S, RC memakai brief **identik** ("Rimbun"), jadi antar-grup hanya berbeda
aturan. X mengubah brief sambil tetap tanpa aturan: pembanding untuk seberapa
jauh *brief* menggeser rupa dibanding seberapa jauh *aturan* menggesernya.

**S4 sengaja tidak dimasukkan.** Ia memakai aturan versi berbeda (blok `depth`
ditambahkan sesudahnya), jadi bukan anggota kondisi S praregistrasi n=3.
Dicatat di sini supaya pengecualiannya tidak senyap.

## 5. Penanganan situs hidup

Tangkapan pertama memuat **cookie banner** pada pachama dan watershed. Itu
mengukur consent management platform, bukan desain. Overlay ditekan lewat CSS
(`shot.js ... nocmp`) dengan kriteria sempit — elemen `fixed`/`sticky` yang
teksnya menyebut cookie/consent, ditambah id CMP yang dikenal — dan yang
disembunyikan dicetak ke stdout supaya bisa diaudit.

**Ditekan lewat CSS, bukan diklik.** Menekan tombol "Accept all" akan mengirim
persetujuan atas nama pemilik mesin ini; menyembunyikan elemen tidak.

### Chrome halaman — dipotong, dengan kontrolnya disimpan

Halaman produksi memuat nav dan announcement bar; artefak agent adalah hero
telanjang. Membandingkan keduanya apa adanya berarti sebagian jarak yang terukur
adalah nav, bukan desain.

Flag `hero` pada `shot.js` mengukur tinggi pita chrome per situs, **menaikkan
viewport setinggi itu**, lalu membuang bandnya — sehingga PNG tetap 1440×900
**isi**. Memotong saja tanpa menaikkan akan menghasilkan gambar lebih pendek dari
artefak agent dan tidak sebanding.

Chrome sering **bertumpuk** (watershed: announcement bar `div` 0–40 lalu `nav`
sticky 40–108), jadi pita dikumpulkan serakah dari atas; kriteria "menyentuh
puncak" saja melaporkan nol chrome untuk watershed. Terukur: alethia 70px,
pachama 152px, watershed 108px — **sama di dua replikat**, jadi pemotongannya
deterministik. Yang dipotong dicetak ke stdout dan diperiksa terhadap PNG
hasilnya dengan mata.

**Kedua jalan disimpan.** Yang berchrome bukan versi lama yang dibuang melainkan
kontrol yang mengukur besar kontaminasinya — dan ternyata biasnya tidak searah
antar saluran (`results.md` §5, F90).

## 6. Reproduksi

```sh
# H hero-only (pengukuran utama)
node tools/shot.js https://alethia.earth VIS-01/capture/hero/H-alethia.png 1440 900 3000 nocmp,hero
node tools/visual-distance.js VIS-01/samples-heroonly.json VIS-01/measure/visual-distance-heroonly.json

# H apa adanya (kontrol kontaminasi chrome)
node tools/shot.js https://alethia.earth VIS-01/capture/H-alethia.png 1440 900 3000 nocmp
node tools/visual-distance.js VIS-01/samples.json VIS-01/measure/visual-distance.json
```

Model `Xenova/dinov2-small` fp32 diunduh sekali (~100 detik) lalu ter-cache.
Prosesor mengubah ukuran ke 224×224 — rasio 1440×900 gepeng, tapi seragam untuk
semua sampel, jadi tetap sebanding.
