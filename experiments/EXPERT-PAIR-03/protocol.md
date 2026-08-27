# EXPERT-PAIR-03 — praregistrasi

Ditulis 18 Agustus 2026, **sebelum** satu baris halaman mana pun ada. Urutan
dapat diperiksa dari mtime, bukan dari kalimat ini.

Berkas yang sudah ada saat baris ini ditulis, dan hanya ini:

- `halusinasi/93.md`, sha256
  `768ddbbe260d3a3da86d24b1111c61248b1b8d42b36140a3a357bdd3dfb20a2f`
- `experiments/EXPERT-PAIR-03/briefs.md`, sha256
  `d65155fbec84bd6e75deae277fab5bacfa0b7e089c30250898830b2677eac110`

Berkas ini di-hash segera setelah ditulis dan sha-nya dilaporkan di jawaban yang
sama, mengikuti perbaikan keterlacakan yang dipasang di BAHASA-01.

## 1. Pertanyaan

F261 meninggalkan dua mekanisme hidup dari enam kandidat, sesudah filter yang
dikunci di `EXPERT-REF-02/protocol-aturan.md` membunuh tiga — dua di antaranya
pengamatan saya sendiri atas tangkapan referensi:

- **M4 — rentang tipe ≥ 10** (ukuran font terbesar dibagi terkecil, di antara
  elemen yang benar-benar memuat teks). Positif 10,00 / 26,64 / 40,80; negatif
  5,20 / 5,44 / 5,20 / 5,04; house UI proyek ini **3,81**.
- **M5 — materi menembus tepi viewport** (blok berlatar/gambar > 6000 px² yang
  kotaknya melewati x=0 atau x=1440). Positif 2/3; negatif 3/4 nol.

Pertanyaan yang bisa gugur: **apakah halaman yang dibangun dari M4+M5 dinilai
lebih authored daripada halaman house UI P1–P8, oleh penilai yang tidak tahu mana
yang mana.**

### Yang run ini BUKAN

Ini **bukan** uji bersih hipotesis F259. `ANALISIS-POLA.md` menyebut rancangan
yang akan mengujinya: dua lengan yang sama-sama baru bagi Alvn, satu diturunkan
dari exemplar eksternal, satu dari preferensinya atas artefak saya. Di sini
**kedua lengan turunan exemplar eksternal** — P1–P8 dari Instrument/Pentagram/
Koto, M4+M5 dari noomo/dontboardme/chungiyoo. Kalimat penutup
`EXPERT-REF-02/results-aturan.md` ("bila lengan exemplar kalah, F259 gugur")
terlalu longgar; koreksinya ditulis di `halusinasi/93.md` sebelum data ada, dan
diulang di sini. Hasil run ini **tidak** menegakkan atau menggugurkan F259
sendirian.

## 2. Rancangan — perbandingan berpasangan, bukan peringkat

Tiga brief × dua lengan = **enam halaman**.

| kode | lengan | aturan pembangun |
|---|---|---|
| K | house UI | `EXPERT-REF-01/candidate-rules.md` v1, P1–P8 |
| E | exemplar baru | M4 + M5 dari `EXPERT-REF-02/results-aturan.md` |

Dua-pilihan dipakai dan bukan peringkat karena F254 mengukur lantai derau tugas
peringkat dan hasilnya **maksimum** — halaman identik byte mendarat di posisi 1
dan 5 dari lima — sedangkan F258 menunjukkan tugas dua-pilihan lulus lantai.

**Copy identik antar-lengan pada tiap brief**, diperiksa
`EXPERT-PAIR-02/text-identity.py` sebagai **multiset**; urutan boleh berbeda.
Angka, materi, dan entitas identik. Yang boleh berbeda hanya bentuk, ukuran,
ruang, dan urutan baca.

Lengan E dibangun dari M4 dan M5 **saja** sebagai penambah; ia tidak berhak
melanggar hal-hal yang bukan bagian dari kontras (kejujuran label fiktif,
provenance angka, dan syarat teknis §9 tetap berlaku pada kedua lengan).

### Urutan pembangunan, wajib

1. Ketiga **K** dibangun lebih dulu dan divet sampai kode 0.
2. Baru sesudahnya ketiga **E**.

mtime wajib membuktikannya. Alasannya bukan kerapian: control yang dibangun
belakangan cenderung dilemahkan supaya lengan menang.

