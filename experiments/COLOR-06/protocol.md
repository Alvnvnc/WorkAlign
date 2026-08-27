# COLOR-06 — tiga aturan yang hilang, dan halaman kedua

## Status

Dikunci 11 Agustus 2026, **sebelum** deriver, specimen kedua, dan analisis apa
pun ditulis, dan sebelum satu angka hasilnya diketahui. COLOR-01 … COLOR-04
dipertahankan utuh; eksperimen ini tidak menyunting berkas, gerbang, ambang, atau
instrumen milik keempatnya (`ATURAN-HARNESS.md` §3.2).

Latar: F245 / `experiments/COLOR-04/results.md`. Jurnal: `halusinasi/81.md`.

## Pertanyaan

COLOR-04 menutup dengan tiga titik buta yang punya nama. Menuliskannya sebagai
aturan lalu mengukurnya pada halaman yang melahirkannya adalah bentuk lain dari
kesalahan yang COLOR-04 sendiri diagnosis: **kurasi setelah melihat hasil.**

Ada satu hal yang membuat kasus ini berbeda secara struktural, dan satu hal yang
tidak:

- **Berbeda:** yang diubah adalah **instrumen**, bukan generator. Aturan
  penurunan tidak bisa menaikkan angka lulus lengan mana pun; ia hanya bisa
  menambah pasangan yang harus dilewati. Arah biasnya berlawanan dengan
  kepentingan penulisnya.
- **Tidak berbeda:** penulis aturan tetap bisa menulis aturan yang kebetulan
  hanya menyala di tempat yang hasilnya sudah ia ketahui.

Obat untuk yang kedua hanya satu, dan itu keluaran utama protokol ini:

> **Halaman kedua.** Seluruh angka COLOR-02, COLOR-03, dan COLOR-04 berasal dari
> satu DOM. Peringkat "B mengalahkan A1" sudah diuji pada dua himpunan pasangan
> yang berbeda, tetapi tidak pernah pada geometri yang berbeda. Dua himpunan
> pasangan di atas satu halaman masih satu halaman.

Klaim mutu/taste/expert **tidak diuji di sini dan dilarang disimpulkan dari
sini** (`ATURAN-HARNESS.md` §4).

## Tiga keluaran

| # | keluaran | kenapa ia berguna apa pun hasilnya |
|---|---|---|
| **L1** | **harga tiga aturan baru** — berapa pasangan tiap aturan tambahkan, terpisah mengikat vs diagnostic, plus audit positif palsu dengan timbangan yang sama seperti K1 COLOR-04 | menguji apakah tiga titik buta itu benar-benar tiga tuntutan, atau hanya satu |
| **L2** | **replikasi peringkat pada halaman kedua** — keempat lengan diaudit pada graph turunan halaman yang belum pernah ada saat berkas aturan mereka ditulis | inilah uji eksternal pertama F244/F245; kalau runtuh, itu kabar penting |
| **L3** | **kelayakan (K3 COLOR-04) pada halaman kedua** — peran mana yang himpunan layaknya menyempit atau kosong ketika tetangganya berubah | membedakan tuntutan halaman dari tuntutan sistem warna |

Tidak ada lengan baru. Tidak ada palet diubah. Berkas palet dirujuk, bukan
disalin (`../COLOR-03/arm-<arm>.css`).

## Aturan baru

Dinyatakan umum per kelas relasi di `rule-spec.json`, dikunci bersama berkas ini.
Ringkasnya:

| id | kelas | jenis yang dipancarkan | mengikat? | dasar |
|---|---|---|---|---|
| `containment_flush` | spasial | `containment` | **tidak** | sama seperti containment: tidak ada tuntutan normatif untuk dua bidang bersarang |
| `text_flow` | keterbedaan | `text_flow` | **hanya bila tautan yang dibedakan warna saja** | WCAG teknik G183 |
| `mark_set` | keterbedaan | `mark_set` | **tidak** | WCAG 1.4.1 menuntut isyarat non-warna, **tidak** menetapkan rasio |

Dua dari tiga tidak mengikat, dan itu ditulis di sini sebelum hasil terlihat.
Kalau jumlahnya berubah setelah hasil, itu pelanggaran protokol dan wajib
dilaporkan sebagai pelanggaran.

**Kebijakan jenis→ambang COLOR-04 (`pair-policy.json`) tidak disunting.** Dua
jenis baru (`text_flow`, `mark_set`) dideklarasikan di `rule-spec.json`; enam
jenis lama dibaca dari berkas COLOR-04 saat dijalankan dan diverifikasi identik.

## Halaman kedua — inventaris dideklarasikan SEBELUM kode

`specimen-2.html` dipilih **berdasarkan cakupan aturan dan perbedaan struktur**,
bukan berdasarkan hasil warna. Inventarisnya dikunci di sini sebelum satu baris
deriver ditulis:

