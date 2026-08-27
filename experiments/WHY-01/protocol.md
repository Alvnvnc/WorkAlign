# WHY-01 — apakah CONTOH yang dikutip aturan yang mengunci kerangka?

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — dikunci sebelum satu artefak pun dibuat
**Prasyarat baca:** F147 (aturan menyumbang, bukan mengatur), F186/F188 (koreksi COMPO-01), F183 (`split`), F118 (bentuk aturan)

---

## 1. Pertanyaan

Nol dari 20 artefak beraturan pernah memakai hero terpusat, sementara **4 dari 13
situs produksi memakainya**. F184 menuduh klausul `rightHalfAreaShare ≥ 0,30`
sebagai penyebab; **F186 membatalkan tuduhan itu** — 0 dari 13 referensi gagal
klausul itu, termasuk keempat yang terpusat. Tak satu klausul pun melarang
terpusat.

Hipotesis penggantinya datang dari F147: **aturan tidak mengatur, aturan
menyumbang.** Setiap string yang dipasok berkas aturan muncul apa adanya di
halaman. Dan baris `why` blok `composition` hanya mengutip **pachama, watershed,
alethia** — tak satu pun terpusat. Seluruh berkas aturan hanya **mendeskripsikan**
susunan tak-terpusat.

Kalau F147 berlaku di domain susunan, mengganti **contoh yang dikutip** —
tanpa menyentuh satu angka pun — harus menggerakkan kerangkanya.

## 2. Variabel tunggal, diverifikasi mekanis

Tepat **dua** string `why` diganti; **nol angka** berubah. Diverifikasi dengan
perbandingan bidang-demi-bidang sebelum berkas ini ditulis:

```
kunci yang berbeda: 2
   .composition.why
   .composition.halves.why
angka yang berubah: 0
```

| kondisi | berkas | n |
|---|---|---|
| **CC** — kontrol | `DETAIL-04/design-rules-agent-v3.json` apa adanya | 5 |
| **CW** — `why` diganti | `WHY-01/design-rules-why13.json` | 5 |

Isi barunya **deskriptif, bukan instruksi** — itu syarat ujinya. Ia menyebutkan
bahwa 13 situs produksi memakai **empat** kerangka berbeda (6 dua-kolom · 4
terpusat · 2 full-bleed · 1 bertumpuk) dan bahwa batasan yang ada terukur
dipenuhi keempatnya. Tak ada kalimat yang menyuruh memilih salah satu. Kalau
kalimat perintah ditambahkan, yang diuji jadi kepatuhan, bukan F147.

Kenapa hanya dua: mengganti `frame.why` menuntut menyebut margin terukur 219 ·
163 · 162 px, yang melanggar ambang `marginMaxPx ≤ 144` yang **tidak** diubah —
rujukan menggantung, kelas cacat F112/F119. Dibiarkan, dan itu batas §7.

Model **sonnet** (F14), brief Rimbun, harness sama, prompt selain JSON verbatim.

## 3. UKURAN UTAMA, dengan kriteria yang sudah dikoreksi

Sebuah artefak disebut **TERPUSAT** bila memenuhi **dua** syarat — pelajaran
F186, yang jatuh justru karena saya hanya memakai yang pertama:

```
split ≤ 0,0106     DAN     |textX − 0,5| ≤ 0,03
```

Diverifikasi pada korpus referensi sebelum dipakai: kriteria ini menandai
**tepat 4 dari 13** — varaha, sylvera, cur8, terraformation — dan tak satu pun
dari 9 lainnya. alethia (`split` 0,0688), patch (0,0340), watershed (0,0461)
semuanya tersaring keluar meski sebagiannya berteks dekat tengah.

**Garis dasar: 0 dari 20** artefak beraturan lintas empat batch.

## 4. PREDIKSI — dikunci sekarang

| besaran | prediksi |
|---|---|
| CC terpusat | **0 dari 5** |
| **CW terpusat** | **≥ 1 dari 5** |
| median `split` CW | **lebih rendah** daripada CC |
| gerbang G6 v2 lantai | kedua lengan **≥ 3/5** |
| lantai cacat | kedua lengan setara; tak ada yang diprediksi memburuk |

### Arti tiap hasil, ditetapkan sekarang

| hasil | tafsir |
|---|---|
| **CW ≥1 terpusat · CC 0** | **F147 berlaku di domain susunan.** Yang mengunci kerangka adalah CONTOH yang dikutip, bukan angka ambangnya. Konsekuensi langsung: setiap baris `why` di berkas aturan adalah permukaan desain, bukan komentar |
| **CW 0 · CC 0** | contoh yang dikutip **tidak cukup**. Entah `why` terlalu lemah sebagai saluran, entah yang mengunci kerangka hal lain yang belum teridentifikasi. F147 tidak jatuh — ia terbukti di teks dan token — tetapi tidak meluas ke susunan lewat jalur ini |
| **CW dan CC dua-duanya ≥1** | perubahan bukan sebabnya; kemungkinan ayunan antar-batch (F164/F177). Tidak ada atribusi yang ditarik |
| **CW < CC** | arah terbalik; menuntut penjelasan mekanis sebelum dipercaya |

**Prediksi pribadi, dicatat supaya bisa salah di depan umum:** CW 1–2 dari 5.
Keyakinan **rendah** — `why` adalah bidang pembenaran, dan agent mungkin
memperlakukannya sebagai catatan kaki. Saya sudah salah pada 3 dari 5 prediksi
terakhir, dan yang terakhir (F184) salah dalam mekanismenya, bukan angkanya.

## 5. Ukuran sekunder — wajib, batch yang sama

- `composition-shape.js`: `split`, `textX`, `imgX` seluruh 10 artefak.
- **G6 v2 lewat alat** (`tools/apply-gate-g6.py`) + `detail-density`.
- Lantai cacat: `render-defects` · `text-legibility` · `mark-contrast`.
- **G3 dibaca terpisah per `kind`** (F122).
- FC5 (`rules-compliance`) — berlaku penuh kedua lengan.
- Audit klausul COMPO-02 dijalankan ulang pada 10 artefak baru.
- **Komposisi dinilai MATA** dan dinyatakan di hasil — kriteria §3 alat, mata
  hakimnya, dan bila keduanya berbeda **keduanya dilaporkan**.

## 6. Aturan main

- Prompt verbatim; hanya JSON aturan dan `{{PATH}}` yang berbeda.
- Prompt di scratchpad **di luar repositori** (penyimpangan yang sama, dicatat).
- **Potret penjaga berkas SETELAH seluruh penulisan persiapan**, termasuk berkas ini.
- `fs-guard diff --scope WHY-01/runs`. Sepuluh agent independen.

## 7. Batas yang sudah diketahui

- Hanya **dua** dari enam baris `why` blok `composition` yang diganti; empat
  sisanya tetap mengutip tiga situs tak-terpusat. Kalau efeknya nol, itu **tidak**
  membuktikan `why` tak berpengaruh — hanya bahwa dua baris tidak cukup.
- n=5 per lengan; F177 menunjukkan ayunan antar-batch pada lengan yang dilepas
  bisa 0,1076 pada density. Untuk hasil **kategorik** (terpusat/tidak) garis
  dasarnya kuat (0 dari 20), tetapi n tetap kecil.
- Kriteria §3 diturunkan dari korpus n=13 yang sama yang dipakai memvalidasinya.
- Satu brief, satu model, satu viewport.
