# PADAT-01 — hasil

Praregistrasi `protocol.md` sha256 `0b4ba1d9…9410440d` (termasuk AMANDEMEN 1).
Brief `brief.md` sha256 `c2bb88aa…36b6f576`.
Vonis `verdict.json` sha256 `7fa24f6c…e77d17e4`, disimpan sebelum
`blind-key.json` dibaca. Jurnal `halusinasi/89.md`.

## Hasil utama: run ini tidak berdaya, dan itu yang paling berharga darinya

Satu halaman ditampilkan dua kali di bawah dua kode berbeda, dari **berkas yang
identik byte**. Penilai menempatkannya di **peringkat 1 dan peringkat 5**.

**Lantai test-retest = 4**, pada peringkat lima item. Itu rentang maksimum yang
mungkin: halaman yang sama menempati kedua ujung.

Aturan §3 dikunci sebelum data ada dan berbunyi: selisih peringkat yang tidak
melebihi lantai **dilarang ditafsirkan**. Sel §5 yang terpicu juga tunggal:
**lantai ≥2 → run tidak berdaya membedakan versi, tidak ada tersangka
dinominasikan.**

| versi | dimensi | peringkat | selisih dari control | melebihi lantai? |
|---|---|---|---|---|
| K | control | 3 | — | — |
| A2 | ukuran metadata | 2 | −1 | tidak |
| A3 | jarak dan pemisahan | 4 | +1 | tidak |
| A4 | tipe dan measure | 5 | +2 | tidak |

Ketiganya di dalam lantai. **Pertanyaan "dimensi mana yang merugikan" tidak
terjawab**, dan tidak boleh dijawab dari data ini.

Urutan penuh setelah decode: A4(salinan 2) > A2 > K > A3 > A4(salinan 1).
Bahwa satu versi menempati peringkat 1 dan 5 sekaligus adalah pernyataan
paling ringkas tentang apa yang run ini ukur.

## Apa yang ini lakukan dan tidak lakukan terhadap F253

**Tidak membatalkan F253, dan tidak mengonfirmasinya.**

Kontras di sini jauh lebih kecil: tiap lengan mengubah satu dimensi parameter —
ukuran huruf, jarak, atau lebar kolom — di atas copy yang identik. Di F253,
lengan H menggabungkan tiga dimensi sekaligus dan lengan M mengubah copy serta
menambahkan jejak kerja manusia. Lantai yang diukur di sini berlaku untuk
besaran kontras **ini**, dan tidak otomatis berpindah ke sana.

Yang F253 punya dan run ini tidak: pola yang sama berulang pada **tiga brief
yang bebas satu sama lain**. Bila peringkat sepenuhnya derau, H mendarat
terakhir di ketiganya kira-kira satu dari dua puluh tujuh kali.

Yang F253 **tidak** punya: lantai derau sama sekali. Sampai run ini, tidak satu
pun penilaian taste peringkat di proyek ini pernah diukur lantainya. Maka
konsekuensi paling penting PADAT-01 bukan tentang PADAT-01: **setiap run
peringkat berikutnya wajib membawa ulangan**, dan F253 layak diulang dengan
ulangan di dalamnya sebelum ia dipakai sebagai dasar keputusan apa pun.

## Amandemen yang lahir dari pengukuran

Sebelum satu lengan dibangun, posisi tiap blok control diukur dari DOM pada
1440×900: blok pendukung mulai di **y=1016** sedangkan lipatan **900**. Ia sudah
di luar layar pertama.

Karena itu lengan A1 dibatalkan — dimensinya tidak dapat ada. Dan konsekuensinya
mundur ke F253: lengan H **tidak pernah** memindahkan detail keluar dari layar
pertama, sebab tidak ada yang perlu dipindahkan. Layar pertama control sudah
memuat ≤3 tingkat perhatian yang R2 tuntut, jadi kepatuhan H terhadap
sub-aturan itu hampa dan paket H sesungguhnya berisi tiga dimensi, bukan empat.

## Validitas teknis

Keempat halaman lolos `vet.js` **kode 0**; delta replikat **0,00000** terhadap
**0,04523** (`REF-01/replicate-guard.json`); titik kerja 0,0738 · 0,0712 ·
0,0643 · 0,0680 terhadap **0,0600** (`TASTE-01/gate-g6-v3.json`).

Lengan dibangun `build-arms.py` dari control lewat substitusi eksplisit dengan
jumlah kemunculan ikut dikunci; build kedua identik byte. Copy identik terhadap
control pada ketiga lengan menurut `text-identity.py`, termasuk urutan dan
`aria-label`.

Sumber materi terkuat yang proyek ini punya: PDF SNI 01-2907-2008 diekstraksi
sendiri, sha256 `4bfaf727…eb4110ab`. Tally halaman diperiksa mesin dan lolos
pada percobaan pertama — pertama kali di proyek ini.

**Kepadatan, deskriptif dan dilarang memilih (§6):** 0,0738 · 0,0712 · 0,0643 ·
0,0680. Seluruh selisih antar-versi jauh lebih kecil daripada lantai replikat
0,04523; bahkan sebagai angka deskriptif keempatnya tak terbedakan.

## Dua kebocoran kebutaan yang tertangkap sebelum penilaian

1. Kuitansi publik sempat memuat pasangan kode ulangan. Bila penilai membacanya,
   ia tahu dua kartu itu identik — dan justru lantai yang hendak diukur hancur.
   Dipindah ke kunci tersegel; kuitansi kini hanya menyatakan syarat jarak
   terpenuhi.
2. Tombol board menunjuk `../runs/A2/index.html`, sehingga nama versi terbaca
   dari DOM. Tiap kartu kini disalin ke direktori berkode `blind/kartu/S0x/`.

Keduanya ditemukan oleh pemeriksaan sendiri, bukan oleh gerbang.

## Batas yang dinyatakan

Lantai diukur dari **satu** pasangan ulangan, jadi taksirannya kasar; satu
pasangan mendarat di dua ujung bisa saja kebetulan. Aturannya tetap berlaku
karena dipraregistrasi sebelum data, dan karena tanpa lantai yang lebih baik
tidak ada dasar memisahkan sinyal dari derau di sini.

Satu penilai, satu brief.

Keempat versi berbagi satu idiom visual kartu-dan-border. Pada sesi yang sama
penilai menegur bahwa halaman-halaman ini selalu kotak-kotak dan meminta ragam
bentuk. Kemiripan idiom adalah kandidat sebab mengapa peringkat tidak punya
pegangan, dan ia mengikat seluruh kesimpulan proyek ini sejauh ini: setiap
eksperimen hanya mengubah parameter **di dalam satu idiom**.
