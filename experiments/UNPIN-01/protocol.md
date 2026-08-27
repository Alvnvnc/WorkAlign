# UNPIN-01 — apakah yang meremas keragaman itu MEMAKU nilai, atau BERBICARA tentang kanalnya?

**Tanggal:** 7 Agustus 2026 · **Status:** PRAREGISTRASI — ditulis dan dikunci **sebelum** satu artefak pun dibuat
**Prasyarat baca:** F154, F155 (`G5-RETRO/results.md`), F99 → F110 (pembatasan vs tuntutan), F118 (bentuk mengalahkan isi), `LOOP-PROTOCOL.md` §G5 §G6

---

## 1. Pertanyaan

F154 menemukan pola yang tajam: **satu-satunya saluran rupa yang keragamannya
runtuh adalah satu-satunya saluran yang berkas aturan tetapkan nilainya.**

| saluran | disebut berkas aturan? | tanpa aturan (N) → beraturan (RD/RE/RF) |
|---|---|---|
| `chroma` (palet terlihat) | **ya, nilai eksplisit** | **0,8858 → 0,2541–0,2911** |
| `ink` (sebaran terang spasial) | tidak | 0,0258 → 0,0718–0,2158 |
| `tone` (distribusi terang) | tidak | 0,0811 → 0,2110–0,3801 |

Tapi itu **korelasional**, dan celanya jelas: N berbeda dari RD/RE/RF dalam
segala hal, bukan hanya soal warna. Kenaikan `ink`/`tone` bisa datang dari blok
`detail` dan `composition` yang menuntut isi lebih kaya — bukan dari kebisuan
aturan soal warna.

Kalau polanya **kausal**, jalan menuju lulus G5 bukan menambah aturan melainkan
**melepaskan kanal yang selama ini dipaku** — kesimpulan yang terlalu besar untuk
diambil dari korelasi. Karena itu percobaan ini.

Pertanyaan operasionalnya satu, dan ia memisahkan dua hal yang selama ini
tercampur: **yang meremas itu MEMAKU nilainya, atau BERBICARA tentang kanalnya
sama sekali?**

## 2. Tiga kondisi, satu variabel

| kondisi | blok `colour` | berkas | status |
|---|---|---|---|
| **RF** (kontrol) | nilai dipaku: ground/ink/muted/accent eksplisit | `DETAIL-04/design-rules-agent-v3.json` | **sudah ada, sudah terukur G5 + G6** |
| **A — BISU** | blok `colour` dihapus seluruhnya | `design-rules-arm-A-bisu.json` | n=5, baru |
| **B — TUNTUTAN** | kanal sama, nilai dihapus, **batasan RF dipertahankan persis** | `design-rules-arm-B-tuntutan.json` | n=5, baru |

Batasan yang dipertahankan di B — ground bukan putih/hitam murni, ink gelap
tak-jenuh, tepat satu aksen, `maxAreaShare` 0,12 — adalah batasan yang **nilai RF
sudah penuhi secara diam-diam**. Yang dihapus hanya nilai literalnya.

**Variabel tunggal diverifikasi secara mekanis, bukan diklaim.** Perbandingan
berkas terhadap v3 mengembalikan tepat dua kunci yang berbeda pada kedua arm:
`colour` dan `unverifiableFromRender`. Yang kedua wajib ikut berubah karena satu
barisnya berbunyi *"alasan semantik aksen laterit"* — menunjuk nilai yang sudah
tidak ada. Membiarkannya akan jadi **rujukan menggantung**, kelas cacat F112/F119,
bukan variabel kedua. Di A baris itu dihapus; di B ia digeneralkan.

Kondisi RF **tidak dijalankan ulang**. Ia dipakai apa adanya sebagai kontrol yang
sudah dibayar. Konsekuensinya dicatat sebagai batas di §7.

## 3. Ukuran utama, dan tiga titik acuannya

**Sebaran `chroma` dalam-batch** (`tools/visual-distance.js`, hero-only, median
antar pasangan, n=5 → 10 pasangan).

| titik acuan | nilai | artinya |
|---|---|---|
| lantai tangkapan `chroma` | **0,00425** | apa pun di bawah ini bukan selisih |
| **RF** (nilai dipaku) | **0,2911** | keadaan sekarang |
| **N** (tanpa aturan sama sekali) | **0,8858** | batas atas yang model capai sendiri |
| **H** (tiga situs expert) | 0,9711 | pita sasaran G5 |

## 4. PREDIKSI — dikunci sekarang, sebelum ada artefak

Empat kemungkinan hasil, dan **apa arti masing-masing sudah ditetapkan di sini**
supaya tidak ada tafsir yang dipilih setelah melihat angkanya.

