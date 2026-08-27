#!/usr/bin/env python3
"""Manifes TASTE-01 v3 — korpus positif 17, kutub negatif 40, instrumen hero3.

PENGELUARAN MEKANIS yang dicatat di sini, bukan disembunyikan:
  sentinel-security (peringkat sha256 #2)  frame 1440x891 — halamannya lebih
  reelai            (#25)                  frame 1440x893   pendek dari chrome+900,
                                                            jadi bidangnya tak sebanding
Penggantinya diambil BERURUTAN dari urutan sha256 yang sama: #41 agen-ai,
#42 monoshift. Tak satu pun dikeluarkan karena nilai terukurnya.

Dua himpunan dilaporkan berdampingan, tidak saling mengganti:
  pra20   = 20 pertama menurut sha256, dikurangi pengeluaran mekanis (jadi 19).
            TIDAK ditambal dari cadangan — menambalnya dengan anggota perluasan
            akan mencampur dua analisis yang statusnya berbeda.
  penuh40 = 40 pertama, dikurangi 2 pengeluaran, ditambah 2 cadangan = 40.
"""
import hashlib
import json
import os

DIR = os.path.dirname(os.path.abspath(__file__))
KELUAR = {'sentinel-security': 'frame 1440x891 — halaman lebih pendek dari chrome+900',
          'reelai': 'frame 1440x893 — halaman lebih pendek dari chrome+900'}

POS = ['regrow', 'boomitra', 'varaha', 'sylvera', 'patch', 'cur8', 'persefoni', 'sweep',
       'greenly', 'terraformation', 'alethia', 'pachama', 'watershed',
       'agreena', 'isometric', 'perennial', 'charm']

frame = json.load(open(os.path.join(DIR, 'frame/kutub-negatif.json')))['bingkaiPenuh']
urut = [h.split('.')[0] for h in sorted(frame, key=lambda h: hashlib.sha256(('taste01:' + h).encode()).hexdigest())]

pra20 = [n for n in urut[:20] if n not in KELUAR]
penuh = [n for n in urut[:40] if n not in KELUAR]
i = 40
while len(penuh) < 40 and i < len(urut):
    if urut[i] not in KELUAR:
        penuh.append(urut[i])
    i += 1

samples, gH, gT, gH2, gT2 = [], [], [], [], []
hilang = []
for nama in POS:
    for suf, grp in (('', gH), ('-rep2', gH2)):
        p = f'capture-v3/pos/{nama}{suf}.png'
        lab = f'H-{nama}' + ('#2' if suf else '')
        (samples.append({'label': lab, 'png': p}) or grp.append(lab)) if os.path.exists(os.path.join(DIR, p)) else hilang.append(p)
for nama in penuh:
    for suf, grp in (('', gT), ('-rep2', gT2)):
        p = f'capture-v3/neg/{nama}{suf}.png'
        lab = f'T-{nama}' + ('#2' if suf else '')
        (samples.append({'label': lab, 'png': p}) or grp.append(lab)) if os.path.exists(os.path.join(DIR, p)) else hilang.append(p)

man = {'_note': 'TASTE-01 v3. H- bespoke produksi (17), T- demo templat Framer (40). Instrumen hero3+dcl+nobadge.',
       'pengeluaranMekanis': KELUAR,
       'pra20': [f'T-{n}' for n in pra20],
       'samples': samples,
       'groups': {'H': gH, 'T': gT, 'Hx2': gH2, 'Tx2': gT2}}
json.dump(man, open(os.path.join(DIR, 'samples-density-v3.json'), 'w'), indent=1, ensure_ascii=False)
print(f'H {len(gH)} · T {len(gT)} · pra20 {len(pra20)} · total sampel {len(samples)}')
if hilang:
    print(f'HILANG ({len(hilang)}): ' + ', '.join(hilang[:8]))
