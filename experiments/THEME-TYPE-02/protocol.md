# THEME-TYPE-02 — silang tema terpilih dengan display font

## Status

Ditulis sebelum treatment, capture, blind key, dan hasil ada. Jurnal pembukaan:
`halusinasi/86.md`. THEME-TYPE-01 tetap dibekukan dan tidak disunting sebagai
input fase B.

## Pertanyaan

Apakah pilihan display font bergantung pada tema `grove` versus `nocturne`, dan
adakah satu pasangan proyek yang menang koherensi tanpa membayar readability?

Ini pilot 2x2 pada satu specimen dan satu penilai. Ia bukan uji taste populasi,
expertise, atau universalitas.

## Treatment

Sumber tunggal adalah `treatments.json`.

### Tema

- G: `grove`, peringkat pertama fase A.
- N: `nocturne`, peringkat kedua fase A.

Keduanya dirujuk dari `THEME-TYPE-01/themes.json` dan `themes.css`, tidak disalin.
Keabsahan seleksinya harus dibuktikan oleh `THEME-TYPE-01/verdict.json`,
`blind-key.json`, dan `decision.json`.

### Typeface

- T0: Adwaita Sans untuk display, body, dan UI.
- T1: C059 untuk display; Adwaita Sans untuk body dan UI.
- Kedua treatment: JetBrains Mono untuk data/code.

Binary dan SHA font dirujuk dari TYPE-COLOR-01. Bukti bentuk glyph diimpor dari
TYPE-COLOR-02 dan seluruh computed family serta `document.fonts.check()` diuji
lagi pada capture.

## Specimen dan injeksi

`THEME-TYPE-01/specimen.html` dipakai langsung tanpa salinan atau suntingan.
Capture memilih tema melalui query yang sudah dibekukan, lalu menginjeksi satu
blok CSS tipografi menurut treatment. Blok itu hanya menetapkan display, body,
dan mono; tidak boleh mengubah ukuran, weight, tracking, spacing, warna, atau
markup.

## Ukuran teknis

1. Lock dan vet THEME-TYPE-01 harus segar.
2. Dua PNG desktop per sel wajib identik byte sebagai lantai capture.
3. Untuk font yang sama, seluruh bounding box wajib identik antara grove dan
   nocturne; warna tidak boleh mengubah geometri.
4. Nol page error, failed request, dan overflow horizontal pada desktop
   1440x900 serta mobile 390x844.
5. Enam computed color role harus cocok registry tema.
6. Computed display/body/mono harus cocok treatment; path, SHA binary,
   `document.fonts.check()`, dan bukti glyph harus lulus.
7. Perubahan wrap/geometri T0 lawan T1 dilaporkan, bukan diperbaiki per-arm.

Tidak ada skor gabungan. Lolos teknis bukan bukti pasangan bagus.

## Pemilih manusia

Empat capture desktop replicate-1 dipetakan ke kode buta hanya setelah semua
ukuran teknis lulus. Alvn memberi dua ranking lengkap:

1. koherensi font + tema sebagai satu desain;
2. readability/hierarki.

Aturan keputusan:

- satu sel dipilih bila menang koherensi dan tidak kalah readability;
- bila pemenang font berubah antara grove dan nocturne, catat kandidat
  interaksi font x tema;
- bila font yang sama berada di atas alternatifnya pada kedua tema, catat efek
  font yang tidak bergantung tema pada specimen ini;
- konflik atau seri berarti tidak ada satu pasangan final.

Pemetaan tidak dibuka sebelum vonis tersimpan. Satu penilai dan satu specimen
hanya memberi keputusan proyek.

## Prediksi sebelum render

- P1: tema tidak mengubah geometri di dalam treatment font yang sama.
- P2: T1 mengubah bentuk atau geometri headline terhadap T0 pada kedua tema;
  body dan mono tetap family yang sama.
- P3: seluruh capture desktop stabil byte dan mobile bebas overflow.
- P4: ketiga font terbukti terpakai melalui bukti gabungan.

Tidak ada prediksi arah taste atau interaksi.

## Kriteria berhenti

1. Drift pada input fase A, protokol, treatment, font, atau capture membatalkan
   run.
2. Capture one-shot; sesudah lock tidak ada repair.
3. Kegagalan teknis menutup board buta dan dilaporkan apa adanya.
4. Tidak ada perubahan per-cell setelah satu screenshot terlihat.
5. Run berhenti saat board valid tersedia untuk vonis manusia.
