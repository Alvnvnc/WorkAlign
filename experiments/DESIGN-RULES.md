# DESIGN-RULES — gerbang keempat: apakah halamannya khas, atau sekadar default

**Berlaku sejak:** 6 Agustus 2026 · **Melengkapi:** `LOOP-PROTOCOL.md` (G1 fidelity · G2 mekanisme · G3 nilai tak teramati)
**Alat:** `tools/design-rules.js` · **Artefak kalibrasi:** `DESIGN-RULES/*.json`
**Sasaran (Alvn):** landing page yang **tidak generik, berdasarkan data, punya aturan sendiri, dan benar-benar expert** — bukan bahan tesis.

---

## 1. Celah yang tidak ditutup tiga gerbang lama

G1–G3 memastikan halaman **setia** pada referensi, **sehat secara mekanisme**, dan **kokoh** pada keadaan tak teramati. Tak satu pun membedakan halaman yang khas dari halaman yang seluruhnya tersusun dari default framework.

Buktinya konkret: kontrol generik (`DESIGN-RULES/generic-control.html`, seluruhnya kelas Tailwind stok) **lulus semua gerbang lama** — ia memusatkan dengan flex, tidak memaku offset, tidak memakai `nowrap`, dan kokoh terhadap perubahan konten. Ia hanya tidak punya satu pun keputusan desain sendiri.

## 2. Kegagalan kalibrasi pertama — dan perbaikannya

Versi pertama memakai **satu skor gabungan** dari 9 sinyal. Hasilnya:

| Halaman | Skor v1 | Vonis v1 |
|---|---|---|
| kontrol generik | 5/9 | campuran |
| **alethia.earth (produksi, expert)** | **5/9** | **campuran** |

**Situs produksi expert mendapat skor identik dengan halaman yang sengaja dibuat generik.** Metriknya bukan mengukur keahlian, melainkan **keseragaman**: sinyal seperti "jumlah ukuran font 4–9" dan "satu unit dasar spasi" menghukum situs multi-scene karena kaya, bukan karena malas.

Perbaikannya bukan menyetel ambang, melainkan menyadari bahwa dua hal berbeda tercampur:

- **KHAS (bespoke)** — apakah nilainya *dipilih untuk halaman ini*, atau diambil dari rak?
- **BERISISTEM (coherent)** — apakah nilai yang dipilih membentuk sistem yang punya aturan?

Keduanya independen. Sebuah halaman bisa **khas tapi kacau** (angka custom acak) atau **berisistem tapi generik** (default framework yang sempurna). Menggabungkannya jadi satu angka persis yang menyembunyikan kegagalan itu.

## 3. Kalibrasi setelah dipisah

**Skala sumbu KHAS: 5 sinyal sejak 6 Agustus 2026** (huruf bernama dipromosikan, F62).
Angka `x/4` di dokumen bertanggal lebih awal memakai skala lama.

| Halaman | KHAS | BERISISTEM | Vonis |
|---|---|---|---|
| kontrol generik (Tailwind stok) | **0/5** | **4/4** | berisistem tapi memakai nilai stok |
| **alethia.earth** (produksi) | **5/5** | 2/4 | khas; koherensi lihat §6 |
| **watershed.com** (produksi) | **5/5** | 3/4 | khas + berisistem |
| pachama.com (produksi) | 3/5 | 3/4 | berisistem tapi memakai nilai stok |
| **BUILD-01 v1 / v2** (dibangun terhadap aturan) | **5/5** | 4/4 | khas + berisistem |
| HERO-01 reference (sintetis, dirancang tangan) | 4/5 | 4/4 | khas + berisistem |
| B3-struct · D1 · D2 · A0 (reproduksi) | 4/5 | 3/4 | khas + berisistem |
| BUILD-02 R1·R2·R3 (agent + aturan) | 4/5 | 4/4 · 4/4 · 3/4 | khas + berisistem |
| BUILD-02 N1·N2·N3 (agent tanpa aturan) | 4/5 | **2/4** | khas tapi kurang berisistem |
| D0 · D0b (generasi langsung) | 3/5 | 2/4 · 4/4 | generik · berisistem tapi stok |
| B0-direct | 2/5 | 3/4 | berisistem tapi memakai nilai stok |

