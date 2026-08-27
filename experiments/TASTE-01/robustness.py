#!/usr/bin/env python3
"""Seberapa kokoh angka 9/20 itu?

Laju lolos bergantung pada AMBANG, dan ambangnya sendiri taksiran: Q1 dari
tiga belas situs. Melaporkan 9/20 seolah ambangnya persis adalah kesalahan yang
sama bentuknya dengan melaporkan median telanjang tanpa selang (F199).

Tiga sumber goyah dihitung terpisah, tidak dijumlahkan:
  1. ketidakpastian AMBANG (bootstrap Q1 atas korpus H)
  2. lantai TANGKAPAN tiap situs T (replikat 1 vs 2)
  3. situs T yang jaraknya ke ambang lebih kecil daripada (1) atau (2)
"""
import json
import os
import random
import statistics as st

DIR = os.path.dirname(os.path.abspath(__file__))
random.seed(20260807)          # tetap, supaya bisa diulang persis
B = 20000

rows = json.load(open(os.path.join(DIR, 'measure/density.json')))['perSample']
H = {k[2:]: v for k, v in rows.items() if k.startswith('H-') and '#' not in k}
T = {k[2:]: v for k, v in rows.items() if k.startswith('T-') and '#' not in k}
T2 = {k[2:-2]: v for k, v in rows.items() if k.startswith('T-') and '#2' in k}

dH = [v['density'] for v in H.values()]
pH = [v['persistence'] for v in H.values()]
Q1 = st.quantiles(sorted(dH), n=4, method='exclusive')[0]
PG = min(pH)


def lolos(v, q1, pg):
    return v['density'] >= q1 and v['persistence'] >= pg


k0 = sum(1 for v in T.values() if lolos(v, Q1, PG))

# --- 1. bootstrap ambang ---------------------------------------------------
q1s, pgs, ks = [], [], []
for _ in range(B):
    s = [random.choice(list(H.values())) for _ in range(len(H))]
    d = sorted(x['density'] for x in s)
    q = st.quantiles(d, n=4, method='exclusive')[0]
    g = min(x['persistence'] for x in s)
    q1s.append(q); pgs.append(g)
    ks.append(sum(1 for v in T.values() if lolos(v, q, g)))
q1s.sort(); pgs.sort(); ks.sort()
lo, hi = q1s[int(0.025 * B)], q1s[int(0.975 * B)]
glo, ghi = pgs[int(0.025 * B)], pgs[int(0.975 * B)]
klo, khi = ks[int(0.025 * B)], ks[int(0.975 * B)]

print('\n=== 1. AMBANG itu taksiran, bukan konstanta ===')
print(f'  lantai Q1(H)      {Q1:.4f}   bootstrap CI 95% [{lo:.4f}, {hi:.4f}]')
print(f'  penjaga min(H)    {PG:.4f}   bootstrap CI 95% [{glo:.4f}, {ghi:.4f}]')
print(f'  -> laju lolos T   {k0}/{len(T)} = {k0/len(T):.1%}'
      f'   rentang akibat goyah ambang: {klo}..{khi} dari {len(T)}'
      f' ({klo/len(T):.0%}..{khi/len(T):.0%})')
print('  Penjaga persistence ditetapkan SATU situs (minimum). Bootstrap-nya lebar')
print('  karena itu — dan itu kerapuhan aturannya, bukan derau pengukuran.')

# --- 2. lantai tangkapan per situs T --------------------------------------
fl = {k: abs(T[k]['density'] - T2[k]['density']) for k in T if k in T2}
flmax = max(fl.values())
print('\n=== 2. LANTAI TANGKAPAN kutub T (density) ===')
print(f'  maksimum {flmax:.5f} · median {st.median(list(fl.values())):.5f}'
      f' · terbesar: {max(fl, key=fl.get)}')

# --- 3. vonis yang lebih dekat ke ambang daripada goyahnya -----------------
print('\n=== 3. VONIS YANG TAK LAYAK DIPERCAYA ===')
print('  situs yang jarak density-nya ke lantai lebih kecil daripada lebar CI ambang')
lebar = hi - lo
ragu = []
for k, v in sorted(T.items(), key=lambda x: abs(x[1]['density'] - Q1)):
    jarak = v['density'] - Q1
    if abs(jarak) <= lebar / 2 or abs(jarak) <= flmax:
        ragu.append(k)
        print(f'    {k:<20} density {v["density"]:.4f}  jarak {jarak:+.4f}'
              f'  ({"lolos" if lolos(v, Q1, PG) else "gagal"})')
if not ragu:
    print('    (tidak ada)')
print(f'\n  {len(ragu)} dari {len(T)} vonis berada di dalam ketidakpastian ambang'
      f' (setengah lebar CI = {lebar/2:.4f}).')

json.dump({
    '_note': 'Kekokohan laju lolos TASTE-01. Bootstrap 20000, seed 20260807.',
    'lantai': {'nilai': Q1, 'ci95': [lo, hi]},
    'penjaga': {'nilai': PG, 'ci95': [glo, ghi]},
    'lajuLolos': {'k': k0, 'n': len(T), 'rentangAkibatAmbang': [klo, khi]},
    'lantaiTangkapanT': {'maks': flmax, 'median': st.median(list(fl.values()))},
    'vonisRagu': ragu,
}, open(os.path.join(DIR, 'robustness.json'), 'w'), indent=1, ensure_ascii=False)
print(f"\nditulis: {os.path.join(DIR, 'robustness.json')}\n")
