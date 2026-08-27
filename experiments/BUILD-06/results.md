# BUILD-06 — hasil: huruf terbeli penuh, dan alat lama ketahuan menilai deklarasi

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum satu agent pun dijalankan)
**Subjek:** 5 agent baru (RT1–RT5), model sonnet, brief dan syarat harness identik BUILD-02/03/05.
**Variabel tunggal:** aturan BUILD-05 (nilai + komposisi) **apa adanya** + satu blok `typeface`.
**Artefak ukur:** `measure/*.json`, `*.comp.json`, `*.layout.json`, `*.font.json`, `composition.json`, `idiom-distance.json`, `g2.json`, `g3.json`.

---

## 1. Vonis singkat

| prediksi | hasil |
|---|---|
| 1. FC7 5/5 | **5/5** ✓ |
| 2. Tidak ada regresi (FC5 ≥7/8, FC6 median ≥3/6) | FC5 **7–8/8**, FC6 median **3/6** ✓ (sebaran melebar ke bawah) |
| 3. `systemStackAreaShare` 0% di 5/5 | **0% di 5/5** ✓ |
| 4. Uji fallback lolos ≥4/5 | **5/5** ✓ |
| 5. N4/N5 gagal uji fallback meski KHAS 5/5 | **benar** ✓ |

**FC-A, FC-B, FC-C, FC-D: tidak satu pun terpicu.** Ini kondisi pertama dalam
riset ini yang lolos seluruh kriteria gagal yang ditulis di muka.

## 2. Huruf: dinamai, terpasang, dan terbukti terpakai

| | display | Δ vs generik | body | Δ vs generik | dinamai & terpakai |
|---|---|---|---|---|---|
| pachama (referensi) | Telegraf Bold | 140,98px | Inter | 33,06px | YA / YA |
| **N4** (tanpa aturan) | Iowan Old Style | **0,00px** | Helvetica Neue | **0,00px** | tidak / tidak |
| **RC2** (aturan v1+komposisi) | -apple-system | 95,03px | -apple-system | 37,39px | tidak / tidak |
| **RT1–RT5** | **C059** | **205–296px** | **Adwaita Sans** | **≈29px** | **YA / YA (5/5)** |

`systemStackAreaShare`: referensi 0 · 0 · 0 · **RT 0 di lima-limanya** · RC 100%
di empat dari lima (RC5 54%) · N1 100%.

Dan pertama kalinya sebuah kondisi mencapai **KHAS 5/5 · BERISISTEM 4/4 pada
kelima artefak** — bukan lewat celah deklarasi seperti N4/N5, melainkan dengan
huruf yang terbukti dirender.

Dilihat mata: heading serif bertubuh tegas, teks grotesk. Ini artefak pertama yang
tidak terlihat seperti UI bawaan sistem.

## 3. Alat lama ketahuan menilai deklarasi, bukan huruf

`getComputedStyle(el).fontFamily` memancarkan stack yang **ditulis**, bukan huruf
yang **dirender**. Akibatnya sinyal KHAS kelima (F62) memberi angka pada niat, dan
prediksi 5 memaksa itu keluar: **N4 dan N5 mendeklarasikan "Iowan Old Style" yang
tidak terpasang di mesin ini, Δ lebar 0,00px terhadap `serif` generik — dan tetap
diberi KHAS 5/5.**

`tools/font-fallback-check.js` menutup celah itu: huruf dianggap dipilih hanya
bila **namanya bukan token sistem DAN** rendernya berbeda dari generik ekornya.

Dua syarat, bukan satu, karena dua jebakan berlawanan ada di harness ini:

- **P052 dan Nimbus Sans lebarnya identik dengan fallback generik** (250 dan 271
  pada string uji 40px). Menamainya lolos metrik tanpa mengubah satu piksel.
  Itulah alasan pilihan proyeknya jatuh ke C059 dan Adwaita Sans.
- **Stack UI sistem bisa berbeda dari generik.** RC2 mendeklarasikan
  `-apple-system, "Segoe UI", "Helvetica Neue", …, Arial, sans-serif` dan
  menghasilkan Δ 95px — bukan karena memilih huruf, melainkan karena alias
  fontconfig (`Helvetica Neue` → Nimbus Sans, `Arial` → Liberation Sans).

## 4. Kausalitas F79 tidak bereplikasi

