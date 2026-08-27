# CORPUS-H01 — hasil: ketiga situs referensi asli adalah yang TERPADAT

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md`, kriteria dikunci sebelum satu situs pun ditangkap
**Artefak angka:** `measure/{detail-density,visual-distance}.json`, `capture/*.png`

---

## 0. Vonis satu paragraf

Korpus referensi naik dari **n=3 ke n=13**. Ketiga situs asli — alethia, pachama,
watershed — ternyata menempati **peringkat 9, 10, dan 12 dari 13** pada sumbu
kepadatan detail. Median referensi jatuh dari **0,1429 ke 0,0994**, dan artefak
model kami (FR 0,1006 · BR 0,0964) **duduk tepat di median itu**, sementara
baseline tanpa-aturan sama sekali (N 0,0761) duduk di kuartil pertama (0,0759).
Pemisahan penuh yang F98 laporkan antara referensi dan model **adalah artefak
n=3**. Gerbang G6 0,1191 bukan batas bawah populasi melainkan **minimum dari tiga
situs terpadat**, dan pada distribusi sesungguhnya ia berada di sekitar persentil
62 — menuntut model mengalahkan 8 dari 13 situs produksi nyata.

## 1. Korpus final dan yang dikeluarkan

**Dicoba: 20 situs** (3 lama + 17 baru). **Masuk: 13.**

| dikeluarkan | sebab | jenis |
|---|---|---|
| perennial · charm · climeworks · normative | penangkapan gagal — `networkidle` tak tercapai dalam 90 s | praregistrasi §4 |
| **mombak** | tangkapan "berhasil" tetapi halamannya **halaman galat CloudFront 403** | praregistrasi §4 (bukan hero) |
| **agreena** | chrome tidak terpotong — bilah pengumuman + nav kapsul melayang masih terlihat | **amandemen, lihat §6** |
| **isometric** | chrome terpotong kurang — 44 px dibuang, nav masih terlihat | **amandemen, lihat §6** |

Gagal pra-saring dan tidak dicoba: plan-a.earth · supercritical.eco ·
carbondirect.com.

**Cemaran yang dilaporkan, bukan dikeluarkan** (tidak ada kriteria pengeluaran
untuk ini, dan mengarangnya sekarang akan jadi seleksi pasca-data):
- **patch** — kartu notifikasi "NEWS • EVENT" ±340×95 px (≈2,5% frame) lolos `nocmp`.
- **sweep** — pil "Cookies?" ±110×36 px (≈0,3% frame) lolos `nocmp`.

## 2. UKURAN UTAMA — distribusi `density` pada n=13

| situs | density | persistence |
|---|---|---|
| H-boomitra | 0,0612 | 0,7612 |
| H-sweep | 0,0715 | 0,7356 |
| H-persefoni | 0,0757 | 0,8282 |
| H-sylvera | 0,0761 | 0,7353 |
| H-patch | 0,0899 | **0,1497** |
| H-greenly | 0,0917 | 0,6021 |
| H-cur8 | 0,0994 | 0,7385 |
| H-varaha | 0,1166 | **0,2522** |
| **H-pachama** | **0,1191** | 0,7258 |
| **H-watershed** | **0,1429** | 0,6854 |
| H-regrow | 0,2201 | **0,2919** |
| **H-alethia** | **0,2452** | 0,8074 |
| H-terraformation | 0,3570 | 0,5504 |

Tebal = tiga situs asli. **Peringkat 9, 10, dan 12 dari 13.**

| | min | P10 | Q1 | median | Q3 | maks |
|---|---|---|---|---|---|---|
| **n=13** | **0,0612** | 0,0653 | **0,0759** | **0,0994** | 0,1815 | 0,3570 |
| n=3 (terbit) | 0,1191 | — | — | 0,1429 | — | 0,2452 |

**Kandidat ambang dilaporkan berdampingan, tak satu pun dipilih** (praregistrasi §2):
minimum **0,0612** · P10 **0,0653** · Q1 **0,0759**. Ambang G6 yang berlaku
sekarang, 0,1191, berada di antara Q3 dan median — kira-kira **persentil 62**.

### Di mana model berdiri

| grup | median density |
|---|---|
| N — tanpa aturan sama sekali | 0,0761 |
| BR — UNPIN-02 | 0,0964 |
| **H — referensi, n=13** | **0,0994** |
| FR — UNPIN-02 | 0,1006 |
| B — UNPIN-01 batch 1 | 0,1882 |

**FR dan BR mengapit median referensi.** N tanpa aturan apa pun duduk di Q1
referensi (0,0759), di atas boomitra dan sweep dan praktis setara persefoni dan
sylvera.

**F98 runtuh.** Klaimnya — `density` satu-satunya besaran yang memisahkan
referensi dari model, terpisah **penuh** (H 0,1191–0,2452 vs 21 artefak
0,0342–0,0860) — hanya berlaku terhadap tiga situs yang kebetulan terpadat.

### Mata setuju dengan angka rendahnya

Ini diperiksa sebelum ditafsirkan, karena kalau angka rendah itu cacat alat maka
kesimpulan di atas batal. Keempat situs terendah, dilihat langsung: boomitra —
teal gelap, satu ilustrasi globe, teks sedikit; sweep — gradien terang, kartu UI
melayang di ruang kosong luas; persefoni — putih, satu tangkapan produk, ruang
kosong besar; sylvera — teks terpusat dan sebaris kartu. **Heronya memang lapang.**
Bukan kegagalan pengukuran.

## 3. Penjaga `persistence` gagal pada data referensi — untuk kelima kalinya

F100 menulis `contrastPersistence ≥ 0,50` sebagai penjaga anti-curang, dari cacat
R5 (tekstur di bawah ambang lihat). Pada n=13, **tiga situs produksi gagal**:

| situs | persistence | apa isinya |
|---|---|---|
| patch | **0,1497** | foto full-bleed teal lembut, gradien menerus |
| varaha | **0,2522** | foto udara hutan/sawah full-bleed |
| regrow | **0,2919** | foto rumput bertekstur full-bleed |

Penjaga itu tidak bisa membedakan **tekstur palsu di bawah ambang lihat** dari
**fotografi**. Keduanya menghasilkan banyak gradien beramplitudo rendah.

Pola F52 · F54 · F108 · F141 berulang — **gerbang gagal pada referensinya
sendiri, kali kelima.** Dan sebabnya sama seperti empat kali sebelumnya: ambangnya
dikalibrasi pada korpus yang terlalu sempit untuk memuat variasi nyata.

Konsekuensi yang lebih dalam: **`density` menghitung tekstur fotografis dan detail
terancang dengan cara yang sama.** Nilai tertinggi korpus, terraformation 0,3570,
adalah foto hutan hujan full-bleed — angkanya derau daun. Ketiga situs asli
kebetulan digerakkan ilustrasi dan grafis; memasukkan situs berfoto membongkar
percampuran itu.

## 4. Sebaran dalam-H mengecil di lima dari enam saluran

| saluran | n=3 (terbit) | **n=13** | perubahan |
|---|---|---|---|
| neural | 0,6747 | **0,60917** | −10% |
| ink | 0,6807 | **0,54849** | −19% |
| tone | 0,7814 | **0,78140** | 0 |
| chroma | 0,9711 | **0,91096** | −6% |
| edge | 0,1709 | **0,14212** | −17% |
| **edgeVis** | **0,2252** | **0,12630** | **−44%** |

> `tone` identik sampai lima desimal. **Diperiksa, bukan diasumsikan:** pasangan
> ke-39 dan ke-40 dari 78 dua-duanya bernilai persis 0,78140, jadi mediannya
> memang tepat itu. Kebetulan yang sah, bukan berkas tertukar.

Akibatnya pada **F124**, yang menyatakan sebaran dalam-H lebih besar daripada
jarak model↔manusia mana pun:

| | edgeVis |
|---|---|
| dalam-H (n=13) | **0,12630** |
| FR × H | 0,09951 |
| N × H | 0,10009 |
| BR × H | 0,10891 |

Klaimnya **masih berdiri** — dalam-H tetap yang terbesar — tetapi marginnya
menyusut dari **1,6–1,7×** jadi **1,16–1,27×**.

Lantai tangkapan **operatif** (maksimum antar situs, disiplin VIS-01, bukan
median): neural **0,05561** (boomitra, beranimasi) · edgeVis 0,00685 · edge
0,01281 · tone 0,00862 · chroma 0,00835 · ink 0,00618. Selisih yang dibahas di
atas jauh di atas lantainya kecuali pada `neural`.

## 5. Cek confound sub-keluarga — dipraregistrasi, hasilnya NEGATIF

| sub-keluarga | n | median | rentang |
|---|---|---|---|
| MRV tanah/pertanian | 3 | 0,1166 | 0,0612 – 0,2201 |
| pasar/registri karbon | 5 | 0,0994 | 0,0761 – 0,2452 |
| akuntansi karbon | 4 | 0,0837 | 0,0715 – 0,1429 |
| kehutanan | 1 | 0,3570 | — |

**Sebaran DI DALAM sub-keluarga lebih besar daripada selisih ANTAR sub-keluarga.**
MRV tanah membentang 0,159 sementara ketiga median antar-keluarga hanya berselisih
0,033. Sub-keluarga tidak menjelaskan variasinya, dan pengecekan ini ditetapkan di
praregistrasi §6 supaya hasilnya berlaku ke arah mana pun.

## 6. Amandemen terhadap praregistrasi saya sendiri — dinyatakan

Kriteria pengeluaran §4 mencantumkan *"deteksi chrome tidak stabil antara dua
replikat"*. Agreena dan isometric bukan itu: deteksinya **stabil tetapi salah** —
akan gagal identik di kedua replikat. Kriteria saya tidak memuat kasus itu.

Saya menambahkannya, **setelah melihat tangkapan**, dan menyatakannya di sini
alih-alih diam. Pembenarannya: alasan itu **bebas nilai** (tidak melihat angka
density mana pun) dan invaliditasnya sudah jadi temuan terbit — F90 menetapkan
bahwa membandingkan frame ber-chrome dengan frame terpotong tidak sah. Kalau
keduanya dimasukkan, densitynya akan **naik** oleh piksel nav, jadi
mengeluarkannya bekerja melawan arah kesimpulan §2, bukan mendukungnya.

## 7. Dua lubang alat, keduanya ditemukan mata

1. **`shot.js` melaporkan sukses pada halaman galat.** mombak menghasilkan PNG
   yang sah dari halaman "403 ERROR — The request could not be satisfied"
   CloudFront. Alat itu hanya tahu navigasi berhasil. Saringan otomatis dibuat
   **sesudah** mata menemukannya (98,3% satu warna · 250 warna unik lawan
   2.556–117.217 pada tangkapan sah) — ia bekerja, tetapi ia tidak ada sampai
   ada yang melihat.
2. **Deteksi chrome dikalahkan nav yang tidak menempel.** Pengumpulan serakah F90
   menuntut kandidat menyentuh `bottom + 8`. Nav kapsul melayang agreena punya
   celah ke bilah pengumuman di atasnya, dan nav isometric duduk di bawah pita
   lain — dua-duanya lolos.

Keduanya kelas F113: menambah keragaman korpus melahirkan mode kegagalan yang
detektor lama tak dirancang lihat.

## 8. Apa yang berubah karena percobaan ini

**Runtuh:**
- **F98** — "density satu-satunya besaran yang memisahkan referensi dari model,
  terpisah penuh". Artefak n=3.
- **Ambang G6 0,1191** sebagai batas bawah referensi. Ia minimum dari tiga situs
  terpadat.
- Premis yang mendasari **seluruh program blok `detail`** (DETAIL-01 → 04):
  bahwa model kurang padat dari referensi. Pada n=13 ia duduk di mediannya.

**Goyah:**
- **F100** penjaga `persistence ≥ 0,50` — gagal pada 3 dari 13 situs referensi.
- **F124** — masih berdiri, margin menyusut dari 1,6–1,7× ke 1,16–1,27×.

**Berdiri:**
- Lantai ekstraksi nol persis; lantai tangkapan terukur per situs.
- Pemisahan referensi-vs-model pada saluran **lain** tidak diuji di sini dan tidak
  tersentuh.

**Ambang baru: DITETAPKAN, menyimpang dari praregistrasi §2 — lihat §8b.**

## 8b. Gerbang G6 v2 — ditetapkan atas permintaan, sebagai aturan bukan konstanta

> **Penyimpangan dari praregistrasi, dinyatakan.** §2 mengunci bahwa percobaan ini
> tidak menetapkan ambang. Alvn meminta ambangnya ditetapkan setelah melihat hasil
> §2. Keberatan saya disampaikan dan ditolak; ini dicatat sebagai keputusan
> beliau, bukan temuan yang muncul dari data.

Yang membuat ambang lama berbahaya bukan angkanya melainkan **bentuknya**: 0,1191
adalah `min(density)` atas tiga situs, tetapi begitu ditulis sebagai konstanta
jejak itu hilang, dan selama empat percobaan tak seorang pun bisa melihat bahwa
ia minimum dari tiga situs terpadat. v2 karena itu disimpan sebagai **fungsi**:
`compute-gate.py` → `gate-g6-v2.json`. Angkanya keluaran, bukan definisi.

| | aturan | nilai | menggagalkan? |
|---|---|---|---|
| **lantai** | `density ≥ Q1(H)` | **0,0759** | **ya** |
| langit-langit | `density ≤ Q3(H)` | 0,1815 | **tidak** — dilaporkan sebagai posisi |
| penjaga | `persistence ≥ min(persistence H)` | **0,1497** | ya |

**Kenapa Q1 dan bukan median.** Di bawah Q1 berarti lebih lapang daripada 3 dari
4 situs produksi nyata — itu klaim "pencilan", dan pencilan layak digagalkan.
Lantai di median ditolak: separuh situs nyata ada di bawah median **menurut
definisi**, jadi ia menggagalkan hal yang normal.

**Kenapa langit-langit tidak menggagalkan.** Tak ada bukti bahwa lebih padat
daripada Q3 adalah cacat. Menggerbangkannya berarti menegaskan sesuatu yang belum
diuji, dan maksimum korpus (terraformation 0,3570) adalah foto hutan hujan —
pencilan yang tidak layak jadi sasaran maupun batas.

**Penjaga persistence 0,50 → 0,1497.** Prinsipnya: tak satu pun situs produksi
boleh gagal pada penjaga yang dirancang menangkap kecurangan. Lantai = minimum
referensi memenuhi itu menurut konstruksi (0 dari 13 gagal, menutup F171) dan
tetap menangkap cacat yang melahirkannya — R5 persistence 0,078.

**Metode kuantil dinyatakan, dan lantainya tidak sensitif terhadapnya:** exclusive
(penaksir populasi) memberi Q1 0,0759, inclusive memberi 0,0761 — selisih 0,0002.
Yang bergeser hanya langit-langit (0,1815 vs 0,1429), dan itu angka yang tidak
menggerbang apa pun.

### Penerapan surut — dan ukuran seberapa rusak v1

| kondisi | lolos lantai v2 | di atas langit-langit | penjaga gagal | **lolos v1 (0,1191)** |
|---|---|---|---|---|
| **H — referensi** | **10/13** | 3 | **0** | **4/13** |
| N — tanpa aturan | 3/5 | 0 | 1 | 0/5 |
| FR | 4/5 | 0 | 0 | 1/5 |
| BR | 4/5 | 0 | 0 | 2/5 |
| B — UNPIN-01 batch 1 | 5/5 | **3** | 0 | 5/5 |

Dua baris yang paling berarti:

- **Ambang lama menggagalkan 9 dari 13 situs produksi referensi.** Lantai baru
  menggagalkan 3 dari 13, dan itu menurut konstruksi (Q1).
- **B-batch1 lolos lantai 5/5 tetapi 3 dari 5 di ATAS langit-langit.** Batch yang
  UNPIN-01 rayakan sebagai "masuk pita referensi untuk pertama kalinya" ternyata
  lebih padat daripada 75% situs produksi. Di bawah gerbang satu sisi hal itu
  tidak terlihat.

### Yang tetap harus dibaca bersama angkanya

`density` menghitung tekstur fotografis sama dengan detail terancang (F171).
Gerbang ini karena itu mengukur **kepadatan gradien terlihat**, bukan **kekayaan
yang dirancang** — namanya menjanjikan lebih daripada yang ia ukur, dan itu
tertulis di berkas gerbangnya.

## 9. Batas

- **Bias seleksi tidak hilang dengan menaikkan n.** Ketigabelas situs saya pilih
  dari pengetahuan domain, sama seperti ketiga yang asli. Yang berubah ukuran
  sampelnya, bukan cara memilihnya.
- n=13 masih kecil. Q1 dan P10 di atas bertumpu pada 3–4 situs masing-masing.
- "Expert" di sini berarti **situs produksi sedomain**, bukan penilaian mutu.
  Proyek ini tidak punya juri manusia.
- Hero-only, satu waktu tangkap, satu viewport.
- 7 dari 20 kandidat gagal masuk; kalau kegagalan penangkapan berkorelasi dengan
  jenis situs (situs berat JS gagal `networkidle`), korpusnya bias ke situs yang
  lebih ringan. **Tidak terukur, dan mungkin nyata.**
