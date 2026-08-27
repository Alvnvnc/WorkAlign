# EXPERT-REF-02 fase 2 — praregistrasi penurunan aturan

Ditulis 13 Agustus 2026, **sebelum** satu perbandingan dengan kasus negatif
dijalankan dan sebelum satu mekanisme dinyatakan lolos.

## 1. Kejujuran urutan, dinyatakan lebih dulu

Praregistrasi ini **lebih lemah daripada F231**, dan sebabnya harus dinyatakan
alih-alih disamarkan.

F231 mengunci aturan seleksinya **sebelum tangkapan**. Di sini saya sudah
menangkap, sudah melihat, dan sudah menuliskan tiga pengamatan di
`results.md`. Jadi kandidat mekanismenya lahir **sesudah** saya melihat
referensinya.

Yang masih dapat dikunci, dan yang dikunci di sini, adalah **filternya**:
kandidat sudah bernama dan bertanggal di `results.md`, dan berkas ini menetapkan
ujian yang menentukan mana yang bertahan **sebelum ujian itu dijalankan**.
Kandidat yang tidak lolos filter dilaporkan gugur, bukan dihapus.

## 2. Populasi

**Referensi positif** — hanya yang terbaca. `abeto` **dikeluarkan** karena
potret parsial (F260): tangkapan menangkap fase transisi, DOM nol simpul teks,
WebFetch 403.

1. `noomo` — https://noomoagency.com/
2. `dontboardme` — https://dontboardme.com/
3. `chungiyoo` — https://www.chungiyoo.com/

**Kasus negatif** — empat artefak yang sama persis dengan yang EXPERT-REF-01
pakai, supaya hasilnya sebanding dengan F231:

| kode JUDGE-02 | artefak | berkas |
|---|---|---|
| L14 | A1 | `UNPIN-01/runs/A1/index.html` |
| L15 | N4 | `BUILD-03/runs/N4/index.html` |
| L16 | B5 | `UNPIN-01/runs/B5/index.html` |
| L18 | X1 | `BUILD-03/runs/X1/index.html` |

Kasus negatif **bukan** house UI M-K/B-K/W-K. Alasannya keras: house UI itu baru
saja **menang** uji buta (F258), jadi memakainya sebagai contoh buruk akan
memalsukan seluruh perbandingan.

## 3. Kandidat mekanisme — dikunci di sini, bernama sebelum diuji

Tiga pertama sudah tertulis di `results.md`; tiga berikutnya ditambahkan
sekarang, dan seluruhnya diuji dengan filter yang sama.

| kode | mekanisme | cara ukur |
|---|---|---|
| M1 | layar pertama memuat **satu kalimat dan satu benda** | jumlah blok teks berbeda-peran di viewport pertama ≤ 2, dan jumlah kelompok visual dominan ≤ 1 |
| M2 | **tanpa** pasangan serif-display + sans-netral; huruf dibeli atau dibuat khusus | keluarga font teratas bukan Georgia/Times/system-ui/Arial/Helvetica |
| M3 | **tipe dan materi berbagi ruang** — menembus, menutupi, atau ditutupi | ada elemen teks yang kotaknya beririsan dengan elemen bermateri, bukan bersebelahan |
| M4 | **rentang tipe ekstrem** | font terbesar ÷ terkecil pada elemen berteks ≥ 10 |
| M5 | **materi menembus tepi viewport** | ada elemen bermateri dengan tepi di luar 0..1440 |
| M6 | **kepadatan rendah** pada layar pertama | density di bawah titik kerja 0,06 |

## 4. Aturan seleksi — dikunci sebelum dijalankan

Mengikuti bentuk F231, dengan populasi yang lebih kecil dinyatakan:

> Sebuah mekanisme **lolos** hanya bila ia muncul pada **sekurangnya 2 dari 3**
> referensi positif **dan** kebalikannya muncul pada **sekurangnya 3 dari 4**
> kasus negatif.

Mekanisme yang lolos hanya salah satu sisi dilaporkan **gugur** beserta
angkanya. Tidak ada skor gabungan, tidak ada pembobotan, dan ambang tidak boleh
digeser sesudah angkanya terlihat.

**M6 punya status khusus dan sudah ditetapkan sekarang:** ia diukur dan
dilaporkan, tetapi **dilarang menjadi aturan pembangun** apa pun hasilnya.
Alasannya F216 dan ATURAN-HARNESS §4 — kepadatan bukan ukuran mutu, dan menyuruh
halaman menurunkan kepadatan agar mirip referensi adalah memasang gerbang
terbalik. Ia masuk daftar hanya supaya angkanya tercatat, bukan supaya dipakai.

## 5. Yang hasil fase ini TIDAK boleh diklaim

Mekanisme yang lolos filter adalah **kandidat**, bukan temuan mutu. Statusnya
persis sama dengan P1–P8 sesudah F231: kandidat sampai menang uji buta
berpasangan.

F253 dan F258 sudah menunjukkan dua kali bahwa aturan yang terlihat masuk akal
dapat kalah telak saat diuji buta. Fase ini tidak mengubah itu.

## 6. Uji yang menyusul, dan mengapa fase ini ada

Uji sebenarnya adalah hipotesis F259: **apakah aturan yang lahir dari exemplar
eksternal mengalahkan house UI, sementara aturan yang lahir dari preferensi atas
keluaran saya sendiri gagal.**

Rancangannya sudah jelas dan akan dipraregistrasi terpisah: satu lengan dibangun
dari mekanisme yang lolos fase ini, satu lengan house UI menurut P1–P8, brief
baru yang Alvn belum lihat, buta, berpasangan, dengan pasangan ulangan bersisi
tertukar untuk lantai.

Bila lengan exemplar kalah juga, F259 gugur dan itu hasil yang sah.
