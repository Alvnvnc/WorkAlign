# Workalign

Riset tentang **apakah mutu visual halaman web dapat diukur**, dan apa yang
terjadi ketika seseorang mencoba mengukurnya dengan jujur.

> **English:** A research harness for measuring whether landing-page artifacts are
> non-generic. Its central result so far is negative and deliberately preserved:
> the gate measures feasibility, noise, and capture validity — **it does not
> measure quality**, and no automated judge has yet earned the right to select.

## Yang membuat repo ini tidak biasa

Repo ini menyimpan **kegagalannya sendiri**. 270+ temuan bernomor di
[`experiments/FINDINGS-INDEX.md`](experiments/FINDINGS-INDEX.md), dan 109 jurnal
di [`halusinasi/`](halusinasi/) yang **dibuka sebelum** eksperimennya berjalan —
termasuk deklarasi arah kontaminasi, praregistrasi yang diamandemen beserta
sha256 sebelum dan sesudah, serta ronde-ronde yang hasilnya menghukum hipotesis
orang yang menjalankannya.

Tiga hal yang tidak bisa ditawar, selengkapnya di
[`ATURAN-HARNESS.md`](ATURAN-HARNESS.md):

1. **Satu pintu.** Artefak belum selesai sebelum `node experiments/tools/vet.js`
   keluar kode 0 dan vonisnya segar (sha256 cocok).
2. **Ambang dibaca, tidak pernah disalin.** Dari `gate-g6-v3.json` dan
   `replicate-guard.json`, bukan dari ingatan atau prompt (F169).
3. **Lolos gerbang ≠ bagus.** Pada titik kerja sekarang gerbang meloloskan 85%
   keluaran agent dan 62% templat pasar (F216). Slot pemilih **sengaja kosong**.

## Isi

| Direktori | Isi |
|---|---|
| `experiments/tools/` | instrumen: `vet.js`, `design-rules.js`, `structural-audit.js`, `detail-density.js`, `shot.js`, dll |
| `experiments/<RONDE>/` | praregistrasi (`protocol.md`), vonis, kuitansi sha256, hasil |
| `halusinasi/` | jurnal bernomor, satu per hal baru yang dimulai |
| `ATURAN-HARNESS.md` | hukum harness — sumber tunggal |
| `experiments/LOOP-PROTOCOL.md` | kriteria berhenti, gerbang G1–G3 |
| `experiments/FINDINGS-INDEX.md` | registri temuan bernomor |

## Yang SENGAJA tidak ada di repo ini

Repo ini adalah versi kurasi. Yang dibuang, beserta alasannya:

- **Salinan situs produksi pihak ketiga dan templat komersial** (~90 MB).
  Halaman itu karya orang lain dan tidak diterbitkan ulang di sini. Yang **tetap
  ada** adalah metadata milik riset ini: berkas `*.prov.json` memuat URL, sha256,
  dan tanggal tangkapan, sehingga setiap angka tetap dapat ditelusuri ke
  sumbernya.
- **Render PNG turunan** (~330 MB): tangkapan replikat, deret bingkai, kartu
  penilaian. Semuanya dapat dibuat ulang dari HTML + `shot.js`, dan **sha256-nya
  sudah tercatat** di berkas vonis/kuitansi masing-masing.

Peringatan reproduksi yang jujur: **render tidak identik antar-mesin.** F271
mengukurnya — artefak ber-sha256 sama menghasilkan density berbeda 0,00333 antara
dua mesin (Chrome 149 vs 152; `system-ui` → Noto Sans vs DejaVu Sans), pada lantai
derau 0,00000. Membuat ulang PNG di mesin lain akan mendekati, bukan menyamai.

## Menjalankan

```bash
cd experiments/tools && npm i          # @huggingface/transformers + playwright
node experiments/tools/vet.js <artefak.html> <dir>/vet
python3 experiments/tools/vet-check.py <artefak.html>   # periksa kesegaran vonis
```

`vet.js` menuntut `/usr/bin/google-chrome-stable`. Kode keluar: `0` lolos ·
`1` gagal gerbang · `2` halaman galat · `3` tak stabil antar-replikat.

## Status

Belum ada klaim mutu yang berdiri. Yang berdiri: kelayakan, lantai derau,
saringan halaman-galat, penjaga replikat, dan sebuah buku besar kegagalan.

## Lisensi

Belum ditetapkan. Tanpa berkas lisensi, hak cipta default berlaku penuh.
