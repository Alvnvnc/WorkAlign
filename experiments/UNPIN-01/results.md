# UNPIN-01 — hasil

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md` (dikunci sebelum satu artefak pun dibuat)
**Artefak angka:** `measure/{visual-distance,detail-density,defects,legibility}.json`, `runs/{A,B}1..5/`
**Penjaga berkas: BERSIH** — sepuluh agent, tak satu pun menyentuh berkas di luar sasarannya.

---

## 0. Vonis satu paragraf

Melepas satu blok aturan menaikkan dua gerbang sekaligus dan menjatuhkan yang
ketiga. **Sebaran `chroma` naik dari 0,2911 (RF) ke 0,6254 (bisu) dan 0,5131
(tuntutan)** — memulihkan 56% dan 37% dari jarak menuju kondisi tanpa aturan.
**Kepadatan detail masuk pita referensi untuk pertama kalinya dalam sejarah
proyek ini: RF 0 dari 5 lolos, arm A 5 dari 5, arm B 5 dari 5**, dengan penjaga
`persistence` sehat di kedua arm. Yang dibayar: lantai cacat, dari RF yang bersih
5/5 jadi tiga cacat render dan tiga teks sulit dibaca di **masing-masing** arm.
Prediksi saya (A ≈ B) meleset — **A > B > RF**, jadi kedua mekanisme bekerja.

## 1. Kontrol manifest — tiga grup yang dipakai ulang wajib mereproduksi

H, N, dan RF memakai PNG yang sudah ada tanpa tangkapan baru. Angkanya **wajib**
sama dengan terbitan sebelumnya, atau manifestnya yang salah.

| | neural | ink | tone | chroma | edge |
|---|---|---|---|---|---|
| dalam-H terbitan (VIS-01) | 0,6747 | 0,6807 | 0,7814 | 0,9711 | 0,1709 |
| dalam-H di sini | **0,67475** | **0,68068** | **0,78140** | **0,97107** | **0,17087** |
| dalam-N terbitan | 0,1775 | 0,0258 | 0,0811 | 0,8858 | 0,0589 |
| dalam-N di sini | **0,17746** | **0,02583** | **0,08112** | **0,88581** | **0,05888** |
| dalam-RF terbitan (G5-RETRO) | 0,1948 | 0,0718 | 0,2110 | 0,2911 | 0,0748 |
| dalam-RF di sini | **0,19485** | **0,07180** | **0,21105** | **0,29107** | **0,07480** |

Lulus ketiganya. Lantai ekstraksi nol persis; lantai tangkapan `chroma` 0,00425.

## 2. UKURAN UTAMA — sebaran `chroma` dalam-batch

| kondisi | `chroma` | posisi antara RF dan N |
|---|---|---|
| **RF** — nilai dipaku | **0,2911** | 0% (titik nol) |
| **B** — tuntutan, nilai dihapus | **0,5131** | **37%** |
| **A** — bisu | **0,6254** | **56%** |
| N — tanpa aturan sama sekali | 0,8858 | 100% |
| H — tiga situs expert | 0,9711 | pita sasaran |

Selisih A − B = **0,1123**, yaitu **26× lantai tangkapan** (0,00425). Nyata, bukan
noise.

### Vonis terhadap empat prediksi yang dikunci

Hasilnya **bukan salah satu dari empat** yang saya tulis, melainkan di antara dua
yang pertama: **A > B ≫ RF.**

- Kedua arm naik jauh di atas RF ⇒ **memaku nilai memang meremas.**
- A naik lebih tinggi dari B, jauh di atas lantai ⇒ **berbicara tentang kanalnya
  juga meremas, walau lebih sedikit.**

Pembagiannya: dari jarak yang bisa dipulihkan, **B memulihkan 37 dari 56 bagian —
sekitar dua pertiga — hanya dengan menghapus nilainya**; sisanya sepertiga baru
didapat dengan diam sepenuhnya.

**Prediksi pribadi saya (A ≈ B ≫ RF) meleset pada bagian A ≈ B.** Dicatat sebagai
salah, bukan ditafsir ulang jadi benar.

## 3. Saluran G5 lain — dan satu yang melampaui pita referensi

| saluran | RF | A (bisu) | B (tuntutan) | H (sasaran) |
|---|---|---|---|---|
| neural | 0,1949 | 0,1074 | 0,1277 | 0,6747 |
| ink | 0,0718 | **0,2127** | **0,1904** | 0,6807 |
| tone | 0,2110 | 0,2680 | **0,8646** | 0,7814 |
| chroma | 0,2911 | **0,6254** | 0,5131 | 0,9711 |
| edge | 0,0748 | 0,0981 | **0,1178** | 0,1709 |
| edgeVis | 0,0595 | 0,0908 | 0,0951 | 0,2252 |

**`tone` arm B = 0,8646 melampaui pita `dalam-H` (0,7814).** Pertama kalinya
satu batch melampaui referensi pada satu saluran mana pun.

`neural` **turun** di kedua arm — satu-satunya saluran yang bergerak ke arah
salah, dan saya tidak punya penjelasan yang terukur untuknya.

Kenapa `tone` arm B jauh di atas arm A padahal luminansi arm A lebih lebar?
Karena **G5 memutuskan pada median antar pasangan**, sesuai syaratnya sendiri:

| | luminansi rata-rata tiap artefak | rentang |
|---|---|---|
| RF | 138 · 174 · 163 · 186 · 171 | 48 |
| A | 127 · **41** · 173 · 148 · 141 | **132** |
| B | 213 · 137 · 176 · 157 · 144 | 76 |

Arm A menghasilkan **satu pencilan gelap** (A2, luminansi 41) dan empat sisanya
berhimpit; arm B tersebar **merata**. Median antar pasangan menghargai sebaran
merata, bukan satu pencilan — persis alasan syarat itu ditulis.

**G5 keseluruhan: tetap GAGAL** untuk kedua arm. Lulus menuntut pita `dalam-H`
pada `ink`, `tone`, `neural`, dan `edge`; B mencapainya pada satu saluran.

## 4. UKURAN SEKUNDER — G6, dan hasil yang tidak diprediksi siapa pun

| grup | median density | lolos ambang 0,1191 | median persistence |
|---|---|---|---|
| H (referensi) | 0,1429 | 2 dari 3 | 0,7258 |
| N (tanpa aturan) | 0,0761 | — | 0,6014 |
| **RF** (nilai dipaku) | **0,0833** | **0 dari 5** | 0,8467 |
| **A** (bisu) | **0,1362** | **5 dari 5** | 0,8613 |
| **B** (tuntutan) | **0,1882** | **5 dari 5** | 0,8670 |

Per artefak: A 0,1220–0,1895 · B 0,1326–0,1965. **Sepuluh dari sepuluh lolos.**
Median arm B (0,1882) di atas dua dari tiga situs referensi (pachama 0,1191,
watershed 0,1429).

Penjaga anti-curang dibaca berpasangan sesuai kewajiban: persistence 0,79–0,92 di
seluruh sepuluh artefak, di atas pita referensi 0,685–0,807. **Bukan kasus
tekstur di bawah ambang lihat** (R5 dulu 0,078).

**Ini pertama kalinya satu batch masuk pita referensi pada sumbu kepadatan** —
sumbu yang F98 tunjukkan satu-satunya memisahkan referensi dari model, dan yang
tiga generasi aturan berturut-turut gagal capai. Ia dicapai dengan **menghapus**
sebuah blok aturan.

Percobaan ini tidak dirancang untuk menguji G6, dan kenaikan itu **bukan prediksi
yang dikunci**. Ia temuan tak terduga dari ukuran sekunder yang protokol wajibkan
diukur di batch yang sama — kewajiban yang ditulis kemarin karena F155.

## 5. Yang dibayar: lantai cacat

| | cacat render | teks sulit dibaca | latar berkerut | goresan | kontras min |
|---|---|---|---|---|---|
| **RF** | **0 dari 5 — bersih** | 0 | 3 | 0 | 3,06–3,72 |
| **A** | **3** (di 3 artefak) | **3** | **18** | 2 | turun ke **2,61** |
| **B** | **3** (di 2 artefak) | **3** | **19** | 0 | turun ke **2,19** |

Latar berkerut naik **enam kali lipat** di kedua arm. Mekanisme yang masuk akal
dan **belum diuji**: ground kertas terang yang dipaku membuat kontras mudah;
begitu dilepas, agent memilih ground yang lebih kaya dan menaruh label mikro di
atasnya. Itu dugaan, bukan temuan.

Pola F135 muncul untuk kelima kalinya — **kegagalan berpindah**. Bedanya kali ini
ia berpindah ke arah yang menguntungkan pada dua gerbang sekaligus dan memburuk
pada satu.

## 6. Kepatuhan arm B, dan satu pengamatan yang tidak diminta

Kelima artefak B memakai ground yang nyaris identik — `#EAE4D8` · `#EDE7DB` ·
`#EEEBE3` · `#E9E3D7` · `#ECE5D8`, kertas hangat semua. Padahal `chroma`-nya jauh
lebih tersebar daripada RF.

