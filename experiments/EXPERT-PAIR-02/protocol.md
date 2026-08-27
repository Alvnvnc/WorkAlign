# EXPERT-PAIR-02 — praregistrasi

Ditulis 13 Agustus 2026, **sebelum** satu baris halaman mana pun ditulis.
Urutan dapat diperiksa dari mtime, bukan dari kalimat ini — pelajaran F233, di
mana protokol pendahulunya mengklaim urutan yang tidak benar.

Berkas yang sudah ada saat baris ini ditulis, dan hanya ini:

- `halusinasi/88.md` (jurnal pembuka)
- `experiments/EXPERT-PAIR-02/briefs.md`, sha256
  `449732d850303f013ebfe361ea400168dbbe69b9376714b5eefa8eea7cca4418`

Sumber aturan yang diuji: `EXPERT-REF-01/candidate-rules-v2.md`.
Sumber aturan control: `EXPERT-REF-01/candidate-rules.md` (v1).

## 1. Mengapa run ini ada

F237 menamai kegagalan EXPERT-PAIR-01: bukti menjadi dominan tanpa lantai
readability, dan copy tetap generik. v2 memecah itu jadi dua sumbu yang arahnya
dapat dibedakan. Survei korpus di `halusinasi/88.md` menambahkan sebab yang lebih
dalam: **115 dari 147 artefak adalah brief yang sama**, dan 29 dari 30 artefak
yang pernah Alvn sortir adalah Rimbun. Copy tidak pernah bisa menjadi sumbu
karena brief tidak pernah menjadi variabel. Run ini memperbaiki itu lebih dulu.

## 2. Rancangan

Tiga brief × tiga versi = **sembilan halaman**. Ketiga versi satu brief memakai
brief, materi, angka, dan sumber yang **sama persis** dari `briefs.md`.

| kode | versi | aturan | yang ditahan tetap |
|---|---|---|---|
| K | control | `candidate-rules.md` v1, P1–P8 | — |
| H | lengan hierarki+readability | v2 **R1, R2, R3** | copy dan aset sama seperti K |
| M | lengan material+copy | v2 **R4, R6** | komposisi dasar sama seperti K |

**R5 (disclosure terintegrasi) berlaku pada ketiganya sebagai kewajiban
kejujuran, bukan treatment.** Ia tidak boleh dipakai membedakan lengan.

Setiap lengan mengubah **satu sumbu** dari control. Bila sebuah perubahan tidak
dapat dijelaskan sebagai R1–R3 (untuk H) atau R4/R6 (untuk M), perubahan itu
dilarang masuk.

### Urutan pembangunan, wajib

1. Ketiga **K** dibangun lebih dulu dan divet sampai kode 0.
2. Baru sesudahnya H dan M dibangun.

Alasannya bukan kerapian: control yang dibangun belakangan cenderung dilemahkan
supaya lengan menang. mtime ketiga K harus mendahului mtime H dan M mana pun.

## 3. Yang dibekukan sebelum halaman ada

- viewport rancangan **1440×900** (mengikuti flag tangkapan korpus v3 di
  `tools/vet.js`; flag per-situs dilarang diubah, F219);
- bahasa Indonesia;
- **tanpa foto**; materi visual berupa gambar vektor objek domain;
- **tidak ada angka di luar `briefs.md`.** Angka standar dan angka penelitian
  ditulis apa adanya dengan sumbernya; angka operasional entitas fiktif wajib
  berlabel demonstrasi di tempat ia muncul;
- entitas fiktif dan dilabeli fiktif; tidak ada nama, logo, atau domain
  organisasi nyata dipinjam;
- angka suhu/RH brief 3 ditulis sebagai **rentang yang dianjurkan literatur**,
  bukan standar nasional — sumber primernya HTTP 403 dan itu dinyatakan.

## 4. Gerbang teknis

Kesembilan halaman wajib `node experiments/tools/vet.js <index.html> <dir>/vet`
keluar **kode 0**, maksimum **5 iterasi** perbaikan per halaman (ATURAN-HARNESS
§2). Masih gagal setelah 5 → dilaporkan gagal apa adanya dan halaman itu **tetap
masuk board** dengan status gagal dinyatakan; menyembunyikannya adalah
kontaminasi.

Vet **tidak memilih apa pun**. Lolos berarti artefaknya sah ditangkap, bukan
bagus (ATURAN-HARNESS §4). Density dan gini **dilarang** dipakai membandingkan
versi di run ini.

