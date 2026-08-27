# PAIR-01 — praregistrasi uji redesign berpasangan

> **STATUS: DILEBUR KE `EXPERT-PAIR-01/protocol.md` (F233).** Berkas ini ditulis
> tanpa tahu `EXPERT-PAIR-01/` sudah ada sejak 10 Agustus 01:11. Yang **tetap
> berlaku** dari sini hanya §2 — aturan pemilihan buta, satu-satunya bagian yang
> dikunci sebelum kunci-buta disentuh, dan karenanya peredam pasca-hoc bagi
> pemilihan di berkas itu. §3–§4 **tidak berlaku**: protokol dan sel tafsir yang
> memerintah adalah `EXPERT-PAIR-01/protocol.md`, yang ditulis sebelum artefak
> redesign ada. Tidak ada dua hukum untuk satu uji.

Ditulis **sebelum** `JUDGE-02/kunci-buta.json` dibuka (10 Agustus 2026), sesudah
kedua analisis JUDGE-02/JUDGE-03 selesai dan hasilnya tertulis. Urutan ini
disengaja: memilih kasus sesudah melihat identitas adalah pilihan pasca-hoc.

## 1. Kolam kasus

L14, L15, L16, L18 — anotasi kualitatif Alvn pasca-sortir ("generic AI paling
parah", `halusinasi/69.md`). Statusnya pasca-label, bukan undian; ini diakui
sebagai keterbatasan, bukan disembunyikan.

Vonis laci keempatnya (dari `JUDGE-02/vonis.txt`, dicatat sebelum kunci dibuka):
L14 PERBAIKI · L15 PERBAIKI · L16 **KIRIM** · L18 BUANG. L16 masuk laci teratas
sekaligus disebut generic — ketidakcocokan itu dicatat apa adanya.

## 2. Aturan pemilihan dua kasus, dikunci

Berlaku berurutan, berhenti di aturan pertama yang menyisakan tepat dua:

1. **Dapat diedit.** Sumber HTML artefak ada di repo dan merender. Yang tidak
   memenuhi ini gugur lebih dulu — tanpa sumber tidak ada kontrol.
2. **Lengan berbeda.** Bila lebih dari dua lolos (1), ambil pasangan dari dua
   lengan berbeda, supaya hasilnya bukan keanehan satu lengan.
3. **Tanpa tangan.** Bila masih seri, urut `sha256(kode + "PAIR-01-20260810")`
   menaik, ambil dua pertama.

## 3. Rancangan

Per kasus: **kontrol = artefak asli, tidak disentuh**. **Redesign** = artefak
baru yang menaati P1–P8 `EXPERT-REF-01/candidate-rules.md`.

Dibekukan identik antara kontrol dan redesign: isi faktual (angka, klaim, nama),
viewport, dan flag tangkapan. Yang berubah hanya hal yang dinamai P1–P8.

Kedua artefak lewat pintu yang sama (`vet.js` kode 0, kuitansi segar). Artefak
yang tidak lolos pintu tidak boleh ditampilkan — termasuk redesign-nya; kalau
redesign tidak bisa lolos pintu, itu sendiri temuan.

## 4. Ukuran primer dan sel tafsir, dikunci sebelum data

**Primer: pilihan berpasangan Alvn, buta dan urutan kiri/kanan diacak.**
Pertanyaan verbatim: *"Mana yang lebih layak Anda kirim sebagai hero produksi?"*
Bukan density, bukan skor hakim.

| hasil | tafsir |
|---|---|
| redesign menang 2/2 | P1–P8 didukung pada kasus ini; tetap kandidat, belum aturan gerbang |
| menang 1/2 | tak terputuskan pada n ini; lapor apa adanya, jangan pilih kasus yang menang |
| menang 0/2 | aturan **ditolak atau direvisi** — gerbang tidak dilonggarkan, `candidate-rules.md` yang dikoreksi |

n=2 pasangan tidak bisa menyangkal atau menegakkan P1–P8 secara statistik. Yang
diuji di sini: apakah aturan itu **dapat dijalankan** dan apakah arahnya sejalan
dengan mata Alvn. Klaim taste tetap BELUM TERUJI sampai ada uji berdaya.

## 5. Ancaman yang dinyatakan lebih dulu

- **Pengarang tahu hipotesisnya.** Saya membangun redesign sambil tahu arah yang
  diramalkan; usaha bisa timpang. Mitigasi parsial: kontrol tidak disentuh sama
  sekali, jadi tidak bisa dilemahkan diam-diam.
- **Kebaruan.** Redesign lebih baru dan lebih terpoles secara umum; kemenangan
  bisa membaca "lebih baru", bukan "P1–P8".
- **Alvn sudah melihat keempat kasus** dan menyebutnya generic. Arah biasnya:
  mendorong memilih apa pun yang bukan artefak lama.
- Ketiganya membuat kemenangan redesign **lemah sebagai bukti**; kekalahan
  redesign justru **kuat**, karena melawan ketiga bias sekaligus.