## 3. Cek manipulasi — dan arah negatifnya

Diukur oleh `cek-mekanisme.js`, yang **menyalin verbatim** fungsi `ukur()` dari
`EXPERT-REF-02/uji-mekanisme.js` dan hanya mengganti daftar halamannya. Instrumen
lama **tidak disunting** (ATURAN-HARNESS §3.2); salinan ini adalah alat baru
milik run ini, ditulis sebelum halaman ada dan tidak disunting sesudahnya.

- Ketiga **E wajib**: rentang tipe ≥ 10 **dan** tembus tepi ≥ 1.
- Ketiga **K wajib**: rentang tipe < 10 **dan** tembus tepi = 0.

Bila sebuah lengan tidak mendarat, run ini **dinyatakan batal sebagai uji M4+M5**
dan itu dilaporkan, bukan ditambal. Hasil ditulis ke `manipulation-receipt.json`
sebelum board buta dibuat.

Pemeriksa ini **tidak** dipakai memilih pemenang. Ia hanya menyatakan treatment
mendarat.

## 4. Lantai derau

Satu pasangan ditanyakan **dua kali dengan sisi tertukar**. Pasangan mana, dan
di posisi mana ulangannya muncul, ditentukan sha256 dari benih terkunci:

```
benih = sha256("EXPERT-PAIR-03|" + sha256(briefs.md))
```

Kedua penyajian dipisahkan sekurangnya satu perbandingan lain.

Aturan yang mengikat, dikunci sebelum data ada:

> Bila jawaban pada penyajian kedua **berbalik** dari yang pertama, penilaian
> pada tugas ini tidak andal dan run **dinyatakan tidak berdaya**: tidak ada
> klaim tentang M4+M5 yang boleh keluar darinya. Itu hasil yang sah dan wajib
> dilaporkan sebagai hasil, bukan sebagai kegagalan pelaksanaan.

## 5. Ukuran

**Primer:** untuk tiap brief, pilihan berpasangan menjawab *"mana yang lebih
authored / lebih sedikit terasa generic AI?"*

**Sekunder:** *"mana yang lebih layak dikirim?"*, dilaporkan terpisah.

Keduanya disimpan ke `verdict.json` **sebelum** `blind-key.json` dibaca.

## 6. Sel tafsir — dikunci sebelum data ada

Dihitung pada primer, hanya bila lantai §4 lulus dan manipulasi §3 mendarat.

| pola | tafsir |
|---|---|
| ulangan berbalik | run tidak berdaya; **tidak ada klaim** |
| E menang 3/3 | M4+M5 didukung pada ketiga geometri bukti — tetap **bukti lemah**, lihat §7 |
| E menang 2/3 | didukung dengan satu pengecualian; pengecualiannya diperiksa terhadap geometri brief-nya |
| E menang 1/3 | efek bergantung materi; M4+M5 **tidak dipromosikan** |
| K menang 3/3 atau 2/3 | **M4+M5 ditolak**, dan ini bukti kuat karena melawan arah bias |
| primer dan sekunder berlawanan | authored dan kelayakan-kirim tetap dua konstruk terpisah |

Tiga brief, satu penilai: **studi kasus, bukan uji statistik.** Tanpa p, tanpa
CI, tanpa klaim populasi.

## 7. Deklarasi kontaminasi berarah

Saya mengarang keenam halaman, saya yang menurunkan M4 dan M5 dari tangkapan,
dan saya tahu hipotesisnya. Empat bias seluruhnya menguntungkan E:

1. pengarang tahu arah yang diinginkan;
2. lengan baru cenderung mendapat usaha lebih;
3. lengan baru dibangun belakangan, jadi ia mewarisi apa yang saya pelajari saat
   membangun control;
4. **kebaruan** — Alvn sudah melihat belasan halaman house UI dan nol halaman
   berentang tipe 10×.

Maka arahnya diketahui dan karena itu bisa dipakai:

- **kemenangan E adalah bukti lemah**;
- **kekalahan E adalah bukti kuat**.

**Ancaman spesifik run ini:** M4 mudah dipuaskan tanpa mendesain apa pun — satu
display 130 px di samping metadata 12 px sudah memberi rentang 10,8. Karena itu
kemenangan E **tidak boleh** dibaca sebagai "rentang tipe besar itu baik";
paling jauh ia berarti "paket yang saya bangun dengan syarat itu menang sekali
ini". Batas ini ditulis sebelum data ada.

