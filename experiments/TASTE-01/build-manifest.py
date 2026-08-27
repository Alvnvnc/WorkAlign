#!/usr/bin/env python3
"""Manifes TASTE-01 — kedua kutub, tangkapan instrumen v2.

Kutub positif memakai awalan `H-` supaya `compute-gate.py` mengenalinya sebagai
korpus referensi tanpa perubahan aturan. Kutub negatif memakai awalan `T-`.

Replikat kedua masuk sebagai grup terpisah untuk lantai tangkapan; lantai
operatif = MAKSIMUM antar situs, bukan median (VIS-01/F90).
"""
import json
import os

DIR = os.path.dirname(os.path.abspath(__file__))

POS = ['regrow', 'boomitra', 'varaha', 'sylvera', 'patch', 'cur8', 'persefoni',
       'sweep', 'greenly', 'terraformation', 'alethia', 'pachama', 'watershed']
NEG = [s['nama'] for s in json.load(open(os.path.join(DIR, 'frame/kutub-negatif.json')))['diambil']]

hilang = []
samples, g_pos, g_neg, g_pos2, g_neg2 = [], [], [], [], []
for nama in POS:
    for suf, grp in (('', g_pos), ('-rep2', g_pos2)):
        p = f'capture-v2/pos/{nama}{suf}.png'
        lab = f'H-{nama}' + ('#2' if suf else '')
        if not os.path.exists(os.path.join(DIR, p)):
            hilang.append(p); continue
        samples.append({'label': lab, 'png': p}); grp.append(lab)
for nama in NEG:
    for suf, grp in (('', g_neg), ('-rep2', g_neg2)):
        p = f'capture-v2/neg/{nama}{suf}.png'
        lab = f'T-{nama}' + ('#2' if suf else '')
        if not os.path.exists(os.path.join(DIR, p)):
            hilang.append(p); continue
        samples.append({'label': lab, 'png': p}); grp.append(lab)

man = {
    '_note': 'TASTE-01. Kedua kutub, instrumen v2 (hero2 + nobadge). H- = bespoke produksi, '
             'T- = demo templat pasar Framer. Tangkapan v1 di CORPUS-H01/capture/ tidak disentuh.',
    'samples': samples,
    'groups': {'H': g_pos, 'T': g_neg, 'Hx2': g_pos2, 'Tx2': g_neg2},
}
json.dump(man, open(os.path.join(DIR, 'samples-density.json'), 'w'), indent=1, ensure_ascii=False)

shape = dict(man)
shape['groups'] = {'H': g_pos, 'T': g_neg}
shape['samples'] = [s for s in samples if '#2' not in s['label']]
json.dump(shape, open(os.path.join(DIR, 'samples-shape.json'), 'w'), indent=1, ensure_ascii=False)

print(f"H {len(g_pos)} · T {len(g_neg)} · replikat H {len(g_pos2)} T {len(g_neg2)}")
print(f"total sampel density {len(samples)} · shape {len(shape['samples'])}")
if hilang:
    print(f"HILANG ({len(hilang)}): " + ', '.join(hilang))
