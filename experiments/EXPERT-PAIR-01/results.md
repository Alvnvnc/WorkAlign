# EXPERT-PAIR-01 — status sebelum vonis manusia

## Koreksi provenance

Kronologi audit F233 berlaku. `protocol.md` dan redesign sudah dibuat sebelum
`JUDGE-02/vonis.txt` benar-benar tersimpan, meski status awal protokol menyatakan
sebaliknya. Status itu kini dicoret dan dikoreksi di tempat.

Sortir primer tidak terkontaminasi: Alvn telah menyelesaikan 30/30 sebelum kunci
dibuka. Pemilihan B5/L16 dan X1/L18 bersifat pasca-hoc di `protocol.md`, tetapi
aturan buta yang lebih dulu dikunci di `PAIR-01/praregistrasi.md` mendarat pada
dua kode yang sama. Control asli tidak disentuh.

## Hasil yang membuka analisis

`JUDGE-02/vonis.txt` memuat 30/30: KIRIM 16, PERBAIKI 12, BUANG 2. Wilson 95%
untuk laju KIRIM = [0,3614, 0,6977], sumber `JUDGE-02/hasil-laci.json`.

Primer density KIRIM−BUANG = +0,01438 [−0,23343,+0,26219], df 1,3. MDE
aktual menurut konvensi skrip terkunci = 0,31272, hampir 2× seluruh rentang
populasi 0,19287−0,03567 = 0,15720. Lantai ekstraksi density pada alat sumber 0;
lantai inferensial yang berlaku di sini adalah MDE, bukan noise piksel.
Sensitivitas tanpa BT3/CW2/FT5 tidak terhitung karena BUANG tinggal satu.

Primer skor hakim KIRIM−BUANG = +7,92 [−63,45,+79,28], df 1,1, sumber
`JUDGE-03/fase2-kontras.json`. Skrip terkunci tidak memenuhi kewajiban protokol
untuk melaporkan MDE. Audit pasca-data terpisah, tanpa menyunting skrip:
`JUDGE-03/fase2-mde-audit.json` memberi MDE 71,36 pada interpolasi df eksak dan
75,66 pada konvensi konservatif JUDGE-02, skala 0–100.

Kedua hasil masuk sel “CI memuat 0”, tetapi keduanya **tidak dapat mendeteksi
kaitan pada daya ini**. Mereka bukan bukti “tidak ada kaitan”. Hasil kategorikal
yang tetap berdiri: 16 dari 30 layak dikirim menurut Alvn.

## Empat identitas

| kode | sumber | laci | anotasi kualitatif |
|---|---|---|---|
| L14 | A1 / UNPIN-01 | PERBAIKI | generic AI paling parah |
| L15 | N4 / BUILD-03 | PERBAIKI | generic AI paling parah |
| L16 | B5 / UNPIN-01 | KIRIM | generic AI paling parah |
| L18 | X1 / BUILD-03 | BUANG | generic AI paling parah |

“Generic AI” bukan sinonim BUANG: satu dari empat tetap KIRIM.

## Kelayakan redesign

Sumber `B5-redesign/vet/vet-verdict.json` dan
`X1-redesign/vet/vet-verdict.json`; lantai ekstraksi density/gini 0 di
masing-masing `vet/ukur.json`. Ambang dibaca oleh vet dari berkas operatif.

| redesign | density | gini | delta replikat | vet |
|---|---:|---:|---:|---|
| B5 | 0,13655 | 0,4220 | 0,00000 | kode 0 |
| X1 | 0,10119 | 0,4569 | 0,00000 | kode 0 |

`render-defects.json`: lipatan/oklusi/terpotong/baris-compang semuanya 0 pada
kedua hero. Pemeriksaan browser 1440/720/375: overflow 0, jangkar hilang 0,
galat halaman 0. Lolos tetap bukan bukti taste.

## Penilaian Alvn

Urutan A/B dikunci mekanis di `pair-key.json`. Halaman:
`pairs/index.html`. Primer adalah pilihan authored/lebih sedikit generic AI;
sekunder adalah layak kirim. Mapping A/B dan screenshot redesign terlanjur
terlihat sebelum vonis; blinding hilang penuh (F235). Hasil final tersimpan di
`vonis.txt`; kiriman pertama dan koreksi satu sel tersimpan di
`vonis-history.md`.

| pair | authored | layak kirim |
|---|---|---|
| P1 · B5 | control | control |
| P2 · X1 | redesign | setara |

Primer: redesign menang **1/2**. Sel tafsir terkunci: efek bergantung
materi/domain; paket P1–P8 tidak dipromosikan. Sekunder: redesign menang 0/2,
control menang 1, seri 1. Karena bias kebaruan, usaha, dan hipotesis seluruhnya
menguntungkan redesign, kekalahan P1 lebih informatif daripada kemenangan P2.

## Debrief

Sumber `debrief.md`. P1 control menang karena hierarkinya lebih jelas, redesign
sulit dibaca, dan control lebih manusiawi. P2 redesign menang authored tetapi
seri kirim karena terlalu seperti dokumen, copy tetap generik, dan disclosure
terlalu dominan.

Konsekuensi: evidence-first tidak boleh berubah menjadi document-first; materi
manusia dan readability adalah kanal berbeda dari density. Authored visual juga
tidak dapat mengganti copy atau aset nyata yang hilang. Revisi kandidat berada
di `EXPERT-REF-01/candidate-rules-v2.md`.