BUILD-05 mencatat 3 dari 5 RC memaku offset vertikal dan menduga penyebabnya
tuntutan "isi ≥90% tinggi viewport". **Aturan komposisi di BUILD-06 identik**, dan
G2 memberi:

| | RC (BUILD-05) | RT (BUILD-06) |
|---|---|---|
| temuan TINGGI | **3 dari 5** | **0 dari 5** |
| rincian | offset dipaku 30/30/24px | RT3 & RT4 bersih, RT1/RT2/RT5 SEDANG |

G3: 0 patah dari 70 keadaan, 5/5 — sama seperti RC.

**Pemakuan itu variasi antar-sampel, bukan konsekuensi stabil dari aturan
komposisi.** F79 tetap berdiri sebagai pengamatan atas batch-nya; atribusi
mekanismenya dicabut. Ini persis batas yang ditulis sendiri di F79
("kausalitas belum diuji") — dan uji pertamanya membantah dugaan itu.

## 5. Harga blok keempat: sebaran, bukan kepatuhan

| | FC5 | FC6 | lebar isi | tinggi isi | paruh kanan |
|---|---|---|---|---|---|
| referensi | — | — | 83–90% | 77–83% | 10–68% |
| RC | 7–8/8 | 2–6/6 (med 3) | 77–81% | 80–84% | 74–83% |
| **RT** | **7–8/8** | **2–5/6 (med 3)** | **72–83%** | **68–82%** | **56–85%** |

Kepatuhan nilai tidak bergerak dan median komposisi tidak bergerak, tetapi
**pitanya melebar ke bawah** di kedua sumbu bingkai. Menambah blok keempat
tampaknya membeli sumbu baru dengan sedikit perhatian dari sumbu lama. Pada n=5
ini **belum konklusif** — dilaporkan sebagai tanda awal, bukan temuan.

## 6. Jarak dari gaya rumah: masih tidak dapat dijawab, dan sekarang jelas kenapa

| saluran | dalam N | dalam RC | dalam RT | R × N | RC × N | **RT × N** |
|---|---|---|---|---|---|---|
| sentroid isi | 0,0799 | 0,0456 | 0,0750 | 0,1042 | 0,0769 | **0,0834** |
| IoU isi | 0,2781 | 0,4095 | 0,2192 | 0,1133 | 0,1974 | 0,2244 |
| komposisi | 0,2859 | 0,1457 | 0,0807 | 0,2314 | 0,3460 | **0,2640** |
| huruf | 1 | 0,5 | **0** | 1 | 1 | 1 |

RT × N pada sentroid (0,0834) kini **di atas** jarak dalam-N (0,0799) dan di atas
RC (0,0769) — tetapi di bawah R (0,1042). Pada saluran komposisi arahnya
berlawanan lagi (RT 0,2640 < RC 0,3460).

Kesimpulan tetap **ditahan**, alasannya tidak berubah sejak F80: `CONTENT_ELS`
hanya memuat sembilan elemen berlabel yang semuanya teks dan tombol (F74). Dua
saluran bergerak berlawanan dan yang paling relevan buta terhadap intervensi.

**Yang bisa diklaim tanpa saluran itu, dan ini inti BUILD-06:** pada sumbu tempat
referensi dan model **terukur berbeda** — huruf, 0% vs 93–100% — aturan menggeser
artefak **sepenuhnya ke pita referensi**, 5 dari 5, terverifikasi sampai ke
rendernya. Itu yang tidak bisa dilakukan aturan komposisi (F80), karena komposisi
adalah sumbu tempat referensi dan model sudah sepakat.

## 7. Batas

- **n=5, satu model, satu brief.** Pemisahan bersih, bukan signifikansi.
- **Uji fallback membandingkan lebar**, bukan bentuk glyph. Dua huruf berbeda yang
  metriknya kebetulan identik akan lolos sebagai "sama dengan fallback". Untuk
  keperluan di sini (mendeteksi huruf yang tidak terpasang) itu memadai, dan
  batasnya ditulis di komentar alatnya.
- **Hasilnya terikat mesin ini.** C059 dan Adwaita Sans terpasang di sini; di mesin
  lain aturan yang sama bisa jatuh ke fallback tanpa ada yang menyadarinya —
  justru itu yang membuat uji fallback wajib, bukan opsional.
- **Arah jarak tata letak** masih menunggu saluran yang menghitung elemen
  tak-berlabel (F74/F80).
- Konvergensi teks (F67) tetap tanpa alat ukur.
