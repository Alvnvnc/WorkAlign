#!/usr/bin/env python3
"""Terapkan G6 v3 ke seluruh artefak yang sudah terukur, dan bandingkan dengan v2.

Gerbangnya dibaca dari berkasnya, tidak pernah disalin ke sini — pelajaran F169:
ambang yang ditulis ulang di tempat kedua kehilangan jejaknya dalam empat
percobaan.

Tiga aturan v3 dilaporkan TERPISAH, tidak dijumlahkan (F43).

Pemakaian: apply-gate-v3.py [--hanya <awalan,awalan>]
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G3 = json.load(open(os.path.join(ROOT, 'TASTE-01/gate-g6-v3.json')))
G2 = json.load(open(os.path.join(ROOT, 'CORPUS-H01/gate-g6-v2.json')))

KELAYAKAN = G3['kelayakan']['nilai']
DERAU = G3['penjagaDerau']['nilai']
TITIK = G3['titikKerjaKegenerikan']['nilai']
V2_LANTAI = G2['lantai']['nilai']
V2_PENJAGA = G2['penjagaPersistence']['nilai']


def kumpulkan():
    rows = {}
    for f in sorted(glob.glob(os.path.join(ROOT, '*/measure/detail-density.json'))):
        exp = f.split(os.sep)[-3]
        for k, v in json.load(open(f))['perSample'].items():
            if '#' in k or k.startswith(('H-', 'D-', 'T-')):
                continue
            if not isinstance(v.get('density'), (int, float)):
                continue
            rows.setdefault(k, (exp, v))
    return rows


def main():
    args = sys.argv[1:]
    hanya = None
    if '--hanya' in args:
        hanya = tuple(args[args.index('--hanya') + 1].split(','))

    rows = kumpulkan()
    if hanya:
        rows = {k: v for k, v in rows.items() if k.startswith(hanya)}

    print(f'\nG6 v3  kelayakan density>={KELAYAKAN:.5f} · derau gini>={DERAU:.4f} · '
          f'titik kerja density>={TITIK:.4f}')
    print(f'G6 v2  lantai density>={V2_LANTAI:.4f} · penjaga persistence>={V2_PENJAGA:.4f}\n')

    berubah, lolos3, lolos2 = [], 0, 0
    per_lengan = {}
    for k, (exp, v) in sorted(rows.items()):
        a = v['density'] >= KELAYAKAN
        b = v.get('gini', 0) >= DERAU
        c = v['density'] >= TITIK
        v3 = a and b and c
        v2 = v['density'] >= V2_LANTAI and v.get('persistence', 0) >= V2_PENJAGA
        lolos3 += v3
        lolos2 += v2
        lengan = ''.join(ch for ch in k if not ch.isdigit()) or k
        d = per_lengan.setdefault(lengan, {'n': 0, 'v2': 0, 'v3': 0})
        d['n'] += 1; d['v2'] += v2; d['v3'] += v3
        if v3 != v2:
            sebab = ('titik kerja' if not c else 'derau' if not b else 'kelayakan') if not v3 else \
                    ('lantai v2 lebih tinggi' if v['density'] < V2_LANTAI else 'penjaga v2')
            berubah.append((k, exp, v['density'], v.get('gini', 0), v.get('persistence', 0), v2, v3, sebab))

    print(f'{"artefak":<10}{"exp":<12}{"density":>9}{"gini":>8}{"persist":>9}   v2 -> v3   sebab')
    print('-' * 82)
    for k, exp, d, g, p, v2, v3, s in berubah:
        print(f'{k:<10}{exp:<12}{d:>9.4f}{g:>8.4f}{p:>9.4f}   '
              f'{"lolos" if v2 else "gagal":<5} -> {"lolos" if v3 else "gagal":<5}  {s}')
    print('-' * 82)
    print(f'{len(rows)} artefak · lolos v2 {lolos2} · lolos v3 {lolos3} · berubah {len(berubah)}\n')

    print(f'{"lengan":<8}{"n":>4}{"v2":>5}{"v3":>5}   selisih')
    print('-' * 34)
    for lg in sorted(per_lengan, key=lambda x: -(per_lengan[x]['v3'] - per_lengan[x]['v2'])):
        d = per_lengan[lg]
        if d['n'] < 2:
            continue
        print(f'{lg:<8}{d["n"]:>4}{d["v2"]:>5}{d["v3"]:>5}   {d["v3"] - d["v2"]:+d}')
    print()

    out = os.path.join(ROOT, 'TASTE-01/apply-v3.json')
    json.dump({'_note': 'Penerapan G6 v3 ke seluruh artefak terukur. Ambang dibaca dari '
                        'gate-g6-v3.json, tidak disalin.',
               'gerbangV3': {'kelayakan': KELAYAKAN, 'derau': DERAU, 'titikKerja': TITIK},
               'total': len(rows), 'lolosV2': lolos2, 'lolosV3': lolos3,
               'berubah': [{'artefak': k, 'exp': e, 'density': d, 'gini': g, 'persistence': p,
                            'v2': v2, 'v3': v3, 'sebab': s} for k, e, d, g, p, v2, v3, s in berubah],
               'perLengan': per_lengan},
              open(out, 'w'), indent=1, ensure_ascii=False)
    print(f'ditulis: {out}\n')


if __name__ == '__main__':
    main()
