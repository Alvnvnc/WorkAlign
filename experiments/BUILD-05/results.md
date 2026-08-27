# BUILD-05 — hasil: aturan komposisi membeli struktur, dan membayarnya dengan mekanisme

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum satu agent pun dijalankan)
**Subjek:** 5 agent baru (RC1–RC5), model sonnet, brief dan syarat harness identik BUILD-02/03.
**Variabel tunggal:** `design-rules-agent-komposisi.json` = aturan v1 apa adanya + satu blok `composition`.
**Artefak ukur:** `measure/*.json`, `measure/*.comp.json`, `measure/*.layout.json`, `composition.json`, `idiom-distance.json`, `g2.json`, `g3.json`.

**Koordinasi:** `BUILD-04` (sesi paralel) menguji tiga blok sekaligus (susunan+kedalaman+ornamen, kondisi S). BUILD-05 mengubah satu blok. F73–F75 dari sana dipakai di §6 dan §7; berkas mereka tidak disentuh.

---

## 1. Alatnya salah dua kali sebelum benar

Aturan komposisi harus turunan data, dan `composition.js` tidak bisa memberikannya
(ia menuntut `[data-el="container"]` yang tak ada di situs nyata). `tools/hero-composition.js`
dibuat untuk itu, dan butuh **tiga iterasi**. Ketiganya tercatat di komentar alatnya.

1. **Backdrop full-bleed menelan bingkai.** Ketiga referensi terbaca "1 kolom, 100%
   lebar, massa visual 76–93%". Perbaikan: backdrop (>25% viewport) dipisah dari atom isi.
2. **Pita selebar viewport menelan bingkai.** Masih 0–1440 di ketiganya; penyebabnya
   wrapper/strip berlatar. Perbaikan: kotak ≥90% lebar viewport dikeluarkan.
3. **Persentil per-kotak meleset saat jumlah kotak antar sisi timpang.** Ini yang
   paling merusak: RC3/RC4 terbaca lebar 35–39% dan paruh kanan **0%** — padahal
   rendernya menunjukkan ilustrasi besar memenuhi paruh kanan. Dua puluh atom teks
   di kiri membuat persentil-90 tepi kanan mendarat di dalam kolom teks, dan
   ilustrasinya sendiri sudah dibuang sebagai "backdrop". Perbaikan: bingkai
   berbasis **sebaran luas** (pita x yang memuat 90% tinta visual).

**Kesimpulan pertama saya — "hanya 2 dari 5 agent mengikuti aturan komposisi" —
salah.** Yang membongkarnya bukan angka melainkan render RC4 yang jelas-jelas
mengisi paruh kanan sambil diberi skor 0%. Kelima artefak mengikuti aturannya.

Angka final memakai basis tinta. Basis lama tetap dipancarkan di `*.comp.json`
supaya bisa diperiksa.

## 2. Angka utamanya

| | lebar isi | tinggi isi | paruh kanan | margin kiri/kanan |
|---|---|---|---|---|
| alethia | 90% | 77% | 10% | 50/100 |
| pachama | 88% | 83% | 68% | 110/70 |
| watershed | 83% | 82% | 25% | 120/120 |
| **R1–R5** (aturan v1) | **37–50%** | **48–52%** | **0–5%** | 90–360 / 410–770 |
| N1–N5 (tanpa aturan) | 74–87% | 54–84% | 40–64% | 100–210 / 60–210 |
| **RC1–RC5** (v1 + komposisi) | **77–81%** | **80–84%** | **74–83%** | 160–230 / 100–130 |

Kelima RC bergerak, tanpa kecuali. Sebaran dalam-kelompoknya sempit (lebar 4 poin,
tinggi 4 poin) — ini kondisi paling seragam yang pernah kami ukur pada komposisi.

**F54 tertutup.** Cacat "separuh kanan kosong" yang dinyatakan belum terukur sejak
BUILD-01 sekarang punya angka: **0–5% pada kelima artefak R** di dua basis
pengukuran yang berbeda, lawan 74–83% pada RC.

