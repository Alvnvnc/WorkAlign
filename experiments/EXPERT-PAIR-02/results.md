# EXPERT-PAIR-02 — hasil

Praregistrasi: `protocol.md` sha256 `df318408…0021b54`.
Brief dan materi: `briefs.md` sha256 `449732d8…7cca4418`.
Vonis: `verdict.json` sha256 `bda1df9f…c158cd1e`, ditulis sebelum
`blind-key.json` dibaca. Jurnal: `halusinasi/88.md`.

## Validitas teknis

Kesembilan halaman lolos `node experiments/tools/vet.js` **kode 0** dan vonisnya
segar menurut `vet-check.py`. Delta replikat **0,00000** pada kesembilannya
terhadap ambang **0,04523** dari `REF-01/replicate-guard.json`. Titik kerja per
halaman berkisar 0,0661–0,1058 terhadap 0,0600 dari `TASTE-01/gate-g6-v3.json`.
Ketiga angka itu tidak dipakai membandingkan versi; protokol §4 melarangnya.

Manipulasi diperiksa mesin, bukan diklaim (`manipulation-receipt.json`). Pada
ketiga brief: teks lengan H identik dengan control sebagai urutan maupun
multiset termasuk `aria-label`; geometri bentuk gambar identik; teks lengan M
berbeda dari control; rangka bagian M identik dengan control. Arah negatif ikut
diuji — bila R6 tidak mendarat, kuitansi akan mengatakannya.

Satu batas dinyatakan: pada B1 warna `fill` elemen `<text>` di dalam grafik
dibuat lebih gelap pada lengan H. Fill bentuk dan seluruh geometri data
identik. Jadi "aset tetap" berlaku untuk data gambar, bukan untuk warna huruf
di dalamnya.

## Vonis dan decode

| kelompok | brief | authored | layak kirim |
|---|---|---|---|
| A | B2 · pencelupan batik warna alam | **M** > K > H | **M** > K > H |
| B | B1 · mutu rantai dingin ikan tangkap | **K** > M > H | **K** > M > H |
| C | B3 · konservasi naskah lontar | **K** > M > H | **K** > M > H |

Peringkat pertama, primer: **K 2 · M 1 · H 0**. Sekunder identik.

## Sel tafsir

Tepat satu sel §7 terpicu: **K peringkat 1 pada ≥2 dari 3 brief → v2 DITOLAK.**

Kekuatannya dinyatakan di muka pada §8. Ketiga bias — pengarang tahu hipotesis,
lengan mendapat usaha lebih, v2 ditulis sebagai perbaikan — seluruhnya
menguntungkan H dan M. Kemenangan control karenanya melawan arah bias dan
dihitung sebagai bukti kuat, sedangkan satu kemenangan M dihitung lemah.

Lima sel lain tidak terpicu, termasuk "primer dan sekunder berlawanan": kedua
pertanyaan memberi urutan identik pada ketiga kelompok. Ini berbeda dari F236,
di mana authored dan layak-kirim justru berpisah.

## Yang deskriptif, bukan terpraregistrasi

**Lengan H mendarat di peringkat terakhir pada 3 dari 3 brief, pada kedua
pertanyaan.** Pola ini bukan sel yang dikunci di §7, jadi ia dilaporkan sebagai
deskriptif.

Yang membuatnya layak dicatat adalah isolasi sumbunya. Teks H identik dengan
control sampai ke multiset kata, dan geometri gambarnya identik; yang berbeda
hanya hierarki, ukuran, ruang, dan kontras. Jadi paket R1–R3 — paling banyak
tiga tingkat perhatian di hero, metadata diperbesar agar terbaca tanpa zoom,
detail dipindah ke scene berikutnya, ruang bernapas ditambah — diterapkan pada
copy yang sama persis, dan hasilnya konsisten **lebih terasa generic AI**
menurut penilai.

Hipotesis mekanisme, dinyatakan sebagai hipotesis dan belum diuji: resep
readability v2 membeli kelapangan dengan kepadatan layar pertama, dan halaman
lapang berhuruf besar dengan sedikit substansi adalah bentuk generic AI itu
sendiri. Bila benar, "readability" dan "tidak generik" bukan dua hal yang
sejalan pada rentang ini, melainkan bertukar. Menguji itu butuh run sendiri.

Catatan kedua: pada kelompok A penilai menyatakan M dan K **sama-sama** paling
sedikit terasa AI sebelum memilih M. Jadi satu-satunya kemenangan lengan
berjarak tipis menurut kata penilainya sendiri, dan M menang justru pada brief
yang materinya adalah produk itu sendiri — warna kain.

## Keputusan

- `candidate-rules-v2.md` **tidak dipromosikan**.
- R1–R3 ditolak sebagai paket pada tiga brief ini.
- R4+R6 tidak dipromosikan; menang 1 dari 3, dan menang itu pun nyaris seri.
- R5 tidak diuji — ia kewajiban pada ketiga versi, bukan treatment.

## Cacat instrumen yang run ini temukan

Tiga cacat aritmetika gambar tertangkap oleh pemeriksaan tangan sebelum vet, dan
**gerbang tidak melihat satu pun**: lembar kondisi B3-K menyebut 41 lembar
sedangkan gambarnya memuat 39 bidang pada kisi berkapasitas 40 dengan satu garis
tinta di slot tanpa lembar; catatan tangan B3-M menunjuk lembar 7 yang justru
berkondisi utuh untuk keterangan gerek rayap; dan slot kosong yang sama disebut
lembar 34 padahal lembar 37. Ketiganya diperbaiki pada halamannya, bukan pada
instrumen. Ini kelas F230, dan tiga kejadian dalam satu run menjadikannya
kandidat kuat untuk instrumen berikutnya.

## Batas

Satu penilai. Tiga brief, studi kasus, bukan uji statistik — tanpa p, tanpa CI,
tanpa klaim populasi. Pengarang kesembilan halaman sama dengan pengukurnya.
Sumber primer brief 3 mengembalikan HTTP 403 sehingga angkanya berstatus
anjuran literatur. Ketiga brief baru bagi penilai, jadi hasil ini dilarang
dibandingkan dengan EXPERT-PAIR-01 maupun JUDGE-02. Tanpa foto, sehingga R4
diuji dalam bentuk yang lebih sempit daripada yang aturannya sebut.
