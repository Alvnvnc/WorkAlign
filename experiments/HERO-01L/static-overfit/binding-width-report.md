# Probe pengikat-lebar — menutup baris kosong tabel F26

**Tanggal:** 6 Agustus 2026 · **Biaya:** nol token model, 28 pengukuran layout, dua replikasi byte-identik
**Alat:** `tools/binding-width-probe.js` · **Artefak:** `HERO-01L/static-overfit/binding-width.json`

---

## Pertanyaan

Tabel kelas-properti F26/F28 menyisakan satu baris tanpa bukti:

> | lebar container | hanya bila konten melebihi container | **belum teraktivasi** (768 vs 672 vs 665 auto: nol jejak di seluruh 40 state) |

Lebar container **berbeda nyata** antar artefak (768 / 706 / 672 / 665 / 658 / 1440), tetapi 40 state holdout (24 teks deskripsi + 12 viewport + 4 heading) tidak meninggalkan satu pun jejak yang bisa diatribusikan padanya. Dua tafsir yang sangat berbeda konsekuensinya:

- **(a) sweep-nya kurang keras** → tambah state, lebih ekstrem, sampai teraktivasi; atau
- **(b) properti itu memang tertutup secara struktural di layout ini** → tak ada sweep teks berapa pun yang bisa mengaktifkannya, dan mencarinya lewat sweep adalah pemborosan.

Ini persis pertanyaan yang menentukan apakah **HERO-02** (layout split) masih layak dijalankan.

## Metode

Untuk tiap artefak dan tiap elemen teks: banjiri kotaknya dengan **160 kata pendek** (tak ada token panjang, sehingga pembungkusan ditentukan murni oleh lebar kotak, bukan oleh kata yang tak bisa dipatahkan), lalu ukur lebar kotak yang dihasilkan dan bandingkan dengan (a) `max-width` elemen itu sendiri dan (b) lebar konten induknya. Yang lebih kecil adalah **pengikat**; yang lebih besar **tertutup (masked)** dan karenanya tak teramati oleh sweep apa pun yang hanya mengubah teks.

Tiga disiplin yang dipakai:

1. **Kontrol harus keluar bersih** (aturan yang membongkar F21 dan tiga bug auditor F29–F31). Reference wajib melaporkan angka yang tertulis di sumbernya: heading 760, deskripsi 620, container 768. → **cocok.**
2. **Determinisme diverifikasi, bukan diasumsikan.** Dua run penuh menghasilkan JSON **byte-identik**. Ini metrik layout, bukan diff piksel — tidak ada noise rasterizer, jadi tak ada noise floor yang perlu didampingkan; sebagai gantinya determinisme yang dibuktikan.
3. **Bug alat ditangkap oleh kontrolnya sendiri.** Versi pertama probe memulihkan teks lewat `textContent`, yang **menghapus `<br>` hardcoded** heading dan mencemari semua pengukuran sesudahnya pada container shrink-to-fit (deskripsi A0 terbaca induk 1267px, padahal 659px). Ketahuan karena dua baris artefak yang sama melaporkan lebar container yang berbeda — mustahil bila alatnya benar. Diperbaiki ke `innerHTML`, semua angka di bawah dari versi terkoreksi.

## Hasil (14 artefak × 2 elemen)

**Deskripsi — pengikatnya `max-width` sendiri di 14 dari 14 artefak:**

| Artefak | max-width sendiri | lebar container | lebar render | pengikat |
|---|---|---|---|---|
| REFERENSI (kontrol) | 620 | 768 | 620 | max-width sendiri |
| D2 | 620 | 768 | 620 | max-width sendiri |
| D0b | 620 | 706,59 | 620 | max-width sendiri |
| D0, D1, D1b, A0, A1, A2, B0, B1, B2, B3-pixel, B3-struct | 640 | 672–1440 | 640 | max-width sendiri |

**Heading — empat rezim mekanisme yang berbeda:**

| Artefak | max-width sendiri | lebar container | lebar render | pengikat |
|---|---|---|---|---|
| **REFERENSI (kontrol)** | **760** | 768 | **760** | **max-width sendiri** |
| **D2 (oracle spec)** | **760** | 768 | **760** | **max-width sendiri** |
| **B3-struct** (loop + audit) | **704** | 704 | **704** | **max-width sendiri** |
| D1 | — | 768 | 768 | container (lebar tetap) |
| D1b, B0 | — | 672 | 672 | container (lebar tetap) |
| D0 | — | 1440 | 1440 | container (lebar tetap = viewport) |
| D0b, A0, A1, A2 | — | 658,95–706,59 | **1440** | **TANPA BATAS** (container shrink-to-fit) |
| B1, B2, B3-pixel | — | 672 | **26.834,2** | **TANPA BATAS** (`nowrap`) |