## 8. Kebutaan

Kode dan urutan ditentukan sha256 dari benih §4. Pemetaan hanya ada di
`blind-key.json`, **tidak pernah ditulis ke percakapan**, dan tidak satu render
pun ditampilkan sebelum `verdict.json` tersimpan. Kartu disalin ke direktori
berkode supaya nama lengan tidak terbaca dari DOM — kebocoran yang tertangkap di
PADAT-01. Pasangan ulangan tidak diumumkan di kuitansi publik.

## 9. Gerbang teknis

Keenam halaman wajib `node experiments/tools/vet.js` keluar **kode 0**, maksimum
5 iterasi per halaman.

**Pengecualian yang dinyatakan di muka:** bila sebuah halaman gagal **hanya**
pada titik kerja kegenerikan sementara lolos kelayakan dan penjaga derau, ia
**tidak ditambal** dan kegagalannya dilaporkan apa adanya; halaman tetap masuk
board. Dasarnya F255 dan F260: kedelapan situs referensi yang pernah diberikan
kepada proyek ini gagal titik kerja pada kepadatan halaman penuh, dan menambah
isi supaya lolos berarti memasang desain pada ambang yang menolak referensinya
sendiri. Titik kerja adalah keputusan biaya manusia (ATURAN-HARNESS §4).

## 10. Larangan

- mengubah gerbang, ambang, atau instrumen mana pun, termasuk
  `EXPERT-REF-02/uji-mekanisme.js`;
- menyunting `briefs.md` atau berkas ini setelah halaman mulai dibangun;
- memakai `cek-mekanisme.js` atau kepadatan untuk memilih pemenang;
- menampilkan render atau pemetaan sebelum vonis tersimpan;
- menafsirkan hasil bila ulangan berbalik.

---

## Amandemen 1 — 18 Agustus 2026, sebelum satu vonis pun ada

**sha256 protokol sebelum amandemen ini:**
`cd999a0dffb4c2a7cd79dfdadd0808991c9da8b3fc3e1e6b79c35da06de4bcdc`
(angka yang sama tercatat di board pertama, `blind/blind-receipt.json`, dan
tercetak di sesi tempat run ini dikerjakan).

**Sebab.** Saat membangun, saya mencetak ukuran bita kartu board dan ukuran bita
ketiga artefak lengan K ke dalam sesi. Keduanya digabung sudah cukup untuk
menyimpulkan **pasangan mana yang diulang** dan **lengan mana yang mana pada
perbandingan pertama** — persis dua hal yang §4 dan §8 lindungi. Saya yang
membocorkannya, bukan penilai yang mencarinya.

**Keadaan saat amandemen ditulis:** belum ada satu jawaban pun, `verdict.json`
belum ada, dan `blind-key.json` belum pernah dibuka. Tidak ada apa pun tentang
hasil yang saya ketahui saat menulis ini.

**Perbaikan, ketiganya:**

1. Keenam artefak disamakan ukurannya menjadi **12 000 bita** oleh
   `samakan-ukuran.py` — penambalnya komentar HTML berisi spasi setelah
   `</html>`, tidak dirender, tidak mengubah DOM. Keenam halaman **divet ulang**
   sesudahnya dan nilai kepadatannya tidak bergerak (0,07747 · 0,07100 · 0,10800
   · 0,05701 · 0,05745 · 0,07272 — sama persis seperti sebelum penambalan).
2. Benih diturunkan ulang dengan garam yang dinyatakan:
   `benih = sha256("EXPERT-PAIR-03|" + sha256(briefs.md) + "|amandemen-1")`.
   Ini **penyimpangan dari §4**, dan itulah sebabnya ia ditulis di sini beserta
   waktunya, bukan diam-diam. Benih lama tetap tercetak di kuitansi board pertama
   supaya siapa pun bisa memeriksa bahwa penugasannya memang berubah.
3. Board pertama beserta kuncinya dihapus dan dibuat ulang, sehingga tidak ada
   pemetaan basi yang tertinggal.

**Yang tidak berubah:** brief, keenam artefak (selain penambal yang tak
dirender), aturan §3, ukuran §5, sel tafsir §6, dan deklarasi §7. Ukuran bita
kartu kini seragam, jadi jalur kebocoran yang sama tertutup.
