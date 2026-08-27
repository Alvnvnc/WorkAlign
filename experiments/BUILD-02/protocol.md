# BUILD-02 — brief tipis ke agent: tanpa aturan vs dengan aturan

**Tanggal:** 6 Agustus 2026

**Pertanyaan:** apakah **agent** yang diberi brief ambigu menghasilkan sesuatu yang expert — dan apakah aturan turunan data yang membuat selisihnya?
**Status saat protokol ini ditulis:** belum ada satu agent pun dijalankan.

> **Catatan skala (ditambahkan 6 Agustus 2026, F62).** Angka `KHAS x/4` di dokumen ini memakai skala 4 sinyal yang berlaku saat itu. Sumbu KHAS kini punya 5 sinyal (`huruf bernama` dipromosikan) dan ambang gerbangnya 4/5. Dokumen ini sengaja **tidak** ditulis ulang — ia catatan pengukuran pada tanggalnya. Kalibrasi ulang penuh ada di F62.

Ini menutup batas yang dinyatakan terbuka di `BUILD-01/results.md` §6: di sana
yang membangun adalah saya, jadi yang terbukti hanya bahwa aturannya *bisa
diikuti*. Di sini pembangunnya agent yang dijalankan buta.

## 1. Dua kondisi, satu-satunya perbedaan adalah aturan

| | brief | aturan desain | syarat harness |
|---|---|---|---|
| **N** (tanpa aturan) | sama | — | sama |
| **R** (dengan aturan) | sama | `design-rules-agent.json` | sama |

**n = 3 per kondisi** (6 agent). Keluaran model stokastik; satu sampel per
kondisi tidak bisa dibedakan dari keberuntungan.

## 2. Yang dikendalikan

- **Brief identik**, dua kalimat, dari `BUILD-01/brief.md`.
- **Syarat harness identik** untuk kedua kondisi (file tunggal, `<style>` inline,
  tanpa aset/font eksternal, daftar atribut `data-el` yang sama). Ini kebutuhan
  alat ukur, bukan petunjuk desain, jadi harus sama persis di kedua sisi.
- **Aturan yang diberikan sudah dibersihkan dari bocoran metrik.** Versi internal
  menyebut "nilai stok Tailwind" dan "kekhasan"; kalimat itu dibuang di
  `design-rules-agent.json`. Kalau tidak, agent belajar ke tesnya, bukan ke aturannya.
- **Agent dilarang membaca berkas lain di repo ini.** Artefak BUILD-01 dan
  FINDINGS berisi jawabannya.

## 3. Prediksi — ditulis sebelum agent pertama dijalankan

1. **KHAS**: median N ≤ 2/4; median R ≥ 3/4.
2. **Tracking optis** (sinyal kekhasan terkuat, F46): hadir di **0 dari 3** N,
   **3 dari 3** R.
3. **FC5**: R ≥ 6/8 pada mayoritas; N jauh di bawahnya. N diukur terhadap berkas
   aturan yang sama meski tak pernah melihatnya — itulah ukuran jaraknya.
4. **G2 akan tercemar**: `design-rules-agent.json` memuat bagian `mechanism`,
   jadi keunggulan R pada audit struktural **tidak boleh** diklaim sebagai efek
   sistem desain. Dilaporkan terpisah.

## 4. Kriteria gagal — ditulis di muka

- **FC-A** Bila mayoritas N sudah **KHAS ≥ 3/4**: aturan tidak menambah apa pun
  untuk agent, dan premis G4 untuk keluaran agent salah.
- **FC-B** Bila mayoritas R **tidak** mencapai KHAS ≥ 3/4: aturannya tidak bisa
  diikuti agent — hanya bisa diikuti saya. Itu membatalkan klaim BUILD-01 sebagai
  pipeline, dan menurunkannya jadi catatan pribadi.
- **FC-C** Bila R lulus G4 tetapi runtuh di G2/G3 (temuan tinggi, atau patah pada
  sweep): aturannya membeli kekhasan dengan mengorbankan kekokohan.

## 5. Yang uji ini tetap tidak jawab

Komposisi. F52/F54 berlaku penuh di sini: keempat gerbang buta terhadapnya, dan
belum ada G5. Render setiap artefak **wajib dilihat mata**, dan penilaian itu
dilaporkan terpisah dari angka — bukan dicampur ke dalamnya.
