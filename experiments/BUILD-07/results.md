# BUILD-07 — hasil: aturan scene bekerja, aturan komponen tidak

**Tanggal:** 6 Agustus 2026 · **Protokol:** `protocol.md` (ditulis sebelum agent pertama)
**Subjek:** 4 agent (M1, M2 tanpa aturan scene/komponen · P1, P2 dengan), sonnet, brief dan larangan identik
**Alat baru:** `tools/scene-rules.js` · **Penjaga berkas:** BERSIH pada keempat eksekusi

---

## 1. Angkanya

| | scene | latar berbeda | pergantian sisi | Jaccard tipe | pemakaian ulang | lintas-scene |
|---|---|---|---|---|---|---|
| **aturan P** | 5±1 | ≥3 | ≥2 | — | ≥0,70 | ≥5 |
| M1 | 7 | **1** | **0** | 0,6 | 0,690 | 8 |
| M2 | 8 | **2** | 2 | 0,5 | 0,600 | 6 |
| P1 | **6** | **4** | 2 | 0,5 | **0,731** | 7 |
| P2 | **5** | **3** | 3 | 0,4 | 0,648 | 6 |
| referensi produksi | 10–13 | 4–7 | 5–8 | **0–0,2** | 0,703–0,951 | 8–15 |

## 2. Yang bekerja: aturan scene

Tiga sumbu memisahkan bersih, tanpa tumpang tindih:

- **Jumlah scene** — P 6 dan 5 (di dalam 5±1); M 7 dan 8 (di luar).
- **Latar berbeda** — P 4 dan 3 (memenuhi ≥3); M **1** dan 2 (tidak).
- **Pergantian sisi** — P 2 dan 3; M **0** dan 2.

M1 khususnya: **satu latar untuk tujuh scene, nol pergantian sisi.** Halaman
panjang yang seluruhnya satu irama. Aturan scene memperbaikinya, dan efeknya
terlihat langsung di render.

## 3. Yang tidak bekerja: aturan komponen

**Prediksi 1 gagal.** Pemakaian ulang P 0,731 dan **0,648**; M 0,690 dan 0,600.
Rentangnya **tumpang tindih** — P2 (0,648) di bawah M1 (0,690). **FC-a terpicu
untuk P2.**

**Prediksi 2 gagal telak.** Komponen lintas-scene: M **8** dan **6**, P **7** dan
**6**. Ambang aturannya ≥5, dan **M memenuhinya tanpa pernah diberi tahu**.

Bacaan yang jujur: **pemakaian ulang komponen muncul dari tugasnya, bukan dari
aturannya.** Begitu model diminta membuat halaman panjang, ia memang membangun
dari blok berulang — kartu langkah, kartu metrik, baris fitur. Menuliskannya
sebagai aturan tidak menambah apa pun yang terukur.

Dua kemungkinan yang tidak dapat dipisahkan pada n=2, dan keduanya dinyatakan:
(a) aturannya memang berlebihan; (b) **metrik saya yang tidak menangkap** apa yang
dimaksud "komponen" — tanda tangannya struktural dan sengaja mengabaikan nama
kelas, sehingga dua komponen berbeda yang seragam strukturnya terhitung satu.

## 4. Prediksi 4: benar soal pemisahan, salah soal nilainya

Saya menulis "Jaccard tipe **tidak** akan memisahkan, keduanya rendah (0–0,35)".
Bagian pertama benar — M 0,6/0,5 vs P 0,5/0,4, tumpang tindih. Bagian kedua
**salah**: keduanya **tinggi**.

Referensi produksi berada di **0–0,2**. Artefak kami 0,4–0,6. **Halaman kami jauh
lebih seragam per scene daripada halaman nyata.** Tiap scene kami memakai hampir
seluruh skala; scene referensi mengambil subset kecil. `subsetRule` ditulis di
aturan P dan **tidak cukup** untuk menggeser itu.

Ini pengulangan pelajaran F43 pada tingkat yang berbeda: **koherensi bukan
keseragaman**, dan naluri kami masih menarik ke arah seragam.

