#!/usr/bin/env python3
"""JUDGE-05 Amandemen 01 §3 — sekunder H-terbalik.

Ditulis 21 Agustus 2026 04:22, SEBELUM segel dibuka (diverifikasi assert saat
amandemen-01.md dibuat). Tidak menyentuh analisis.py, yang sha256-nya sudah
tercatat di kuitansi-run.json; skrip ini membaca keluarannya.

Aturan terkunci: H-terbalik TERBUKTI bila selang 95% Wilson kesepakatan hakim
SELURUHNYA di bawah 0,5 -> k <= 4 dari 18.

Pemakaian: python3 analisis-sekunder.py   (sesudah analisis.py)
"""
import hashlib
import json
import math
import os

Z = 1.959963985
AMBANG_K = 4          # dari amandemen-01.md §3, dihitung sebelum segel dibuka
N_HARAP = 18
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

assert os.path.exists('decision.json'), (
    'decision.json belum ada — jalankan analisis.py lebih dulu (ia sendiri menolak '
    'sampai kedua vonis manusia tersimpan).')

D = json.load(open('decision.json', encoding='utf-8'))
out = {'_apa': 'JUDGE-05 sekunder H-terbalik (amandemen-01.md §3)',
       '_amandemen_sha256': sha('amandemen-01.md'),
       '_skrip_sha256': sha(__file__),
       '_aturan': f'terbukti bila CI95 Wilson seluruhnya di bawah 0,5 -> k <= {AMBANG_K} dari {N_HARAP}',
       '_status': 'SEKUNDER — multiplisitas TIDAK dikendalikan; bila menyala ia KANDIDAT '
                  'REPLIKASI, bukan temuan (LOOP-PROTOCOL §5a butir 6)',
       'per_lengan': {}}

for lengan, e in D['per_lengan'].items():
    a = e['kesepakatan_agregat']
    k, n = a['cocok'], a['n']
    lo, hi = a['CI95_wilson']
    terbukti = hi < 0.5
    out['per_lengan'][lengan] = {
        'cocok': k, 'n': n, 'proporsi': a['proporsi'], 'CI95_wilson': [lo, hi],
        'H_terbalik_terbukti': bool(terbukti),
        'k_ambang': AMBANG_K,
        'vonis': ('KANDIDAT REPLIKASI: arah terbalik terdeteksi luar-sampel. DILARANG '
                  'dipakai membalik tanda hakim sebelum direplikasi.') if terbukti
                 else 'H-terbalik tidak terdeteksi — bukti LEMAH (daya 0,31 pada besaran F269).'}
    print(f"lengan {lengan}: {k}/{n} = {a['proporsi']}  CI95 [{lo} · {hi}]  "
          f"H-terbalik terbukti: {terbukti}")
    print('   ', out['per_lengan'][lengan]['vonis'])

json.dump(out, open('sekunder.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('\nditulis: sekunder.json')
