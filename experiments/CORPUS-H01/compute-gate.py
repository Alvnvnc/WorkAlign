#!/usr/bin/env python3
"""Hitung gerbang G6 v2 dari korpus referensi — ATURAN, bukan konstanta.

Kenapa berkas ini ada
---------------------
Ambang G6 v1 adalah angka: 0,1191. Ia sebenarnya `min(density)` atas tiga situs,
tetapi setelah ditulis sebagai konstanta jejak itu hilang, dan selama empat
percobaan tak seorang pun bisa melihat bahwa ia minimum dari tiga situs TERPADAT
(F169/F170). Ambang v2 karena itu disimpan sebagai FUNGSI atas korpus. Angkanya
adalah keluaran, bukan definisi.

Jalankan ulang setiap korpus referensi berubah:
    python3 CORPUS-H01/compute-gate.py
"""
import json, statistics as st, pathlib, sys

SRC = 'CORPUS-H01/measure/detail-density.json'
OUT = 'CORPUS-H01/gate-g6-v2.json'
METODE = 'exclusive'   # penaksir POPULASI: 13 situs ini sampel dari populasi
                       # situs produksi, bukan populasi itu sendiri.

rows = {}
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, dict) and 'density' in v: rows[k] = v
            else: walk(v)
    elif isinstance(o, list):
        for v in o:
            if isinstance(v, dict) and 'label' in v and 'density' in v: rows[v['label']] = v
            else: walk(v)
walk(json.load(open(SRC)))

H = {k: v for k, v in rows.items() if k.startswith('H-')}
if len(H) < 5:
    sys.exit(f'korpus terlalu kecil untuk kuantil: n={len(H)}')

dens = sorted(x['density'] for x in H.values())
pers = sorted(x['persistence'] for x in H.values())
Q1, MED, Q3 = st.quantiles(dens, n=4, method=METODE)

gate = {
  "gerbang": "G6 — kepadatan detail",
  "versi": 2,
  "menggantikan": {"versi": 1, "lantai": 0.1191,
                   "sebenarnya": "min(density) atas n=3 — dan ketiga situs itu ternyata "
                                 "peringkat 9, 10, 12 dari 13 (F169). Pada distribusi "
                                 "sesungguhnya ia persentil ~62 (F170)."},

  "_bentuk": "ATURAN atas korpus referensi, bukan konstanta. Angka di bawah adalah KELUARAN "
             "dari `compute-gate.py` pada korpus tertanggal. Wajib dihitung ulang setiap "
             "korpus berubah; jangan pernah menyalin angkanya ke tempat lain tanpa aturannya.",
  "berikanKeAgent": False,

  "korpus": {"sumber": SRC, "manifest": "CORPUS-H01/samples-density.json",
             "n": len(H), "situs": sorted(H.keys()),
             "metodeKuantil": METODE,
             "kenapaMetodeIni": "Pertanyaan gerbang adalah 'di mana situs PRODUKSI berada'. "
                                "Ketigabelas ini sampel dari populasi itu, jadi penaksir "
                                "populasi yang dipakai. Metode inclusive memberi Q1 0,0761 "
                                "(selisih 0,0002 — di bawah resolusi apa pun) dan Q3 0,1429; "
                                "jadi pilihan metode TIDAK menyentuh lantai yang menggerbang, "
                                "hanya langit-langit yang tidak menggerbang."},

  "lantai": {
    "aturan": "density >= Q1(korpus H)",
    "nilai": round(Q1, 4),
    "menggagalkan": True,
    "kenapa": "Di bawah Q1 berarti lebih lapang daripada 3 dari 4 situs produksi nyata — "
              "itu klaim 'pencilan', dan itu yang layak digagalkan. Lantai di MEDIAN "
              "ditolak: separuh situs nyata ada di bawah median menurut definisi, jadi "
              "ia akan menggagalkan hal yang normal."},

  "langitLangit": {
    "aturan": "density <= Q3(korpus H)",
    "nilai": round(Q3, 4),
    "menggagalkan": False,
    "kenapa": "Dilaporkan sebagai posisi, TIDAK menggagalkan. Tak ada bukti bahwa lebih "
              "padat daripada Q3 adalah cacat, dan menggerbangkannya berarti menegaskan "
              "sesuatu yang belum diuji. Nilai tertinggi korpus (terraformation 0,3570) "
              "adalah foto hutan hujan full-bleed — pencilan yang tidak layak jadi sasaran "
              "maupun batas."},

  "penjagaPersistence": {
    "aturan": "persistence >= min(persistence korpus H)",
    "nilai": round(min(pers), 4),
    "menggantikan": {"nilai": 0.50,
                     "sebab": "F171 — ambang 0,50 menggagalkan 3 dari 13 situs referensi "
                              "(patch 0,1497 · varaha 0,2522 · regrow 0,2919, ketiganya "
                              "foto full-bleed). Penjaga anti-curang tidak boleh "
                              "menggagalkan data referensinya sendiri."},
    "kenapa": "Prinsipnya: tak satu pun situs produksi boleh gagal pada penjaga yang "
              "dirancang menangkap kecurangan. Lantai = minimum referensi memenuhi itu "
              "menurut konstruksi, dan tetap menangkap cacat yang melahirkan penjaga ini "
              "(R5 persistence 0,078 < ambang).",
    "dibacaBerpasangan": "Wajib dibaca bersama density, tidak pernah sendiri (F100)."},

  "distribusiPenuh": {
    "min": round(dens[0], 4), "Q1": round(Q1, 4), "median": round(MED, 4),
    "Q3": round(Q3, 4), "maks": round(dens[-1], 4),
    "perSitus": {k: round(v['density'], 4) for k, v in sorted(H.items(), key=lambda x: x[1]['density'])}},

  "batas": [
    "Bias seleksi tidak hilang dengan menaikkan n: ketigabelas situs dipilih dari "
    "pengetahuan domain, sama seperti ketiga yang asli (F174).",
    "n=13 masih kecil; Q1 dan Q3 masing-masing bertumpu pada beberapa situs saja.",
    "`density` menghitung tekstur fotografis sama dengan detail terancang (F171). "
    "Gerbang ini karena itu mengukur 'kepadatan gradien terlihat', bukan 'kekayaan "
    "yang dirancang'. Nama gerbangnya menjanjikan lebih daripada yang ia ukur.",
    "Ambang ini ditetapkan SETELAH melihat distribusinya, atas permintaan eksplisit. "
    "Yang menjinakkannya: bentuknya aturan (bisa diaudit dan dihitung ulang), dan "
    "lantainya tidak sensitif terhadap pilihan metode kuantil."],
}

pathlib.Path(OUT).write_text(json.dumps(gate, ensure_ascii=False, indent=2) + '\n')
print(f"korpus H n={len(H)}  metode={METODE}")
print(f"  lantai (menggagalkan)      density >= {Q1:.4f}")
print(f"  langit-langit (dilaporkan) density <= {Q3:.4f}")
print(f"  penjaga persistence        >= {min(pers):.4f}   (v1: 0,50 — gagal pada 3 situs referensi)")
print(f"ditulis: {OUT}")
