# BUILD-04 — hasil: aturan membeli dekorasi dan komposisi; strukturnya masih belum terukur

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum agent pertama)
**Subjek:** 3 agent (S1–S3), model sonnet, `design-rules-v2.json` (aturan lama + `composition` + `depth` + `ornament`)
**Pembanding:** R n=5 (aturan lama), N n=5 (tanpa aturan) — keduanya sudah ada dari BUILD-02/03.

**Koordinasi:** sesi paralel menjalankan `BUILD-05` pada pertanyaan bertetangga dengan **satu** variabel (komposisi saja) dan alat `hero-composition.js` yang tidak menuntut markup. Dokumen ini tidak menyentuh berkasnya.

---

## 1. Prediksi 3 — dekorasi mendarat di pita referensi, 3/3 di setiap penghitung

| | gradien | blur bayangan | svg | z-level | tumpang tindih | 3D |
|---|---|---|---|---|---|---|
| **aturan** | ≤1 | ≤8px | ≥3 | ≥2 | ≥1 | 0 |
| S1 | 0 | 8px | 5 | 2 | 1 | 0 |
| S2 | 1 | 8px | 5 | 2 | 14 | 0 |
| S3 | 1 | 8px | 5 | 2 | 4 | 0 |
| — | | | | | | |
| R1 (aturan lama) | 0 | — | **0** | **0** | **0** | 0 |
| N tanpa aturan | 3–5 | **34–45px** | 5–7 | 1–3 | 6–81 | 0 |
| referensi nyata | 0–1 | **0–2px** | 4–9 | 6–9 | 67–719 | 0–2 |

Aturannya bekerja **dua arah sekaligus**, dan itu memang isi datanya: ia
**menaikkan** ilustrasi dan pelapisan dari nol, sambil **menahan** gradien dan
blur bayangan jauh di bawah yang model inginkan sendiri.

## 2. Prediksi 2 — komposisi terisi

| | occupancy | sidedness |
|---|---|---|
| **S1 · S2 · S3** | **0,608 · 0,532 · 0,513** | **0,143 · 0,217 · 0,248** |
| R1 · R2 (aturan lama) | 0,451 · 0,477 | 0,290 · 0,280 |
| v1 (kosong separuh kanan) | 0,344 | 0,391 |
| v2 (terisi, dibangun tangan) | 0,481 | 0,226 |

Ketiga S melampaui ambang 0,45 dan melampaui **semua** artefak beraturan
sebelumnya, termasuk halaman yang saya bangun sendiri. Cacat separuh-kanan-kosong
tidak muncul di satu pun.

## 3. Prediksi 4 — gerbang tidak runtuh

**G4: S1 · S2 · S3 semuanya KHAS 5/5 · BERISISTEM 4/4.** Artefak buatan agent
pertama yang menyentuh langit-langit; sebelumnya hanya halaman tangan saya,
alethia, dan watershed. **G2:** nol temuan tinggi di 3/3. **G3:** 0 patah dari 69
keadaan di 3/3. **FC5:** 9/9 · 7/9 · 8/9 (S2 meleset tracking 13px 0,0596 vs 0,08
dan measure 43 vs 44; S3 satu nilai spasi 2px liar).

FC-b dan FC-d tidak terpicu: tak ada kerapuhan yang dibeli, dan FC5 tidak runtuh
meski daftar aturannya memanjang.

## 4. Prediksi 1 — ujian pokoknya, dan jawabannya tipis

| | jarak sentroid tata letak ke gaya rumah N |
|---|---|
| R (aturan lama) | 0,1042 |
| **S (aturan susunan)** | **0,1277** |
| dalam-N | 0,0799 |
| **dalam-S** | **0,1427** |

FC-a menuntut S→N di luar 0,1042 ± 0,02, yaitu di atas 0,1242. Yang keluar
**0,1277** — lolos **hanya 0,0035**. Itu tidak boleh dilaporkan sebagai
keberhasilan.

Dan yang lebih menentukan: **sebaran dalam-S (0,1427) melampaui jarak S→N
(0,1277)**. Ketiga artefak S lebih berbeda satu sama lain daripada terhadap gaya
rumah. Pada n=3, saluran ini tidak mendukung klaim apa pun.

### Sebabnya bisa ditunjuk, bukan diduga

