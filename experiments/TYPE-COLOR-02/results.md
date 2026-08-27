# TYPE-COLOR-02 — audit font + color

Status teknis: **PASS**. Selector manusia: **SELESAI**, tanpa satu sel terpilih.

TYPE-COLOR-01 tetap gagal; audit ini tidak mengubah run lama. Ia membuktikan bentuk glyph pada artefak impor melalui kanal baru.

## Bukti bentuk glyph

| kasus | piksel berbeda | lantai capture |
|---|---:|---|
| negative-missing-mono | 0 | PNG ulang identik byte |
| positive-c059 | 19703 | PNG ulang identik byte |
| positive-adwaita | 17626 | PNG ulang identik byte |
| positive-jetbrains-mono | 10235 | PNG ulang identik byte |

Sumber: `glyph-receipt.json -> cases`. Perbandingan fixed-box eksak, tanpa ambang selisih. Kontrol negatif wajib 0; kontrol positif wajib bukan 0.

## Capture impor

Seluruh guard non-legacy: **lulus**. Seluruh hash screenshot: **cocok**. Sumber: `audit-receipt.json`.

## Vonis manusia

Vonis disimpan di `verdict.json` sebelum kunci dibuka.

| | urutan buta | urutan treatment |
|---|---|---|
| koherensi | K01 > K04 > K03 > K02 | T1C0 > T0C0 > T1C1 > T0C1 |
| readability | K04 > K01 > K02 > K03 | T0C0 > T1C0 > T0C1 > T1C1 |

Pola faktornya konsisten: C0/A1 berada di atas C1/B pada kedua font dan kedua pertanyaan. T1 (C059 display + Adwaita body) menang koherensi pada kedua color; T0 (Adwaita display+body) menang readability pada kedua color. Arah font tidak berbalik, jadi tidak ada kandidat interaksi font×color pada specimen ini.

Aturan seleksi tidak terpenuhi: T1C0 menang koherensi tetapi kalah readability dari T0C0. Status keputusan: **belum ada satu pasangan final**.

Panduan proyek yang tetap berdiri: Adwaita Sans untuk body/UI dan JetBrains Mono untuk data/code. Display masih tradeoff C059 untuk koherensi melawan Adwaita Sans untuk readability. C0/A1 adalah kandidat color pilihan satu specimen, bukan hasil universal.

Satu penilai dan satu specimen menghasilkan keputusan proyek, bukan temuan taste umum.
