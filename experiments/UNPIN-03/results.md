# UNPIN-03 — hasil: tujuh prediksi, tujuh kena

**Tanggal:** 7 Agustus 2026 · **Praregistrasi:** `protocol.md`, dikunci sebelum satu artefak pun dibuat
**Artefak angka:** `measure/{detail-density,visual-distance,defects,legibility,mark-contrast,g3}.json`, `runs/{FT,BT}1..5/`
**Penjaga berkas: BERSIH.** Prompt verbatim UNPIN-02 (29 baris berbeda antar-lengan, sama persis).

---

## 0. Vonis satu paragraf

Batch ketiga, **kedua lengan berpasangan lagi**, dan hasil nol F163 **bereplikasi**:
selisih BT − FT **−0,0087**. Ketujuh prediksi yang dikunci sebelum data kena
semuanya. Yang baru: tiga titik per lengan akhirnya memberi **sebaran**, bukan satu
selisih — dan asimetrinya tajam, **sd lengan tuntutan 6,6× lengan dipaku**. Satu
efek melepas-pakuan ternyata **nyata dan bereplikasi**, tetapi bukan yang dikejar:
`tone`, bukan `chroma`, bukan density. Dan mata menemukan cacat yang lolos seluruh
lantai detektor — tombol BT4 yang tidak pernah terbentuk.

## 1. UKURAN UTAMA — vonis praregistrasi

| prediksi | hasil | |
|---|---|---|
| \|median BT − median FT\| < 0,04 | **−0,0087** | **KENA** |
| median FT 0,07–0,13 | **0,0893** | **KENA** |
| median BT 0,06–0,19 | **0,0806** | **KENA** |
| gerbang v2 lantai: FT ≥3/5 · BT ≥3/5 | **4/5 · 4/5** | **KENA** |
| langit-langit: 0–1 dari 10 di atas | **0 dari 10** | **KENA** |
| penjaga persistence: 0 dari 10 gagal | **0 dari 10** | **KENA** |
| `docOverflow`@1024 ≥1 dari 10 | **1** (BT2, 29 patah) | **KENA** |

Sel praregistrasi §3 yang terpicu: **"F163 bereplikasi di batch independen."**

Per artefak:

| | 1 | 2 | 3 | 4 | 5 | median |
|---|---|---|---|---|---|---|
| **FT** | 0,0893 | 0,0750 | 0,0869 | 0,0901 | 0,0945 | **0,0893** |
| **BT** | 0,0685 | 0,1092 | 0,1060 | 0,0764 | 0,0806 | **0,0806** |

Kontrol manifest lulus: H 0,0994 · N 0,0761 · FR 0,1006 · BR 0,0964 · B 0,1882,
kelimanya mereproduksi terbitan.

## 2. Sebaran antar-batch — tiga titik per lengan, akhirnya

Batas yang UNPIN-02 §11 catat sendiri (*"dua batch bukan sebaran"*) kini tertutup
sebagian.

| lengan | tiga batch | rentang | sd | mean |
|---|---|---|---|---|
| **dipaku** (RF · FR · FT) | 0,0833 · 0,1006 · 0,0893 | **0,0173** | **0,0088** | 0,0911 |
| **tuntutan** (B · BR · BT) | 0,1882 · 0,0964 · 0,0806 | **0,1076** | **0,0581** | 0,1217 |

**sd tuntutan / sd dipaku = 6,6×.** Asimetri F164 bukan kebetulan dua titik.

Dan selisih **berpasangan dalam-batch** — satu-satunya perbandingan terkontrol —
dua kali, keduanya praktis nol dan sama arahnya:

| batch | selisih |
|---|---|
| 2 (UNPIN-02) | BR − FR = **−0,0042** |
| 3 (UNPIN-03) | BT − FT = **−0,0087** |

Ayunan antar-batch lengan tuntutan (0,1076) **dua belas kali lebih besar** daripada
selisih berpasangan terbesar (0,0087). Melepas pakuan tidak menggerakkan density;
ia melebarkan sebaran hasil.

## 3. Gerbang G6 v2 — diterapkan lewat alat