| # | bagian | kenapa ada |
|---|---|---|
| 1 | kop artikel: kicker, h1, baris byline dengan chip avatar | ulangi kelas teks besar yang mengoreksi F244 pada geometri lain |
| 2 | tiga paragraf prosa 17 px berisi: tautan **warna-saja** (bobot & ukuran identik, tanpa garis bawah), tautan **beri-isyarat** (bergaris bawah), `code` inline, `strong` | menyalakan `text_flow` mengikat **dan** kontrol negatifnya |
| 3 | callout yang **rata penuh** dengan tepi dalam induknya + garis aksen 4 px rata tepi kiri | menyalakan `containment_flush` |
| 4 | blockquote dengan garis kiri `border-strong` | border bukan-kontrol: diagnostic, kontrol negatif |
| 5 | figur SVG tiga seri di atas `plot-bg` + legenda berswatch, garis penuh/putus/titik | menyalakan `mark_set` **dan** pemeriksa isyarat non-warnanya |
| 6 | tabel referensi: `table-header`, `row-zebra`, `row-selected` | ulangi kelas yang holdout-nya paling ramai di COLOR-04 |
| 7 | tiga badge status dengan stripe rata tepi **atas** (bukan kiri) | `containment_flush` pada orientasi lain |
| 8 | blok kode multi-baris di atas `code-surface`, satu baris disorot `row-selected` | dua permukaan gelap bersarang |
| 9 | formulir langganan: input, tombol rest, tombol fokus (outline), tombol nonaktif, teks bantuan | jenis `outline`/`border` pada kontrol, satu-satunya kelas non-teks yang mengikat |
| 10 | tiga kartu terkait `surface-high` rata tepi bawah induk `surface` | `containment_flush` bertingkat |
| 11 | pita glass: panel beralpha di atas `action-rest` | compositing alpha pada geometri lain |
| 12 | dialog di atas `scrim` | rantai tiga lapis, seperti toast COLOR-03 |
| 13 | footer `surface-low` dengan tautan warna-saja kedua | `text_flow` di atas latar berbeda |

**Pagar yang diperiksa mesin, bukan dijanjikan:** `specimen-2.html` tidak boleh
mengandung satu pun literal warna. Setiap warna datang dari token peran. Deriver
memindai berkas dan **gagal keras** bila menemukan `#`-hex, `rgb(`, `hsl(`,
`oklch(`, atau nama warna CSS di luar `var(--color-…)` dan `rgba(var(--rgb-…))`.

Peran dibatasi pada **37 peran yang sudah ada**; memakai peran yang tidak ada di
`COLOR-03/system.json → roles` menggagalkan deriver.

## Guard: aturan baru hanya boleh MENAMBAH

`derive-graph2.js` adalah salinan-dan-perluas dari `COLOR-04/derive-graph.js`.
Supaya "hanya menambah" menjadi fakta dan bukan janji:

> Menjalankan deriver COLOR-06 pada specimen COLOR-03 **wajib mereproduksi
> seluruh pasangan COLOR-04 secara persis** — label, jenis, dan warna per lengan.
> Deriver gagal keras bila satu pasangan lama hilang, berubah jenis, atau berubah
> warna.

Ambang dibaca dari `thresholds.json` lewat kunci bertitik (F169) dan diverifikasi
identik terhadap berkas COLOR-04 dan COLOR-03 saat dijalankan.

## Prediksi terpraregistrasi

Ditulis sebelum eksekusi. Dilaporkan apa adanya, benar atau meleset (F189).

| id | prediksi | kekuatan bukti bila benar |
|---|---|---|
| **S1** | `containment_flush` menambah ≥ 8 pasangan label unik pada specimen COLOR-03, dan **0** di antaranya mengikat | rendah — menguji bahwa aturan diagnostic tetap diagnostic |
| **S2** | `text_flow` menghasilkan 1–6 pasangan **mengikat** di kedua halaman digabung, dan **keempat lengan gagal** pada sekurangnya satu di antaranya | sedang — tidak ada berkas aturan yang pernah menyebut pasangan teks-lawan-teks |
| **S3** | `mark_set` menghasilkan **0** pasangan mengikat | rendah, tapi ia pengakuan: "pemisahan seri" yang diukur sejak COLOR-02 adalah keputusan engineering, bukan standar |
| **S4** | **pada halaman kedua, B gagal ≥ 2 lebih sedikit daripada A1** pada pasangan mengikat turunan | **kuat bila benar** — peringkat F244/F245 tidak lahir dari satu geometri |
| **S5** | untuk sekurangnya **dua** lengan, laju kegagalan mengikat pada halaman kedua berbeda ≥ 5 poin persentase dari halaman pertama | sedang — mengukur seberapa besar halaman menentukan hasil |
| **S6** | pada halaman kedua, sekurangnya satu peran punya himpunan layak **kosong** di sekurangnya satu lengan, dan `text-on-action` bukan satu-satunya peran seperti itu | sedang — tuntutan halaman, bukan tuntutan sistem |

