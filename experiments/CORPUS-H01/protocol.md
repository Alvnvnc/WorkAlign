# CORPUS-H01 — memperbesar korpus referensi dari n=3

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — kriteria dikunci **sebelum** satu situs pun ditangkap
**Prasyarat baca:** F90 (pemotongan chrome), F97/F98 (basis `density`, pita H), F124 (sebaran dalam-H), F153, F164

---

## 1. Kenapa

Setiap ambang di proyek ini bertumpu pada **tiga** situs referensi, dan ketiganya
tidak sepakat pada satu nilai pun:

| | radius | jumlah spasi unik |
|---|---|---|
| alethia | `[3,4,5,8,16,53]` | 9–12 |
| pachama | `[8,10,29,80,800]` | |
| watershed | `[2,4,6]` | |

Akibatnya menumpuk di tiga tempat berbeda:

- **G6** memakai ambang **0,1191** yang adalah **minimum dari tiga angka**. Minimum
  dari n=3 adalah penaksir yang buruk untuk batas bawah populasi.
- **G5** membandingkan sebaran dalam-batch terhadap **dalam-H**, yang pada n=3
  hanya tiga pasangan. Sebaran dalam-H `edgeVis` 0,2252 **lebih besar daripada
  jarak model↔manusia mana pun** (F124) — sasarannya lebih lebar daripada
  selisih yang mau diukur.
- **F153** menyatakan eksplisit bahwa ambang sinyal dua-sisi pengganti G4 **belum
  boleh ditetapkan** karena bertumpu pada n=3 yang tidak saling sepakat.

Dan F164 baru saja menetapkan bahwa ayunan antar-batch pada sisi model sebesar
**0,0918**. Membandingkan angka itu terhadap sasaran yang resolusinya belum
diketahui adalah membandingkan dua ketidakpastian.

## 2. Apa yang percobaan ini HASILKAN, dan apa yang TIDAK

**Menghasilkan:** sebaran `density` referensi pada n sebesar mungkin, sebaran
dalam-H pada keenam saluran `visual-distance`, dan lantai tangkapan per situs.

**TIDAK menghasilkan: ambang gerbang baru.** Distribusinya dilaporkan utuh —
minimum, kuartil, median, maksimum — dan kandidat ambang (minimum · persentil 10
· kuartil 1) **dilaporkan berdampingan tanpa satu pun dipilih**. Memilih ambang
setelah melihat data adalah persis yang F119 dan F120 tunjukkan mahal. Pemilihan
ambang adalah keputusan terpisah, dengan kriterianya sendiri, di percobaan lain.

## 3. Kriteria pemasukan — dikunci sekarang

1. **Keluarga domain sama** dengan ketiga situs yang sudah ada: B2B iklim /
   karbon / MRV tanah / akuntansi karbon. Bukan "situs bagus" secara umum —
   perbandingannya hanya sah dalam sedomain (F64, F101).
2. Halaman pemasaran produksi di **akar domain**, terjangkau publik, tanpa login.
3. Ditangkap 1440×900, **hero-only** (pita chrome diukur lalu dibuang, F90),
   overlay persetujuan **disembunyikan lewat CSS, tidak pernah diklik**.
4. **Dua replikat per situs**, jeda di antaranya, untuk lantai tangkapan.

## 4. Kriteria pengeluaran — dikunci sekarang, seluruhnya MEKANIS

Sebuah situs hanya boleh dikeluarkan karena salah satu dari ini, dan alasannya
dilaporkan per situs:

- penangkapan gagal di peramban (blokir bot, batas waktu, kesalahan jaringan);
- halaman adalah pengalihan, halaman parkir, atau tidak punya hero;
- deteksi chrome tidak stabil antara dua replikat (pita berbeda ⇒ frame isi
  berbeda ⇒ tidak sebanding).

> **Tidak ada situs yang boleh dikeluarkan karena nilai terukurnya.** Situs yang
> `density`-nya rendah, tinggi, atau mengganggu kesimpulan tetap masuk. Lantai
> tangkapan yang besar **dilaporkan bersama angkanya**, tidak dipakai mengeluarkan.

Setiap kandidat yang dicoba dilaporkan, termasuk yang gagal.

## 5. Kandidat — daftar lengkap, dikunci sebelum penangkapan

Pra-saring keterjangkauan sudah dijalankan dengan `curl` (mekanis, bukan
berdasarkan isi). Hasilnya dicatat, dan yang membalas 403 **tetap dicoba** di
peramban karena 403 terhadap `curl` biasanya blokir user-agent.

**Sudah ada (n=3):** alethia.earth · pachama.com · watershed.com

**MRV tanah / pertanian** — paling dekat dengan brief Rimbun:
perennial.earth · regrow.ag · boomitra.com · agreena.com · varaha.earth

**Pasar / peringkat / registri karbon:**
sylvera.com · isometric.com · patch.io · cur8.earth

**Teknologi penghilangan karbon:**
charmindustrial.com · climeworks.com¹ · mombak.com¹

**Akuntansi karbon korporat:**
persefoni.com · sweep.net · greenly.earth · normative.io¹

**Kehutanan:** terraformation.com

¹ membalas 403 ke `curl`; tetap dicoba di peramban.
Gagal pra-saring dan **tidak** dicoba: plan-a.earth (000) · supercritical.eco
(000) · carbondirect.com (410 Gone).

Total dicoba: **20 situs** (3 lama + 17 baru).

## 6. Yang dilaporkan, ditetapkan sekarang

- **Distribusi `density`** seluruh korpus: per situs, lalu minimum · P10 · Q1 ·
  median · Q3 · maksimum. Dibaca berpasangan dengan `contrastPersistence`
  (kewajiban F100) — pita persistence referensi juga dilaporkan ulang pada n baru.
- **Sebaran dalam-H** keenam saluran `visual-distance`, dibandingkan langsung
  dengan angka n=3 yang terbit (`neural` 0,6747 · `ink` 0,6807 · `tone` 0,7814 ·
  `chroma` 0,9711 · `edge` 0,1709 · `edgeVis` 0,2252).
- **Pecahan per sub-keluarga** (MRV tanah · pasar karbon · teknologi ·
  akuntansi · kehutanan) — ditetapkan **sekarang**, bukan sesudah melihat data,
  karena sub-keluarga adalah confound yang masuk akal dan pelaporannya pasca-data
  akan lebih lemah.
- **Lantai tangkapan per situs**, dan mana yang beranimasi.
- **Setiap kandidat yang gagal, dengan sebabnya.**

## 7. Batas yang sudah diketahui sekarang

- Situs dipilih oleh saya dari pengetahuan domain, bukan dari daftar berperingkat
  yang independen. Itu bias seleksi yang **tidak bisa** dihilangkan hanya dengan
  menaikkan n, dan tetap berlaku pada korpus lama: ketiga situs asli juga dipilih
  begitu. Yang berubah hanya ukuran sampelnya.
- "Expert" di sini berarti **situs produksi di domain yang sama**, bukan penilaian
  mutu oleh siapa pun. Proyek ini tidak punya juri manusia.
- Hero-only berarti kesimpulan hanya berlaku untuk viewport pertama.
- Tangkapan adalah potret satu waktu; situs berubah.
