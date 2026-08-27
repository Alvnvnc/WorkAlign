# DETAIL-03 — dua koreksi terhadap aturan RD, lalu generasi ulang

**Tanggal:** 6 Agustus 2026 · **Model agent:** sonnet (F14: tak boleh berubah dalam perbandingan)
**Kondisi:** RE, n=5. Pembanding: RD (DETAIL-02) dan RT (BUILD-06).

## 1. Dua yang berubah, dan kenapa keduanya boleh berubah bersamaan

`design-rules-agent-v2.json` = `DETAIL-02/design-rules-agent-detail.json` +

1. **`typeScale` diperpanjang** — 11px (13/1,15 = 11,30) dan 10px (13/1,15² = 9,83)
   ditambahkan beserta tracking-nya. Menutup tabrakan F112: D3 menuntut label
   mikro sementara tangga terkecilnya 13px. Keduanya teramati di referensi
   (watershed 10 & 11, alethia 10). **Nilai tracking untuk 10/11px adalah
   keputusan proyek, bukan turunan data** — ekstraksi tracking pada ketiga
   referensi tidak mengembalikan nilai untuk ukuran ≤14px; ditandai demikian di
   berkas aturan.
2. **`mechanism` ditulis ulang** — isinya **tidak berubah sepatah kata**. Yang
   berubah bentuknya: dari prinsip abstrak jadi cacat konkret bernama + angka
   aslinya + uji-sendiri, meniru bentuk D1 yang F110 catat berhasil.

Normalnya repo ini menuntut satu variabel per trial. Keduanya boleh berubah
bersamaan di sini karena **jatuh pada gerbang yang berbeda**: perpanjangan tangga
hanya dapat menyentuh FC5 (kepatuhan ukuran/tracking), penulisan ulang
`mechanism` hanya dapat menyentuh G2. Atribusinya tetap terpisah. Kalau salah
satu ternyata menggerakkan gerbang yang bukan miliknya, itu sendiri temuan.

## 2. Prediksi — ditulis sebelum agent pertama dijalankan

1. Ukuran liar 3/5 → 0/5, dan FC5 median pulih ke ≥7/8.
2. G2 temuan tinggi 4/5 → ≤2/5. Ini uji hipotesis "bentuk mengalahkan isi".
3. Density tidak turun (blok `detail` tak disentuh).
4. G3, `render-defects`, dan keterbacaan **tidak memburuk**.

## 3. Kriteria gagal — ditulis di muka

- **FC-E** G2 tinggi tetap ≥3/5: bentuk konkret tidak cukup; masalahnya bukan
  perumusan melainkan sesuatu yang lain.
- **FC-F** ukuran liar masih >0: perpanjangan tangga bukan penyebabnya.
- **FC-G** density median turun di bawah RD (0,0916).

## 4. Detektor ditambal LEBIH DULU — penyimpangan urutan, dinyatakan

`DETAIL-02/results.md` §7 menyebut urutan: perbaiki tangga → perkuat `mechanism`
→ tambal detektor. Dua yang terakhir ditukar.

Alasannya: menjalankan batch baru dengan detektor yang **sudah terbukti buta**
(F113: 5/5 bersih sementara mata menemukan cacat di 3/5) berarti mengukur batch
itu dengan alat yang tidak bisa melihat kelas cacat yang blok `detail` ciptakan.

`tools/text-legibility.js` (baru) dan `raggedRow` di `render-defects.js`
dikalibrasi terhadap 10 artefak yang sudah dinilai mata (RD1–5, RT1–5) **sebelum**
RE dijalankan, dan hasil kalibrasinya dibekukan di `measure/legibility-calib.json`
dan `measure/defects-calib.json`. Itu penting: ambangnya tidak boleh disetel
setelah melihat RE.

## 5. Harness

Klausul `AGENT-HARNESS.md` verbatim. Penyimpangan sama dengan DETAIL-02 §6:
prompt diberikan lewat satu berkas di scratchpad **di luar repositori** supaya
kelima agent menerima byte identik; teks lengkapnya direkam di `agent-prompt.md`.

**Potret penjaga diambil SETELAH seluruh penulisan persiapan selesai** —
memperbaiki penanda palsu DETAIL-02 §1, di mana `agent-prompt.md` yang saya tulis
sendiri sesudah potret terbaca sebagai pelanggaran.

## 6. Reproduksi

```sh
node tools/detail-density.js DETAIL-03/samples.json DETAIL-03/measure/detail-density.json
node tools/rules-compliance.js DETAIL-03/design-rules-agent-v2.json DETAIL-03/measure/RE1.json DETAIL-03/measure/RE1.comp.json
node tools/structural-audit.js DETAIL-03/measure/g2.json RE1=DETAIL-03/runs/RE1/index.html ...
node tools/g3-robustness.js  DETAIL-03/measure/g3.json  RE1=... 
node tools/render-defects.js DETAIL-03/measure/defects.json RE1=...
node tools/text-legibility.js DETAIL-03/measure/legibility.json RE1=...
```
