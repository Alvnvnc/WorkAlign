# COMPO-02 — uji brute setiap klausul, dan ia membongkar kesalahan saya sendiri

**Tanggal:** 7 Agustus 2026 · **Invokasi agent: NOL** · `audit-clauses.py`, `measure.json`
**Sasaran:** hantam setiap klausul blok `composition` ke 13 situs referensi dan 15 artefak sekaligus.

---

## 0. Vonis satu paragraf

Uji brute menemukan celah yang dicari — dan yang pertama ia bongkar adalah
**klaim mekanis F184 yang saya terbitkan sejam sebelumnya, dan klaim itu salah.**
`rightHalfAreaShare ≥ 0,30` **tidak** memaksa dua-kolom: ketigabelas situs
referensi melewatinya, **termasuk keempat yang terpusat**. Dan baseline
tanpa-aturan (N) **bukan terpusat** — `textX`-nya 0,27–0,40, kiri jauh; `split`-nya
rendah karena N tidak punya massa gambar yang berbeda sama sekali, bukan karena
seimbang. Yang benar-benar dilakukan blok `composition` adalah **memperbaiki cacat
paruh-kanan-kosong (F52)**, bukan menutup pilihan terpusat. Celah yang nyata ada
di tempat lain: **satu klausul digagalkan 12 dari 13 situs referensi.**

## 1. KOREKSI — F184 salah pada bagian mekanismenya

> **F184 menyatakan:** *"baseline tanpa aturan (N) duduk di wilayah terpusat"* dan
> *"`rightHalfAreaShare.min = 0,30` menuntut massa isi di paruh kanan, jalan
> termudah memenuhinya teks-kiri/panel-kanan"*.
>
> **Dua-duanya tidak bertahan.**

### 1a. N bukan terpusat — ia kiri, dengan paruh kanan kosong

`split` rendah dalam **dua keadaan yang sangat berbeda**, dan saya menyamakannya:

| | `split` | `textX` | vonis benar |
|---|---|---|---|
| varaha | 0,0012 | **0,5054** | terpusat |
| sylvera | 0,0062 | **0,5168** | terpusat |
| cur8 | 0,0106 | **0,5272** | terpusat |
| terraformation | 0,0039 | **0,5085** | terpusat |
| N1 | 0,0016 | **0,3307** | **kiri** |
| N2 | 0,0151 | **0,3390** | **kiri** |
| N4 | 0,0087 | **0,2738** | **kiri** |
| N5 | 0,0125 | **0,2944** | **kiri** |

`split` = \|textX − imgX\| jadi nol **kapan pun teks dan gambar berimpit** — dan
pada halaman N keduanya berimpit **di kiri**, karena N nyaris tak punya massa
gambar yang berbeda. Mengenali "terpusat" menuntut **dua** syarat: `split` rendah
**dan** `textX ≈ 0,5`. Saya hanya memakai yang pertama.

### 1b. Klausul yang saya tuduh justru dilewati semua situs terpusat

| `rightHalfAreaShare` | nilai |
|---|---|
| referensi terpusat | varaha 0,5196 · sylvera 0,5253 · cur8 0,5586 · terraformation 0,4934 |
| seluruh 13 referensi | 0,3194 – 0,6370 — **0 gagal** |
| 20 artefak beraturan | **0 gagal** |
| **N** | **0,0645 – 0,2487 — 5 dari 5 GAGAL** |

Susunan terpusat memenuhi klausul itu **dengan mudah** (massanya seimbang, ≈0,5).
Klausul itu tidak bisa melarang terpusat, dan tuduhan saya tidak berdasar.

Yang N gagali bukan "keterpusatan" melainkan **paruh kanan yang kosong** —
rightHalfArea 0,06–0,25. Itu persis cacat F52 (BUILD-01 v1 menyisakan separuh
kanan kosong).

### 1c. Rumusan yang bertahan

**Blok `composition` memindahkan artefak dari _kiri-berat dengan paruh kanan
kosong_ ke _dua-kolom seimbang_.** Itu perbaikan cacat, bukan penutupan pilihan.

Yang **tetap berdiri dari F184**: referensi beragam (6 dua-kolom · 4 terpusat ·
2 full-bleed · 1 bertumpuk), dan **0 dari 20 artefak beraturan pernah terpusat**
(tak satu pun punya `textX` ≈ 0,5 dengan `split` rendah).

Yang **kembali terbuka**: kenapa. Tak satu klausul pun melarang terpusat.

### 1d. Hipotesis pengganti, dan ia sudah punya bentuk

Ketiga situs yang dikutip baris `why` klausul itu — *"referensi 0,34 · 0,31 ·
0,53"* — adalah pachama, watershed, alethia. **Tak satu pun terpusat.** Seluruh
berkas aturan hanya **mendeskripsikan** susunan tak-terpusat.

