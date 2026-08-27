#!/usr/bin/env python3
"""Lantai density sebagai TITIK KERJA, bukan kuantil.

Kenapa berkas ini ada
---------------------
Tiga ambang diperiksa hari ini. Dua bisa diperbaiki dengan menaruhnya di celah
kosong terukur (F210 penjaga, F213 saringan galat). Lantai density TIDAK BISA:
kedua kutub bertindih 44% rentang — 7 dari 40 templat duduk di atas median situs
bespoke. Tidak ada celah untuk ditempati.

Memasang ambang berbasis celah di sini berarti mengarang celah yang tidak ada.

Yang benar: mengakui bahwa lantai kegenerikan adalah **keputusan biaya**, bukan
keputusan statistik. Berkas ini menyajikan seluruh kurva titik kerja — pada tiap
ambang, berapa situs produksi nyata yang tertolak (biaya) dan berapa templat yang
tertolak (manfaat) — supaya pilihannya terlihat dan bisa diperdebatkan.

PERINGATAN yang sengaja dicetak bersama kurvanya: memilih titik kerja yang
MEMAKSIMALKAN pemisahan pada kurva ini berarti menyetel ambang ke data uji.
Kurva ini untuk memilih berdasarkan BIAYA — seberapa buruk menolak halaman ahli
dibanding meloloskan halaman generik — bukan untuk memilih puncaknya.

Dan satu tugas dipisahkan keluar: LANTAI KELAYAKAN, yang menanyakan hal berbeda
("apakah halamannya kosong?") dan justru punya celah kosong yang lebar.

Pemakaian: operating-point.py <density.json> <degenerate.json>
"""
import json
import math
import random
import sys

Z = 1.96
random.seed(20260807)


def wilson(k, n):
    if n == 0:
        return 0.0, 0.0, 0.0
    p = k / n
    d = 1 + Z * Z / n
    c = (p + Z * Z / (2 * n)) / d
    h = Z / d * math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n))
    return p, max(0.0, c - h), min(1.0, c + h)


def main(dens_path, degen_path):
    P = json.load(open(dens_path))['perSample']
    D = json.load(open(degen_path))['perSample']
    H = sorted(v['density'] for k, v in P.items() if k.startswith('H-') and '#' not in k)
    T = sorted(v['density'] for k, v in P.items() if k.startswith('T-') and '#' not in k)

    # --- tugas 1: LANTAI KELAYAKAN, punya celah kosong -------------------
    kosong = [D[k]['density'] for k in D if D[k]['density'] < 0.01]
    atas_kosong = max(kosong)
    bawah_nyata = min(H[0], T[0])
    kelayakan = (atas_kosong + bawah_nyata) / 2
    print('\n=== TUGAS 1 — LANTAI KELAYAKAN ("apakah halamannya kosong?") ===')
    print(f'  degenerat kosong tertinggi {atas_kosong:.5f} · halaman nyata terendah {bawah_nyata:.4f}')
    print(f'  celah {bawah_nyata - atas_kosong:+.4f}  ->  ambang di tengah = {kelayakan:.4f}')
    print(f'  menolak {sum(1 for d in H if d < kelayakan)}/{len(H)} situs H '
          f'dan {sum(1 for d in T if d < kelayakan)}/{len(T)} templat T')
    print('  Ini BUKAN saringan kegenerikan dan tidak dimaksudkan begitu.')

    # --- tugas 2: LANTAI KEGENERIKAN, TIDAK punya celah ------------------
    lo, hi = min(H[0], T[0]), max(H[-1], T[-1])
    tumpang = max(0, min(H[-1], T[-1]) - max(H[0], T[0]))
    print('\n=== TUGAS 2 — LANTAI KEGENERIKAN ("apakah halamannya generik?") ===')
    print(f'  H  [{H[0]:.4f} .. {H[-1]:.4f}]   T  [{T[0]:.4f} .. {T[-1]:.4f}]')
    print(f'  tumpang tindih {tumpang:.4f} dari rentang {hi - lo:.4f} = {tumpang / (hi - lo):.0%}')
    print('  TIDAK ADA CELAH. Ambang di sini adalah keputusan biaya, bukan statistik.\n')

    print(f"{'ambang':>9}{'H tertolak':>26}{'T tertolak':>26}   catatan")
    print('-' * 92)
    kandidat = [0.0085, 0.02, 0.03, 0.04, 0.05, 0.06, 0.0759, 0.09, 0.1002, 0.12]
    for t in kandidat:
        kh, kt = sum(1 for d in H if d < t), sum(1 for d in T if d < t)
        ph, lh, hh = wilson(kh, len(H))
        pt, lt, ht = wilson(kt, len(T))
        cat = ''
        if abs(t - kelayakan) < 1e-9:
            cat = 'lantai kelayakan (celah)'
        elif abs(t - 0.0759) < 1e-4:
            cat = 'Q1(H) — lantai G6 sekarang'
        elif abs(t - 0.1002) < 1e-4:
            cat = 'median(H) — ditolak F119/F120'
        print(f'{t:>9.4f}{f"{kh}/{len(H)} = {ph:.0%} [{lh:.0%},{hh:.0%}]":>26}'
              f'{f"{kt}/{len(T)} = {pt:.0%} [{lt:.0%},{ht:.0%}]":>26}   {cat}')
    print('-' * 92)
    print('Baca menurun: tiap templat tambahan yang ditolak dibayar dengan situs')
    print('produksi nyata yang ikut tertolak. Itu pertukarannya, dan tidak ada')
    print('ambang yang membebaskannya.\n')
    print('JANGAN memilih baris yang memaksimalkan (T tertolak - H tertolak):')
    print('itu menyetel ambang ke data uji. Pilih menurut biaya relatifnya.\n')

    return {
        'lantaiKelayakan': {'aturan': 'density >= tengah celah(degenerat kosong, nyata terendah)',
                            'nilai': kelayakan, 'celah': [atas_kosong, bawah_nyata],
                            'tolakH': sum(1 for d in H if d < kelayakan),
                            'tolakT': sum(1 for d in T if d < kelayakan)},
        'lantaiKegenerikan': {'adaCelah': False,
                              'tumpangTindih': tumpang, 'rentang': hi - lo,
                              'bentuk': 'TITIK KERJA — keputusan biaya, bukan statistik',
                              'kurva': [{'ambang': t,
                                         'HTertolak': sum(1 for d in H if d < t), 'nH': len(H),
                                         'TTertolak': sum(1 for d in T if d < t), 'nT': len(T)}
                                        for t in kandidat]},
    }


if __name__ == '__main__':
    a = sys.argv[1] if len(sys.argv) > 1 else 'TASTE-01/measure/density-v3.json'
    b = sys.argv[2] if len(sys.argv) > 2 else 'TASTE-01/measure/degenerate.json'
    out = main(a, b)
    p = 'TASTE-01/operating-point.json'
    json.dump({'_note': 'Lantai density: satu tugas punya celah, satu tidak. '
                        'Yang tidak punya celah disajikan sebagai kurva titik kerja.',
               **out}, open(p, 'w'), indent=1, ensure_ascii=False)
    print(f'ditulis: {p}\n')
