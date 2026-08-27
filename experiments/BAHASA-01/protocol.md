# BAHASA-01 — praregistrasi

Ditulis 13 Agustus 2026, **sebelum** satu baris halaman mana pun ada.

Berkas yang sudah ada saat baris ini ditulis, dan hanya ini:

- `halusinasi/91.md`
- `experiments/BAHASA-01/briefs.md`, sha256
  `1115b29a6492bc0a7701e3890e05f5dd535f12c96eab2a5c46327fb50dacdfbf`

Berkas ini di-hash segera setelah ditulis dan sha-nya dilaporkan di jawaban yang
sama — memperbaiki kehilangan keterlacakan PADAT-01, di mana amandemen membuat
mtime protokol mendahului halaman dan sha pra-amandemennya tidak sempat dicatat.

## 1. Pertanyaan

`BENTUK-01/bahasa-desain.md` berstatus **keputusan proyek, bukan temuan**:
seluruh aturannya diturunkan dari urutan satu penilai pada ronde terbuka, jadi
kesesuaian pemeriksanya dengan urutan itu adalah pemasangan (F256).

Run ini menanyakan satu hal yang bisa gugur: **apakah halaman yang ditulis dalam
bahasa itu dinilai lebih authored daripada halaman house UI lama, oleh penilai
yang tidak tahu mana yang mana.**

## 2. Rancangan — perbandingan berpasangan, bukan peringkat

Tiga brief × dua lengan = **enam halaman**.

| kode | lengan | aturan |
|---|---|---|
| K | house UI lama | `EXPERT-REF-01/candidate-rules.md` v1, P1–P8 |
| S | bahasa desain | `BENTUK-01/bahasa-desain.md` |

Alasan memakai perbandingan dua-pilihan dan bukan peringkat: F254 mengukur
lantai derau peringkat dan hasilnya **maksimum** — halaman identik byte mendarat
di posisi 1 dan 5 dari lima. Dua-pilihan jauh lebih kokoh untuk selisih kecil.

**Copy identik antar-lengan pada tiap brief**, diperiksa
`EXPERT-PAIR-02/text-identity.py` sebagai **multiset**; urutan boleh berbeda,
karena bahasa itu memang mengubah urutan baca. Angka dan materi identik.

### Urutan pembangunan, wajib

1. Ketiga **K** dibangun lebih dulu dan divet sampai kode 0.
2. Baru sesudahnya ketiga **S**.

mtime wajib membuktikannya. Alasannya bukan kerapian: control yang dibangun
belakangan cenderung dilemahkan supaya lengan menang.

## 3. Cek manipulasi — dan arah negatifnya

- Ketiga **S wajib LOLOS** `BENTUK-01/cek-bahasa.js`.
- Ketiga **K wajib GAGAL** pemeriksa yang sama.

Bila keduanya lolos, manipulasinya tidak mendarat dan run ini **dinyatakan batal
sebagai uji bahasa** — itu harus terlihat, bukan disembunyikan. Hasil pemeriksa
ditulis ke `manipulation-receipt.json` sebelum board buta dibuat.

Pemeriksa **tidak** dipakai memilih pemenang. Ia hanya menyatakan treatment
mendarat.

## 4. Lantai derau

Satu pasangan ditanyakan **dua kali dengan sisi tertukar**. Pasangan mana
ditentukan sha256 dari benih terkunci, dan kedua penyajiannya dipisahkan
sekurangnya satu perbandingan lain.

Aturan yang mengikat, dikunci sebelum data ada:

> Bila jawaban pada penyajian kedua **berbalik** dari yang pertama, penilaian
> pada tugas ini tidak andal, dan run **dinyatakan tidak berdaya**: tidak ada
> klaim tentang bahasa yang boleh keluar darinya. Itu hasil yang sah dan wajib
> dilaporkan sebagai hasil, bukan sebagai kegagalan pelaksanaan.

## 5. Ukuran

**Primer:** untuk tiap brief, pilihan berpasangan menjawab *"mana yang lebih
authored / lebih sedikit terasa generic AI?"*