Dan hasil yang tidak nyaman, yang sudah ditulis di protokol sebelum data ada:
**halaman beraturan v1 komposisinya lebih buruk daripada keluaran agent tanpa
aturan sama sekali** (R lebar 37–50% vs N 74–87%).

## 3. Kepatuhan: nilai bertahan, komposisi naik, ambangnya tidak pas

FC5 dan FC6 dilaporkan sebagai dua blok terpisah supaya penyebut FC5 tetap x/8 dan
sebanding lintas kondisi.

| | FC5 (nilai) | FC6 (komposisi) |
|---|---|---|
| R1–R5 | **7–8/8** | **0–1/6** |
| N1, N3, N5 | 1/8 | 2–3/6 |
| RC1–RC5 | **7–8/8** | **3–4/6** |

**FC-B tidak terpicu:** FC5 kelima RC identik dengan R (7–8/8). Komposisi tidak
dibeli dengan mengorbankan sistem nilai.

Tetapi FC6 hanya 3–4/6, dan sebabnya jujur-jujur **ambang saya, bukan artefaknya**:
ambang di berkas aturan (lebar ≥0,80 · tinggi ≥0,90 · margin ≤144) diturunkan dari
basis pengukuran **iterasi pertama**, lalu alatnya berubah dua kali. Pada basis
tinta, referensi sendiri hanya 83–90% lebar dan 77–83% tinggi — artinya **ambang
tinggi ≥0,90 tidak dipenuhi oleh satu pun situs referensi yang jadi sumbernya**.
Yang sahih dibaca adalah tabel §2, bukan hitungan lulus/gagal ini. Ambangnya perlu
diturunkan ulang pada basis final sebelum FC6 dipakai sebagai gerbang.

## 4. FC-D terpicu: komposisi dibeli dengan utang mekanisme

G2 audit struktural, kelima RC:

| | temuan |
|---|---|
| RC1 | **TINGGI** — offset vertikal DIPAKU (30px), tak ada pemusatan di rantai |
| RC2 | **TINGGI** — offset vertikal DIPAKU (30px), tak ada pemusatan di rantai |
| RC3 | SEDANG — pemusatan dihitung container + offset 30px pada section |
| RC4 | SEDANG — tak ada pemusatan maupun offset; posisi dari flow |
| RC5 | **TINGGI** — offset vertikal DIPAKU (24px), tak ada pemusatan di rantai |

**3 dari 5 punya temuan tinggi. FC-D terpicu.** Pembandingnya telak: BUILD-02
melaporkan **nol temuan tinggi di 6 dari 6** artefak N dan R. Aturan `mechanism`
di berkas ini tidak berubah satu kata pun; yang bertambah hanya blok komposisi —
dan tuntutan "isi menempati ≥90% tinggi viewport" tampaknya dipenuhi dengan memaku
offset alih-alih menghitung pemusatan.

G3 tetap **0 patah dari 70 keadaan di 5 dari 5**. Itu bukan pembelaan melainkan
persis pola F28/F30: nilai yang dipaku bisa lolos sweep karena ia benar pada
keadaan yang teramati. Utangnya nyata meski belum jatuh tempo.

## 5. Jarak dari gaya rumah: FC-C terpicu, dan tidak dapat ditafsirkan

| saluran | dalam N | dalam R | dalam RC | R × N | **RC × N** |
|---|---|---|---|---|---|
| sentroid isi | 0,0799 | 0,0826 | **0,0456** | 0,1042 | **0,0769** |
| IoU isi | 0,2781 | 0,3339 | 0,4095 | 0,1133 | 0,1974 |
| komposisi (occ,side,span) | 0,2859 | 0,1355 | 0,1457 | 0,2314 | 0,3460 |

