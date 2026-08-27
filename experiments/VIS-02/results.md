# VIS-02 — RD dan RE diadu pada sumbu F88, dan basis salurannya diuji

Korpus VIS-01 hero-only + dua grup baru (RD dari DETAIL-02, RE dari DETAIL-03).
Sampel lain tidak berubah, jadi angka VIS-01 tetap sebanding.

Lantai ekstraksi **nol persis di enam saluran**; lantai tangkapan maks 0,02213
(alethia, satu-satunya situs beranimasi).

## 1. Kenapa saluran keenam ditambahkan

F88 menyimpulkan bahwa seluruh artefak model adalah satu klaster pada kepadatan
detail dan tak satu versi aturan pun menggesernya ke arah manusia. Saluran yang
dipakai, `edge`, adalah **rerata magnitudo Sobel atas luminansi linear**.

DETAIL-01 (F97) kemudian membuktikan basis itu cacat: R5 mendapat skor tertinggi
di seluruh korpus sambil menjadi halaman paling kosong, karena tekstur berkontras
**di bawah ambang lihat** dihitung penuh.

Jadi F88 diukur dengan basis yang belakangan terbukti dapat dipuaskan oleh
sesuatu yang tak terlihat. `edgeVis` ditambahkan **berdampingan, bukan
menggantikan**: pangsa piksel per sel yang gradien **L\*** -nya melewati ambang 16
(≈ ΔL\* 4), sama dengan `detail-density.js` v2.

## 2. Basis saluran membalik arah kesimpulan

`measure/visual-distance.json`

| pasangan | `edge` (linear) | `edgeVis` (perseptual) |
|---|---|---|
| N × H | 0,13574 | 0,13638 |
| R × H | 0,16087 | 0,14445 |
| S × H | 0,14488 | 0,13369 |
| RC × H | 0,15594 | 0,13575 |
| **RD × H** | **0,16610** — terjauh | **0,12915** — **terdekat** |
| **RE × H** | **0,15945** | **0,13186** |
| dalam-H | 0,17087 | 0,22521 |

Pada basis linear, RD adalah kondisi yang **paling jauh** dari manusia. Pada basis
perseptual, RD adalah yang **paling dekat**. Sama datanya, sama korpusnya, beda
basisnya.

Arah yang mana yang dipercaya sudah diputuskan lebih dulu oleh bukti lain: basis
linear dapat dipuaskan tekstur tak terlihat (F97, dibuktikan pada R5), basis
perseptual tidak. **Bacaan perseptual yang berlaku; angka `edge` di F88 harus
dibaca sebagai diukur pada basis yang belakangan terbukti cacat.**

## 3. Struktur kesimpulan F88 tetap berdiri

Yang berubah arah efek RD/RE, bukan bentuk klasternya.

`edgeVis`, dalam-grup vs antar-grup:

| dalam | | antar | |
|---|---|---|---|
| N | 0,0512 | R × N | 0,0548 |
| R | 0,0326 | S × N | 0,0555 |
| S | 0,0496 | RC × N | 0,0502 |
| RC | 0,0346 | X × N | 0,0469 |
| X | 0,0295 | **RD × N** | **0,0708** |
| **RD** | 0,0635 | **RE × N** | **0,0698** |
| **RE** | 0,0671 | RE × RD | 0,0622 |
| **H** | **0,2252** | model × H | **0,1292 – 0,1445** |

- **Seluruh kondisi model tetap satu klaster.** Jarak antar-kondisi 0,047–0,071
  tumpang tindih dengan sebaran dalam-kondisi 0,030–0,067.
- **Situs manusia tetap klaster lain**, dan sebaran dalam-H (0,2252) lebih besar
  daripada jarak model ke manusia mana pun — manusia lebih berbeda satu sama lain
  daripada beda model dari manusia.
- **Jarak ke manusia praktis tak bergerak lintas enam versi aturan**: 0,1292
  sampai 0,1445, rentang 0,015 pada saluran yang sebaran dalam-H-nya 0,225.

## 4. Yang bisa dan tidak bisa diklaim untuk blok `detail`

Dapat diklaim: **RD dan RE bergerak paling jauh dari gaya rumah tanpa-aturan.**
RD × N 0,0708 dan RE × N 0,0698 adalah dua jarak-ke-N terbesar dari seluruh
kondisi (lainnya 0,047–0,056), dan keduanya di atas sebaran dalam-N (0,0512).
Tak satu pun kondisi aturan sebelumnya melakukan itu.

**Tidak** dapat diklaim: bahwa mereka lebih dekat ke manusia. RD × H 0,1292 vs
S × H 0,1337 berselisih 0,0045 pada saluran yang sebaran dalam-kondisinya
0,03–0,07. Itu jauh di bawah resolusi.

Jadi: blok `detail` **memindahkan halaman dari tempatnya semula** — hal yang F80
sebut hanya bisa dibeli pada sumbu tempat referensi dan model berbeda, dan
kepadatan detail terbukti sumbu itu. Bahwa perpindahannya **menuju** referensi
belum terukur.

## 5. Batas

1. `edgeVis` memakai ambang 16 yang dipilih pasca-data di DETAIL-01. Ia diwarisi
   ke sini apa adanya, tidak disetel ulang terhadap korpus ini.
2. n=3 referensi; sebaran dalam-H 0,2252 sangat lebar, jadi setiap jarak
   model↔H punya ketidakpastian besar.
3. `edge` linear **tidak dihapus**. Ia tetap dilaporkan supaya angka F88 dapat
   ditelusuri, dan supaya klaim di §2 dapat diperiksa ulang.