## 5. Kebutaan

- Setiap halaman diberi kode dari sha256; pemetaan kode→versi hanya ada di
  `blind-key.json`.
- **Saya tidak akan menuliskan pemetaan itu ke percakapan, dan tidak akan
  menampilkan render versi mana pun sebelum `verdict.json` tersimpan.** Ini
  kegagalan persis yang menghancurkan kebutaan EXPERT-PAIR-01 (F235).
- Urutan tampil pada board ditentukan sha256, bukan pilihan saya.
- Board memperbandingkan **tiga versi dalam satu brief**, tanpa menyebut brief
  mana yang mana secara berurut.

## 6. Ukuran

**Primer:** untuk tiap brief, Alvn mengurutkan ketiga versi menjawab *"mana yang
paling authored / paling sedikit terasa generic AI?"*

**Sekunder:** urutan terpisah untuk *"mana yang paling layak dikirim?"*

Keduanya disimpan ke `verdict.json` **sebelum** `blind-key.json` dibaca.

## 7. Sel tafsir — dikunci sebelum data ada

Dihitung pada primer, atas tiga brief:

| pola | tafsir |
|---|---|
| K peringkat 1 pada ≥2 dari 3 brief | **v2 ditolak.** Bukti kuat (lihat §8) |
| H ≥2/3 peringkat 1 dan M ≤1/3 | efeknya hierarki+readability |
| M ≥2/3 peringkat 1 dan H ≤1/3 | efeknya material+copy |
| H dan M keduanya di atas K pada ≥2/3 | v2 didukung sebagai arah, bukan sebagai paket |
| tiga brief memberi pemenang berbeda | efek bergantung materi; tidak ada promosi |
| primer dan sekunder berlawanan | authored dan kelayakan-kirim tetap dua konstruk terpisah (gaung F236) |

Tiga brief adalah **studi kasus, bukan uji statistik**. Tidak ada p, tidak ada
CI, dan tidak ada klaim populasi yang boleh keluar dari run ini. Angka apa pun
dilaporkan bersama sumber berkas dan lantai deraunya (ATURAN-HARNESS §7).

## 8. Deklarasi kontaminasi berarah

Saya mengarang kesembilan halaman, termasuk control, dan saya tahu hipotesisnya.
Ketiga bias — pengarang tahu hipotesis, lengan mendapat usaha lebih, dan v2
ditulis sebagai perbaikan — seluruhnya menguntungkan H dan M.

Maka arahnya diketahui, dan itu yang membuatnya bisa dipakai (pola F202):

- **kemenangan H atau M adalah bukti lemah**;
- **kemenangan K adalah bukti kuat**, karena melawan ketiga bias.

Peredam tambahan: control dibangun lebih dulu, dari aturan v1 yang sudah ada
sebelum run ini, dengan brief dan angka identik.

## 9. Ancaman yang sudah diketahui sekarang

1. **Satu penilai.** Sama seperti seluruh riwayat proyek. Tidak diperbaiki di
   sini, dinyatakan.
2. **Pengarang tunggal.** Lihat §8.
3. **Brief 3 sumbernya paling lemah** (HTTP 403). Bila hasil brief 3 menyimpang
   dari dua lainnya, sumber adalah tersangka pertama, bukan aturannya.
4. **Kebaruan domain.** Ketiga brief baru bagi Alvn, jadi ketiganya menikmati
   kebaruan yang Rimbun tidak punya. Ini melindungi perbandingan **antar versi**
   di dalam satu brief, tetapi melarang perbandingan apa pun dengan hasil
   EXPERT-PAIR-01 atau JUDGE-02.
5. **Tanpa foto.** R4 menyebut jejak kerja manusia termasuk foto; run ini tidak
   punya foto nyata dan dilarang mengarangnya. Lengan M karenanya menguji versi
   R4 yang lebih sempit — materi domain sebagai bidang visual — dan itu batas
   yang dinyatakan, bukan pemenuhan penuh R4.

## 10. Yang dilarang dalam run ini

- mengubah `gate-g6-v3.json`, `replicate-guard.json`, atau alat mana pun;
- menyalin ambang ke halaman atau skrip;
- memakai gerbang untuk memilih versi;
- menyunting `briefs.md` setelah halaman mulai dibangun;
- menampilkan render atau pemetaan sebelum vonis tersimpan;
- memperbaiki halaman setelah vonis masuk lalu melaporkannya sebagai run yang
  sama.