Artinya: **tuntutan membebaskan aksennya, bukan groundnya.** Model punya selera
ground sendiri yang sempit dan kembali ke sana begitu diberi kebebasan — pola
F58, terlihat lagi pada kanal berbeda. Arm A yang bisu justru menghasilkan satu
halaman gelap (A2). Pengamatan, bukan pengukuran terpraregistrasi.

## 7. Komposisi — dilihat, tidak diukur

**Tidak ada gerbangnya.** Empat percobaan gagal, dua di antaranya pada data
referensi (F52, F54, F108, F141). Bagian ini adalah **penilaian mata atas
sepuluh render**, bukan pengukuran; tidak ada angka di sini yang bisa
direplikasi alat. Penilai bukan manusia, jadi ia proksi bagi saluran yang
protokol nyatakan hanya manusia yang punya.

### 7a. Temuan tunggal terpenting: satu susunan, sepuluh kali

**Sepuluh dari sepuluh memakai kerangka yang sama** — kolom teks di kiri, panel
data di kanan, pembagian kira-kira 50/50 vertikal penuh. Tak satu pun mencoba
hero terpusat, gambar full-bleed dengan teks di atasnya, pembagian asimetris,
atau susunan bertumpuk.

Ini berlaku **lintas kedua arm**, jadi ia bukan efek melepas warna. Melepas
pakuan warna membeli keragaman pigmen (F156), kepadatan (F157), dan tekstur —
dan **nol keragaman susunan**.

