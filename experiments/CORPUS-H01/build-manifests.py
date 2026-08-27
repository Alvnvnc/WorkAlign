#!/usr/bin/env python3
"""Manifest CORPUS-H01 — korpus referensi diperbesar dari n=3.

Keanggotaan ditetapkan oleh protocol.md §3/§4. Situs yang dikeluarkan dan
sebabnya ada di results.md; tak satu pun dikeluarkan karena nilai terukurnya.

Sub-keluarga ditetapkan di praregistrasi §6, bukan sesudah melihat data.
"""
import json, os

# --- korpus H final: 3 lama + 10 baru -------------------------------------
LAMA = [('H-alethia',   '../VIS-01/capture/hero/H-alethia.png',   '../VIS-01/capture/hero/H-alethia-rep2.png'),
        ('H-pachama',   '../VIS-01/capture/hero/H-pachama.png',   '../VIS-01/capture/hero/H-pachama-rep2.png'),
        ('H-watershed', '../VIS-01/capture/hero/H-watershed.png', '../VIS-01/capture/hero/H-watershed-rep2.png')]

BARU = ['regrow', 'boomitra', 'varaha', 'sylvera', 'patch', 'cur8',
        'persefoni', 'sweep', 'greenly', 'terraformation']

H = [(l, p1, p2) for l, p1, p2 in LAMA] + \
    [(f'H-{s}', f'capture/{s}.png', f'capture/{s}-rep2.png') for s in BARU]

SUBKELUARGA = {
    'mrv-tanah':      ['H-regrow', 'H-boomitra', 'H-varaha'],
    'pasar-karbon':   ['H-sylvera', 'H-patch', 'H-cur8', 'H-pachama', 'H-alethia'],
    'akuntansi':      ['H-persefoni', 'H-sweep', 'H-greenly', 'H-watershed'],
    'kehutanan':      ['H-terraformation'],
}

# --- titik acuan model, dipakai ulang tanpa tangkapan baru -----------------
N = ([(f'N{i}', f'../BUILD-03/measure/N{i}.png') for i in (1, 2, 3)]
     + [(f'N{i}', f'../BUILD-03/runs/N{i}/render.png') for i in (4, 5)])
FR = [(f'FR{i}', f'../UNPIN-02/runs/FR{i}/render.png') for i in range(1, 6)]
BR = [(f'BR{i}', f'../UNPIN-02/runs/BR{i}/render.png') for i in range(1, 6)]
B1 = [(f'B{i}',  f'../UNPIN-01/runs/B{i}/render.png')  for i in range(1, 6)]

groups_v = {
    'H':   [{'label': l, 'png': p1} for l, p1, _ in H],
    'Hx2': [{'label': l + '#2', 'png': p2} for l, _, p2 in H],
    'N':   [{'label': l, 'png': p} for l, p in N],
    'FR':  [{'label': l, 'png': p} for l, p in FR],
    'BR':  [{'label': l, 'png': p} for l, p in BR],
}
visual = {
    '_note': 'CORPUS-H01. Sasaran: sebaran dalam-H pada n=13, dibandingkan langsung dengan '
             'terbitan n=3 (neural 0,6747 / ink 0,6807 / tone 0,7814 / chroma 0,9711 / '
             'edge 0,1709 / edgeVis 0,2252). N/FR/BR dipakai ulang sebagai titik acuan; '
             'reproduksinya adalah kontrol manifest.',
    'groups': groups_v,
    'compare': [['FR', 'H'], ['BR', 'H'], ['N', 'H'], ['BR', 'FR']],
    'controlPairs': [[l, l + '#2'] for l, _, _ in H],
}
json.dump(visual, open('CORPUS-H01/samples-visual.json', 'w'), ensure_ascii=False, indent=2)

flat = [(l, p1) for l, p1, _ in H] + N + FR + BR + B1
density = {
    '_note': 'CORPUS-H01 — sebaran density referensi pada n=13. TIDAK menetapkan ambang baru '
             '(protocol.md §2): distribusi dilaporkan utuh, kandidat ambang berdampingan.',
    'samples': [{'label': l, 'png': p} for l, p in flat],
    'groups': {'H': [l for l, _, _ in H],
               **SUBKELUARGA,
               'N': [l for l, _ in N], 'FR': [l for l, _ in FR],
               'BR': [l for l, _ in BR], 'B-batch1': [l for l, _ in B1]},
}
json.dump(density, open('CORPUS-H01/samples-density.json', 'w'), ensure_ascii=False, indent=2)

missing = [p for _, p in flat if not os.path.exists(os.path.join('CORPUS-H01', p))]
missing += [p2 for _, _, p2 in H if not os.path.exists(os.path.join('CORPUS-H01', p2))]
print(f'H = {len(H)} situs (3 lama + {len(BARU)} baru)')
print(f'samples-density.json: {len(flat)} berkas / {len(density["groups"])} grup')
print('HILANG:', missing if missing else 'tidak ada')