> **KOREKSI 7 Agustus 2026 (F150).** Tabel di atas berhenti di era BUILD-02 dan
> pernyataan "tak satu pun artefak agent mencapai 5/5" **sudah tidak berlaku
> sejak tiga batch**. Diukur ulang atas 15 artefak agent dari DETAIL-02/03/04:
>
> | batch | KHAS | BERISISTEM |
> |---|---|---|
> | RD1–5 (DETAIL-02) | **5/5 lima-limanya** | 3/4 · 3/4 · 4/4 · 4/4 · 4/4 |
> | RE1–5 (DETAIL-03) | **5/5 lima-limanya** | 3/4 lalu 4/4 ×4 |
> | RF1–5 (DETAIL-04) | **5/5 lima-limanya** | **4/4 lima-limanya** |
>
> Jangan dibaca sebagai kabar baik tanpa membaca `G4-DISCRIMINATE/results.md`
> lebih dulu: **tidak satu pun dari lima sinyal KHAS masih memisahkan** artefak
> dari referensi, dan besaran mentah di baliknya memisahkan **ke arah
> sebaliknya** — artefak kami lebih jauh dari default framework daripada situs
> produksi mana pun. Sumbu KHAS kini praktis mengukur kepatuhan pada berkas
> aturan kami sendiri, bukan kemampuan desain agent.
>
> Diukur **like-for-like** (hero lawan hero, `design-rules-scoped.js --viewport 900`,
> F153): artefak KHAS **5/5 pada 15/15**, sementara pachama dan watershed **4/5**
> dan alethia BERISISTEM **1/4**; kontrol generik Tailwind stok mendapat
> BERISISTEM **4/4**, mengalahkan ketiga situs produksi. **Jangan pakai G4
> sebagai gerbang mutu.** Sebagai penyaring "jelas generik" (0/5) ia masih sah.

Langit-langit **5/5 dicapai tepat oleh empat halaman**: dua situs produksi nyata
(alethia, watershed) dan dua halaman yang dibangun terhadap aturan turunan data.
Tak satu pun artefak agent mencapainya, dan tak satu pun reproduksi.
*(Kalimat ini benar untuk korpus era BUILD-02 di tabel atas; lihat kotak koreksi.)*

**Sumbu KHAS memisahkan dengan bersih: 0/5 untuk yang generik.** Hasil kontrol generik — **4/4 berisistem, 0/5 khas** — tetap definisi operasional "generik" yang paling tepat: default sebuah framework *memang* sistem yang koheren, hanya bukan sistem milik Anda.

Batas cakupannya, yang ditemukan belakangan dan diperkecil oleh sinyal kelima: pada agent yang menulis CSS mentah, empat sinyal pertama tidak memisahkan apa pun — ketiga artefak N lulus semuanya (F55). Sinyal **huruf bernama** menahan mereka di 4/5, dan bersama BERISISTEM 2/4 itulah yang memisahkan. Lihat §6.

## 4. Sinyal dan mengapa masing-masing dipilih

### Sumbu KHAS (nilai dipilih, bukan diambil dari rak)

| Sinyal | Lulus bila | Dasar |
|---|---|---|
| font non-stok | <80% ukuran font ∈ skala default Tailwind | generik 100%, alethia 47% |
| spasi non-stok | <85% nilai spasi unik ∈ skala default | generik 100%, alethia 44% |
| radius non-stok | <80% radius ∈ {0,2,4,6,8,12,16,24,9999} | generik hanya `8px`; alethia 3,4,5,6,8,12,14,16,24,36,53,56,99,100,999 |
| tracking optis | teks besar lebih rapat dari teks kecil (Δ>0,004em) | generik 0 (Tailwind tak menyetel tracking per ukuran); alethia 0,039em |
| **huruf bernama** | pangsa area stack UI sistem ≤20% | pemisahan terukur **0% vs 93–100%**, tak ada satu pun pengamatan di antaranya (F61/F62) |

Tracking optis adalah sinyal terkuat karena **tidak ada default yang memberikannya** — ia hanya muncul bila seseorang menyetelnya per ukuran.

### Sumbu BERISISTEM (nilai membentuk aturan)

| Sinyal | Lulus bila | Catatan |
|---|---|---|
| skala geometrik | ≥75% ukuran duduk pada satu rasio (langkah boleh dilewati) | versi pertama memakai sebaran rasio mentah dan menghukum lompatan display 16→64 — justru desain yang benar |
| ritme spasi | ≥72% spasi kelipatan satu unit dasar | |
| kehematan aksen | area aksen 0–12% | dihitung dari **latar dan tinta**; aksen sering berupa warna teks |
| measure terkendali | 40–85 karakter per baris | |

## 5. Dua bug yang ditemukan saat kalibrasi

1. **Saturasi pada warna gelap.** Rumus `(max−min)/max` membuat latar hijau-gelap alethia `rgb(15,31,16)` terbaca saturasi 0,52 → "aksen" terhitung **72,7%**. Diganti saturasi HSL dengan syarat lightness 0,18–0,82, dan **warna dominan tidak pernah dihitung sebagai aksen** — ia adalah ground halaman.
2. **Aksen hanya dari `background-color`.** Aksen indigo pada HERO-01 adalah **warna teks**, sehingga terbaca 0%. Kini tinta ikut dihitung, berbobot area teks, dan kanal yang menang dilaporkan (`aksen (teks)` / `aksen (latar)`).

## 6. Batas yang diketahui — jangan dipakai melampaui ini

