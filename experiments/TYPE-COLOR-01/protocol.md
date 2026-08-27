# TYPE-COLOR-01 — memilih pasangan huruf dan warna sebagai desain

## Status

Ditulis sebelum specimen, capture, blind key, dan hasil ada. Jurnal pembukaan:
`halusinasi/83.md`. COLOR-01 sampai COLOR-06 tidak disunting.

## Pertanyaan

Font mana yang harus dipakai **bersama** sistem warna, bukan dipilih terpisah?

Ini pilot keputusan desain 2x2 pada satu specimen baru. Ia memisahkan efek font,
efek color system, dan kandidat interaksi. Ia tidak menguji universalitas,
expertise, atau taste populasi.

## Treatment

Sumber tunggal: `treatments.json`.

### Typeface

- **T0, UI sans:** Adwaita Sans untuk display dan body; JetBrains Mono untuk
  data/code.
- **T1, editorial pair:** C059 untuk display; Adwaita Sans untuk body/UI;
  JetBrains Mono untuk data/code.

T1 bukan “font terbaik”. Ia kandidat proyek dari F81-F83: font bernama, lokal,
dan sudah terbukti berbeda dari fallback. T0 menjaga body sama dan hanya
menghilangkan pergantian family pada display, sehingga treatment tidak
mencampur seluruh tipografi sekaligus.

### Color

- **C0:** COLOR-03 arm A1, derivasi sRGB enam-token.
- **C1:** COLOR-03 arm B, semantic grammar berbasis ramp.

Keduanya dirujuk, tidak disalin atau disunting. Nilai ambang tetap dibaca dari
sumber COLOR yang berlaku; tidak ada angka ambang di berkas ini.

## Specimen baru

Satu halaman “field evidence brief” yang belum dipakai COLOR-01 sampai COLOR-06.
Markup, copy, ukuran, weight, tracking, spacing, dan komponen identik di empat
sel. Halaman hanya boleh membaca `--font-display`, `--font-body`, `--font-mono`,
dan `--color-*`; tidak ada perbaikan per-arm.

Komponen wajib: headline editorial, prosa, inline link, CTA, tiga status,
ringkasan data, chart tiga seri dengan direct label + tiga pola, tabel, code/data,
focus ring, dan avatar. Ini memberi font display, body, UI, serta mono pekerjaan
yang berbeda di atas beberapa color role.

## Ukuran teknis, terpisah

1. **Font provenance:** ketiga file font di-hash; Chrome harus melaporkan family
   yang diminta dan `document.fonts.check()` harus benar.
2. **Fallback proof:** family bernama harus mengubah lebar probe terhadap generic
   tail. Angka dilaporkan bersama lantai subpiksel alat sumber F82-F83.
3. **Capture floor:** dua PNG desktop per sel wajib identik byte.
4. **Color invariance:** untuk font yang sama, seluruh bounding box elemen ukur
   C0 dan C1 wajib identik. Warna tidak boleh mengubah geometri.
5. **Font consequence:** wrap, line count, bounding box, overflow, dan document
   height T0/T1 dilaporkan, bukan “diperbaiki”.
6. **Render validity:** nol page error, failed request, dan overflow horizontal
   pada desktop 1440x900 serta mobile 390x844.
7. **Token resolution:** semua 37 color role dan tiga font role resolve.

Tidak ada skor gabungan. Lolos teknis tidak berarti pasangan bagus.

## Pemilih manusia

Empat capture desktop disalin ke kode buta dalam urutan hash. Alvn menilai dua
pertanyaan terpisah:

1. koherensi font + color sebagai satu desain;
2. readability/hierarki.

Aturan keputusan:

- bila satu sel menang koherensi dan tidak kalah readability, sel itu kandidat
  yang digunakan;
- bila pemenang font berubah antara C0 dan C1, catat **kandidat interaksi**;
- bila font yang sama menang di kedua color system, baca sebagai efek font yang
  tidak bergantung pada warna pada specimen ini;
- seri atau konflik koherensi/readability berarti belum ada keputusan.

Satu penilai dan satu specimen hanya menghasilkan keputusan proyek, bukan temuan
umum. Pemetaan buta tidak dibuka sebelum vonis tersimpan.

## Prediksi sebelum render

- P1: color tidak mengubah satu bounding box pun di dalam font yang sama.
- P2: T1 mengubah lebar atau wrap display terhadap T0 di kedua color system;
  body dan mono tetap identik menurut konstruksi.
- P3: seluruh capture desktop stabil byte dan seluruh render mobile bebas
  overflow.
- P4: C059, Adwaita Sans, dan JetBrains Mono lolos bukti family terpakai, bukan
  hanya dideklarasikan.

Tidak ada prediksi arah taste. Menulis arah itu tanpa data manusia sebelumnya
akan menjadi tebakan yang menyamar sebagai hipotesis.

## Kriteria berhenti

1. Sesudah lock, drift pada protokol, treatment, sumber color, font binary, atau
   specimen membatalkan run.
2. Maksimum lima iterasi sebelum lock specimen; sesudah lock tidak ada repair.
3. Tidak ada perubahan per sel setelah satu capture terlihat.
4. Kegagalan teknis dilaporkan; tidak boleh diperbaiki dengan mengubah sel saja.
5. `vet.js` tidak berlaku kecuali specimen dipromosikan menjadi artefak hero.