Konsekuensi metodologis yang tajam: **G5 mengukur keragaman RUPA, dan rupa
ternyata bisa sangat beragam di atas susunan yang identik.** `chroma` naik 2,1×,
`tone` arm B melampaui pita referensi, sementara kerangka halamannya satu ide
yang diulang sepuluh kali. Tak satu pun gerbang melihat itu.

### 7b. Cacat susunan yang berulang: kolom kiri kurang terisi

**Delapan dari sepuluh** menyisakan rongga besar di kolom kiri — di atas heading
(A1, A3, B1, B3), di tengah (A5), atau di bawah blok CTA (B4, B2, A3) —
sementara kolom kanan terisi penuh dari tepi ke tepi. A3 dan B4 paling parah:
sekitar 250px kosong di satu kolom sementara kolom sebelahnya padat.

Ini cermin dari cacat F52 (BUILD-01 v1 menyisakan separuh kanan kosong), diputar
90°: bukan separuh yang kosong, melainkan **tinggi kolom kiri yang tidak
terpakai**. Blok `composition` menuntut `verticalFill` ≥90% **tinggi viewport**
dan pangsa luas paruh kanan ≥30% — keduanya lolos di sini karena diukur atas
seluruh halaman, bukan per kolom.

### 7c. Per artefak

| | susunan | catatan mata |
|---|---|---|
| **A4** | terkuat | penampang tanah sungguhan di kanan, kartu metrik melayang di atasnya, bilah metrik penuh di bawah mengikat kedua paruh |
| **B5** | terkuat | kolom kiri paling terisi dari sepuluh — heading, lede, CTA, tiga langkah bernomor, chip; kanan berlapis rapi |
| **B2** | kuat | kontras krem/hitam paling tegas; gambar teknis kanan terbaca sebagai objek, bukan hiasan |
| A1 | baik | grid 12 petak di kanan bawah unit berulang yang bagus; rongga atas kiri terlihat |
| B1 | baik | paling seperti cetakan; penggaris kedalaman kiri panel keputusan yang bagus; rongga atas kiri besar |
| A5, B3 | sedang | panel kanan B3 (grid blok abu) terbaca abstrak — tidak jelas menyatakan apa |
| A3 | lemah | rongga atas ±200px **dan** rongga bawah ±250px di kolom kiri |
| B4 | lemah | rongga tengah kolom kiri ±250px; **tooltip terpotong** — "…Δ +2,1 vs 20" (teks penuh "vs 2023") terpangkas tepi kartu |
| **A2** | cacat | **lima batang grafik tidak terbaca.** Diagnosis pertama saya — "isiannya tidak terbedakan dari kotaknya" — **salah**; lihat §7e |

Cacat A2 **tidak tertangkap gerbang mana pun**: `render-defects` bersih untuk A2
dan `text-legibility` hanya memeriksa teks. Kelas cacat baru — pola F113 berulang.
Detektornya dibangun (§7e), dan membangunnya membongkar bahwa diagnosis saya
sendiri salah.

