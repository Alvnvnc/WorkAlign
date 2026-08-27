# JUDGE-06 — hasil

21 Agustus 2026. Praregistrasi `protocol.md` sha
`7c06a01e4e26a1cfdaa530377ffd9e7c23c47da58d282e39a7773eb1a6b0b864`, ditulis
sebelum satu hakim dijalankan. Jurnal pembuka `halusinasi/103.md` sha `c084c58f…`.
`analisis.py` sha `aa20670d…` ditulis dan di-hash **sebelum** satu jawaban hakim
mendarat.

Tidak ada halaman dibangun, tidak ada manusia ditanya. Empat invokasi independen,
prompt identik dengan lengan A JUDGE-05.

## Lantai hakim lebih dulu (§6.4)

| besaran | nilai |
|---|---|
| bias posisi, 12 kartu identik × 4 invokasi | sisi **A 27 · B 21** dari 48 · CI95 [0,4228 · 0,6930] · p dua-sisi **0,4709** → tidak ada bukti bias posisi |
| test-retest antar-invokasi (26 tak-identik) | rata **0,7692** · min 0,6538 · maks 1,0 |
| bias panjang | **tidak berlaku** — lihat di bawah |

**Probe bias panjang tidak dapat dijalankan, dan sebabnya sifat korpusnya.**
Selisih jumlah kata antar-kartu adalah **0 pada seluruh 26 perbandingan**: tiap
pasangan menahan copy konstan menurut rancangan ronde asalnya (F253 menyebut
lengan readability terisolasi sampai ke **multiset kata**). Jadi tidak ada ragam
panjang untuk dikorelasikan. Ini **tidak berlaku**, bukan **nol** — dan versi
pertama skrip mencetaknya sebagai `None`, yang ambigu; sebabnya didiagnosis dan
dilaporkan di sini alih-alih ditambal diam-diam.

## Hasil (§6.1)

| | cocok | proporsi | CI 95% Wilson | p eksak dua-sisi | plafon |
|---|---:|---:|---|---:|---:|
| **agregat 26 tak-identik** | **8/26** | **0,3077** | [0,1650 · 0,4999] | **0,0755** | 0,7222 |
| J — jarak preferensi terbesar | 2/9 | 0,2222 | [0,0632 · 0,5474] | 0,1797 | 0,7778 |
| D | 3/9 | 0,3333 | [0,1206 · 0,6458] | 0,5078 | 0,6667 |
| BAHASA-01 | 1/4 | 0,2500 | [0,0456 · 0,6994] | 0,6250 | tidak terukur |
| EXPERT-PAIR-03 | 2/4 | 0,5000 | [0,1500 · 0,8500] | 1,0 | tidak terukur |

Per invokasi: **13 · 8 · 13 · 8** dari 26.

**Brier 0,3620**, terhadap acuan pemeramal tetap 0,5 = **0,2500** dan oracle pada
plafon 0,7222 = 0,2006. Hakim ini **lebih buruk daripada pemeramal yang selalu
menjawab 0,5** — kalibrasi 0,1804, resolusi hanya 0,0322.

**Selang Wilson dan uji eksak tidak sepakat, dan yang eksak yang dipakai.**
Wilson memberi batas atas 0,4999 (nyaris mengecualikan 0,5); uji binomial eksak
memberi **p = 0,0755**, tidak menolak kebetulan pada α 0,05. Pada n = 26 yang
eksak lebih dipercaya. Maka pernyataan yang jujur: **hakim tidak dapat dibedakan
dari kebetulan**, dengan titik taksirnya di bawah kebetulan.

## Sel yang menyala — dua, dan yang kedua lebih spesifik

Dikunci di §7 sebelum satu hakim dijalankan:

> **gagal** → **tidak informatif**: daya 0,719 bahkan pada hakim seakurat oracle.
> DILARANG disimpulkan sebagai "hakim AI tidak bekerja".

> **kesepakatan ≈ 0,5 atau di bawahnya pada J** → ini **bukan sekadar gagal**:
> hakim gagal pada pasangan termudah yang proyek ini punya. **Jalur hakim untuk
> tugas ini DITUTUP sampai alat lain diusulkan.**

Keduanya menyala. Yang kedua lebih spesifik dan ia yang mengikat.

**Dan batasnya wajib ikut**: J punya **9** penyajian dan p eksaknya **0,18**.
"Ditutup" berarti **ditutup oleh aturan keputusan yang kami kunci di muka**, bukan
"terbukti tidak berguna" — pemisahan yang sama yang MODEL-01 buat: aturan
keputusan boleh mengikat tanpa signifikansi.

## Yang ini katakan bila digabung dengan JUDGE-05

Lantai hakim di JUDGE-05 (kartu KONSEP-01) memberi test-retest **1,0000 persis**
pada 18 perbandingan tak-identik. Di sini, pada pasangan J dan D, ia **0,7692**.

Bedanya bukan kebetulan alat: lengan KONSEP-01 terpisah **1,6–12,7×** di atas
sasaran bangun, sedangkan J dan D adalah pasangan yang sengaja berdekatan. Jadi
**hakim, seperti manusia, konsisten pada pasangan berjauhan dan goyah pada yang
berdekatan.** Yang berbeda: pada pasangan berjauhan pun ia **tidak menyepakati**
manusia.

## Satu angka yang saya laporkan lalu larang dipakai

Bila jawaban hakim **dibalik**, kesepakatannya menjadi **18/26 = 0,6923**.

Itu dicatat karena menyembunyikannya akan tidak jujur — dan **dilarang dipakai
sebagai hasil**. Membalik tanda sesudah melihat data adalah persis jalur bercabang
yang seluruh disiplin repo ini tolak. Jalur sahnya satu: **praregistrasikan
hipotesis tanda-terbalik dan ujinya pada data BARU.** Sampai itu dilakukan, angka
0,6923 bukan apa-apa.

## Yang TIDAK berubah

- **Segel JUDGE-05 tetap utuh.** Ronde ini tidak menyentuhnya, dan ramalan
  KONSEP-01 tetap tersegel sampai kedua vonis Alvn tersimpan.
- **ATURAN-HARNESS §4 tidak berubah.** Slot pemilih tetap manusia.
- Tidak ada klaim tentang mutu lengan mana pun.

## Berkas

`protocol.md` sha `7c06a01e…` · `manifes.json` (38 perbandingan, memuat sisi
jawaban manusia) · `analisis.py` sha `aa20670d…` · `hasil.json` · jawaban hakim
`A-1..A-4` sha `d5c55cc9…` `8c43cd43…` `9a5daef7…` `14b949bd…`.
