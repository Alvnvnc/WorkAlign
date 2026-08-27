#!/usr/bin/env python3
"""Manifest UNPIN-01 — dua bentuk, satu korpus.

Kontrol yang melekat pada susunannya: H, N, dan RF memakai PNG yang sudah ada
tanpa diambil ulang, jadi `dalam-H`, `dalam-N`, dan `dalam-RF` WAJIB keluar sama
persis dengan angka terbitan (VIS-01 dan G5-RETRO). Kalau tidak, manifestnya
yang salah, bukan artefaknya.
"""
import json, os

ARMS = {'A': [f'A{i}' for i in range(1, 6)], 'B': [f'B{i}' for i in range(1, 6)]}
H = [('H-alethia', '../VIS-01/capture/hero/H-alethia.png'),
     ('H-pachama', '../VIS-01/capture/hero/H-pachama.png'),
     ('H-watershed', '../VIS-01/capture/hero/H-watershed.png')]
HX2 = [('H-alethia#2', '../VIS-01/capture/hero/H-alethia-rep2.png'),
       ('H-pachama#2', '../VIS-01/capture/hero/H-pachama-rep2.png'),
       ('H-watershed#2', '../VIS-01/capture/hero/H-watershed-rep2.png')]
# N1-N3 dari BUILD-02 (measure/), N4-N5 dari BUILD-03 (runs/) — jalur persis
# seperti VIS-01/samples-heroonly.json, supaya dalam-N mereproduksi terbitan.
N = ([(f'N{i}', f'../BUILD-03/measure/N{i}.png') for i in (1, 2, 3)]
     + [(f'N{i}', f'../BUILD-03/runs/N{i}/render.png') for i in (4, 5)])
RF = [(f'RF{i}', f'../DETAIL-04/runs/RF{i}/render.png') for i in range(1, 6)]
ARM_PNG = {k: [(l, f'runs/{l}/render.png') for l in v] for k, v in ARMS.items()}

groups = {
    'H': [{'label': l, 'png': p} for l, p in H],
    'Hx2': [{'label': l, 'png': p} for l, p in HX2],
    'N': [{'label': l, 'png': p} for l, p in N],
    'RF': [{'label': l, 'png': p} for l, p in RF],
    'A': [{'label': l, 'png': p} for l, p in ARM_PNG['A']],
    'B': [{'label': l, 'png': p} for l, p in ARM_PNG['B']],
}
visual = {
    '_note': 'UNPIN-01. Sasaran utama: sebaran `chroma` dalam-A dan dalam-B lawan dalam-RF (0,2911), '
             'dengan dalam-N (0,8858) dan dalam-H (0,9711) sebagai dua titik acuan lain. '
             'H, N, dan RF dipakai ulang tanpa tangkapan baru — reproduksinya adalah kontrol manifest.',
    'groups': groups,
    'compare': [['A', 'RF'], ['B', 'RF'], ['A', 'B'], ['A', 'H'], ['B', 'H'], ['RF', 'H'], ['A', 'N'], ['B', 'N']],
    'controlPairs': [['H-alethia', 'H-alethia#2'], ['H-pachama', 'H-pachama#2'], ['H-watershed', 'H-watershed#2']],
}
json.dump(visual, open('UNPIN-01/samples-visual.json', 'w'), ensure_ascii=False, indent=2)

samples = [{'label': l, 'png': p} for l, p in H + N + RF + ARM_PNG['A'] + ARM_PNG['B']]
density = {'_note': 'UNPIN-01 — G6. Pita referensi H 0,1191–0,2452; ambang G6 0,1191. '
                    'RF (median 0,0833) disertakan sebagai kontrol yang sudah terukur.',
           'samples': samples,
           'groups': {'H': [l for l, _ in H], 'N': [l for l, _ in N], 'RF': [l for l, _ in RF],
                      'A': [l for l, _ in ARM_PNG['A']], 'B': [l for l, _ in ARM_PNG['B']]}}
json.dump(density, open('UNPIN-01/samples-density.json', 'w'), ensure_ascii=False, indent=2)

missing = [p for _, p in H + HX2 + N + RF for p in [p] if not os.path.exists(os.path.join('UNPIN-01', p))]
print(f'samples-visual.json: {sum(len(v) for v in groups.values())} berkas dalam {len(groups)} grup')
print(f'samples-density.json: {len(samples)} berkas')
if missing:
    print('HILANG:', missing)