**Klausul nol yang mengikat:**

- Bila **S4 meleset** — bila selisih B/A1 pada halaman kedua ≤ 1 atau terbalik —
  maka temuan F244/F245 "tata bahasa membeli generalisasi" **wajib dinyatakan
  bergantung pada halaman**, dan itu harus ditulis dengan kalimat itu juga.
- Bila **S2 meleset karena `text_flow` menghasilkan 0 pasangan mengikat**, maka
  titik buta G183 **tidak terbukti berupa tuntutan yang bisa diturunkan**, dan
  klaim "tiga titik buta layak jadi aturan" turun menjadi paling banyak dua.
- Bila S1 dan S3 benar dan S2 menghasilkan hanya sedikit pasangan mengikat, maka
  kesimpulan yang wajib ditulis adalah: **dari tiga titik buta, hanya satu yang
  merupakan tuntutan; dua sisanya adalah kelengkapan graph.**

## Resolusi yang dinyatakan di muka

Diwarisi COLOR-03/COLOR-04: **selisih ≤ 1 pasangan tidak dibaca sebagai
selisih.** Sensus, bukan sampel — tidak ada distribusi sampling, jadi CI sampling
tidak berlaku dan sengaja tidak dilaporkan. Lantai tangkapan diukur ulang di
kedua halaman (dua replikat byte per lengan). Lantai kuantisasi dilaporkan per
pasangan per lengan dari perturbasi ±1 byte pada kedua warna (27×27).

## Kriteria berhenti

1. Ambang tidak boleh disentuh setelah hasil terlihat.
2. **Aturan penurunan dikunci bersama `rule-spec.json`.** Tidak boleh ditambah,
   dibuang, atau disetel setelah hasil terlihat. Bila sebuah aturan salah
   menyala, itu **dilaporkan sebagai keterbatasan instrumen**, bukan ditambal.
3. Specimen COLOR-03 tidak boleh disunting. `specimen-2.html` dibekukan (sha
   dicatat) begitu eksekusi pertama menghasilkan angka; perubahan sesudah itu
   adalah **penyimpangan protokol** dan dilaporkan sebagai penyimpangan.
4. **Maksimum 10 iterasi perbaikan bug** pada deriver/penganalisis/specimen.
   Anggaran ini ditetapkan dari biaya yang benar-benar terukur di COLOR-04
   (7 iterasi untuk satu halaman) ditambah margin untuk halaman kedua — bukan
   diwarisi dari eksperimen berkas-terkunci seperti anggaran 5 yang COLOR-04
   langgar. Tiap iterasi dicatat beserta apakah ia terjadi sebelum atau sesudah
   angka hasil pertama terlihat.
5. Tidak ada lengan baru. Bila hasilnya menggoda untuk membuat satu, itu
   protokol berikutnya, dan holdout-nya wajib **halaman ketiga**.

## Artefak wajib

- `thresholds.json`, `rule-spec.json` — masukan, dikunci sebelum deriver;
- `specimen-2.html` — halaman kedua, nol literal warna;
- `derive-graph2.js` → `graph-p1.json`, `graph-p2.json`, `render/`;
- `analyze-graph2.py` → `graph2-receipt.json` (L1 harga aturan, L2 replikasi,
  L3 kelayakan);
- `results.md` — L1/L2/L3 terpisah, lantai derau berdampingan, status S1–S6.

## Kontaminasi yang dideklarasikan di muka

Graph halaman kedua akan dilaporkan **penuh**, karena transparansi menang. Akibat
langsungnya: lengan yang membaca graph turunan (lengan graph-aware; COLOR-05 sudah membangunnya, lihat catatan insiden) **tidak boleh**
memakai halaman kedua sebagai holdout-nya — penulisnya sudah melihat hasilnya. Ia
butuh **halaman ketiga**. Ditulis di sini, di muka, supaya tidak bisa
dirasionalkan belakangan.

## Yang eksperimen ini TIDAK lakukan

- Tidak membuat lengan baru, dan tidak mengubah satu pun palet yang ada.
- Tidak menjalankan `vet.js`: kedua specimen bukan artefak hero.
- Tidak mengklaim palet mana pun lebih indah, lebih expert, atau layak kirim.
- Tidak memakai hasilnya untuk memilih best-of-n (`ATURAN-HARNESS.md` §3.6).
- Tidak menguji manusia, tema gelap, viewport lain, atau brief lain.
- Tidak mengklaim graph turunan **lengkap**. Ia lengkap terhadap aturan yang
  dideklarasikan, dan aturan itu masih punya titik buta yang akan dilaporkan.
- Komposisi tetap **tanpa gerbang**; mata manusia satu-satunya saluran.
