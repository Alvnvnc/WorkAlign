#!/usr/bin/env python3
"""PENJAGA REPLIKAT: vonis "tangkapan satu bingkai sah" dari selisih antar-replikat.

Kenapa ada
----------
F219: layar muat 2xa lolos `error-screen.py` (saringan itu dikalibrasi ke halaman
galat SERVER — dominan tinggi, warna sedikit; layar muat yang DIDESAIN justru
sebaliknya) dan mendarat di puncak peringkat density. Yang membongkarnya bukan
saringan melainkan replikatnya: density rep1 lawan rep2 berbeda 6,7x.

Itu penjaga yang selama ini sudah kita bayar (semua tangkapan dibuat dua kali)
tapi tidak pernah dijadikan aturan. Berkas ini menjadikannya aturan.

Bentuk aturannya — pola F210/F213, celah terukur antara dua populasi yang
MEKANISMENYA diketahui, bukan kuantil korpus:

  stabil     : halaman yang pikselnya fungsi keadaan (57 pasangan korpus v3
               + wembi + 21hrs + podium)
  tak-stabil : halaman dengan gerak-waktu / keadaan-muat di bingkai
               (2xa: dinding LOADING, terlihat mata + 1 elemen waktu di
               hold.json; alethia: ornamen melayang F137 + preseden
               termuat-separuh F213)

Keanggotaan populasi tak-stabil DIDEKLARASIKAN dari bukti mekanisme, bukan
dibaca dari deltanya sendiri — kalau tidak, ini jadi memancing ambang dari data.
Skrip MENOLAK menghitung bila populasinya tumpang tindih.

Saling melengkapi dengan error-screen.py, bukan menggantikannya:
  preloader POLOS   -> delta 0 (deterministik)  -> error-screen menangkap
  preloader TEKSTUR -> delta besar              -> penjaga ini menangkap

Pemakaian: replicate-guard.py <density.json> [<density2.json> ...]
  Tiap berkas: perSample dengan pasangan 'X' dan 'X#2'.
"""
import json
import sys

# Deklarasi mekanisme — sumber buktinya dicatat, dan daftar ini yang diaudit
TAK_STABIL = {
    'REF-2xa': 'layar muat berteks terlihat mata (F219) + 1 elemen gerak-waktu (hold.json REF-01)',
    'H-alethia': 'ornamen gerak-waktu 86px saat diam (F137) + preseden termuat-separuh (F213)',
}


def main(paths):
    pasang = {}
    for p in paths:
        per = json.load(open(p))['perSample']
        for k, v in per.items():
            if '#' in k or not isinstance(v.get('density'), (int, float)):
                continue
            k2 = k + '#2'
            if k2 in per and isinstance(per[k2].get('density'), (int, float)):
                pasang[k] = abs(v['density'] - per[k2]['density'])

    stabil = {k: d for k, d in pasang.items() if k not in TAK_STABIL}
    labil = {k: d for k, d in pasang.items() if k in TAK_STABIL}
    if not labil:
        sys.exit('tidak ada anggota populasi tak-stabil di data — tak ada yang dikalibrasi')

    atas_stabil = max(stabil.values())
    bawah_labil = min(labil.values())
    if atas_stabil >= bawah_labil:
        sys.exit(f'POPULASI TUMPANG TINDIH (stabil maks {atas_stabil:.5f} >= '
                 f'tak-stabil min {bawah_labil:.5f}) — celahnya tidak ada, aturan ini tidak sah')

    ambang = (atas_stabil + bawah_labil) / 2
    out = {
        '_aturan': 'selisih density antar-replikat >= ambang => tangkapan satu bingkai TIDAK SAH '
                   'untuk situs itu (ukur lewat jalur gerak, atau keluarkan). Ambang di tengah '
                   'celah kosong terukur; hitung ulang bila korpus berubah, jangan salin (F169).',
        'ambang': round(ambang, 5),
        'celah': [round(atas_stabil, 5), round(bawah_labil, 5)],
        'margin': round(min(ambang - atas_stabil, bawah_labil - ambang), 5),
        'nPasangan': len(pasang),
        'populasiTakStabil': {k: {'delta': round(d, 5), 'mekanisme': TAK_STABIL[k]}
                              for k, d in labil.items()},
        'stabilTerbesar': dict(sorted(((k, round(d, 5)) for k, d in stabil.items()),
                                      key=lambda x: -x[1])[:5]),
        'pelengkap': 'error-screen.py menangkap preloader polos (delta 0); '
                     'penjaga ini menangkap preloader bertekstur & gerak-waktu.',
        'sumber': paths,
    }
    print(f"\nPENJAGA REPLIKAT — celah [{atas_stabil:.5f} .. {bawah_labil:.5f}] "
          f"-> ambang {ambang:.5f} (margin ±{out['margin']:.5f})")
    print(f"  {len(pasang)} pasangan · stabil maks: "
          f"{max(stabil, key=stabil.get)} {atas_stabil:.5f}")
    for k, d in sorted(labil.items(), key=lambda x: -x[1]):
        print(f"  TAK SAH  {k:<12} delta {d:.5f}  ({TAK_STABIL[k].split('(')[0].strip()})")
    return out


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('Pemakaian: replicate-guard.py <density.json> [...]')
    hasil = main(sys.argv[1:])
    with open('replicate-guard.json', 'w') as f:
        json.dump(hasil, f, indent=1, ensure_ascii=False)
    print('\nditulis: replicate-guard.json\n')
