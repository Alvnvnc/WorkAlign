# COLOR-05 — graph belajar di A, diuji di B

## Status dan urutan

Conformance dikembangkan sebelum protokol run: fixture lulus dua kali berturut
dan halaman B ditulis oleh agent yang tidak membaca COLOR-02/03/04. Seluruh input
kemudian dikunci di `pre-run-lock.json` ketika `graph-a.json`, `graph-b.json`,
`arm-g.css`, `train-receipt.json`, dan `eval-receipt.json` masih belum ada.

Protokol ini dikunci **sebelum graph A diturunkan**, sebelum solver dijalankan,
dan sebelum evaluator membuka graph B. Deviasi COLOR-04 tidak diulang: bug
pasca-lock membatalkan run; tidak ada anggaran tambal di dalam run.

## Pertanyaan

Apakah lengan yang membaca adjacency graph halaman A dapat mengurangi kegagalan
warna mengikat pada halaman B yang topologinya ditulis independen dan tidak pernah
dibaca solver, tanpa membeli hasil lewat peleburan peran?

Taste, mutu, dan “expert” tidak diuji.

## Halaman

- A/training: `experiments/COLOR-03/specimen.html`, tidak disunting.
- B/holdout: `experiments/COLOR-05/page-b.html`, dibekukan sebelum graph A.
- Role contract sama: 37 nama dari `COLOR-03/system.json`.
- Viewport primer: 1440×900, deviceScaleFactor 1, Chrome dari lock.
- Viewport mobile 390×844 adalah pemeriksaan render, bukan unit hasil primer.

## Lengan

- **B**: `COLOR-03/arm-b.css`, tata bahasa v1 yang tidak membaca graph turunan.
- **G**: B + perubahan deterministic menurut `solver-spec.json` dan graph A.

G hanya boleh memilih langkah yang sudah ada pada ramp family role tersebut.
Tidak boleh membuat warna, role, family, atau ambang baru. Backdrop tetap pada
warna B. Bila satu role mustahil memenuhi semua tetangga A, statusnya `unsolved`;
solver tidak boleh memecah role atau melonggarkan ambang.

## Instrumen yang sudah lulus sebelum run

`derive-lib.js` menghasilkan tiga kanal terpisah:

1. witness DOM;
2. witness piksel sentinel eksak;
3. semantic edge untuk inline text dan series group.

Ia menangkap flat-edge child→grandparent, inline text pair, series distinction,
SVG fill/stroke, border/outline, dan composite backdrop. Teks native-disabled dan
subtree inert dikeluarkan sebelum policy. Conformance membaca semua nilai ambang
melalui dotted key dari `COLOR-03/thresholds.json`; tidak ada angka ambang yang
disalin ke alat.

## Policy

- Teks, graphic fill/stroke, serta border/outline kontrol mengikuti dotted key
  standar yang ditulis di `conformance-policy.json`.
- Inline text pair mengikat hanya bila perbedaannya color-only menurut cue
  rendered yang dideklarasikan alat.
- Series distinction adalah diagnostic engineering; direct label dan pola garis
  diperiksa terpisah, sehingga 3:1 tidak disamarkan sebagai tuntutan universal.
- Containment/sibling diagnostic, bukan tuntutan WCAG.
- Disabled dan inert dicatat sebagai exclusion.

## Freeze dan anti-leakage

Solver hanya menerima allowlist di `pre-run-lock.json` plus graph A yang dibuat
oleh alat terkunci. Source scan hanya pemeriksaan murah; penjaga utama adalah
allowlist input, hash frozen files, phase-order proof, dan hash CSS G sebelum B
diturunkan. Page B dilarang menjadi input solver dalam bentuk apa pun.

## Ukuran hasil

Tidak ada skor gabungan.

### Primer

Jumlah pasangan **mengikat** graph B yang gagal pada B dan G, dihitung per label
pair/kind setelah warna final dikompositkan. Selisih ≤ 1 pasangan dinyatakan di
dalam resolusi diskrit dan tidak dibaca sebagai perbedaan.

### Holdout terkuat

Subset pasangan mengikat B yang normalized role-pair+kind-nya tidak ada di graph
A. Ini menguji transfer relasi, bukan sekadar komponen lain memakai relasi sama.

### Sekunder wajib

- graph B edge yang relasinya sudah terlihat di A;
- role count, distinct RGBA declarations, seluruh equivalence classes warna,
  frozen required-distinct collisions, graph-edge collisions;
- role feasible-set kosong/unsolved;
- DOM witness, pixel witness, dan semantic edge dilaporkan terpisah;
- series normal/CVD distance dan keberadaan cue direct-label + pola;
- overflow, page error, arm/CSS fingerprint, dua tangkapan replikat.

## Lantai derau

- capture: dua screenshot identik byte per halaman×lengan atau run gagal;
- warna: deterministik, tanpa sampling;
- kuantisasi: ±1 byte kedua warna, dilaporkan per pasangan;
- count resolution: ≤ 1 pasangan bukan selisih;
- sensus satu halaman, bukan sampel; CI sampling tidak berlaku.

## Prediksi sebelum graph A

| id | prediksi |
|---|---|
| R1 | Pada A, G gagal sekurangnya 2 pasangan mengikat lebih sedikit daripada B. Ini sanity check tautologis, bukan bukti transfer. |
| R2 | Pada seluruh graph B mengikat, G gagal sekurangnya 2 pasangan lebih sedikit daripada B. |
| R3 | Pada subset novel-B, G tidak lebih buruk dari B di luar resolusi 1 pasangan. |
| R4 | G mempertahankan 37 role, tidak menambah required-distinct collision, dan tidak menurunkan jumlah distinct RGBA declaration. |
| R5 | Semua tiga seri B tetap memiliki direct label + solid/dashed/dotted; normal dan CVD distance dilaporkan diagnostic, bukan digabung ke primer. |

## Sel tafsir

- R1 benar + R2 benar + R4 benar: bukti satu-halaman bahwa graph-aware grammar
  mentransfer tanpa role collapse.
- R1 benar tetapi R2 meleset: solver overfit A; kelulusan training tidak boleh
  dipakai sebagai bukti.
- R4 meleset: setiap perbaikan adjacency tidak dapat ditafsirkan karena mungkin
  dibeli lewat peleburan peran.
- Novel-B memburuk ≥ 2: generalisasi relasi berlawanan arah pada halaman ini.
- Apa pun hasilnya, satu A dan satu B tidak membuktikan mutu atau universalitas.

## Kriteria berhenti

1. Sesudah run lock, frozen file berubah → abort.
2. Deriver/policy/threshold/page A/page B berubah → abort dan nomor eksperimen baru.
3. Solver membaca path di forbidden list → abort.
4. Hasil B tidak boleh mengubah G.
5. Bug pasca-lock → abort; tidak diperbaiki di COLOR-05.

## Artefak wajib

- `pre-run-lock.json`, `run-lock.json`;
- `graph-a.json`, `train-receipt.json`, `arm-g.css`;
- `graph-b.json`, `eval-receipt.json`, render A/B;
- `results.md` dengan angka, sumber berkas, dan lantai derau.

Instrumen ini bukan artefak hero; `vet.js` tidak berlaku. Harness tidak disentuh.