| hasil | tafsir |
|---|---|
| **A ≈ B, keduanya ≫ RF** | yang meremas adalah **memaku nilainya**. Bentuk tuntutan cukup untuk membebaskan kanal; aturan boleh tetap bicara asalkan tidak menyerahkan angka. Ini hasil yang paling berguna: program berkas aturan berlanjut, bentuknya yang berubah |
| **A ≫ B ≈ RF** | yang meremas adalah **berbicara tentang kanalnya sama sekali**. Tuntutan tidak menolong; satu-satunya cara membebaskan kanal adalah diam. Konsekuensinya keras: tiap kanal yang ingin beragam harus dikeluarkan dari berkas aturan |
| **A ≈ B ≈ RF** | **F154 korelasional saja.** Kenaikan `ink`/`tone` datang dari blok lain (`detail`, `composition`), bukan dari kebisuan soal warna. Hipotesisnya gugur, dan klausul `chroma` di §G5 protokol harus ditulis ulang |
| **A atau B < RF** | melepas kanal justru **menyeragamkan** — model punya selera warna sendiri yang lebih sempit daripada aturan kami (pola F58: hijau-nyaris-hitam + lime pada tiga agent independen). Ini hasil yang paling mengganggu dan paling penting |

Ambang "≈" dan "≫" **tidak dipatok angka**, dan itu disengaja: selisih apa pun di
atas lantai tangkapan (0,00425) adalah selisih nyata, dan besarnya dilaporkan
sebagai **pecahan dari jarak RF→N (0,2911 → 0,8858)**, bukan diadili terhadap
ambang karangan. Memilih ambang setelah melihat data adalah persis yang F119 dan
F120 tunjukkan mahal.

Prediksi pribadi saya, dicatat supaya bisa salah di depan umum: **A ≈ B ≫ RF.**

## 5. Ukuran sekunder — wajib, di batch yang sama

Protokol §G5×G6 mewajibkannya, dan F155 baru saja menunjukkan satu perubahan bisa
membayar dua gerbang sekaligus.

- **G6 kepadatan** (`detail-density.js`) + penjaga `contrastPersistence` dibaca
  **berpasangan**. Acuan: RF median 0,0833; ambang G6 0,1191.
- **G5 saluran lain**: `ink`, `tone`, `neural`, `edge`, `edgeVis` — untuk melihat
  apakah membebaskan warna menggeser saluran yang tidak disentuh.
- **Lantai cacat**: `render-defects.js` + `text-legibility.js`. Melepas warna bisa
  menghasilkan halaman tak terbaca; itu harus terukur, bukan tertebak.
- **Komposisi dinyatakan TANPA GERBANG**, dinilai mata, dan itu ditulis di hasil —
  kewajiban protokol, bukan basa-basi.

## 6. Aturan main eksekusi

- Prompt agent **verbatim** dari `DETAIL-04/agent-prompt.md`: kepala (brief) dan
  ekor (syarat harness + blok LARANGAN) disalin apa adanya; **hanya JSON aturan
  yang berbeda**. Disimpan di `agent-prompt-A.md` dan `agent-prompt-B.md`.
- Setiap eksekusi dibungkus **penjaga berkas** (`tools/fs-guard.js`) dengan
  `--scope UNPIN-01/runs` — sesi paralel sedang berjalan, dan tanpa scope penjaga
  akan menuduh agent atas perubahan tetangga.

> **PENYIMPANGAN dari `AGENT-HARNESS.md`, dicatat sesuai kewajibannya.** Prompt
> tidak dikirim inline melainkan ditaruh di satu berkas di direktori scratchpad
> **di luar repositori**, dan agent diberi satu kalimat: baca berkas itu, ikuti
> isinya persis, jangan baca berkas lain mana pun di repositori. Isi promptnya
> tetap **verbatim** — kepala dan ekor disalin apa adanya dari
> `DETAIL-04/agent-prompt.md`, dan salinan lengkap tiap arm disimpan di
> `agent-prompt-A.md` / `agent-prompt-B.md`.
>
> Alasan: sepuluh eksekusi × ~13 KB prompt. Konsekuensi yang harus diawasi:
> agent kini melakukan **satu operasi baca** sebelum bekerja, yang tidak
> dilakukan batch RD/RE/RF. Berkasnya di luar repo sehingga larangan
> baca-repo tetap utuh, tetapi bila penjaga berkas menemukan pola akses yang
> aneh, penyimpangan ini kandidat pertama penyebabnya.
- Sepuluh agent dijalankan **independen**, tanpa melihat keluaran satu sama lain.
- Setiap angka di hasil tertaut berkas + kunci JSON. Nomor temuan diambil dari
  registri saat menulis.

## 7. Batas yang sudah diketahui sekarang

- **RF tidak dijalankan ulang.** Kontrolnya lintas-sesi, bukan berpasangan dalam
  satu batch. Bila A dan B keduanya berbeda jauh dari RF, penjelasan "variasi
  antar-batch" tidak dapat disingkirkan sepenuhnya — kecuali A dan B sendiri
  berbeda satu sama lain, yang justru pertanyaan utamanya dan **terkontrol penuh**
  karena keduanya dijalankan berdampingan.
- n=5 per arm; 10 pasangan per arm.
- Satu brief (Rimbun), satu model. `chroma` jenuh pada halaman tanpa aturan warna
  (N sudah 0,8858 dari pita 0,9711) — ruang geraknya ke atas terbatas.
- Percobaan ini **menghapus aturan untuk menaikkan gerbang**, yang pertama kali
  di proyek ini. Kalau berhasil, arah program berkas aturan berubah dari
  "spesifikasikan lebih banyak" jadi "spesifikasikan lebih sedikit, tuntut lebih
  banyak" — dan itu klaim yang harus dibuktikan pada lebih dari satu kanal
  sebelum digeneralkan.
