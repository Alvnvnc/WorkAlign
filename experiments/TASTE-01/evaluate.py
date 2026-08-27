#!/usr/bin/env python3
"""TASTE-01 — vonis. Gerbang dihitung ulang dari kutub positif v2, lalu
diterapkan ke kutub negatif.

Vonis PRIMER: laju lolos kutub negatif. Bukan kontras rata-rata — sebaran dalam
kutub positif terlalu lebar untuk itu, dan MDE-nya sudah dinyatakan di
protocol.md §6 sebelum data ada.

Laju lolos kutub POSITIF tidak dipakai sebagai pembanding empiris: lantai = Q1(H)
berarti ~75% lolos MENURUT KONSTRUKSI, penjaga = min(H) berarti 13/13 lolos
MENURUT KONSTRUKSI. Ia dicetak hanya sebagai pemeriksaan bahwa aturannya
diterapkan benar.
"""
import json
import math
import os
import statistics as st

DIR = os.path.dirname(os.path.abspath(__file__))
Z = 1.96
T975 = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365,
        8: 2.306, 9: 2.262, 10: 2.228, 11: 2.201, 12: 2.179, 13: 2.160, 14: 2.145,
        15: 2.131, 16: 2.120, 17: 2.110, 18: 2.101, 19: 2.093, 20: 2.086,
        21: 2.080, 22: 2.074, 23: 2.069, 24: 2.064, 25: 2.060, 26: 2.056,
        27: 2.052, 28: 2.048, 29: 2.045, 30: 2.042, 31: 2.040, 32: 2.037,
        33: 2.035, 34: 2.032, 35: 2.030, 36: 2.028, 38: 2.024, 40: 2.021,
        45: 2.014, 50: 2.009, 60: 2.000}


def tval(df):
    if df <= 0:
        return float('nan')
    ks = sorted(T975)
    for k in ks:
        if k >= df:
            return T975[k]
    return 1.96


def wilson(k, n):
    if n == 0:
        return (float('nan'),) * 3
    p = k / n
    d = 1 + Z * Z / n
    c = (p + Z * Z / (2 * n)) / d
    h = Z / d * math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n))
    return p, max(0.0, c - h), min(1.0, c + h)


def welch(a, b):
    na, nb = len(a), len(b)
    ma, mb = st.mean(a), st.mean(b)
    va, vb = st.variance(a), st.variance(b)
    se = math.sqrt(va / na + vb / nb)
    df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1)) if se else 1
    t = tval(round(df))
    d = ma - mb
    return d, d - t * se, d + t * se, t * se, round(df, 1)


rows = json.load(open(os.path.join(DIR, 'measure/density.json')))['perSample']
H = {k[2:]: v for k, v in rows.items() if k.startswith('H-') and '#' not in k}
T = {k[2:]: v for k, v in rows.items() if k.startswith('T-') and '#' not in k}
H2 = {k[2:-2]: v for k, v in rows.items() if k.startswith('H-') and '#2' in k}
T2 = {k[2:-2]: v for k, v in rows.items() if k.startswith('T-') and '#2' in k}

# --- lantai tangkapan: MAKSIMUM antar situs, bukan median (VIS-01/F90) -----
def lantai(a, b, kanal):
    d = [abs(a[k][kanal] - b[k][kanal]) for k in a if k in b]
    return (max(d), st.median(d), len(d)) if d else (float('nan'),) * 3


print('\n=== LANTAI TANGKAPAN (maksimum antar situs — operatif) ===')
for nama, a, b in (('H', H, H2), ('T', T, T2)):
    for kanal in ('density', 'persistence'):
        mx, md, n = lantai(a, b, kanal)
        print(f'  {nama} {kanal:<12} maks {mx:.5f} · median {md:.5f} · n={n}')

# --- gerbang dihitung ULANG dari kutub positif v2 --------------------------
dens_H = sorted(v['density'] for v in H.values())
pers_H = sorted(v['persistence'] for v in H.values())
Q1, MED, Q3 = st.quantiles(dens_H, n=4, method='exclusive')
PG = min(pers_H)