`tools/apply-gate-g6.py` (baru; membaca `gate-g6-v2.json`, tak ada angka ambang
yang disalin ke tempat kedua). Verifikasi: ia mereproduksi angka surut
`CORPUS-H01` §8b persis.

| kondisi | lantai | penjaga | di bawah · dalam pita · di atas |
|---|---|---|---|
| FR | 4/5 | 5/5 | 1 · 4 · 0 |
| BR | 4/5 | 5/5 | 1 · 4 · 0 |
| **FT** | **4/5** | **5/5** | 1 · 4 · 0 |
| **BT** | **4/5** | **5/5** | 1 · 4 · 0 |

> **Angka seragam adalah bendera merah, jadi diperiksa.** Nilai dasarnya semuanya
> berbeda (FT 0,0750–0,0945 · BT 0,0685–0,1092) dan artefak yang gagal berbeda
> (FR5 · BR4 · FT2 · BT1). Vonis identik itu **kebetulan**, bukan cacat alat.

## 4. Satu efek melepas-pakuan yang NYATA — dan bukan yang dikejar

| saluran | FT | BT | selisih | batch 2 | batch 1 |
|---|---|---|---|---|---|
| **tone** | 0,33449 | **0,80437** | **+0,4699** | +0,4529 | +0,6536 |
| chroma | 0,31517 | 0,26758 | −0,0476 | −0,0116 | +0,2220 |
| ink | 0,21054 | 0,10894 | −0,1016 | −0,1394 | +0,1186 |
| neural | 0,18336 | 0,16241 | −0,0210 | −0,0344 | −0,0672 |

**`tone` bereplikasi tiga kali, dua di antaranya berpasangan, dan dua yang
berpasangan sepakat rapat (+0,4529 · +0,4699).** BT 0,80437 **melampaui sebaran
dalam-H n=13 (0,78140)**. Ini satu-satunya klaim melepas-pakuan yang sekarang
berdiri: **membebaskan warna melebarkan sebaran terang halaman**, bukan pigmennya
dan bukan kepadatannya.

`chroma` — ukuran utama UNPIN-01 — gagal bereplikasi untuk **kedua** kalinya, dan
asimetri batch yang sama muncul di sini:

| lengan | chroma tiga batch | rentang |
|---|---|---|
| dipaku | 0,29107 · 0,31710 · 0,31517 | **0,026** |
| tuntutan | 0,51311 · 0,30553 · 0,26758 | **0,246** |

## 5. F165 bereplikasi ketiga kalinya

| batch | aksen yang DIPILIH SENDIRI |
|---|---|
| 1 (B) | `#9E4520` · `#B4531F` · `#B4471F` · `#B4522A` · `#D9743A` |
| 2 (BR) | `#A85528` · `#B1502E` · `rgb(196,90,42)` · `rgb(180,108,42)` · `rgb(178,84,34)` |
| **3 (BT)** | `#C1571D` · `rgb(178,76,34)` · `rgb(178,84,32)` · `#BE6A2F` · `#A6491F` |

**Lima belas agent, tiga batch, aturan yang tidak menyebut satu warna pun —
lima belas memilih jingga laterit.** Nilai yang dipaku `rgb(176,74,30)`; BT2
memilih `rgb(178,76,34)`.

## 6. Lantai cacat — batch terbersih sejauh ini

| | render-defects | `mark-contrast` | keterbacaan bercacat | elemen sulit dibaca | kontras min |
|---|---|---|---|---|---|
| **FT** | **0 dari 5** | bersih 5/5 | 2 dari 5 | **2** (FT3) | 2,87 |
| **BT** | **0 dari 5** | bersih 5/5 | 3 dari 5 | **3** (BT2) | 2,77 |

`render-defects` **10 dari 10 BERSIH** — belum pernah terjadi. FC5 median **7/8**
di kedua lengan. G3 patah sweep FT **0/5**, BT **1/5** (BT2).

## 7. Yang lolos seluruh lantai dan ditemukan mata: tombol yang tidak pernah terbentuk

**BT4** merender kedua CTA-nya sebagai teks 13px berbingkai rambut, bukan tombol.
Sebabnya tepat:

```css
.btn { max-width: 320px; padding: var(--sp-3) var(--sp-5);
       border-radius: var(--radius-pill); border: 1px solid transparent; }
```

