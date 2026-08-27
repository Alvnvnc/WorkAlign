# UNPIN-03 — FR dan BR dijalankan ulang di bawah gerbang G6 v2

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — dikunci sebelum satu artefak pun dibuat
**Prasyarat baca:** F163/F164 (`UNPIN-02/results.md`), F169–F175 (`CORPUS-H01/results.md`), `CORPUS-H01/gate-g6-v2.json`

---

## 1. Kenapa batch ketiga

Dua hal berubah sejak FR/BR dijalankan, dan keduanya menuntut pembacaan ulang —
tetapi hanya satu di antaranya butuh artefak baru.

**Yang tidak butuh artefak baru:** menerapkan gerbang v2 pada FR/BR yang sudah ada.
Sudah dilakukan dan tercatat (`CORPUS-H01/results.md` §8b): FR 4/5 · BR 4/5 lolos
lantai, nol di atas langit-langit, nol gagal penjaga.

**Yang butuh artefak baru:** UNPIN-02 §11 mencatat batasnya sendiri —

> *"Dua batch bukan sebaran. Angka 0,0918 adalah **satu selisih**, bukan simpangan
> baku — ia menetapkan bahwa ayunan sebesar itu terjadi, bukan seberapa sering."*

Batch ketiga mengubah satu selisih jadi tiga titik per lengan, dan itu satu-satunya
cara menaksir seberapa sering. Ia juga menguji ulang hasil nol F163 pada batch
independen.

Gerbang **tidak** diberikan ke agent (`berikanKeAgent: false`). Prompt kedua lengan
**verbatim** sama dengan UNPIN-02 — kalau prompt berubah, ini bukan replikasi.

## 2. Dua lengan, sama persis dengan UNPIN-02

| kondisi | blok `colour` | prompt | n |
|---|---|---|---|
| **FT** | nilai dipaku | `UNPIN-02/agent-prompt-FR.md` verbatim | 5 |
| **BT** | tuntutan, nilai dihapus | `UNPIN-02/agent-prompt-BR.md` verbatim | 5 |

Model **sonnet** (F14). Brief Rimbun. Harness sama. Hanya `{{PATH}}` berbeda.

## 3. PREDIKSI — dikunci sekarang

| besaran | prediksi |
|---|---|
| **selisih median BT − FT** | **\|selisih\| < 0,04** — hasil nol F163 bereplikasi |
| median FT | 0,07 – 0,13 |
| median BT | **0,06 – 0,19** — sengaja lebar, karena F164 menunjukkan ayunan lengan tuntutan 0,0918 |
| gerbang v2, lantai 0,0759 | FT **≥3/5** lolos · BT **≥3/5** lolos |
| gerbang v2, langit-langit 0,1815 | **0–1 dari 10** di atasnya |
| penjaga persistence 0,1497 | **0 dari 10** gagal |
| `docOverflow`@1024 (F134) | **≥1 dari 10** — sudah 7 instans, dan tak satu klausul pun ditambahkan |

**Prediksi pribadi, dicatat supaya bisa salah:** selisihnya nol lagi, dan ayunan
lengan tuntutan antar-batch tetap lebih besar daripada lengan dipaku. Saya sudah
dua kali salah prediksi berturut-turut (A≈B di UNPIN-01, BR tinggi di UNPIN-02).

### Arti tiap hasil, ditetapkan sekarang

| hasil | tafsir |
|---|---|
| \|BT − FT\| < 0,04 | **F163 bereplikasi di batch independen.** Melepas pakuan warna tidak menggerakkan density — tiga batch, dua di antaranya berpasangan. Klaim ini jadi mapan |
| BT − FT ≥ +0,04 | efeknya nyata tetapi **tidak konsisten antar batch**; artinya bukan "aturan bekerja" melainkan ada variabel batch yang belum teridentifikasi. Ini akan jadi pertanyaan berikutnya, bukan kemenangan |
| BT − FT ≤ −0,04 | melepas pakuan **menurunkan** density. Arah baru, dan menuntut penjelasan mekanis sebelum dipercaya |

## 4. Ukuran sekunder — wajib, batch yang sama

- **Sebaran antar-batch**: median FT dan BT digabung dengan {RF 0,0833 · FR 0,1006}
  dan {B 0,1882 · BR 0,0964} ⇒ tiga titik per lengan, dilaporkan sebagai **rentang
  dan simpangan baku**, dengan peringatan n=3 yang jelas.
- **Gerbang v2 lewat alat**, bukan hitungan sekali pakai: `tools/apply-gate-g6.py`.
- **Lantai cacat**: `render-defects` · `text-legibility` · `mark-contrast`.
- **G3** dibaca **terpisah per `kind`** (F122).
- **FC5** (`rules-compliance`) — berlaku penuh untuk kedua lengan; FC5 tidak punya
  bidang nilai warna (koreksi F168).
- **Sebaran `chroma`** — untuk melihat apakah F166 (chroma tidak bereplikasi)
  bertahan di batch ketiga.
- **Komposisi TANPA GERBANG**, dinilai mata. F167 kini 20 dari 20 artefak memakai
  satu kerangka susunan; apakah 10 berikutnya sama adalah pengamatan, bukan
  pengukuran.

## 5. Aturan main

- Prompt verbatim dari berkas UNPIN-02; hanya `{{PATH}}` diganti (jalur absolut).
- Prompt di scratchpad **di luar repositori** (penyimpangan yang sama, dicatat).
- **Potret penjaga berkas diambil SETELAH seluruh penulisan persiapan**, termasuk
  berkas ini.
- `fs-guard diff --scope UNPIN-03/runs`.
- Sepuluh agent independen.

## 6. Batas yang sudah diketahui

- Tiga batch masih terlalu sedikit untuk simpangan baku yang berarti; angkanya
  dilaporkan sebagai **rentang** lebih dulu.
- Gerbang v2 sendiri bertumpu pada korpus n=13 dengan bias seleksi yang tidak
  hilang dengan menaikkan n (F174).
- Satu brief, satu model.
