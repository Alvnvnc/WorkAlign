# COMPO-01 — apakah situs referensi tersebar di beberapa kerangka susunan?

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — label mata dikunci **sebelum** alatnya ditulis
**Prasyarat baca:** F52, F54, F108, F141 (empat gerbang komposisi yang gagal), F159, F167, F181, F169 (korpus n=13)
**Invokasi agent: NOL.**

---

## 1. Kenapa, dan kenapa baru sekarang bisa

Komposisi adalah satu-satunya sumbu besar tanpa gerbang. Empat percobaan gagal,
**dua di antaranya gagal pada data referensi** — aturan yang akan menggagalkan
situs yang jadi acuannya sendiri.

Sebabnya kini terbaca: keempatnya mencoba menggerbang **kesesuaian per halaman**
(pangsa lebar ≥ X, pangsa paruh kanan ≥ Y). Yang seharusnya ditanya adalah
**keragaman lintas korpus** — persis cara `density` akhirnya punya pita, dan
persis yang tidak mungkin dikerjakan dengan n=3.

Sekarang korpusnya n=13 (CORPUS-H01) dan pertanyaannya bisa dijawab.

## 2. LABEL MATA — dikunci sekarang, sebelum alat ditulis

Urutan ini penting dan disengaja. Kalau alatnya dibangun lebih dulu, saya akan
menyetelnya sampai cocok dengan yang saya harapkan. Ketigabelas render sudah
dibuka satu per satu di sesi ini; ini penilaian saya, sebelum ada angka.

| situs | kerangka | catatan |
|---|---|---|
| pachama | **dua-kolom** | teks kiri / kolase gambar kanan |
| regrow | **dua-kolom** | teks kiri / kartu gambar kanan + baris logo |
| boomitra | **dua-kolom** | teks kiri / ilustrasi globe kanan |
| persefoni | **dua-kolom** | teks kiri / tangkapan produk kanan |
| sweep | **dua-kolom** | teks kiri / kartu UI melayang kanan |
| greenly | **dua-kolom** | teks kiri / video kanan |
| varaha | **terpusat** | teks di tengah, foto full-bleed di belakang |
| sylvera | **terpusat** | teks di tengah, baris kartu di bawah |
| cur8 | **terpusat** | teks di tengah, kartu produk di bawah |
| terraformation | **terpusat** | teks di tengah, foto hutan full-bleed |
| alethia | **full-bleed** | bidang gelap penuh, objek melayang, teks kiri-atas + kiri-bawah |
| patch | **full-bleed** | foto penuh, judul besar kiri-bawah, deskripsi kanan-bawah |
| watershed | **bertumpuk** | teks di atas, mozaik petak selebar halaman di bawah |

**Tally referensi: dua-kolom 6 · terpusat 4 · full-bleed 2 · bertumpuk 1.**
**Lebih dari separuh situs produksi TIDAK memakai kerangka dua-kolom.**

Artefak kami (30, lintas tiga batch dan dua berkas aturan, F181):
**dua-kolom 29 · full-bleed 1 (FT1) · terpusat 0 · bertumpuk 0.**

## 3. Apa yang diuji

Bukan "apakah kerangka kami salah" — tak ada bukti satu kerangka lebih baik.
Yang diuji: **apakah keragaman kerangka referensi terukur, dan apakah artefak
kami terukur lebih sempit.**

## 4. Instrumen — dibangun SESUDAH label di atas dikunci

`tools/composition-shape.js`, bebas markup (hanya PNG), basis L\* seperti seluruh
instrumen rupa proyek ini. Lima saluran, **dilaporkan berdampingan tanpa skor
gabungan** (F43):

| saluran | apa | kenapa |
|---|---|---|
| `symX` | asimetri cermin mendatar, rerata \|L\*(x,y) − L\*(W−1−x,y)\| | terpusat ⇒ rendah; dua-kolom ⇒ tinggi |
| `massX` | sentroid mendatar massa gradien terlihat, simpangan dari 0,5 | dua-kolom ⇒ menjauh dari tengah |
| `massY` | sentroid tegak massa gradien terlihat | bertumpuk ⇒ berbeda |
| `seam` | lompatan tegak terkuat pada profil rerata-kolom | panel kanan ⇒ jahitan tajam; full-bleed ⇒ tidak |
| `bleed` | pangsa piksel tepi bingkai yang bukan warna ground modus | full-bleed ⇒ tinggi; kartu bersisip ⇒ rendah |

Ambang gradien **T=16 diwarisi apa adanya** dari `detail-density.js` v2, tidak
disetel ulang di sini.

## 5. PREDIKSI — dikunci sekarang

| | prediksi |
|---|---|
| **kalibrasi** | keempat situs **terpusat** punya `symX` lebih rendah daripada keenam **dua-kolom**, terpisah penuh |
| **kalibrasi** | keenam **dua-kolom** punya `seam` lebih tinggi daripada keempat **terpusat** |
| **utama** | sebaran dalam-H pada vektor 5-saluran **lebih besar** daripada sebaran dalam-artefak, di luar lantai tangkapan |
| **utama** | artefak kami menempati **satu klaster sempit**, tumpang tindih dengan sub-himpunan dua-kolom referensi |

> **Kalau kalibrasinya gagal — kalau alat tidak bisa memisahkan label mata yang
> sudah dikunci di §2 — maka yang gagal ALATNYA**, dan itu yang dilaporkan. Tidak
> ada penafsiran ulang label sesudah melihat angka. Ini kewajiban yang sama yang
> menyelamatkan `detail-density` v1 (F97) dan `text-legibility` v1 (F121).

**Prediksi pribadi:** `symX` memisahkan bersih, `seam` memisahkan sebagian
(watershed bertumpuk mungkin punya jahitan mendatar yang terbaca sebagai tegak),
dan artefak kami sempit. Saya sudah salah dua kali dari tiga percobaan terakhir.

## 6. Dua lantai, wajib

- **Ekstraksi**: hitung ulang berkas yang sama ⇒ wajib **nol persis**.
- **Tangkapan**: 13 pasang replikat referensi sudah ada ⇒ lantai operatif =
  **maksimum** antar situs, bukan median (disiplin VIS-01/F90).

## 7. Yang percobaan ini TIDAK hasilkan

**Bukan gerbang.** Empat percobaan gerbang komposisi sudah gagal, dua pada data
referensi. Ini pengukuran dan pelaporan distribusi. Kalau nanti ada gerbang, ia
lahir dari percobaan lain dengan kriterianya sendiri — pelajaran F175.

## 8. Batas yang sudah diketahui

- Label §2 penilaian saya, bukan juri manusia. Proyek ini tidak punya juri
  manusia, dan itu batas yang tidak bisa ditutup instrumen mana pun.
- n=13 dengan bias seleksi yang tidak hilang dengan menaikkan n (F174).
- Hero-only, satu viewport, satu waktu tangkap.
- Lima saluran ini dipilih saya untuk menangkap perbedaan yang **sudah saya
  lihat**. Itu membuat kalibrasinya kuat tetapi tidak menjamin saluran ini
  menangkap sumbu komposisi yang belum saya lihat.
