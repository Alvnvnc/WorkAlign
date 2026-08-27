# JUDGE-04 — hasil sortir palet

## Status

Vonis lengkap 16/16 tersimpan di `vonis.txt` dan dianalisis dengan perintah:

```sh
python3 experiments/JUDGE-04/analyze-taste.py experiments/JUDGE-04/vonis.txt
```

Sumber mesin: `hasil-sortir.json`. Registry yang dinilai adalah
`color-01-theme-search-v3-guard`, sha256 `b17ce88016a10a23631e56475b7c3e8fc8bc14d289951b8863e609d31fa5f206`.

## Lantai Derau

Empat kartu ulangan memberi **3/4 sepakat**. Resolusi ukuran hanya 1/4 = 0,25.
Kesepakatan kebetulan dari marginal 16 vonis adalah **0,7734375**; kesepakatan
aktual 0,75 tidak melebihinya pada ukuran deskriptif ini.

Sesuai sel tafsir praregistrasi, hasil berada di **zona abu**. Setiap klaim
per-palet wajib menyebut 3/4 dan 0,773 pada kalimat yang sama.

Pasangan yang berbeda:

- `P01/P10`, palet yang sama: `KUAT` / `LEMAH` → `TIDAK STABIL`.

Tiga pasangan lain sepakat `LEMAH`/`LEMAH`.

## Primer

Laci kategorikal per palet, tanpa skor gabungan:

- `KUAT`: 0;
- `LEMAH`: 10 — `grove-1`, `grove-2`, `grove-3`, `mineral-2`, `mineral-3`,
  `orchid-1`, `orchid-3`, `tide-1`, `tide-2`, `tide-3`;
- `BUANG`: 1 — `orchid-2`;
- `TIDAK STABIL`: 1 — `mineral-1` (`KUAT/LEMAH`).

Karena 3/4 ulangan sepakat dan chance agreement 0,773, `orchid-2=BUANG` serta
setiap label individual lain adalah temuan zona abu, bukan vonis kuat yang boleh
digeneralisasi. Tidak ada palet yang stabil masuk `KUAT` pada spesimen ini.

Deskriptif tema:

- grove: 3 LEMAH;
- mineral: 2 LEMAH, 1 TIDAK STABIL;
- orchid: 2 LEMAH, 1 BUANG;
- tide: 3 LEMAH.

Peringkat sekunder kosong, sah karena laci KUAT stabil kosong.

## Deviasi Protokol

Setelah Alvn mengirim 13/16 vonis, agent membuka `kunci-buta.json` saat mencari
asal kode sebelum meminta tiga kode yang hilang. Tidak ada pemetaan palet yang
disampaikan kepada Alvn; pesan hanya menyebut `P09`, `P13`, `P15`, dan ketiganya
kemudian diberi `LEMAH`. Walau penilai tidak diberi identitas secara eksplisit,
aturan §4/§7 “kunci tidak dibuka sebelum 16/16” telah dilanggar pada sisi
operator. Run ini karena itu **tidak boleh disebut sepenuhnya buta**.

## Batas Klaim

- Satu penilai, satu duduk, satu spesimen.
- Berlaku hanya pada sha registry di atas.
- Kesepakatan 3/4 berada di zona abu dan tidak melebihi chance agreement 0,773.
- Tidak mengukur preferensi pengguna, klien, atau pasar.
- Registry COLOR-01 belum diubah oleh hasil ini.
