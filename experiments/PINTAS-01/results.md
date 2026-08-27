# PINTAS-01 — hasil

21 Agustus 2026. Praregistrasi `protocol.md` sha
`9662a97a0acdfcb2e630d08d843a18fa6785abb7b20df54643d75616486258ee`, ditulis
sebelum satu ciri dihitung. Jurnal pembuka `halusinasi/102.md` sha `561c6422…`.

Tanpa data baru, tanpa agent, tanpa manusia ditanya. Populasi, fungsi AUC, benih,
dan bootstrap **diambil apa adanya** dari JUDGE-03.

## Penjaga lebih dulu — dan ia mendarat persis

§3 menuntut pipeline ini mereproduksi baseline density F227 sebelum satu ciri baru
boleh dilaporkan:

> **density AUC dihitung ulang = 0,7853** · F227 = **0,7853** · toleransi ±0,0002
> → **LULUS**

Populasi juga cocok menurut konstruksi: **17 H lawan 40 T**, dibaca dari
`JUDGE-03/kunci-buta.json`, ke-57 PNG-nya ada.

## Hasil — dan ia melawan dugaan saya

| ciri sepele | AUC | CI 95% | arah |
|---|---:|---|---|
| rata saturasi | **0,6897** | [0,5294 · 0,8250] | H > T |
| gini kepadatan tepi | 0,6515 | [0,4647 · 0,8235] | T > H |
| entropi warna | 0,6485 | [0,4912 · 0,7912] | H > T |
| fraksi piksel rata | 0,6103 | [0,4441 · 0,7676] | T > H |
| entropi luminans | 0,5441 | [0,3956 · 0,6912] | H > T |
| fraksi gradien halus | 0,5426 | [0,3691 · 0,7118] | H > T |
| fraksi nyaris putih | 0,5279 | [0,3500 · 0,7015] | T > H |
| jumlah warna berbeda | 0,5154 | [0,3647 · 0,6750] | H > T |
| — *density (baseline F227)* | *0,7853* | *[0,6397 · 0,9088]* | — |
| — **hakim (F227)** | **0,9831** | **[0,9529 · 1,0000]** | — |

**Tidak satu pun** dari delapan ciri menyentuh selang hakim. Yang terbaik, rata
saturasi, bahkan **tidak mengalahkan density** — jadi sel §5 tentang "baseline
terlalu lemah" **tidak menyala**.

Dugaan yang saya bawa masuk — bahwa AUC 0,9831 mungkin sekadar menghitung foto —
**tidak didukung**. Delapan pendeteksi-foto sepele yang saya susun tidak
memisahkan populasi ini sama sekali. Pembacaan yang jujur: templat pasar
tampaknya **juga** memakai foto, jadi "punya foto" bukan pintasan di sini.

## Sel yang menyala — dan ia yang lemah

> ciri terbaik jelas di bawah selang hakim → pintasan dalam daftar ini tidak
> menjelaskan keunggulan hakim. **Bukti lemah** (§6).

Asimetri itu dikunci **sebelum** angkanya ada, justru supaya saya tidak bisa
berdiri di sini dan menyebutnya kemenangan: daftar cirinya **saya pilih sesudah**
mengetahui hasil F227, dan tidak pernah bisa lengkap. **Menemukan pintasan akan
menjadi bukti kuat; tidak menemukannya adalah bukti lemah.** Dilarang dilaporkan
sebagai "tidak ada pintasan".

## Pintasan terkuat yang tersisa TIDAK diuji ronde ini — dan F227 sudah menamainya

`JUDGE-03/hasil-hakim.json` memuat peringatannya sendiri:

> *"Sebagian sinyal hakim mungkin PENGENALAN MEREK — nama/logo perusahaan nyata ada
> di piksel dan mungkin dikenal model dari pelatihan. Sah untuk menilai situs
> nyata; TIDAK tersedia pada artefak agent berperusahaan fiktif."*

Ronde ini menguji pintasan **statistik-piksel**, bukan pintasan **semantik**.
Pengenalan merek hidup di piksel yang sama tetapi tidak dapat ditangkap oleh
histogram warna atau tekstur lokal. Jadi hipotesis pintasan yang paling kuat tetap
**terbuka**, dan F227 sudah mengarahkan ujinya sendiri ke fase 2 — yang kemudian
**runtuh** (F228: 120/120 "PRODUKSI").

Itu menempatkan keadaan sebenarnya: keunggulan hakim **selamat dari serangan
piksel malam ini**, dan **tetap belum menunjukkan transfer** ke kasus pakai yang
kita butuhkan.

## Yang ronde ini TIDAK katakan

- **Bukan** "hakim menilai taste". Ia hanya menyingkirkan delapan penjelasan sepele.
- **Bukan** klaim tentang isi kepala hakim (§7).
- **Bukan** izin memakai AUC 0,9831 sebagai pemilih. ATURAN-HARNESS §4 tidak
  berubah.

## Berkas

`protocol.md` sha `9662a97a…` · `ciri.py` · `ciri.json` (57 × 9 besaran) ·
`auc.py` · `hasil.json` · `ukur/ukur.json` (keluaran `detail-density.js`).