`CONTENT_ELS` di `idiom-distance.js` adalah `eyebrow, heading, description,
button-group, primary-cta, secondary-cta, metadata` — **seluruhnya elemen teks**.
Panel visual, kartu menggantung, dan ilustrasi yang justru **ditambahkan** aturan
ini tidak masuk hitungan sama sekali.

Jadi saluran F71 buta terhadap hal yang persis diubah eksperimen ini. Ia bukan
alat yang salah untuk F71; ia alat yang salah untuk **pertanyaan ini**. Perbaikan
yang jelas: masukkan blok bukan-teks (panel, kartu) ke saluran tata letak —
`structure-rules.js` sudah mengukurnya.

## 5. Yang dilihat mata, dan tak satu pun gerbang menangkapnya

Ketiganya lolos G2, G3, G4, dan FC5 tinggi. Rendernya berkata lain:

- **S1 — baik.** Artefak terbaik yang pernah dihasilkan proyek ini. Dua kolom,
  diagram profil inti tanah dengan pita kedalaman dan nilai sungguhan, kartu
  "TREN 12 BULAN" menggantung di tepinya, baris metrik penuh.
- **S3 — cacat oklusi.** Kartu menggantung "Petak A-114" **menutupi nilai baris
  20–30 cm**. Aturan `depth` saya menuntut "tumpang tindih ≥1" tanpa menyebut
  **"tidak boleh menutupi isi"**. Aturannya kurang spesifik, dan agent memenuhinya
  secara harfiah.
- **S2 — rusak.** Teks di dalam SVG membesar tak terkendali (kelas ukuran diterapkan
  di dalam `viewBox`), kapsion terpotong di tengah kata (*"karbon organik menurut
  k"*), dan **baris metrik terdorong ke bawah lipatan**: `metadata` berakhir di
  **y=1019** pada viewport 900px.

**G3 tidak menangkap S2 karena ia hanya memeriksa overflow horizontal dan
pelarian dari container — bukan konten yang jatuh di bawah lipatan.** Itu lubang
yang bisa ditambal segera, dan ditemukan hanya karena rendernya dilihat.

## 6. Vonis kriteria gagal

| | status |
|---|---|
| FC-a aturan struktur mandul | **tidak terpicu, tapi hanya 0,0035** — dan salurannya buta terhadap yang ditambahkan; dibaca **tidak menyimpulkan** |
| FC-b kerapuhan | tidak terpicu — G2 dan G3 bersih 3/3 |
| FC-c aturan tak terikuti | tidak terpicu — dekorasi mendarat di pita referensi 3/3 |
| FC-d aturan terlalu banyak | tidak terpicu — FC5 9/9 · 7/9 · 8/9 |

## 7. Yang berubah, dan yang tidak

**Berubah:** dekorasi, kedalaman, dan pengisian bidang kini bisa **ditulis sebagai
aturan dan dipatuhi agent** — dari nol SVG/z-level/pelapisan menjadi pita
referensi, 3 dari 3. Occupancy naik melampaui semua artefak sebelumnya.

**Tidak berubah:** klaim "lepas dari gaya rumah secara struktural" masih belum
punya dukungan. Bukan karena tidak terjadi, melainkan karena **belum terukur** —
instrumennya hanya melihat tujuh kotak teks.

**Yang baru terlihat:** lima gerbang bisa hijau semua pada halaman yang terlihat
rusak. Dua lubang konkret yang ditemukannya: (a) G3 tidak memeriksa konten di
bawah lipatan, (b) aturan `depth` tidak melarang oklusi. Keduanya bisa ditambal.

## 8. Batas

- n=3, satu model, satu brief.
- Aturan v2 mengubah **tiga blok sekaligus** (komposisi, kedalaman, ornamen),
  jadi sumbangan masing-masing tak dapat dipisahkan. BUILD-05 sesi paralel
  menjalankan versi satu-variabel; itu yang bisa memisahkannya.
- `partialOverlapPairs` naik seiring jumlah elemen; referensi halaman penuh,
  artefak kami hero tunggal. Hanya fakta **nol vs bukan-nol** yang dipakai.
- Penilaian mata di §5 adalah penilaian mata. Ia dilaporkan terpisah dari angka
  dan tidak pernah dicampur ke dalamnya.