print('\n=== GERBANG DIHITUNG ULANG dari kutub positif v2 (aturan sama, korpus baru) ===')
print(f'  lantai   density >= Q1(H) = {Q1:.4f}   (v1 pada tangkapan lama: 0,0759)')
print(f'  langit   density <= Q3(H) = {Q3:.4f}   (dilaporkan, tidak menggagalkan)')
print(f'  penjaga  persistence >= min(H) = {PG:.4f}   (v1: 0,1497)')
print(f'  median H = {MED:.4f} · n={len(dens_H)}')


def lolos(v):
    return v['density'] >= Q1 and v['persistence'] >= PG


kT = sum(1 for v in T.values() if lolos(v))
kH = sum(1 for v in H.values() if lolos(v))
pT, loT, hiT = wilson(kT, len(T))
pH, loH, hiH = wilson(kH, len(H))

print('\n=== VONIS PRIMER: laju lolos ===')
print(f'  kutub NEGATIF (templat): {kT}/{len(T)} = {pT:.1%}   CI 95% Wilson [{loT:.1%}, {hiT:.1%}]')
print(f'  kutub positif (bespoke): {kH}/{len(H)} = {pH:.1%}   <- MENURUT KONSTRUKSI ~75%, bukan pembanding')

sel = ('gerbang menolak generik' if pT <= 0.30 else
       'gerbang menyaring sebagian' if pT < 0.60 else
       'GERBANG TIDAK BISA MEMBEDAKAN GENERIK DARI AHLI')
print(f'  sel tafsir terpraregistrasi (§7): {sel}')

print('\n  per situs templat:')
for k in sorted(T, key=lambda k: -T[k]['density']):
    v = T[k]
    tanda = 'LOLOS' if lolos(v) else ('gagal-lantai' if v['density'] < Q1 else 'gagal-penjaga')
    print(f'    {k:<20} density {v["density"]:.4f}  persistence {v["persistence"]:.4f}  {tanda}')

# --- SEKUNDER: kontras per saluran, berdampingan, tanpa skor gabungan ------
print('\n=== SEKUNDER: kontras per saluran (T - H). Tanpa skor gabungan (F43) ===')
print(f'{"saluran":<14}{"mean H":>10}{"mean T":>10}{"selisih":>10}{"CI 95%":>22}{"MDE":>9}  vonis')
print('-' * 88)
for kanal in ('density', 'persistence', 'coverage', 'gini', 'top8share', 'fineGrain'):
    a = [v[kanal] for v in T.values() if isinstance(v.get(kanal), (int, float))]
    b = [v[kanal] for v in H.values() if isinstance(v.get(kanal), (int, float))]
    if len(a) < 3 or len(b) < 3:
        continue
    d, lo, hi, mde, df = welch(a, b)
    v = 'BEDA NYATA' if lo > 0 or hi < 0 else 'di bawah ambang'
    print(f'{kanal:<14}{st.mean(b):>10.4f}{st.mean(a):>10.4f}{d:>+10.4f}'
          f'{f"[{lo:+.4f}, {hi:+.4f}]":>22}{mde:>9.4f}  {v}')
print('-' * 88)
print('Welch (ragam tak diandaikan sama). Temuan sekunder = kandidat replikasi, bukan temuan (§5a butir 6).')

json.dump({
    '_note': 'Vonis TASTE-01. Gerbang dihitung ulang dari kutub positif v2.',
    'gerbang': {'lantai': Q1, 'langitLangit': Q3, 'penjagaPersistence': PG, 'medianH': MED, 'nH': len(dens_H)},
    'lajuLolos': {'T': {'k': kT, 'n': len(T), 'p': pT, 'ci95': [loT, hiT]},
                  'H': {'k': kH, 'n': len(H), 'p': pH, 'catatan': '~75% menurut konstruksi'}},
    'selTafsir': sel,
    'perSitusT': {k: {'density': v['density'], 'persistence': v['persistence'], 'lolos': lolos(v)}
                  for k, v in T.items()},
}, open(os.path.join(DIR, 'hasil.json'), 'w'), indent=1, ensure_ascii=False)
print(f"\nditulis: {os.path.join(DIR, 'hasil.json')}\n")
