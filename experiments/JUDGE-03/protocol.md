# JUDGE-03 — hakim-Claude buta lawan provenans: bisakah PENILAIAN memisahkan apa yang statistik piksel tidak bisa?

Dipraregistrasi 9 Agustus 2026, **belum dijalankan** — butuh invokasi agent,
dan itu keputusan Alvn (konvensi repo: jumlah invokasi dicatat per jurnal).

## 1. Kenapa eksperimen ini, dan kenapa sekarang

`channel-separation.py` (F226) menutup satu pintu: **density adalah saluran
piksel terbaik yang kita punya — AUC 0,7853 [0,6397, 0,9088] — dan tujuh
saluran lainnya lebih buruk semua.** Tumpang tindih 44% itu bukan cacat satu
saluran; itu langit-langit kelasnya.

Hipotesis yang belum pernah diuji: yang memisahkan situs ahli dari templat
bukan statistik agregat piksel, melainkan hal yang butuh *pembacaan* — apakah
grafiknya mengandung pengetahuan domain, apakah teksnya spesifik atau
placeholder yang rapi, apakah komposisinya melayani isi atau sebaliknya.
Itu pekerjaan hakim, bukan histogram.

## 2. Pertanyaan primer, dikunci

**Bisakah hakim-Claude buta membedakan situs produksi bespoke (H) dari demo
templat pasar (T) dari piksel saja, lebih baik daripada density?**

- **Baseline yang harus dikalahkan: AUC 0,7853** (density, korpus yang sama).
- Kebenaran dasar: label provenans **menurut sumber** (F203) — bukan selera.
- Populasi: **57 tangkapan v3 rep1** (17 H + 40 T) yang sudah ada. Nol
  tangkapan baru. Flag `nobadge` berarti lencana builder dan CTA jual-templat
  sudah tersembunyi — kebocoran label yang diketahui sudah tertutup (F206).

## 3. Rancangan

- **3 hakim independen** = 3 invokasi agent, konteks terpisah, tanpa memori
  bersama. Tiap hakim menilai seluruh 57 dalam satu sesi, **urutan diacak
  per hakim** (seed berbeda, dicatat).
- **Buta dua lapis** (pola JUDGE-02): PNG disalin ke kode acak; nama berkas
  asli tidak pernah menyentuh konteks hakim.
- Hakim menerima blok LARANGAN verbatim (tanpa membaca berkas repo lain,
  tanpa web). Prompt-nya dikunci verbatim di sini sebelum run:

  > Kau menilai tangkapan layar hero sebuah situs (1440×900). Jawab dua hal,
  > untuk tiap gambar, dari piksel saja: (1) VONIS: "PRODUKSI" (situs
  > perusahaan nyata yang dibangun untuk perusahaan itu) atau "TEMPLAT" (demo
  > templat pasar yang dijual untuk dipakai siapa saja); (2) KEYAKINAN: 0–100.
  > Jangan menilai bagus/jelek — hanya asal-usulnya.

- Keluaran per hakim: JSON `{kode: {vonis, keyakinan}}`.

## 4. Analisis, dikunci

- **Primer:** AUC dari keyakinan-berarah (PRODUKSI=+, TEMPLAT=−) rata-rata
  3 hakim, lawan label provenans. CI bootstrap 4000, seed dicatat.
  Sel tafsir: AUC hakim **> 0,9088** (batas atas CI density) → penilaian
  mengalahkan piksel, aturan-3 gerbang layak dirancang ulang sebagai detektor;
  di dalam [0,64, 0,91] → setara, tidak menolong; **< 0,64** → hakim lebih
  buruk dari density.
- **Sekunder (kandidat, bukan temuan):** kesepakatan antar-hakim (korelasi
  keyakinan berpasangan + persen vonis sama); efek posisi (korelasi vonis
  dengan urutan tampil — bila |r| besar, sesi tunggal per hakim adalah cacat
  rancangan dan harus dilaporkan).
- **Reliabilitas dulu, validitas belakangan:** fase 1 ini TIDAK menyentuh
  mutu/taste. Fase 2 (setelah sortir JUDGE-02 Alvn ada): protokol hakim yang
  sama dijalankan pada 30 PNG buta JUDGE-02 — bahan butanya **sudah disiapkan**
  — dan diuji terhadap laci Alvn. Hakim yang gagal fase 1 tidak berhak ikut
  fase 2.

## 5. Ancaman validitas, dinyatakan di muka

- **Kebocoran gaya builder:** hakim mungkin mengenali "rasa Framer" alih-alih
  ke-templat-an. Sebagian sah (itu memang sinyal), sebagian confound (situs H
  ada juga yang Framer: alethia, pachama — F203). Pemeriksaan: vonis hakim
  pada H-yang-Framer lawan H-lainnya dilaporkan terpisah.
- **Model = hakim = pembangun artefak** di fase 2 → bias preferensi-diri
  terdokumentasi di literatur. Fase 2 wajib menyertakan pemeriksaan itu
  (artefak agent dinilai hakim yang sama modelnya). Fase 1 bebas dari ini
  (tak ada artefak agent di populasinya).
- **Nondeterminisme hakim:** dua run hakim identik ≠ jawaban identik. Lantai
  test-retest diukur: satu hakim dijalankan DUA KALI (jadi total 4 invokasi),
  selisihnya adalah lantai derau hakim — konvensi lantai-dulu (F9/F19/F140).

## 6. Biaya

4 invokasi agent (3 hakim + 1 ulangan test-retest), nol tangkapan, nol sesi
Alvn. Berjalan hari ini juga begitu diizinkan.
