# BENTUK-01 — hasil eksplorasi

**Status: eksplorasi terbuka, bukan eksperimen.** Tanpa kebutaan, tanpa
praregistrasi sel tafsir, tanpa vonis manusia, dan **tanpa temuan mutu**.
Jurnal: `halusinasi/90.md`. Board terbuka: `board.html`.

Dibuka setelah Alvn menegur bahwa 13 halaman sebelumnya selalu kotak dengan satu
house UI, dan setelah F254 menunjukkan lantai derau peringkat maksimum pada
kontras kecil — sehingga hanya kontras besar yang layak dibawa ke uji buta.

## Komitmen larangan, ditulis sebelum membangun lalu diperiksa mesin

Ditulis di `halusinasi/90.md` sebelum satu baris ada. Hasil pemeriksaan sesudahnya:

| komitmen | hasil |
|---|---|
| nol kelas `.sheet` `.band` `.friction` `.act` | terpenuhi di kelima |
| nol pasangan Georgia + `system-ui` | terpenuhi di kelima |
| nol blok tiga kolom h3+p | terpenuhi; nol `<h3>` di kelima |
| lima tumpukan font berbeda | terpenuhi |
| geometri diturunkan dari materi, alasan ditulis di berkasnya | terpenuhi; tiap berkas membuka dengan komentar alasannya |

Dua `border-radius` yang tersisa adalah bentuk organik lubang rayap
`60% 40% 55% 45%`, kebalikan dari kartu membulat.

## Geometri terukur — DESKRIPTIF, dilarang memilih

Diukur `geometri.js` pada 1440×900. Baseline adalah `EXPERT-PAIR-02/runs/B3-K`,
yaitu halaman house-UI lama **pada materi lontar yang sama persis**, sehingga
yang berbeda hanya idiomnya.

| halaman | terpaint % | kotak berbingkai | penuh-lebar | tembus tepi | rotasi | rentang tipe | asimetri px |
|---|---:|---:|---:|---:|---:|---:|---:|
| B3-K (house UI lama) | 47,8 | 1 | 0 | 0 | 0 | 3,81 | 200 |
| I1 bilah | 70,0 | 0 | 7 | 0 | 0 | 4,83 | 216 |
| I2 keropak | 51,9 | 0 | 0 | 43 | 0 | 2,96 | 429 |
| I3 lembar tunggal | 13,3 | 0 | 1 | 1 | 1 | 7,05 | 304 |
| I4 kartu ukur | 31,2 | 0 | 0 | 0 | 0 | 1,81 | 1 |
| I5 katalog | 6,4 | 0 | 0 | 0 | 0 | 4,18 | 155 |

Yang angka ini nyatakan, dan hanya ini: kelima idiom **benar-benar berbeda satu
sama lain dan dari house UI lama** pada properti yang dapat diperiksa mesin —
bukan lima varian satu tema. Ragamnya nyata, bukan diklaim.

Yang angka ini **tidak** nyatakan: bahwa satu idiom lebih baik. Tidak ada satu
pun kolom di atas yang pernah terbukti melacak penilaian manusia, dan proyek ini
sudah membayar mahal untuk pelajaran itu (F218, F220, F255).

### Tiga cacat alat yang tertangkap saat mengukur

Ketiganya ditemukan sebelum angka dilaporkan, dan dua di antaranya berbias arah:

1. **Full-bleed tidak terhitung.** Versi pertama hanya menghitung elemen yang
   melewati tepi, sehingga I1 — yang seluruh pitanya `100vw` — tercatat "tembus
   tepi 0". Kolom `penuh-lebar` ditambahkan.
2. **Gradien tidak terbaca sebagai bidang.** Pemeriksaan hanya melihat
   `background-color`, sehingga bilah I3 yang diisi `linear-gradient` tercatat
   terpaint **0,5 %** padahal ia memenuhi lebar layar. Arah biasnya buruk: alat
   itu menghukum justru halaman yang bidangnya lebih digarap. Diperbaiki menjadi
   13,3 %.
3. **Bounding box melebihkan elemen berotasi.** `bidang tunggal %` memakai kotak
   sejajar-sumbu, sehingga bilah miring I3 terbaca 33,7 % padahal terpaint
   sesungguhnya 13,3 %. Tidak diperbaiki karena melekat pada
   `getBoundingClientRect`; kolom itu **tidak** dilaporkan di tabel di atas dan
   angka kisi yang dipakai.

## Gerbang

Empat dari lima lolos `vet.js` kode 0: titik kerja 0,0703 · 0,1916 · 0,0842 ·
0,0816 terhadap 0,0600 dari `TASTE-01/gate-g6-v3.json`. Delta replikat 0,00000
pada kelimanya terhadap 0,04523 dari `REF-01/replicate-guard.json`.

**I3 gagal titik kerja 0,0535 vs 0,0600** sambil lolos kedua aturan yang punya
celah terukur (kelayakan 0,0535 > 0,00859; penjaga derau 0,6285 > 0,1887).
Halaman itu **sengaja tidak ditambal**, dan alasannya menjadi F255: ketiga
exemplar pilihan Alvn sendiri juga gagal titik kerja pada kepadatan halaman
penuh — Instrument 0,05316 dan 0,05041, Pentagram 0,05565, Koto 0,01079 — jadi
menambah isi supaya I3 lolos berarti memasang desain pada ambang yang menolak
referensinya sendiri. Keputusan tidak beriterasi dinyatakan sebagai pilihan,
bukan disamarkan sebagai kepatuhan kontrak loop ATURAN-HARNESS §2.

## Yang ronde ini butuhkan berikutnya

Arah dari Alvn: idiom mana yang terasa benar, mana yang meleset, dan apakah ada
yang layak jadi kandidat. Sesudah itu baru uji buta dirancang — dan menurut F254
uji itu **wajib membawa kartu ulangan** supaya lantai deraunya ikut terukur.
