# TEXT-01 — alat ukur konvergensi teks, dan hasil pertamanya

**Tanggal:** 6 Agustus 2026
**Alat:** `tools/text-convergence.js`
**Data:** `TEXT-01/samples.json` (21 sampel), hasil `TEXT-01/convergence.json`
**Nol agent dijalankan.** Ini alat + pengukuran atas artefak yang sudah ada, bukan
eksperimen dengan kondisi baru — jadi tidak ada prediksi yang dipra-registrasi.
Yang dipra-registrasi adalah keputusan desain alatnya, di §1.

Menutup item yang disebut "belum ada alatnya" di empat entri jurnal berturut-turut
(F67, F96).

---

## 1. Yang membuat alat ini bukan sekadar "ukur kemiripan teks"

Dua halaman yang menjawab brief yang sama tentu memakai kata yang sama. Mengukur
itu tidak memberi tahu apa pun. Jadi:

- **Kosakata brief dikurangkan per kelompok.** Setiap kelompok menyertakan teks
  briefnya sendiri; kata yang ada di brief dibuang sebelum irisan dihitung. Yang
  tersisa adalah kata yang **dipilih penulisnya**, bukan yang diwariskan tugasnya.
- **Empat saluran dilaporkan terpisah**, tidak pernah dijumlahkan (F43): slot
  identik · Jaccard kata isi · frasa dua-kata bersama · angka-klaim identik.
- **Lantai instrumen**: satu artefak dibandingkan dengan dirinya sendiri →
  slot 6/6, Jaccard 1, bigram 73. Itu langit-langitnya, dan ia terukur.
- **Lantai empiris**: pasangan lintas-brief (Rimbun × Pinggan) — dua halaman yang
  tidak berbagi brief maupun domain.

Dua ketidakadilan ketahuan dari angka percobaan pertama dan diperbaiki sebelum
apa pun ditafsirkan; keduanya tercatat di komentar alatnya:

1. **Teks dibatasi viewport pertama.** Situs produksi adalah halaman penuh,
   artefak kami hero tunggal. Memakai `body.innerText` membuat himpunan kata
   manusia jauh lebih besar dan menekan Jaccard-nya secara artifisial. Setelah
   dibatasi, bigram bersama H turun dari 7 ke 1 — angka pertama itu palsu.
2. **Angka remeh dibuang.** `0`, `6`, `30` datang dari label sumbu dan penanda
   kedalaman SVG; kehadirannya bersama tidak berarti apa-apa. Hanya angka
   **berbentuk klaim** yang dihitung (punya pemisah ribuan/desimal, ≥3 digit,
   berakhiran `%`/`+`, atau diawali `±`).

## 2. Hasil

Median antar pasangan; tinggi = makin sama.

| saluran | **N** (tanpa aturan) | **R** (nilai) | **RO** (lima blok) | **X** (brief lain) | **H** (manusia) | lantai lintas-brief |
|---|---|---|---|---|---|---|
| slot identik (dari 6) | 0 [0–1] | 0 [0–1] | 0 [0–2] | **1 [1–2]** | **0 [0–0]** | 0 [0–0] |
| Jaccard kata isi | **0,1896** | **0,2663** | **0,1780** | **0,2836** | **0,0673** | 0,0260 |
| frasa dua-kata bersama | 5 [2–9] | 5 [3–8] | 4 [1–8] | 7 [6–13] | **1 [1–2]** | 0 [0–0] |
| angka-klaim identik | 0 [0–1] | 0 [0–1] | 0 [0–1] | 0 [0–2] | **0 [0–0]** | 0 [0–0] |

**Tiga tim penulis manusia di domain yang sama berbagi 6,7% kosakata isi dan satu
frasa. Lima keluaran model pada brief yang sama berbagi 18–28% dan 4–7 frasa.**
Lantai lintas-brief 2,6% memberi skalanya: konvergensi model **2,6–4,2× lebih
tinggi daripada manusia**, dan **7–11× di atas lantai**.

Dan H tidak pernah berbagi satu pun slot identik maupun satu pun angka-klaim.
Artefak model berbagi keduanya berulang kali.

## 3. Aturan tidak menyentuhnya sama sekali