- **Koherensi belum bisa dinilai untuk halaman multi-scene.** alethia mendapat 2/4 bukan karena tidak berisistem, melainkan karena sistemnya **per-scene**: hero, vision, dan steps punya sub-sistem masing-masing, sementara alat ini mengukur seluruh dokumen sekaligus. Untuk halaman multi-scene, jalankan per section (potong DOM per scene) sebelum menyimpulkan apa pun. **Skor koherensi rendah pada situs besar bukan bukti apa pun.**
- **Empat sinyal pertama tidak berlaku untuk keluaran agent (F55, F58).** Semuanya
  mengukur pangsa **nilai stok framework**. Agent yang menulis CSS mentah tidak
  memakai framework, jadi tidak ada default untuk dipungut: tiga agent tanpa aturan
  apa pun lulus keempatnya. Sinyal kelima (huruf) menahan mereka di 4/5. Lebih buruk, ketiganya memilih idiom yang sama —
  ground hijau-nyaris-hitam (lightness 0,07/0,08/0,07) dengan aksen lime, tanpa
  satu pun instruksi warna. **Model tidak generik karena memungut default orang
  lain; ia generik karena punya selera sendiri dan mengulanginya**, dan setiap
  angkanya custom sehingga lolos telak. Definisi yang bisa mendeteksi ini bukan
  penilaian satu halaman melainkan **konvergensi antar sampel independen** — dengan
  asimetri wajib: konvergensi hanya jadi bukti generik bila tak ada artefak aturan
  bersama yang menjelaskannya.
- **Typeface kini sinyal berskor (F59 → F61 → F62).** `design-rules.js`
  mengekstrak `font-family` dan menilai pangsa area stack UI sistem. Pemisahannya
  bersih — **3 dari 3 situs produksi menamai hurufnya, 0 dari 9 artefak agent**,
  termasuk HERO-01 reference sendiri (100% `system-ui`). Yang masih terbuka:
  sinyal ini menilai **apakah huruf dipilih**, bukan **apakah pilihannya tepat**.
  Georgia dan sebuah huruf berlisensi yang buruk mendapat angka yang sama.
- **G4 buta terhadap komposisi — terbukti, bukan lagi dugaan (F52).** BUILD-01 v1
  menyisakan separuh kanan halaman kosong dan tetap mendapat **4/4 · 4/4**, skor
  identik dengan v2 yang komposisinya selesai dengan setiap nilai sistem desain
  sama. Dua metrik komposisi pra-registrasi sudah dicoba, dua-duanya gagal
  kriterianya sendiri (F54). Sampai ada gerbang kelima, **cacat komposisi hanya
  terdeteksi mata manusia**, dan itu wajib dinyatakan saat melaporkan kelulusan.
- Sumbu KHAS **tidak** menilai apakah nilainya *bagus* — hanya apakah ia dipilih. Nilai custom yang buruk tetap lulus. Penilaian rasa tetap milik manusia; alat ini menyingkirkan yang jelas-jelas malas, bukan menggantikan penilaian.
- Skala stok yang dikenali baru Tailwind v3. Halaman dari Bootstrap/Chakra/MUI akan terbaca "non-stok" secara keliru sampai skalanya ditambahkan.

## 7. Cara memakainya untuk membangun landing page yang tidak generik

1. **Ambil datanya.** Jalankan `design-rules.js` pada satu atau beberapa referensi nyata dari domain yang dituju. Keluarannya (`rules.typeScale`, `rules.spacing`, `rules.colour`, `rules.tracking`, `rules.measureCharsPerLine`) **adalah** sistem desain terukur, bukan kesan.
2. **Jadikan aturan sendiri.** Sunting berkas itu menjadi aturan halaman Anda — inilah "punya aturan sendiri", dan ia bisa dibaca manusia sekaligus diperiksa mesin. Tandai nilai yang **tidak dapat diverifikasi dari render** (F34) karena justru itu yang wajib dipasok manusia.
3. **Bangun terhadap aturan itu**, bukan terhadap screenshot.
4. **Verifikasi empat gerbang:** G1 fidelity · G2 mekanisme (`structural-audit.js`) · G3 sweep holdout (`evaluate-artifact.js`) · **G4 khas + berisistem** (`design-rules.js`).
5. Gerbang gagal → iterasi **dengan saluran yang sesuai gerbang itu** (F32–F34): piksel untuk nilai teramati, audit untuk mekanisme, spec/manusia untuk nilai tak teramati, dan **aturan desain untuk kekhasan** — karena tidak satu pun saluran lain bisa memberitahu agent bahwa `rounded-lg` adalah pilihan orang lain.

## 8. G4 — rumusan gerbang

> Halaman lulus G4 bila **KHAS ≥ 4/5** dan **BERISISTEM ≥ 3/4** (dinilai per section untuk halaman multi-scene).
>
> Ambang KHAS naik dari 3/4 ke 4/5 saat sinyal kelima dipromosikan — bukan pengetatan, melainkan **mempertahankan makna yang sama**: paling banyak satu saluran dibiarkan pada nilai default. Kalibrasi ulang penuh (20 halaman) hanya mengubah kelas dua artefak, keduanya generasi-langsung (F62).
> Skor KHAS 0–1 berarti halaman itu, apa pun kualitas lainnya, adalah **default framework yang dirapikan** — dan itu tepat definisi "generik" yang ingin dihindari.