Itu mekanisme F147 persis: **aturan tidak mengatur, aturan menyumbang.** Model
menyalin apa yang berkas aturan sebutkan. Kalau benar, yang mengunci kerangka
bukan klausul angkanya melainkan **contoh yang dikutipnya** — dan itu bisa diuji
dengan mengganti kutipan `why` tanpa menyentuh satu angka pun. Uji satu variabel
yang bersih, dan bentuknya sudah kami kuasai (F118).

## 2. Celah yang nyata: satu klausul digagalkan 12 dari 13 referensi

| klausul | gagal REFERENSI | gagal ARTEFAK |
|---|---|---|
| `frame.contentWidthShare ≥ 0,80` | 2/13 (varaha, cur8) | 3/15 |
| `frame.marginMaxPx ≤ 144` | 3/13 (varaha, cur8, sweep) | 5/15 |
| **`verticalFill.heightShare ≥ 0,90`** | **12/13** | 6/15 |
| `halves.rightHalfArea ≥ 0,30` | **0/13** | 5/15 (semuanya N) |
| `backdrop.minViewportShare ≥ 0,30` | 5/13 | 2/15 |

**`verticalFill` digagalkan 12 dari 13 situs produksi.** Hanya patch (0,9667) lolos;
cur8 meleset 0,0011. Pola "gerbang gagal pada data referensinya sendiri" (F52,
F54, F108, F141, F171) untuk **keenam kalinya**, dan yang terparah.

## 3. Tapi angka itu tidak boleh dibaca mentah — DOM lawan piksel

F77 menerbitkan `verticalFill` referensi **1,00 · 0,97 · 0,98** untuk alethia,
pachama, watershed, diukur dari DOM. Proksi piksel di sini memberi **0,85 · 0,83 ·
0,88** untuk **ketiga berkas yang sama**.

Dugaan pertama saya pangkas persentil 0,5%. **Diuji, dan bukan itu:**

| situs | trim 0,5% | trim 0% | DOM (F77) |
|---|---|---|---|
| alethia | 0,8500 | 0,8689 | 1,00 |
| pachama | 0,8300 | 0,9178 | 0,97 |
| watershed | 0,8811 | 0,8933 | 0,98 |

Selisihnya bertahan. Sebabnya kelas yang sudah dikenal: **DOM mengukur kotak
elemen yang DIDEKLARASIKAN; piksel mengukur di mana tintanya benar-benar ada.**
Container setinggi viewport menghitung penuh di DOM dan menyumbang nol gradien.

Itu bentuk lain **F82** (*"huruf bernama mengukur DEKLARASI, bukan huruf"*) di
domain komposisi.

**Konsekuensinya untuk aturan, dan ini yang penting:** `verticalFill ≥ 0,90`
**tidak punya vonis tunggal** — ia lulus 3/3 pada instrumen yang menurunkannya
dan gagal 12/13 pada instrumen yang mengukur hasil render. Aturan yang vonisnya
berbalik tergantung alat yang membacanya belum selesai ditulis, dan itu berlaku
untuk klausul ini apa pun keputusan berikutnya.

## 4. Apa yang percobaan ini hasilkan

**Menemukan celah — tiga, dan yang pertama di pekerjaan saya sendiri:**
1. F184 salah pada mekanismenya; `split` butuh syarat kedua (`textX ≈ 0,5`).
2. `verticalFill` tidak punya vonis tunggal (DOM 3/3 lulus vs piksel 12/13 gagal).
3. `rightHalfArea` **berguna dan sehat** — 0/13 referensi gagal, 5/5 N gagal.
   Ia menangkap cacat F52 dan tidak menghukum referensi mana pun. Satu-satunya
   klausul komposisi yang lolos uji brute bersih.

**Tidak dihasilkan:** gerbang baru, dan tidak ada klausul yang diubah. Perubahan
aturan menuntut uji generasi berpasangan, bukan audit.

## 5. Batas

- Klausul diukur lewat **proksi piksel**, bukan definisi DOM aslinya. Di mana
  keduanya berbeda (§3), **keduanya dilaporkan** dan tak satu pun dinyatakan benar.
- `backdropShare` proksi paling kasar di antara kelimanya (pangsa piksel bukan-ground,
  bukan bidang terhubung terbesar); angka 5/13-nya paling lemah di tabel §2.
- N kontrol lintas-sesi (BUILD-03), sama seperti di COMPO-01.
- Implementasi Python ini terpisah dari `composition-shape.js`; keduanya sepakat
  pada besaran yang bertampalan, dan itu cek silang yang disengaja.