**Sekunder:** *"mana yang lebih layak dikirim?"*, dilaporkan terpisah.

Keduanya disimpan ke `verdict.json` **sebelum** `blind-key.json` dibaca.

## 6. Sel tafsir — dikunci sebelum data ada

Dihitung pada primer, hanya bila lantai §4 lulus.

| pola | tafsir |
|---|---|
| ulangan berbalik | run tidak berdaya; **tidak ada klaim** |
| S menang 3/3 | bahasa didukung pada ketiga materi — tetapi **bukti lemah**, lihat §7 |
| S menang 2/3 | bahasa didukung dengan satu pengecualian; pengecualiannya diperiksa terhadap kekuatan sumber brief-nya |
| S menang 1/3 | efek bergantung materi; bahasa **tidak dipromosikan** |
| K menang 3/3 atau 2/3 | **bahasa ditolak**, dan ini bukti kuat karena melawan arah bias |
| primer dan sekunder berlawanan | authored dan kelayakan-kirim tetap dua konstruk terpisah |

Tiga brief, satu penilai: **studi kasus, bukan uji statistik.** Tanpa p, tanpa
CI, tanpa klaim populasi.

## 7. Deklarasi kontaminasi berarah

Saya mengarang keenam halaman, saya menulis bahasa desainnya, dan bahasa itu
lahir dari urutan Alvn sendiri. Empat bias seluruhnya menguntungkan S:

1. pengarang tahu hipotesis;
2. lengan baru mendapat usaha lebih;
3. bahasanya disusun dari preferensi penilainya;
4. **kebaruan** — Alvn sudah melihat 13 halaman house UI dan nol halaman dalam
   bahasa baru, jadi K bertanding sebagai hal yang sudah membosankan baginya.

Maka arahnya diketahui dan karena itu bisa dipakai:

- **kemenangan S adalah bukti lemah**;
- **kekalahan S adalah bukti kuat**.

Bias keempat tidak dapat dihilangkan dalam rancangan ini. Ia dinyatakan sebagai
batas, dan konsekuensinya keras: bahkan S menang 3/3 **tidak** cukup untuk
menyebut bahasa itu terbukti; ia hanya cukup untuk meneruskannya ke uji yang
kebaruannya dikendalikan.

## 8. Kebutaan

Kode dan urutan ditentukan sha256 dari benih terkunci. Pemetaan hanya ada di
`blind-key.json`, **tidak pernah ditulis ke percakapan**, dan tidak satu render
pun ditampilkan sebelum `verdict.json` tersimpan. Kartu disalin ke direktori
berkode supaya nama lengan tidak terbaca dari DOM — kebocoran yang tertangkap di
PADAT-01. Pasangan ulangan tidak diumumkan di kuitansi publik.

## 9. Gerbang teknis

Keenam halaman wajib `node experiments/tools/vet.js` keluar **kode 0**, maksimum
5 iterasi per halaman.

**Pengecualian yang dinyatakan di muka:** bila sebuah halaman gagal **hanya**
pada titik kerja kegenerikan sementara lolos kelayakan dan penjaga derau, ia
**tidak ditambal** dan kegagalannya dilaporkan apa adanya, halaman tetap masuk
board. Dasarnya F255: ketiga exemplar Alvn sendiri gagal titik kerja pada
kepadatan halaman penuh, dan menambah isi supaya lolos berarti memasang desain
pada ambang yang menolak referensinya sendiri. Titik kerja adalah keputusan
biaya manusia, dan hanya manusia yang boleh mengubahnya.

## 10. Larangan

- mengubah gerbang, ambang, atau instrumen mana pun;
- menyunting `briefs.md` atau `bahasa-desain.md` setelah halaman mulai dibangun;
- memakai `cek-bahasa.js` atau kepadatan untuk memilih pemenang;
- menampilkan render atau pemetaan sebelum vonis tersimpan;
- menafsirkan hasil bila ulangan berbalik.
