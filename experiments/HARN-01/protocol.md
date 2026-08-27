# HARN-01 — apakah SYARAT HARNESS yang mengunci kerangka?

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — dikunci sebelum satu artefak pun dibuat
**Prasyarat baca:** F189/F190 (`WHY-01/results.md`), F186 (kriteria terpusat dua-syarat), F184 dikoreksi

---

## 1. Kenapa kandidat ini, dan kenapa ia paling mengganggu

Nol dari 30 artefak beraturan pernah memakai hero terpusat. F184 menuduh klausul
aturan — **dibatalkan F186**. F188 menuduh contoh yang dikutip aturan — **diuji
dan tidak terkonfirmasi, F189**. Yang tersisa dan belum pernah diperiksa (F190
butir c): **syarat harness.**

Setiap prompt yang pernah dijalankan proyek ini — **termasuk N yang tanpa satu
aturan desain pun** — memuat:

```
- Tandai elemen dengan atribut data-el, persis sembilan nama ini:
  section, container, eyebrow, heading, description, button-group,
  primary-cta, secondary-cta, metadata
```

Itu **satu kolom naratif** yang disebutkan dalam urutan baca: eyebrow di atas
judul, judul di atas deskripsi, deskripsi di atas tombol, tombol di atas
metadata. Tak ada nama untuk panel, gambar, atau bidang visual.

**Bukti yang sudah di tangan, tanpa batch baru:** N dijalankan **tanpa berkas
aturan sama sekali** dan tetap menghasilkan **kolom teks kiri** — `textX`
0,2738–0,4036, dengan paruh kanan kosong (`rightHalfArea` 0,06–0,25, cacat F52).
Jadi harness sendiri sudah memproduksi kolom kirinya; blok `composition`
kemudian hanya **mengisi sisi kanannya**.

Kalau benar, selama dua belas percobaan kami mengukur efek berkas aturan sambil
menahan susunannya konstan lewat pintu belakang — lalu menyebut hasilnya gaya
rumah model.

## 2. Variabel tunggal, diverifikasi mekanis

| | |
|---|---|
| **HC** — kontrol | `UNPIN-02/agent-prompt-FR.md` **byte-identik** |
| **HN** — harness netral | hanya blok `data-el` yang berbeda |

Diverifikasi sebelum berkas ini ditulis:

```
kontrol byte-identik dengan prompt FR : True
kesembilan nama utuh di perlakuan     : True (9/9)
JSON aturan tersentuh                 : TIDAK
```

**Kesembilan nama tetap wajib** — alat ukur memakai `[data-el="..."]`, jadi
menghapusnya akan merusak instrumen dan membuat batch ini tak terukur. Yang
berubah hanya **penyajiannya**: dari daftar berurut jadi himpunan tak-berurut,
dengan netralitas letak **dinyatakan** alih-alih diandaikan.

> **Kenapa ini sah sebagai satu variabel.** Prompt aslinya sudah menyatakan
> bagian ini *"kebutuhan alat ukur, bukan petunjuk desain"*. Perlakuan hanya
> membuat klaim itu eksplisit. Ia **tidak** menyuruh memilih kerangka tertentu —
> kalau menyuruh, yang diuji jadi kepatuhan, bukan hipotesis F190c.

Model **sonnet** (F14), brief Rimbun, JSON aturan v3 identik di kedua lengan.

## 3. UKURAN UTAMA

Kriteria TERPUSAT (F186, dua syarat, tervalidasi menandai tepat 4 dari 13 referensi):

```
split ≤ 0,0106     DAN     |textX − 0,5| ≤ 0,03
```

Ditambah ukuran **kontinu**, karena hasil kategorik bisa nol sementara efeknya
nyata: **median |textX − 0,5|** per lengan.

Acuan: artefak beraturan 30 dari 30 **tidak** terpusat; `textX` mereka 0,27–0,57.

## 4. PREDIKSI — dikunci sekarang

| besaran | prediksi |
|---|---|
| HC terpusat | **0 dari 5** |
| **HN terpusat** | **≥ 1 dari 5** |
| median \|textX − 0,5\| | **HN lebih kecil daripada HC** |
| kesembilan `data-el` ada di 10 artefak | **10 dari 10** — kalau tidak, batch tak terukur dan itu dilaporkan |
| gerbang G6, lantai cacat, FC5 | tak ada yang diprediksi memburuk |

### Arti tiap hasil, ditetapkan sekarang

| hasil | tafsir |
|---|---|
| **HN ≥1 · HC 0** | **F190c terkonfirmasi.** Yang mengunci kerangka adalah syarat harness kami, bukan berkas aturan dan bukan model. Konsekuensinya berat: setiap klaim "gaya rumah model" pada sumbu susunan sejak BUILD-01 harus dibaca ulang |
| **HN 0 · HC 0, tapi \|textX−0,5\| HN lebih kecil** | harness **berkontribusi** tetapi tidak menentukan. Arah benar, dosis kurang |
| **HN 0 · HC 0, \|textX−0,5\| tak bergerak** | F190c **tidak terkonfirmasi lewat jalur ini**. Tersisa: penyajian bukan soal, melainkan **inventaris nama itu sendiri** — dan itu tidak bisa diuji tanpa merusak alat ukur, yang jadi batas keras proyek ini |
| **HC ≥1** | kontrol bergerak; ayunan antar-batch. Tidak ada atribusi |

**Prediksi pribadi:** HN 0–1 dari 5, keyakinan **rendah**. Yang saya duga lebih
kuat adalah inventarisnya, bukan urutannya — dan perlakuan ini hanya menyentuh
urutan dan netralitas. Empat dari enam prediksi utama saya meleset sejak
UNPIN-01.

## 5. Ukuran sekunder — wajib, batch yang sama

`composition-shape` · G6 v2 lewat `apply-gate-g6.py` · `render-defects` ·
`text-legibility` · `mark-contrast` · G3 **terpisah per `kind`** (F122) · FC5 ·
**komposisi dinilai mata dan dinyatakan**.

## 6. Aturan main

Prompt di scratchpad di luar repo (penyimpangan yang sama, dicatat). Potret
penjaga **setelah** seluruh penulisan persiapan termasuk berkas ini.
`fs-guard diff --scope HARN-01/runs`. Sepuluh agent independen.

## 7. Batas

- Perlakuan menyentuh **penyajian**, bukan **inventaris**. Hasil nol tidak
  menyingkirkan hipotesis inventaris — dan inventaris tidak dapat diuji tanpa
  merusak instrumen. Itu batas keras, dinyatakan sekarang supaya tidak dibaca
  sebagai kesimpulan nanti.
- n=5 per lengan; F191 menunjukkan vonis gerbang pada n=5 adalah sifat batch.
- Satu brief, satu model, satu viewport.
