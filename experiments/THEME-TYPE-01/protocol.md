# THEME-TYPE-01 — seleksi tema sebelum silang tipografi

## Status

Ditulis sebelum generator, specimen, capture, blind key, dan hasil ada. Jurnal
pembukaan: `halusinasi/85.md`. Eksperimen COLOR dan TYPE-COLOR lama tidak
disunting.

## Pertanyaan

Dari empat domain warna yang tidak semuanya krem, dua mana yang layak dibawa ke
uji interaksi tipografi proyek?

Ini pilot keputusan desain pada satu specimen dan satu penilai. Ia tidak menguji
universalitas, expertise, atau taste populasi.

## Fase A — treatment warna

Sumber tunggal treatment adalah output `themes.json` dari `build-themes.py`:

- `tide`: cool light, merujuk `tide-1` di registry COLOR-01;
- `grove`: botanical, merujuk `grove-1`;
- `orchid`: chromatic editorial, merujuk `orchid-1`;
- `nocturne`: dark, dengan ground/surface/ink/muted dari COLOR-05 dan dua sinyal
  proyek yang divalidasi ulang.

Setiap arm tepat memiliki role `ground`, `surface`, `ink`, `muted`, `accent`, dan
`support`. Light arm mengimpor record beserta validasi registry, bukan menyalin
ulang logika kelayakan. Dark arm harus lulus `contrast_checks()` dan
`cvd_checks()` dengan mengimpor langsung `COLOR-01/search-palette.py`. Semua
ambang dibaca dari modul sumber pada runtime dan direkam bersama hash sumber;
tidak ada konstanta ambang di eksperimen ini.

## Tipografi tetap

- Display, body, dan UI: Adwaita Sans.
- Data/code: JetBrains Mono.

Binary font dan hash merujuk treatment TYPE-COLOR-01, lalu diperiksa ulang pada
capture. Fase A tidak boleh memuat C059 karena pertanyaannya hanya warna.

## Specimen

Satu halaman baru tentang audit jalur pejalan kaki kota. Markup, copy, ukuran,
weight, tracking, spacing, komponen, dan viewport identik pada empat arm. Halaman
hanya membaca enam color role dan dua font role. Tidak ada CSS per-arm selain
nilai custom property yang dihasilkan `themes.css`.

Komponen wajib: headline, prosa, CTA, dua seri chart dengan label langsung dan
pola berbeda, ringkasan data, kartu temuan, serta ledger. Cue bentuk/pola tetap
hadir agar informasi tidak bergantung pada warna.

## Ukuran teknis

1. Generator memverifikasi provenance dan seluruh guard setiap arm.
2. Dua PNG desktop per arm wajib identik byte; ini lantai capture.
3. Seluruh bounding box elemen ukur wajib identik lintas tema.
4. Nol page error, failed request, dan overflow horizontal pada desktop
   1440x900 serta mobile 390x844.
5. Enam computed color role harus sama dengan registry output.
6. Font family, `document.fonts.check()`, path, dan SHA binary harus cocok sumber.
7. Artefak hero final wajib lulus `vet.js` dan `vet-check.py` dengan SHA segar.

Tidak ada skor gabungan. Lolos teknis bukan bukti tema bagus. Setiap angka yang
dilaporkan menyebut sumber berkas dan lantai deraunya.

## Pemilih manusia

Empat capture desktop replicate-1 dipetakan ke kode buta dalam urutan hash hanya
setelah seluruh ukuran teknis lulus. Alvn memberi dua ranking lengkap:

1. koherensi tema dengan isi dan struktur specimen;
2. readability/hierarki.

Dua tema diteruskan ke fase B berdasarkan keputusan manusia. Gerbang teknis
dilarang menjadi pemilih best-of-n. Pemetaan tidak dibuka sebelum vonis disimpan.

## Fase B — belum dijalankan

Dua tema hasil fase A kelak membentuk 2x2 dengan:

- T0: Adwaita Sans untuk display/body/UI;
- T1: C059 untuk display dan Adwaita Sans untuk body/UI.

JetBrains Mono tetap untuk data/code. Fase B membutuhkan protokol dan lock baru;
ia bukan bagian capture fase A ini.

## Prediksi sebelum render

- P1: warna tidak mengubah satu bounding box pun.
- P2: seluruh capture desktop stabil byte dan mobile bebas overflow.
- P3: keempat arm lulus guard dari sumber COLOR-01 tanpa pelonggaran.
- P4: Adwaita Sans dan JetBrains Mono terbukti terpakai, bukan hanya
  dideklarasikan.

Tidak ada prediksi arah taste.

## Kriteria berhenti

1. Maksimum lima iterasi specimen sebelum lock; sesudah lock tidak ada repair.
2. Drift input setelah lock membatalkan run.
3. Kegagalan teknis dilaporkan dan board buta tetap tertutup.
4. Tidak ada perubahan per-arm setelah satu capture terlihat.
5. Fase A berhenti setelah board valid tersedia untuk keputusan Alvn; pemetaan
   tetap tersegel.
