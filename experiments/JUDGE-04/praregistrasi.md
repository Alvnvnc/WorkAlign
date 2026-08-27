# JUDGE-04 — praregistrasi sortir palet buta

Ditulis **sebelum** satu vonis pun masuk (10 Agustus 2026). Lengan taste dari
COLOR-01: dua belas palet sudah terbukti constraint-valid (`results.md`,
`receipt.json`) dan **belum terbukti enak dilihat**. Percobaan ini hanya
mengukur penilaian mata Alvn; ia tidak memberi gerbang hak memilih apa pun.

## 1. Populasi dan versi token

- Populasi: **12 palet** registry `experiments/COLOR-01/themes.json`,
  4 tema × 3 varian. Tanpa penyaringan awal — dua belas semuanya masuk.
- Registry dikunci pada sha256
  `b17ce88016a10a23631e56475b7c3e8fc8bc14d289951b8863e609d31fa5f206`,
  `algorithm_version` = **`color-01-theme-search-v3-guard`**, generator sha256
  `a68bccf6…`, guard protocol sha256 `a62f91a6…`.
- **Riwayat versi, dinyatakan bukan disembunyikan:** rancangan JUDGE-04 disusun
  saat `themes.json` masih `color-01-theme-search-v2`. Run guard band v3
  (`guard-protocol.md`) selesai menulis registry baru **di tengah** penyiapan
  ini, sebelum satu stimulus pun dirender. Yang dirender dan akan divonis
  adalah **registry v3-guard di atas** — bukan campuran. Semua kartu berasal
  dari satu sha registry yang sama; `render-receipt.json` dan `kunci-buta.json`
  mencatat sha itu.
- Konsekuensi ke depan: bila registry berubah lagi, `render-buta.js` wajib
  dijalankan ulang dan sortir diulang. Vonis **dilarang dipindahkan** ke token
  baru, dan hasil dari sha registry berbeda dilarang digabung.
- Catatan sisi: `experiments/COLOR-01/render-themes/` masih berisi render v2
  yang basi terhadap registry ini. JUDGE-04 tidak memakainya — stimulus dirender
  sendiri dari `stimulus.html`.

## 2. Stimulus

- Satu berkas `stimulus.html`, identik untuk dua belas palet. Ia menerima enam
  hex lewat query (`?g=&s=&i=&m=&a=&p=`) dan tidak mengenal nama tema, id
  varian, maupun berkas registry. Hex ditolak bila tidak cocok
  `^[0-9a-f]{6}$` — halaman galat, bukan diam-diam salah warna.
- Yang dihapus dari `preview.html` COLOR-01 karena membocorkan identitas atau
  memberi jangkar angka: stempel `constraint-valid`, baris nama tema/varian,
  tombol tema, teks hex pada swatch, dan strip metrik validasi.
- Yang dipertahankan agar keenam peran benar-benar terlihat bekerja: bidang
  ground/surface, teks ink dan muted ukuran normal, tiga tombol
  (accent/support/plain), dan bagan dua seri dengan cue solid/dashed.
- Konsekuensi yang dideklarasikan: yang dinilai adalah **palet pada spesimen
  ini**, bukan palet secara umum. Tata letak dan tipografi spesimen adalah
  konstanta yang dibagi dua belas kartu — ia tidak bisa menjelaskan selisih
  antar kartu, tetapi bisa membatasi ketinggian seluruh laci sekaligus.
- Dua viewport dirender: 1440×900 dan 390×844. Desktop adalah tampilan default
  sortir; mobile adalah sakelar opsional dan **bukan** ukuran terpisah.

## 3. Tugas Alvn

Tiga laci, satu duduk, vonis naluri 20–40 detik per kartu, tanpa diskusi di
tengah sortir:

- **KUAT** — palet ini boleh dipakai apa adanya;
- **LEMAH** — ada yang bisa diselamatkan, belum layak pakai;
- **BUANG** — keluarkan dari registry.

Laci boleh timpang — itu juga data. Kartu boleh dibuka ukuran penuh.

## 4. Blinding dan undian

- Benih: `JUDGE-04-sortir-palet-buta-20260810`.
- Urutan tampil: urut `sha256(id_palet + benih)`. Kode `P01`…`P16` mengikuti
  urutan tampil, bukan urutan tema, varian, atau mutu apa pun.
- **Kartu ulangan:** empat palet — dipilih urut `sha256(id + benih + "-ulang")`
  — muncul dua kali, sehingga daftar berisi 16 kartu. Sisipan diletakkan
  `d = 5 + hash%5` slot **setelah** kemunculan pertama; bila posisi itu melewati
  ujung daftar, `d` slot **sebelum**-nya; bila keduanya tidak muat, ujung daftar
  yang memberi jarak terbesar. Jarak akhir tiap pasangan dicatat di
  `kunci-buta.json` dan **wajib ≥ 5** — run render gagal bila tidak.
  Yang disembunyikan adalah **palet mana** yang diulang, bukan keberadaan
  ulangan itu sendiri: `README.md` dan berkas ini menyebutnya, dan Alvn memang
  membaca repo ini. Konsekuensinya dicatat sekarang, bukan setelah melihat
  angka — penilai yang tahu ada ulangan bisa berusaha konsisten, sehingga
  kesepakatan `k/4` adalah **batas atas** konsistensi, bukan estimasi netral.