## Temuan

**F40 — Lebar container tertutup secara struktural di layout satu-kolom terpusat; baris kosong tabel F26 adalah kemustahilan, bukan kekurangan usaha.**
Pengikat deskripsi adalah `max-width` elemen (620/640) di **14 dari 14** artefak, sementara container berkisar 658–1440 — selalu lebih longgar, karenanya selalu tertutup. Konsekuensinya tafsir **(b)**: tak ada sweep teks deskripsi seberapa pun ekstrem yang bisa mengaktifkan perbedaan lebar container di testbed ini; menambah state hanya akan menambah biaya tanpa menambah daya. Ini melengkapi F26 dengan mekanismenya: F26 mengatakan dimensi holdout tidak saling menggantikan; F40 mengatakan sebagian properti **tidak punya dimensi pengaktif sama sekali di bawah geometri tertentu**, dan itu bisa dibuktikan lewat pembacaan langsung yang jauh lebih murah daripada sweep.
**Untuk mengaktifkannya diperlukan layout yang container-nya menjadi batas pengikat bagi kontennya** — kolom lebar-tetap yang isinya tidak punya `max-width` sendiri. Itulah, dan hanya itulah, alasan teknis HERO-02 masih layak.

**F41 — Batas lebar heading memisahkan artefak turunan-spec dari semua yang lain, lewat jalur ukur ketiga yang independen.**
Hanya **reference, D2, dan B3-struct** yang punya batas yang benar secara mekanisme (`max-width` sendiri, tak bergantung konten). Sembilan artefak lain terbagi antara batas kebetulan (container lebar-tetap: 768/672/1440 — nilainya tak pernah 760) dan **tanpa batas sama sekali** (shrink-to-fit → melebar ke 1440; `nowrap` → 26.834px). Tiga jalur ukur yang sepenuhnya independen kini sepakat: audit statis (F29), sweep teks (F22–F24, F27), dan probe pengikat ini. **Konvergensi tiga metode pada himpunan artefak yang sama adalah bentuk replikasi yang lebih kuat daripada mengulang metode yang sama tiga kali** — pelajaran yang sama yang membongkar F18-rev.

**Catatan penyempurnaan lingkup F30.** Jalur A: A0 → A1 → A2 semuanya **TANPA BATAS**, tak berubah sedikit pun — loop mewarisi ketiadaan batas dan tak pernah menambahkannya. Jalur B: B0 **container 672** → B1/B2 **`nowrap`**. Jadi satu-satunya kali loop piksel mengubah mekanisme lebar, ia **melepas** batas, bukan menambahkannya. F30 ("loop mempertahankan mekanisme benihnya") tepat untuk pemosisian vertikal; untuk mekanisme lebar rumusan yang akurat adalah: **loop tidak pernah menambah batas, dan sesekali menghapusnya.** B3-struct memutus pola itu — tetapi hanya setelah diberi saluran umpan balik struktural (F32).

**Catatan silang ke F34.** Probe ini mengukur dari sisi berlawanan dan sampai pada kesimpulan yang sama: B3-struct menetapkan 704px dan itu **mengikat** (render 704), sementara reference 760px juga mengikat (render 760) — dua mekanisme yang benar dengan nilai berbeda, dan pada teks asli keduanya tak terbedakan oleh piksel karena `<br>` menutupi keduanya. Mekanisme dapat dipulihkan dari render; nilainya tidak.

## Konsekuensi untuk HERO-02

Sebelum probe ini, HERO-02 dibenarkan dengan alasan kabur ("struktur layout lebih kaya"). Sekarang ia punya satu target properti yang bernama, satu prediksi, dan satu kriteria gagal:

- **Properti sasaran:** lebar container sebagai pengikat (satu-satunya baris tabel F26 yang belum punya bukti).
- **Syarat desain:** minimal satu kolom **lebar tetap** yang isinya **tidak punya `max-width` sendiri** — kalau tidak, F40 terulang dan hasilnya nol lagi.
- **Prediksi:** artefak dengan lebar container salah akan menyimpang di sweep teks, dan penyimpangannya akan hilang dengan mengoreksi satu nilai lebar container (analog F23).
- **Kriteria gagal:** bila di layout split pun container tetap tertutup, kelas properti ini dinyatakan **tak teramati secara praktis** dan dicoret dari tabel — bukan dibiarkan menggantung.
