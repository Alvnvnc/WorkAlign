# JUDGE-04 — uji taste 12 palet, buta

**Status:** selesai 16/16. Hasil ada di `results.md` dan `hasil-sortir.json`.
Run memiliki deviasi pembukaan kunci pada sisi operator setelah 13/16; baca
batas klaim sebelum memakai hasil.

Lengan taste dari COLOR-01. Dua belas palet sudah **constraint-valid**; yang
belum diketahui adalah apakah ada yang enak dilihat. Pemilihnya manusia — tidak
ada skor generator yang boleh mengurutkan palet di sini
(`ATURAN-HARNESS.md` §4).

Aturan lengkap dan sel tafsir dikunci di `praregistrasi.md`. Baca itu dulu bila
akan mengubah apa pun.

## Tiga langkah

1. **Sortir.** Buka `sortir.html` di browser (klik dua kali cukup — tidak perlu
   server). 16 kartu, tiga laci: KUAT / LEMAH / BUANG. Kemajuan tersimpan
   otomatis, jadi boleh ditutup dan dilanjutkan.
2. **Salin.** Setelah 16/16, tombol `buka pass 2` mengunci pass 1 dan
   menampilkan kartu KUAT berdampingan untuk diberi peringkat 1–3 (boleh
   dilewati). Lalu `salin hasil`, simpan sebagai `vonis.txt` di folder ini.
3. **Analisis.**

   ```sh
   python3 experiments/JUDGE-04/analyze-taste.py experiments/JUDGE-04/vonis.txt
   ```

   Skrip itulah yang membuka `kunci-buta.json`, bukan mata. Keluarannya ditulis
   ke `hasil-sortir.json`.

## Jangan dibuka sebelum sortir selesai

`kunci-buta.json` (kode → palet) dan `render-receipt.json` (sha256 per gambar
membocorkan pasangan kartu ulangan). Juga `themes.json`, `receipt.json`, dan
`results.md` COLOR-01 — angka teknis apa pun sebelum sortir adalah jangkar yang
mencemari vonis.

## Isi folder

| berkas | apa |
|---|---|
| `praregistrasi.md` | aturan, ukuran, dan sel tafsir — dikunci sebelum data |
| `stimulus.html` | spesimen buta; enam token masuk lewat query, tanpa nama tema/hex |
| `render-buta.js` | render 16 kartu × 2 viewport, tulis kunci + kuitansi |
| `buta/P##-{desktop,mobile}.png` | stimulus yang dinilai |
| `sortir.html` | lembar vonis tiga laci + pass 2 peringkat |
| `analyze-taste.py` | buka kunci, hitung laci + lantai derau ulangan |
| `kunci-buta.json` | kode → palet (**tersegel**) |
| `render-receipt.json` | sha256 sumber + hasil cek render (**tersegel**) |

## Bila registry berubah

Setiap perubahan `experiments/COLOR-01/themes.json` membuat stimulus basi:

```sh
node experiments/JUDGE-04/render-buta.js
```

Render ulang mengubah kunci dan seluruh gambar. Vonis lama **tidak boleh**
dipindahkan ke registry baru, dan hasil dari dua sha registry berbeda tidak
boleh digabung.

## Yang sudah diperiksa pada instrumen ini

Sumber: `render-receipt.json` (run 10 Agustus 2026, registry sha256
`b17ce880…`, `color-01-theme-search-v3-guard`).

- 32/32 gambar dirender, 16 kartu × 2 viewport;
- 0 kartu dengan token computed ≠ token registry;
- 0 overflow horizontal pada 1440×900 dan 390×844 — lantai overflow 1 CSS px;
- 0 kartu memuat teks id palet, nama tema, atau hex mana pun;
- 0 page error;
- jarak minimum antar salinan kartu ulangan 8 slot (wajib ≥ 5);
- 4 pasangan PNG byte-identik = tepat jumlah kartu ulangan yang dirancang.

`sortir.html` diuji lewat browser: 16 kartu tampil, semua gambar termuat,
pass 2 terkunci sebelum 16/16, pass 1 tidak bisa diubah setelah pass 2 dibuka,
sakelar desktop/mobile mengganti sumber gambar, dan kemajuan bertahan setelah
reload. Instrumen ini bukan artefak hero: ia tidak masuk korpus dan tidak
melewati `vet.js`.