- Nama berkas gambar memakai kode buta; jalur registry tidak muncul di HTML
  maupun nama berkas.
- **Kanal bocor sisa, dinyatakan:** dua kartu dari palet yang sama adalah PNG
  ber-byte identik, dan `render-receipt.json` menyimpan sha256 per gambar —
  keduanya membocorkan **pasangan mana yang ulangan** (bukan palet apa) kepada
  siapa pun yang membandingkan checksum. Blinding bergantung pada Alvn tidak
  melakukan itu sebelum sortir selesai. Tidak ada mitigasi lain yang dipakai:
  mengubah salah satu salinan akan merusak sifat "stimulus identik", dan
  membuang sha dari kuitansi akan merusak provenans render.
- `kunci-buta.json` **tidak dibuka** sebelum 16/16 vonis tersimpan. Analisis
  dijalankan `analyze-taste.py`, bukan mata.

## 5. Ukuran, dikunci sebelum data

- **Primer (kategorikal):** isi laci per palet. Dilaporkan sebagai tiga
  himpunan, bukan satu skor. Tidak ada bobot, tidak ada rata-rata laci, tidak
  ada penggabungan tiga laci menjadi satu angka (larangan gaya F43).
- **Lantai derau instrumen:** kesepakatan diri-sendiri pada empat pasangan
  ulangan, `k/4`. Dilaporkan bersama **kesepakatan kebetulan** yang dihitung
  dari marginal laci Alvn sendiri (`Σ p_i²` atas 16 vonis), bukan dari 1/3
  teoretis.
- **Palet ulangan yang dua salinannya berbeda laci** dicatat sebagai
  `TIDAK STABIL` dan dilaporkan terpisah. Ia **tidak** dirata-rata, tidak
  dipilih salah satunya, dan tidak dihitung sebagai anggota laci mana pun.
- **Sekunder (deskriptif):** peringkat tiga besar dari isi laci KUAT, diambil
  pada pass 2 setelah pass 1 terkunci. Berstatus urutan preferensi, bukan
  ukuran mutu, dan tidak dipakai memutuskan apa pun sendirian.
- **Deskriptif:** sebaran laci per tema. Empat tema × 3 varian terlalu kecil
  untuk uji tema; angkanya dicatat sebagai pengamatan, bukan klaim.

## 6. Sel tafsir, dikunci sebelum data

| hasil ulangan | tafsir |
|---|---|
| 4/4 sepakat | instrumen konsisten dalam-sesi; isi laci per palet boleh dilaporkan |
| 3/4 sepakat | zona abu; setiap klaim per-palet wajib membawa angka ulangan dan kesepakatan kebetulan di kalimat yang sama |
| ≤ 2/4 sepakat | konsistensi dalam-sesi tidak terpisah dari kebetulan pada daya ini; **klaim per-palet dilarang**, hanya himpunan KUAT yang boleh diteruskan sebagai hipotesis |

| sebaran laci | tafsir |
|---|---|
| ≥ 2 laci terisi | mata Alvn memisahkan palet-palet ini |
| 12 palet satu laci | tidak ada diskriminasi terdeteksi **pada spesimen ini**; bukan bukti bahwa dua belas palet setara, dan bukan izin memakai skor generator sebagai gantinya |

## 7. Larangan yang berlaku pada percobaan ini

1. Skor generator apa pun — rasio kontras, ΔOK CVD, jarak seed, urutan
   registry — **dilarang** dipakai untuk memilih, mengurutkan, menyaring, atau
   menyugesti isi laci. Gerbang bukan pemilih (`ATURAN-HARNESS.md` §4).
2. `kunci-buta.json` tidak dibuka sebelum sortir selesai.
3. Tidak ada berkas gerbang, ambang, atau instrumen COLOR-01 yang disunting
   oleh percobaan ini. `preview.html`, `check-preview.js`, `themes.json`,
   `palette.css`, dan `palette-themes.js` hanya dibaca.
4. `stimulus.html` dan `sortir.html` adalah **instrumen**, bukan artefak hero;
   keduanya tidak masuk korpus dan tidak melewati `vet.js` (§1 aturan harness
   berlaku untuk artefak hero).
5. Bila sortir diulang setelah melihat kunci, run itu adalah percobaan baru
   dengan nomor sendiri — bukan koreksi run ini.

## 8. Yang TIDAK diklaim percobaan ini

- Bukan bukti bahwa palet KUAT lebih disukai pengguna, klien, atau pasar —
  satu penilai, satu duduk, satu spesimen.
- Bukan pengganti uji CVD dengan manusia.
- Bukan izin mempromosikan density atau gerbang G6 menjadi pemilih estetika;
  slot pemilih tetap manusia.
- Tidak berbicara tentang palet di luar registry pada sha256 `b17ce880…`,
  termasuk token v2 yang sudah digantikan maupun registry mana pun sesudahnya.