**Prediksi 4 benar:** dalam-RC **0,0456**, jauh lebih rapat daripada dalam-R
(0,0826). Aturan yang berbicara tata letak menyeragamkan tata letak.

**Prediksi 3 benar, dan itu memicu FC-C:** RC × N = **0,0769**, di bawah jarak
dalam-N sendiri (0,0799) dan jauh di bawah R × N (0,1042). Sebaran dalam-RC
(0,0456) berada jauh di bawah jarak antar-kelompok, jadi ini **bukan** artefak
sebaran seperti yang membatalkan angka sejenis di F74.

Tetapi kesimpulannya tetap **ditahan**, karena F74 berlaku penuh di sini:
`CONTENT_ELS` hanya memuat sembilan elemen ber-`data-el`, seluruhnya teks dan
tombol. **Panel, kartu, dan ilustrasi yang justru ditambahkan aturan komposisi
tidak terhitung sama sekali.** Saluran itu buta terhadap intervensinya. Angka
0,0769 nyata; artinya tidak dapat ditentukan dengan instrumen ini.

Saluran komposisi bergerak ke arah berlawanan (RC × N 0,3460 > R × N 0,2314 >
dalam-N 0,2859), dan ia **tidak** buta terhadap intervensi karena dihitung dari
seluruh kotak isi. Dua saluran, dua arah, satu instrumen buta — jadi yang
dilaporkan adalah ketidakpastian itu, bukan salah satu arahnya.

## 6. Yang bisa disimpulkan tentang pertanyaan aslinya

F71 berbunyi: aturan membeli pigmen, belum membeli struktur. Setengahnya sekarang
terjawab.

**Struktur bisa dibeli.** Aturan komposisi turunan data bisa ditulis, bisa diikuti
agent, dan efeknya besar serta seragam (§2). Itu sejalan dengan F73 dari BUILD-04,
yang menemukan hal serupa lewat blok susunan+ornamen.

**Jarak dari gaya rumah tidak ikut terbeli — dan alasannya struktural, bukan
kebetulan.** Aturan komposisi ini mengkodekan keputusan yang **model sudah ambil
sendiri**: N1–N5 mengisi paruh kanan 40–64% tanpa disuruh. Aturan yang menyetujui
model tidak bisa menjauhkan halaman dari model, seberapa pun benar aturannya.

Yang bisa membeli jarak adalah aturan pada sumbu tempat referensi dan model
**berbeda**. Dua yang sudah terukur dan tersedia:

- **Huruf** — referensi 0% stack sistem, artefak agent 100% (F61). Belum masuk
  berkas aturan.
- **Ornamen** — referensi 0–1 gradien dan blur 0–2px, model 3–5 gradien dan blur
  34–45px (BUILD-04 §1). Sudah diuji di sana, F73.

Itu alamat berikutnya, dan ia lahir dari data, bukan dari selera.

## 7. Batas

- **n=5, satu model, satu brief.** Yang diklaim pemisahan bersih pada §2 dan §4,
  bukan signifikansi.
- **Ambang FC6 tidak sinkron dengan basis pengukuran final** (§3). Hitungan
  lulus/gagalnya belum layak jadi gerbang; tabel mentahnya yang dipakai.
- **FC-C tidak dapat ditafsirkan** dengan `CONTENT_ELS` sekarang (F74). Perlu
  saluran tata letak yang menghitung elemen tak-berlabel sebelum pertanyaan
  "menjauh atau mendekat" bisa dijawab.
- **Kausalitas FC-D belum diuji.** Bahwa tuntutan tinggi ≥90% memancing pemakuan
  masih inferensi dari satu kondisi; ujinya adalah menurunkan ambang tinggi lalu
  mengukur ulang temuan G2.
- Referensi H tetap tak punya markup `data-el`, jadi saluran sentroid dan IoU
  tidak pernah bisa membandingkan artefak dengan manusia.
- Konvergensi teks (F67) tak tersentuh blok komposisi dan masih tanpa alat ukur.