R (satu blok) **0,2663** · N (tanpa aturan) 0,1896 · RO (lima blok) 0,1780.

Lima blok aturan — nilai, komposisi, huruf, ornamen, mekanisme — menggeser
konvergensi teks **ke arah yang tidak konsisten dan dalam rentang yang tumpang
tindih**. Kondisi dengan aturan paling sedikit justru yang paling konvergen. Ini
konfirmasi kuantitatif F96: seluruh berkas aturan mengatur **bentuk**, dan teks
berjalan terus tanpa terganggu.

## 4. Bukti yang paling langsung

**Angka kredibilitas karangan yang berulang lintas kondisi** (25 artefak brief
Rimbun; grep pada berkas artefak):

| angka | jumlah artefak | di mana |
|---|---|---|
| **18.400** | **8** | N4 · N5 · R4 · RC1 · RC3 · RC5 · RT1 · RO2 |
| **1.240** | **6** | N3 · RC3 · RT1 · RT4 · RO2 · RO4 |
| **12.400** | **5** | R1 · R2 · RT5 · RO3 · RO5 |

Tiga bilangan karangan, tiga sampai delapan artefak masing-masing, melintasi
kelima kondisi. **H: nol angka-klaim bersama.**

**Substansi produk yang dikarang, lalu disepakati.** Kata di deskripsi kelima
artefak N yang **tidak ada di brief**:

- **satelit — 5 dari 5**
- sensor — 4 dari 5 · citra — 4 dari 5 · koperasi — 4 dari 5

Brief hanya menyebut "pemantauan karbon tanah untuk perkebunan rakyat". Lima agent
independen memutuskan produknya memakai **citra satelit + sensor tanah + koperasi
petani**. Itu bukan kosakata yang diwariskan tugas; itu produk yang dikarang dan
disepakati.

Pembandingnya: di ketiga deskripsi situs produksi, **tidak ada satu pun kata**
yang muncul di ≥60% sampel.

## 5. Batas

- **H bukan kontrol yang setara.** Tiga situs produksi tidak berbagi brief, tidak
  berbagi merek, dan tidak berbagi produk — sementara kelima artefak model
  berbagi brief. Arah biasnya **menguntungkan temuan ini**: berbagi brief membuat
  konvergensi lebih mudah, jadi selisih 2,6–4,2× adalah batas bawah yang
  dilebih-lebihkan, bukan batas atas. Kontrol yang setara — tiga penulis manusia
  pada brief Rimbun yang sama — tidak tersedia dan tidak diklaim.
- **Kosakata brief dikurangkan, kosakata domain tidak.** "karbon" hilang karena
  ada di brief; "satelit" bertahan karena tidak. Sebagian irisan yang tersisa
  mungkin konvensi domain, bukan gaya rumah. Yang tidak bisa dijelaskan konvensi
  domain adalah **angka**: tidak ada konvensi yang menyuruh delapan halaman
  mengarang "18.400".
- **Stopword Indonesia seadanya**, disusun tangan, bukan daftar linguistik.
  Mengganti daftarnya akan menggeser Jaccard beberapa poin; ia tidak akan
  menggeser selisih 2,6–4,2×.
- **Jaccard sensitif terhadap panjang teks.** Pembatasan viewport menutup sebagian
  besar masalahnya (§1), tetapi artefak dengan teks jauh lebih panjang tetap
  cenderung berskor lebih rendah.
- n=5 · 5 · 3 · 3, satu model, dua brief.

## 6. Yang berubah setelah ini

Sumbu teks berhenti jadi anekdot dan jadi angka: **6,7% (manusia) · 2,6%
(lantai) · 18–28% (model)**. Itu cukup untuk dipakai sebagai gerbang, dan cukup
untuk menyatakan bahwa berkas aturan kami — kini lima blok — **belum menyentuh
sumbu tempat konvergensinya paling telanjang**.

Aturan teks berikutnya harus ditulis pada sumbu tempat manusia dan model berbeda,
bukan tempat mereka sepakat (F80). Yang sudah terukur berbeda: **angka karangan**
(model mengulang, manusia tidak) dan **substansi produk yang diasumsikan** (model
sepakat 4–5 dari 5, manusia nol).
