# LANTAI-01 — praregistrasi

Ditulis 18 Agustus 2026, **sebelum** board dibuat dan sebelum satu jawaban ada.
Jurnal pembuka `halusinasi/94.md`, sha256
`160f22c98f0eaee2332d4a8426ed92c71af8bb3c5527afa85cf8801b158e003f`.

**Tidak ada halaman baru dibangun untuk ronde ini.** Seluruh materi adalah
artefak yang sudah ada dari run terdahulu, dan tidak satu pun disunting.

## 1. Pertanyaan

Bukan "mana yang lebih baik", melainkan **seberapa andal tugas dua-pilihan itu
sendiri**.

Yang proyek ini tahu tentang alat ukurnya sekarang hanya dua titik yang
berlawanan: F258 lantai dua-pilihan lulus (satu pasangan, satu ulangan), F262
lantai dua-pilihan gagal (satu pasangan, satu ulangan). Sebelum itu F254
menunjukkan lantai tugas peringkat maksimum. Setiap klaim taste proyek ini
bersandar pada alat yang belum pernah dikarakterisasi.

## 2. Rancangan — sepuluh perbandingan, tiga jenis pasangan

Instrumen **identik** dengan yang dipakai F258 dan F262: dua halaman, render 1:1,
satu pertanyaan, **pilihan biner tanpa opsi "sama"**. Mengubah pertanyaannya akan
membuat angka ronde ini tidak sebanding dengan dua run yang hendak
dikarakterisasi (semangat F219).

Pertanyaan tunggal: *"mana yang lebih authored / lebih sedikit terasa generic AI?"*

| pasangan | isi | dari | penyajian |
|---|---|---|---|
| **I — identik** | `BAHASA-01/runs/W-K/index.html` melawan **salinannya sendiri** | BAHASA-01 | 4 |
| **J — jauh** | `EXPERT-PAIR-02/runs/B2-K/index.html` melawan `EXPERT-PAIR-02/runs/B2-H/index.html` | EXPERT-PAIR-02 | 3 |
| **D — dekat** | `EXPERT-PAIR-03/runs/G-K/index.html` melawan `EXPERT-PAIR-03/runs/G-E/index.html` | EXPERT-PAIR-03 | 3 |

Alasan tiap pilihan, dan tidak satu pun dipilih dari selera saya:

- **I** tidak punya jawaban benar menurut konstruksi. Yang diukur bukan
  penilaian melainkan **bias posisi** — apakah satu sisi dipilih lebih sering
  ketika tidak ada yang membedakan. Ini uji yang sama bentuknya dengan F254,
  yang memakai halaman identik byte pada tugas peringkat.
- **J** adalah pasangan dengan **jarak preferensi manusia terbesar yang sudah
  terdokumentasi** di proyek ini: pada F253 lengan H mendarat **terakhir pada 3
  dari 3 brief**. Ia dipilih karena data lama, bukan karena tampak berbeda bagi
  saya.
- **D** adalah pasangan yang **baru saja berbalik** di F262.

Sisi bergantian antar-penyajian pasangan yang sama, dan dua penyajian pasangan
yang sama tidak pernah berdempetan. Urutan dan kode ditentukan
`benih = sha256("LANTAI-01|" + sha256(protocol.md))`.

## 3. Ukuran

Untuk tiap pasangan: **berapa banyak dari penyajiannya jatuh pada anggota yang
sama**. Untuk I, hasilnya dinyatakan sebagai **sisi** (kiri/kanan), karena kedua
anggotanya sama.

Turunan yang dicari: **berapa penyajian yang dibutuhkan sebelum satu jawaban
boleh dipercaya.**

## 4. Sel tafsir — dikunci sebelum data ada

| pola | tafsir |
|---|---|
| J konsisten 3/3 **dan** D tidak konsisten | tugas punya sinyal untuk selisih besar, dan selisih sekecil D berada di bawah deraunya. Aturan yang mengikat run berikutnya: klaim hanya boleh keluar dari pasangan yang **konsisten pada sekurangnya 3 penyajian bersisi bergantian** |
| J **tidak** konsisten | tugas dua-pilihan tidak andal untuk apa pun. Seluruh klaim dua-pilihan proyek ini — F236, F253, F258 — **turun statusnya menjadi tidak berdaya** sampai alatnya diganti. Ini konsekuensi paling mahal dan karena itu ditulis lebih dulu |
| J dan D sama-sama konsisten 3/3 | derau lebih kecil daripada dugaan F262; pembalikan F262 menjadi kejadian tunggal yang belum terjelaskan, dan **bukan** izin untuk menghidupkan kembali klaim EXPERT-PAIR-03 |
| I jatuh 4/4 pada satu sisi | tanda **bias posisi**. Wajib dilaporkan, dan setiap run dua-pilihan berikutnya wajib menyeimbangkan sisi, bukan mengacaknya saja |
| I terbelah | tidak ada bukti bias posisi pada n = 4. Ini **bukan** bukti ketiadaan bias |

Empat penyajian pada I: bila fair, satu sisi menyapu 4/4 punya peluang 1/8. Itu
**lemah**, dan dinyatakan lemah sekarang supaya tidak dilaporkan sebagai bukti
kuat nanti. Sepuluh perbandingan pada satu penilai adalah **studi kasus**, bukan
uji statistik: tanpa p, tanpa CI.

## 5. Kebutaan dan kebersihan ukuran berkas

Kartu disalin ke direktori berkode; pemetaan hanya di `board-key.json` dan tidak
pernah dicetak ke percakapan. **Seluruh kartu ditambal menjadi ukuran bita yang
sama** dengan komentar HTML yang tidak dirender — pelajaran Amandemen 1
EXPERT-PAIR-03, di mana ukuran bita yang saya cetak sendiri membocorkan pasangan
mana yang diulang.

Penambalan hanya menyentuh **salinan di direktori board**. Artefak asli milik
BAHASA-01, EXPERT-PAIR-02, dan EXPERT-PAIR-03 **tidak disunting**, sehingga vonis
vet run-run itu tetap segar.

## 6. Larangan

- Mengubah pertanyaan, menambah opsi "sama", atau mengubah ukuran render —
  ketiganya membuat angka ronde ini tidak sebanding dengan F258 dan F262.
- Memakai hasil ronde ini untuk mengatakan apa pun tentang M4+M5, bahasa desain,
  P1–P8, atau mutu halaman mana pun.
- Menyunting artefak run lain.
- Menampilkan render atau pemetaan sebelum `verdict.json` tersimpan.
