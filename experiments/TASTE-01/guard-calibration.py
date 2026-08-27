#!/usr/bin/env python3
"""Kalibrasi penjaga anti-curang ke KASUS DEGENERAT, bukan ke kuantil korpus.

Masalahnya (F208): penjaga `persistence >= min(korpus H)` dipatok ke statistik
paling ekstrem dari korpus. Satu situs menentukan vonis semua situs lain, dan
bootstrap CI-nya [0,1484 · 0,5430] — hampir empat kali nilainya.

Tapi penjaga anti-curang membuat klaim MEKANISME, bukan klaim distribusi. Klaim
mekanisme dikalibrasi ke kasus yang mekanismenya diketahui. Berkas ini menguji
kedua penjaga terhadap sembilan kasus degenerat yang dibangkitkan
`tools/make-degenerate.py` (deterministik, seed 20260807), lalu menaruh ambang
di CELAH KOSONG di antara dua populasi — bukan di tepi salah satunya.

Ambang di dalam celah kosong stabil menurut konstruksi: menggoyang korpus tidak
menggerakkannya melewati apa pun.
"""
import json
import os
import random
import statistics as st

DIR = os.path.dirname(os.path.abspath(__file__))
random.seed(20260807)

D = json.load(open(os.path.join(DIR, 'measure/degenerate.json')))['perSample']
P = json.load(open(os.path.join(DIR, 'measure/density.json')))['perSample']
H = {k[2:]: v for k, v in P.items() if k.startswith('H-') and '#' not in k}
T = {k[2:]: v for k, v in P.items() if k.startswith('T-') and '#' not in k}

Q1 = st.quantiles(sorted(v['density'] for v in H.values()), n=4, method='exclusive')[0]
PG_LAMA = min(v['persistence'] for v in H.values())

# --- 1. penjaga mana menangkap kecurangan mana ----------------------------
print(f'\nlantai density = Q1(H) = {Q1:.4f} · penjaga lama persistence >= {PG_LAMA:.4f}\n')
print(f"{'kasus degenerat':<20}{'density':>9}{'lolos lantai':>14}{'persist':>9}"
      f"{'ditangkap?':>12}{'gini':>9}{'ditangkap?':>12}")
print('-' * 86)
lolos_lantai = []
for k in sorted(D):
    v = D[k]
    ll = v['density'] >= Q1
    if ll:
        lolos_lantai.append(k)
    cp = 'ya' if v['persistence'] < PG_LAMA else 'TIDAK'
    print(f"{k[2:]:<20}{v['density']:>9.4f}{'ya' if ll else 'tidak':>14}"
          f"{v['persistence']:>9.4f}{(cp if ll else '-'):>12}{v['gini']:>9.4f}"
          f"{'':>12}")

print(f'\n{len(lolos_lantai)} dari {len(D)} kasus degenerat LOLOS lantai density —')
print('  merekalah yang penjaga harus tangkap.\n')

# --- 2. celah antara degenerat-yang-lolos-lantai dan halaman nyata --------
dg = [D[k]['gini'] for k in lolos_lantai]
nyata = [v['gini'] for v in H.values()] + [v['gini'] for v in T.values()]
atas_dg, bawah_nyata = max(dg), min(nyata)
mid = (atas_dg + bawah_nyata) / 2

print('=== CELAH pada gini ===')
print(f'  degenerat tertinggi   {atas_dg:.4f}')
print(f'  halaman nyata terendah{bawah_nyata:>10.4f}   ({min(((v["gini"], k) for k, v in list(H.items()) + list(T.items())))[1]})')
print(f'  celah kosong          {bawah_nyata - atas_dg:+.4f}')
print(f'  ambang di TENGAH celah{mid:>10.4f}   (titik tengah memaksimalkan margin minimum)')
print(f'  margin ke degenerat   {mid - atas_dg:+.4f} · margin ke nyata {bawah_nyata - mid:+.4f}')

# --- 3. berapa stabil ambang baru dibanding yang lama ---------------------
B = 20000
lama, baru = [], []
Hs = list(H.values())
for _ in range(B):
    s = [random.choice(Hs) for _ in range(len(Hs))]
    lama.append(min(x['persistence'] for x in s))
    baru.append((atas_dg + min(x['gini'] for x in s)) / 2)
lama.sort(); baru.sort()
l1, l2 = lama[int(.025 * B)], lama[int(.975 * B)]
b1, b2 = baru[int(.025 * B)], baru[int(.975 * B)]
print('\n=== STABILITAS (bootstrap 20.000 atas korpus H) ===')
print(f'  penjaga LAMA  persistence >= min(H)   = {PG_LAMA:.4f}  CI [{l1:.4f}, {l2:.4f}]'
      f'  lebar {l2 - l1:.4f} = {100 * (l2 - l1) / PG_LAMA:.0f}% nilainya')
print(f'  penjaga BARU  gini >= tengah-celah    = {mid:.4f}  CI [{b1:.4f}, {b2:.4f}]'
      f'  lebar {b2 - b1:.4f} = {100 * (b2 - b1) / mid:.0f}% nilainya')

# --- 4. apakah penjaga baru mengubah vonis kutub negatif? ------------------
tolak_T = [k for k, v in T.items() if v['gini'] < mid]
tolak_H = [k for k, v in H.items() if v['gini'] < mid]
print('\n=== APA YANG BERUBAH pada data nyata ===')
print(f'  situs H ditolak penjaga baru: {len(tolak_H)}  {tolak_H}')
print(f'  templat T ditolak penjaga baru: {len(tolak_T)}  {tolak_T}')
print('  -> penjaga ini menyaring DERAU, bukan generik. Ia memperbaiki tugas')
print('     yang memang tugasnya, dan sengaja TIDAK menyentuh pertanyaan')
print('     generik-lawan-ahli. Kalau ia mengubah laju lolos, itu tanda saya')
print('     menyetel gerbang ke jawaban yang saya inginkan.')

json.dump({
    '_note': 'Penjaga anti-curang dikalibrasi ke kasus degenerat, bukan kuantil korpus.',
    '_bentuk': 'ATURAN: ambang = titik tengah celah antara degenerat tertinggi dan halaman '
               'nyata terendah pada gini. Hitung ulang bila korpus atau kasus degenerat berubah.',
    'penjagaLama': {'aturan': 'persistence >= min(H)', 'nilai': PG_LAMA, 'ci95': [l1, l2],
                    'menangkap': 'tekstur samar berkontras rendah',
                    'melewatkan': ['derau-seragam (persistence 0,9771)',
                                   'garam-merica (1,0000)', 'derau-samar-10 (0,4059)']},
    'penjagaBaru': {'aturan': 'gini >= tengah celah(degenerat, nyata)', 'nilai': mid,
                    'ci95': [b1, b2], 'celah': [atas_dg, bawah_nyata],
                    'marginDegenerat': mid - atas_dg, 'marginNyata': bawah_nyata - mid},
    'degeneratLolosLantai': lolos_lantai,
    'ditolakPenjagaBaru': {'H': tolak_H, 'T': tolak_T},
}, open(os.path.join(DIR, 'guard-calibration.json'), 'w'), indent=1, ensure_ascii=False)
print(f"\nditulis: {os.path.join(DIR, 'guard-calibration.json')}\n")
