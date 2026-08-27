#!/usr/bin/env python3
"""Manifest UNPIN-02 — replikasi berpasangan.

Grup baru: FR (nilai warna dipaku) dan BR (tuntutan), dijalankan berdampingan
dalam SATU batch. Grup lama H, N, RF, A, B memakai PNG yang sudah ada tanpa
diambil ulang — reproduksinya adalah kontrol manifest (protocol.md §6).

Perbandingan yang penting dan kenapa:
  FR vs RF  — aturan IDENTIK, batch berbeda. Ini ukuran sebaran antar-batch,
              besaran yang belum pernah dikarakterisasi di proyek ini.
  BR vs FR  — variabel tunggal, berpasangan dalam satu batch. Pertanyaan utama.
  BR vs B   — replikasi arm B terhadap dirinya sendiri.
"""
import json, os

H = [('H-alethia', '../VIS-01/capture/hero/H-alethia.png'),
     ('H-pachama', '../VIS-01/capture/hero/H-pachama.png'),
     ('H-watershed', '../VIS-01/capture/hero/H-watershed.png')]
HX2 = [('H-alethia#2', '../VIS-01/capture/hero/H-alethia-rep2.png'),
       ('H-pachama#2', '../VIS-01/capture/hero/H-pachama-rep2.png'),
       ('H-watershed#2', '../VIS-01/capture/hero/H-watershed-rep2.png')]
N = ([(f'N{i}', f'../BUILD-03/measure/N{i}.png') for i in (1, 2, 3)]
     + [(f'N{i}', f'../BUILD-03/runs/N{i}/render.png') for i in (4, 5)])
RF = [(f'RF{i}', f'../DETAIL-04/runs/RF{i}/render.png') for i in range(1, 6)]
A = [(f'A{i}', f'../UNPIN-01/runs/A{i}/render.png') for i in range(1, 6)]
B = [(f'B{i}', f'../UNPIN-01/runs/B{i}/render.png') for i in range(1, 6)]
FR = [(f'FR{i}', f'runs/FR{i}/render.png') for i in range(1, 6)]
BR = [(f'BR{i}', f'runs/BR{i}/render.png') for i in range(1, 6)]

ORDER = [('H', H), ('Hx2', HX2), ('N', N), ('RF', RF), ('A', A), ('B', B),
         ('FR', FR), ('BR', BR)]
groups = {k: [{'label': l, 'png': p} for l, p in v] for k, v in ORDER}

visual = {
    '_note': 'UNPIN-02 — replikasi berpasangan. FR dan BR baru; sisanya dipakai ulang '
             'sebagai kontrol manifest (dalam-H 0,9711 chroma, dalam-N 0,8858, dalam-RF 0,2911, '
             'dalam-B 0,5131 WAJIB mereproduksi terbitan).',
    'groups': groups,
    'compare': [['BR', 'FR'], ['FR', 'RF'], ['BR', 'B'], ['BR', 'H'], ['FR', 'H'],
                ['BR', 'N'], ['FR', 'N']],
    'controlPairs': [['H-alethia', 'H-alethia#2'], ['H-pachama', 'H-pachama#2'],
                     ['H-watershed', 'H-watershed#2']],
}
json.dump(visual, open('UNPIN-02/samples-visual.json', 'w'), ensure_ascii=False, indent=2)

flat = H + N + RF + A + B + FR + BR
density = {
    '_note': 'UNPIN-02 — G6, ukuran UTAMA yang dipraregistrasi. Pita referensi H 0,1191-0,2452; '
             'ambang 0,1191. RF/A/B disertakan sebagai titik acuan yang sudah terbit.',
    'samples': [{'label': l, 'png': p} for l, p in flat],
    'groups': {k: [l for l, _ in v] for k, v in ORDER if k != 'Hx2'},
}
json.dump(density, open('UNPIN-02/samples-density.json', 'w'), ensure_ascii=False, indent=2)

missing = [p for _, p in flat + HX2 if not os.path.exists(os.path.join('UNPIN-02', p))]
print(f'samples-visual.json : {sum(len(v) for v in groups.values())} berkas / {len(groups)} grup')
print(f'samples-density.json: {len(flat)} berkas')
print('HILANG:', missing if missing else 'tidak ada')