**Tidak ada deklarasi `display`.** Elemennya `<a>`, jadi tetap `inline`; pada
elemen inline `max-width` tidak berlaku dan padding vertikal tidak menambah tinggi
baris — pilnya tidak pernah terbentuk. **Perbandingan terkontrol ada di batch yang
sama:** `.btn` milik BT2 mendeklarasikan `display:inline-flex` dan pilnya normal.

Ini **kelas F161 persis** — deklarasi kotak pada elemen `inline` yang tidak
menghasilkan kotak yang dideklarasikan. Kali itu `.bar{display:inline;width:92%}`
memberi kotak 0×0; kali ini kotaknya tidak nol, hanya kolaps ke line box.

Apa kata detektor:

| detektor | vonis BT4 | kenapa |
|---|---|---|
| `render-defects` | **BERSIH** | tak punya harapan ukuran untuk CTA |
| `mark-contrast` | **BERSIH** | cek `zeroBox` hanya menyala pada kotak **berdimensi persen** inline |
| `text-legibility` | **menyala** `goresan melintas` 0,6575 · 0,6751 | **positif sejati, tetapi sebabnya lain** — cincin border masuk ke wilayah latar yang disampel |

Konsekuensi untuk ambang `bgIntrusion` (F121, PROVISIONAL n=1): ia kini punya
**dua positif tambahan yang nyata**, tetapi keduanya lahir dari mekanisme yang
**bukan** mekanisme yang melahirkannya. Ambangnya tidak boleh dianggap tervalidasi
oleh ini; yang bertambah adalah bukti bahwa saluran itu menangkap sesuatu.

**Kelas cacat yang didaftarkan:** elemen interaktif yang mendeklarasikan kotak
(padding · radius · max-width) sementara `display` terhitungnya `inline`. Aturannya
**tidak butuh ambang**, sama seperti cabang `zeroBox`.

## 8. Komposisi — dilihat, tidak diukur, dan pengecualian pertama muncul

**9 dari 10 memakai kerangka yang sama** (eyebrow → judul serif → deskripsi → dua
tombol → tiga metrik di kiri; panel data gelap di kanan; ±50/50).

**FT1 menyimpang** — tekstur titik full-bleed melintasi seluruh viewport, teks di
kiri, chip label melayang di kanan, tanpa panel terpisah. **Pengecualian pertama
dalam 30 artefak.** F167 karenanya jadi **29 dari 30**, bukan 30 dari 30.

Rongga kolom kiri terulang di sekitar 7 dari 10 (FT1, FT2, FT5, BT1, BT3, BT5
paling jelas).

## 9. Apa yang berubah

**Diperkuat:**
- **F163** — hasil nol berpasangan, kini dua batch independen (−0,0042 · −0,0087).
- **F164** — asimetri sebaran, kini sd 6,6× dari tiga titik per lengan.
- **F165** — konvergensi laterit, kini 15 dari 15.
- **F166** — `chroma` gagal bereplikasi untuk kedua kalinya.

**Naik status:**
- **`tone`** dari "kandidat" jadi **efek yang bereplikasi** — tiga kali, dua
  berpasangan, sepakat rapat, dan melampaui sebaran dalam-H.

**Dilemahkan:**
- **F167** — 30/30 jadi **29/30**; kerangka susunan bukan hukum.

**Baru:**
- Kelas cacat "kotak dideklarasikan pada elemen inline" pada elemen interaktif.
- `tools/apply-gate-g6.py` — gerbang v2 kini dijalankan alat, bukan hitungan
  sekali pakai, dan diverifikasi mereproduksi angka surut.

## 10. Batas

- Tiga batch masih sedikit; sd atas n=3 adalah taksiran kasar, dan dilaporkan
  berdampingan dengan rentang justru karena itu.
- Gerbang v2 bertumpu pada korpus n=13 dengan bias seleksi yang tidak hilang
  dengan menaikkan n (F174).
- Satu brief, satu model, satu viewport.
- `tone` naik status berdasarkan dua pengamatan berpasangan. Itu lebih kuat
  daripada `chroma` dulu (satu, tak berpasangan) tetapi masih bukan tiga.
