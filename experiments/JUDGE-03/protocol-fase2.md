# JUDGE-03 fase 2 — hakim yang sama, pada 30 artefak agent JUDGE-02

Dipraregistrasi 9 Agustus 2026, SEBELUM hakim jalan dan SEBELUM sortir Alvn ada.
Lanjutan `protocol.md` §4-5; diizinkan Alvn ("jalankan fase 2 pada 30 PNG
JUDGE-02").

## 1. Yang diuji

Fase 1 menang (F227: AUC 0,9831 lawan density 0,7853) tetapi dengan peringatan
kontaminasi: sebagian sinyal mungkin **pengenalan merek** perusahaan nyata.
Fase 2 menguji **transfer**: populasi = 30 artefak agent berperusahaan fiktif
(PNG buta JUDGE-02) — pengenalan merek tidak tersedia menurut konstruksi.

## 2. Rancangan — identik fase 1, tiga perbedaan dinyatakan

- Hakim: 3 independen + 1 ulangan test-retest (hakim A). Ketiganya lolos fase 1,
  jadi berhak ikut (syarat protocol.md §4).
- Pertanyaan **verbatim sama** (PRODUKSI lawan TEMPLAT + keyakinan 0-100).
  Pada artefak fiktif, vonis ini dibaca sebagai *kegenerikan-menurut-hakim*.
- Perbedaan dari fase 1: (a) populasi 30, bukan 57; (b) angka "57" di prompt
  diganti "30"; (c) urutan tampil diacak ulang per hakim, benih baru dicatat.
  Tidak ada perbedaan lain.

## 3. Analisis SEKARANG (sebelum laci Alvn), dikunci

- Reliabilitas: kesepakatan antar-hakim, lantai test-retest — pada populasi ini.
- Sebaran vonis: berapa dari 30 divonis PRODUKSI-mayoritas.
- **Eksploratif**: korelasi skor hakim dengan density; kecocokan vonis hakim
  dengan gerbang G6 v3.

## 4. Analisis SETELAH laci Alvn masuk — primer fase 2, dikunci

**Primer: kontras skor-berarah rata hakim, KIRIM − BUANG, arah ramalan +,
CI-t 95%.** Sekunder: tren tiga laci (Spearman skor lawan urutan laci).
Sel tafsir: CI mengecualikan 0 arah + → penilaian hakim mengikuti taste Alvn
pada artefak fiktif — kandidat pemilih best-of-n TERUJI; CI memuat 0 → tidak
terdeteksi pada daya ini (lapor MDE); arah − → hakim berlawanan dengan Alvn.

## 5. Ancaman, dinyatakan di muka

- **Preferensi-diri**: hakim = keluarga model yang sama dengan pembangun
  ke-30 artefak; bias terdokumentasi arahnya memuji keluaran sendiri. Karena
  SELURUH populasi buatan agent, bias ini menggeser rata-rata, bukan urutan —
  dan analisis primer memakai KONTRAS antar-laci, yang kebal geseran rata-rata.
- **Kontaminasi Alvn**: per-item vonis hakim TIDAK BOLEH dilihat Alvn sebelum
  sortirnya selesai — melihatnya mendorong sepakat dan membatalkan §4.
  Laporan ke Alvn hanya boleh memuat agregat.
- **Rentang terpotong**: ke-30 artefak satu kelas (agent, satu generasi
  alat) — sebaran mungkin sempit; bila semua divonis satu sisi, kontras §4
  kehilangan daya dan itu dilaporkan sebagai batas, bukan disembunyikan.