## 5. Gerbang, dan cacat instrumen yang ditemukan di jalan

Keempat artefak: **nol cacat render**. Penjaga berkas **bersih** pada keempat
eksekusi — larangan `AGENT-HARNESS.md` bertahan pada tugas yang jauh lebih besar
(2–6 tool call per agent).

Tetapi pemeriksaan pertama melaporkan **44–69 cacat "di bawah lipatan"** pada
keempatnya. Itu **positif palsu, dan cacatnya milik saya**: cek yang saya tambahkan
di F76 mengasumsikan halaman satu-viewport, sementara halaman yang memang digulir
**harus** punya isi di bawah lipatan. Niat aturan itu berlaku untuk hero. Cek
dipersempit ke dalam `[data-el="section"]`; kontrol S2 dan S3 tetap menyala,
S4 dan v2 tetap bersih, dan keempat halaman multi-scene keluar bersih.

## 6. Yang dilihat mata

**P2 adalah artefak multi-scene terbaik yang pernah dihasilkan proyek ini.** Lima
scene dengan alas berganti (kertas → hangat → gelap → kertas → gelap), panel inti
tanah dengan pil "Diperbarui 2 jam lalu" yang menggantung di tepi **tanpa menutupi
data**, empat kartu langkah yang benar-benar satu komponen, kartu metrik dipakai
ulang di scene gelap, dan penutup yang rapi.

Dua cacat yang tak satu pun angka tangkap:

1. **Cacat separuh-kanan-kosong kembali** — di scene testimoni. Sebabnya dapat
   ditunjuk: aturan `composition` saya **dilingkupi ke hero** ("SCENE HERO terbagi
   dua kolom"). **Aturan yang dilingkupi ke satu scene tidak menular ke scene
   lain**, dan tak ada gerbang yang memeriksa komposisi di luar hero.
2. **Grafik radar di scene gelap adalah hiasan abstrak** — persis yang dilarang
   aturan `visualPanel`, tetapi larangan itu pun hanya mengikat panel hero.

## 7. Vonis kriteria gagal

| | status |
|---|---|
| FC-a pemakaian ulang P < 0,70 | **terpicu untuk P2** (0,648) |
| FC-b cacat render / gerbang runtuh | tidak terpicu — nol cacat 4/4 |
| FC-c M sudah memenuhi ambang | **terpicu untuk lintas-scene** (M 8 dan 6, ambang 5) |
| FC-d penjaga melaporkan pelanggaran | tidak terpicu — bersih 4/4 |

## 8. Kesimpulan yang bisa dibawa

- **Aturan scene bisa ditulis dan dipatuhi.** Jumlah scene, alas berganti, dan
  pergantian sisi bergeser bersih. Ini menjawab bagian "komposisi antar-scene".
- **Aturan komponen tidak menambah apa pun yang terukur** — model sudah memakai
  ulang begitu diberi halaman panjang. Bagian "penggunaan komponen" dari daftar
  Alvn karenanya **sudah terpenuhi tanpa aturan**, setidaknya pada tingkat yang
  alat ini bisa lihat.
- **Aturan harus dilingkupi ke seluruh halaman, bukan ke hero.** Setiap aturan
  komposisi/kedalaman/ornamen yang ditulis "SCENE HERO ..." berhenti bekerja di
  scene kedua — dan di situlah cacatnya muncul kembali.

## 9. Batas

- n=2 per kondisi. Yang diklaim adalah pemisahan bersih atau tumpang tindih,
  bukan signifikansi. Pemisahan scene bersih; pemisahan komponen tidak ada.
- Halaman kami 3,8–4,9 viewport; referensi 10–15. Pita pemakaian ulang referensi
  dipakai sebagai sasaran, bukan pembanding setara.
- Segmentasi scene **geometris, bukan semantik** — angka scene adalah pembacaan
  alat. Batas 40% dokumen dipasang setelah satu blok pachama menelan halaman.
- Tanda tangan komponen mengabaikan nama kelas (disengaja), sehingga dua komponen
  berbeda yang seragam strukturnya terhitung satu.
