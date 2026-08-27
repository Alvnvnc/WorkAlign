# JUDGE-01 — praregistrasi

Ditulis **sebelum** urutan Alvn diterima. Kunci butanya (`kunci-buta.json`)
ditulis sebelum halamannya dibangun; berkas ini ditulis sesudah halaman terbit
tapi sebelum satu pun penilaian manusia masuk.

Alat pembandingnya (`bandingkan-peringkat.py`) lulus uji mandiri sebelum dipakai:
`--uji-mandiri`, empat belas periksa, semuanya lulus.

---

## 1. Yang diukur, dari mana

Ketujuh artefak **diukur ulang dalam satu lintasan tunggal** lewat
`samples-tujuh.json`, bukan dijahit dari empat percobaan yang diukur pada hari
berbeda. Lantai ekstraksi keduanya **nol persis**.

| artefak | lengan | density | persistence | coverage | gini | split |
|---|---|---|---|---|---|---|
| CW2 | CW | 0,13891 | 0,8015 | 1,0000 | 0,2486 | 0,0290 |
| HN4 | HN | 0,12295 | 0,9131 | 0,6771 | 0,4696 | 0,1419 |
| BR5 | BR | 0,12262 | 0,8807 | 0,9792 | 0,3217 | 0,1031 |
| BT3 | BT | 0,10601 | 0,8480 | 0,6667 | 0,4719 | 0,0501 |
| FR1 | FR | 0,10540 | 0,8177 | 0,7813 | 0,4514 | 0,1310 |
| FT5 | FT | 0,09446 | 0,9712 | 0,6667 | 0,4749 | 0,1615 |
| CC2 | CC | 0,07748 | 0,7789 | 0,7083 | 0,5139 | 0,0818 |

Sumber: `measure/density-tujuh.json`, `measure/shape-tujuh.json`.
Angka density-nya **identik** dengan yang dilaporkan tiap percobaan aslinya —
jadi tidak ada pergeseran versi alat antar-percobaan, dan itu sendiri sebuah
pemeriksaan yang lulus.

## 2. Saluran yang dikunci, dengan arahnya

| saluran | status | arah ramalan | alasan arahnya |
|---|---|---|---|
| **density** | **primer** | + | seluruh gerbang G6 dibangun di atas anggapan ini |
| persistence | sekunder | + | detail yang selamat dari kabur = struktur, bukan derau |
| coverage | sekunder | + | detail tersebar, bukan menumpuk di satu sudut |
| gini | sekunder | − | gini tinggi = detail ditimbun di sedikit sel = satu petak ramai + ruang mati |
| split | sekunder | dua-sisi | terpusat lawan terbelah itu pilihan gaya, bukan klaim mutu |

Satu primer. Empat sekunder. Temuan pada yang sekunder = **kandidat replikasi**,
bukan temuan — LOOP-PROTOCOL §5a butir 6.

## 3. MDE — dihitung sebelum data, bukan sesudah

Nul-nya **dicacah penuh**: seluruh 5040 permutasi, tanpa hampiran. Pada n
sekecil ini hampiran apa pun meleset ke arah optimistis (pelajaran VAR-01).

| n spesimen | \|ρ\| kritis | sumber | galat hampiran-t |
|---|---|---|---|
| 5 | **1,0000** | persis | −0,1217 |
| 6 | 0,8286 | persis | −0,0172 |
| **7** | **0,7857** | **persis** | −0,0312 |
| 8 | 0,7143 | persis | −0,0075 |
| 12 | 0,5760 | hampiran-t | |
| 20 | 0,4438 | hampiran-t | |
| 30 | 0,3609 | hampiran-t | |

Galatnya selalu **negatif**: hampiran-t menaksir ambang terlalu rendah, artinya
ia membuat rancangan terlihat lebih bertenaga daripada kenyataannya. Baris n≥10
karena itu adalah **batas bawah**, bukan nilai persis.

Baris n=5 layak dibaca dua kali: pada lima spesimen, **hanya kecocokan peringkat
sempurna** yang bisa dibedakan dari acak. Itu keterangan telak tentang seluruh
batch n=5 yang sudah dijalankan proyek ini.

## 4. Konsekuensinya, dinyatakan di muka

**Pada n=7, JUDGE-01 tidak bisa menjawab pertanyaan utamanya.** Untuk lulus
ambang, urutan Alvn harus nyaris identik dengan urutan sebuah instrumen. Apa pun
selain itu akan keluar sebagai "tak terbedakan dari acak", dan itu sudah
dipastikan oleh rancangannya — bukan oleh datanya.

Maka JUDGE-01 dinyatakan **eksploratif, bukan konfirmatori**, sebelum datanya
ada. Dua pertanyaannya dipisah:

**Pertanyaan 1 — BISA dijawab pada n=7. Kategorikal, bukan korelasi.**
Apakah ada di antara ketujuhnya yang layak kirim sama sekali? Ini vonis langsung
Alvn, tidak butuh daya statistik. Kalau jawabannya "ketujuhnya biasa saja", maka
gerbangnya meloloskan barang yang tidak dituju, dan itu temuan terbesar yang
bisa didapat proyek ini sekarang — jauh lebih besar daripada efek 0,02 mana pun.

**Pertanyaan 2 — TIDAK bisa dijawab pada n=7.**
Apakah instrumen sejalan dengan taste? Hasil ρ apa pun dari tujuh spesimen
dicatat sebagai **deskriptif** dan tidak boleh dikutip sebagai temuan, ke arah
mana pun.

## 5. Sel tafsir, dikunci sebelum datanya ada

| hasil | tafsirnya |
|---|---|
| Alvn menandai ≥1 artefak layak kirim | gerbangnya meloloskan sesuatu yang nyata; lanjut ke studi bertenaga |
| Alvn menandai nol artefak layak kirim | gerbangnya mengukur hal yang salah; **hentikan** pembangunan di atasnya sampai kriterianya diperbaiki |
| ρ(Alvn, density) ≥ +0,786 | density sejalan dengan taste — satu-satunya hasil yang boleh diklaim dari n=7 |
| ρ(Alvn, density) ≤ −0,786 | density berlawanan dengan taste; gerbangnya harus dibalik atau dibuang |
| \|ρ\| < 0,786 | **tak ada bukti**. Bukan "korelasi lemah". Tidak boleh ditafsirkan berarah |
| ρ(Alvn, Claude) ≥ +0,786 | penilaian saya proksi sah untuk taste-nya → best-of-n boleh dipandu penilaian saya |
| ρ(Alvn, Claude) < 0,786 | tidak menunjukkan apa-apa pada n=7; jangan disimpulkan |

## 6. Peringkat pembanding, dikunci

Dua urutan dikunci sebelum urutan Alvn masuk:

**Mata Claude** (`peringkat-claude.json`): `BR5 > CC2 > BT3 > FR1 > HN4 > CW2 > FT5`
Dasarnya dinyatakan: apakah grafiknya mengandung pengetahuan domain, atau cuma
tekstur yang berlagak data. Kontaminasinya diakui di berkasnya — saya sudah
melihat tabel density lebih dulu, jadi kesepakatan dengan density tak bisa
ditafsirkan, sedangkan pertentangan tetap sahih.

Hasilnya sudah dijalankan (`hasil-mata-claude.json`), dan dicatat di sini
sebagai **deskriptif** sesuai §4:

| saluran | ρ | p persis | vonis |
|---|---|---|---|
| density (primer) | −0,1786 | 0,7131 | tak terbedakan dari acak |
| persistence | −0,3571 | 0,4444 | tak terbedakan dari acak |
| coverage | +0,2162 | 0,6357 | tak terbedakan dari acak |
| gini | −0,0357 | 0,9635 | tak terbedakan dari acak |
| split | −0,3214 | 0,4976 | tak terbedakan dari acak |

Kelimanya jauh dari 0,786. Titik taksir yang primer bahkan negatif — tapi pada
MDE 0,786 itu **tidak berarti apa-apa**, dan tidak akan dikutip sebagai temuan.

## 7. Studi bertenaga yang harus menyusul, dispesifikasikan sekarang

Supaya spesifikasinya tidak bisa disesuaikan setelah melihat hasil n=7.

Proyek ini **sudah punya 107 artefak terender** di enam belas percobaan.
Studi bertenaga tidak butuh satu pun jalan agent baru — hanya waktu menilai.

- **Instrumennya bukan pemeringkatan penuh.** Mengurutkan 30 barang itu tidak
  manusiawi dan hasilnya berderau di bagian tengah. Ganti dengan **sortir tiga
  laci**: *kirim* / *perbaiki* / *buang*.
- **Spesimennya ~30**, disampel merentang seluruh jangkauan density termasuk
  yang **gagal gerbang** — tanpa yang gagal tidak ada sebaran untuk dikorelasikan.
- **Vonisnya kontras density antar-laci.** Dengan σ proyek-luas 0,0205 dan ~10
  per laci: se 0,00917, df 18, t 2,101 → **MDE 0,0193**. Sebaran density yang
  teramati membentang 0,07–0,14, jadi selisih sebesar itu **ada di dalam
  jangkauan** — untuk pertama kalinya.
- Pada 24 spesimen (~8 per laci) MDE-nya 0,0220; masih terpakai. Di bawah itu
  jangan dijalankan.

Bandingkan dengan yang sudah-sudah: tiap efek yang dikejar delapan hari terakhir
besarnya 0,004–0,025 dengan MDE 0,041. Rancangan ini yang pertama kali
menempatkan ambangnya **di bawah** efek yang masuk akal.