### 7e. Membangun detektornya mengoreksi temuan yang melahirkannya

`tools/mark-contrast.js` dibuat untuk kelas cacat "isian grafis tak terbaca".
Probe kotak A2 saat kalibrasi:

```
bar b1  display=inline  box=0x0  bg=rgb(168,209,74)  style="width:92%"
```

**Warnanya lime terang. Kontrasnya baik. Kotaknya nol.** `.bar` adalah
`display: inline`, dan `width`/`height` tidak berlaku pada elemen inline — jadi
tak ada satu piksel pun yang dicat. Mata membaca "lima kotak kosong" dengan
benar; **sebabnya yang saya karang**, dan saya menerbitkannya sebagai F160.

Alat karenanya punya dua cek, dan yang pertama **tidak butuh ambang sama sekali**:

| cek | apa | sifat |
|---|---|---|
| `zeroBox` | dimensi persen inline yang kotak tercatatnya 0 | **pasti** — deklarasi yang tidak menghasilkan apa pun |
| `faintFill` | tanda berkotak yang isiannya tak terbedakan dari cincin di luarnya, kontras WCAG 3:1 (SC 1.4.11) | berambang |

**Kalibrasi dua sisi** (`control/mark-contrast-control.html`, empat kasus yang
jawabannya diketahui sebelum alat dijalankan):

| kasus | harapan | hasil |
|---|---|---|
| isian kontras tinggi | bersih | **bersih 3/3** |
| isian nyaris sewarna track | menyala | **menyala 3/3** (rasio 1,28 · ΔL* 9,04) |
| `display:inline` + width persen | menyala `kotak-nol` | **menyala 3/3** |

Korpus: **A2 lima `kotak-nol`, sembilan artefak lain dan tiga RF BERSIH** —
cocok dengan mata pada 13 dari 13.

Dua keputusan yang **dipaksa kalibrasi negatif**, bukan selera:

1. Rasio versi pertama dihitung dari piksel yang kebetulan di tengah larik, bukan
   di median luminansi — alat melaporkan `rasio 1` berdampingan dengan `ΔL* 61,58`
   pada elemen yang sama. Dua angka dari alat yang sama yang tidak mungkin
   dua-duanya benar; itu yang membongkarnya.
2. Vonis dipersempit ke kotak **berdimensi persen inline** saja. Lingkup lebar
   menuduh 9 dan 13 bidang pada dua artefak yang mata nilai bersih — seluruhnya
   latar ilustrasi SVG dan track. Bentuk SVG tetap **diukur** dan tercatat, tetapi
   tidak memvonis. Melebarkannya butuh instans positif yang nyata, bukan
   penyetelan ambang.

**Batas yang harus dibaca bersama angkanya:** cabang `faintFill` **tidak punya
satu pun instans positif di korpus nyata** — satu-satunya positif adalah kasus
yang saya buat sendiri di kontrol. Ia lebih lemah dari ambang `bgIntrusion` F121
yang n=1; ini n=0 di luar kontrol. Cabang `zeroBox` sebaliknya: pasti, dan
tervalidasi pada instans nyata.

### 7d. Vonis

Melepas satu blok aturan menggerakkan pigmen, kepadatan, dan tekstur. **Susunan
tidak bergerak sama sekali.** Sumbu tanpa gerbang tetap sumbu yang macet, dan
sepuluh artefak ini menunjukkan bahwa keragaman terukur bisa naik tajam tanpa
satu keputusan susunan pun berubah.

## 8. Batas

- **RF adalah kontrol lintas-sesi**, bukan berpasangan dalam satu batch
  (praregistrasi §7). Perbandingan yang **terkontrol penuh hanya A lawan B** —
  keduanya dijalankan berdampingan, satu variabel, dan justru itu pertanyaan
  utamanya.
- n=5 per arm; 10 pasangan per arm; satu brief, satu model.
- `chroma` jenuh di ujung atas (N sudah 0,8858 dari pita 0,9711), jadi ruang
  geraknya terbatas.
- Kenaikan G6 **tidak dipraregistrasi** dan diperoleh dari ukuran sekunder.
  Sebelum digeneralkan ia perlu replikasi, dan perlu diuji pada kanal lain
  selain warna — klaim "melepas pakuan menaikkan kepadatan" saat ini bertumpu
  pada **satu kanal, satu batch**.
- Penyimpangan harness (prompt lewat berkas scratchpad) dicatat di praregistrasi
  §6; penjaga berkas keluar bersih.
