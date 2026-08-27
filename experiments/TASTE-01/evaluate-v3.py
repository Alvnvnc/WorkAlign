#!/usr/bin/env python3
"""TASTE-01 v3 — vonis dengan korpus positif 17, kutub negatif 40, penjaga baru.

Berubah dari v2, dan tiap perubahan punya alasannya sendiri:
  - korpus positif 13 -> 17 (F205: `hero3` mengembalikan agreena; `dcl`
    mengembalikan perennial & charm; isometric ikut). Ini menyempitkan
    ketidakpastian AMBANG, yang F208 tunjukkan sebagai leher botolnya.
  - kutub negatif 20 -> 40. Keputusan memperbesar bergantung-data dan
    dinyatakan begitu; SIAPA yang masuk tidak — urutan sha256 tetap sejak awal.
    Hasil n=20 terpraregistrasi dilaporkan BERDAMPINGAN, tidak diganti.
  - penjaga `persistence >= min(H)` diganti `gini >= tengah-celah` (F209/F210).
"""
import json
import math
import os
import random
import statistics as st

DIR = os.path.dirname(os.path.abspath(__file__))
Z = 1.96
random.seed(20260807)
T975 = {k: v for k, v in zip(range(1, 61), [
    12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228,
    2.201, 2.179, 2.160, 2.145, 2.131, 2.120, 2.110, 2.101, 2.093, 2.086,
    2.080, 2.074, 2.069, 2.064, 2.060, 2.056, 2.052, 2.048, 2.045, 2.042,
    2.040, 2.037, 2.035, 2.032, 2.030, 2.028, 2.026, 2.024, 2.023, 2.021,
    2.020, 2.018, 2.017, 2.015, 2.014, 2.013, 2.012, 2.011, 2.010, 2.009,
    2.008, 2.007, 2.006, 2.005, 2.004, 2.003, 2.002, 2.002, 2.001, 2.000])}


def tval(df):
    df = max(1, round(df))
    return T975.get(df, 1.96)


def wilson(k, n):
    p = k / n
    d = 1 + Z * Z / n
    c = (p + Z * Z / (2 * n)) / d
    h = Z / d * math.sqrt(p * (1 - p) / n + Z * Z / (4 * n * n))
    return p, max(0.0, c - h), min(1.0, c + h)


def welch(a, b):
    na, nb = len(a), len(b)
    va, vb = st.variance(a), st.variance(b)
    se = math.sqrt(va / na + vb / nb)
    df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1)) if se else 1
    t = tval(df)
    d = st.mean(a) - st.mean(b)
    return d, d - t * se, d + t * se, t * se


rows = json.load(open(os.path.join(DIR, 'measure/density-v3.json')))['perSample']
D = json.load(open(os.path.join(DIR, 'measure/degenerate.json')))['perSample']
H = {k[2:]: v for k, v in rows.items() if k.startswith('H-') and '#' not in k}
T = {k[2:]: v for k, v in rows.items() if k.startswith('T-') and '#' not in k}

# 20 terpraregistrasi = 20 pertama menurut sha256, tetap sejak sebelum data ada
MAN = json.load(open(os.path.join(DIR, 'samples-density-v3.json')))
PRA = [x[2:] for x in MAN['pra20']]
print('pengeluaran mekanis:', json.dumps(MAN['pengeluaranMekanis'], ensure_ascii=False))

dens = sorted(v['density'] for v in H.values())
Q1, MED, Q3 = st.quantiles(dens, n=4, method='exclusive')

lolos_lantai = [k for k in D if D[k]['density'] >= Q1]
atas_dg = max(D[k]['gini'] for k in lolos_lantai)
bawah_nyata = min([v['gini'] for v in H.values()] + [v['gini'] for v in T.values()])
GG = (atas_dg + bawah_nyata) / 2

print(f'\n=== GERBANG v3 — dihitung ulang dari korpus positif n={len(H)} ===')
print(f'  lantai   density >= Q1(H) = {Q1:.4f}      (v2, n=13: 0,0758)')
print(f'  langit   density <= Q3(H) = {Q3:.4f}      (dilaporkan, tidak menggagalkan)')
print(f'  penjaga  gini >= {GG:.4f}   celah [{atas_dg:.4f} .. {bawah_nyata:.4f}]  (menggantikan persistence >= min(H))')
print(f'  median H = {MED:.4f}')

B = 20000
Hs = list(H.values())
bs = sorted(st.quantiles(sorted(random.choice(Hs)['density'] for _ in Hs), n=4, method='exclusive')[0]
            for _ in range(B))
lo, hi = bs[int(.025 * B)], bs[int(.975 * B)]
print(f'\n  bootstrap lantai CI 95% [{lo:.4f}, {hi:.4f}]  lebar {hi - lo:.4f}'
      f'   (n=13 dulu: [0,0659, 0,0992] lebar 0,0333)')


def lolos(v):
    return v['density'] >= Q1 and v['gini'] >= GG


for nama, sub in (('n=20 TERPRAREGISTRASI', {k: T[k] for k in PRA if k in T}),
                  ('n=40 diperbesar', T)):
    k = sum(1 for v in sub.values() if lolos(v))
    p, a, b = wilson(k, len(sub))
    sel = ('menolak generik' if p <= .30 else 'menyaring sebagian' if p < .60
           else 'TIDAK BISA MEMBEDAKAN')
    print(f'\n=== LAJU LOLOS — {nama} ===')
    print(f'  {k}/{len(sub)} = {p:.1%}   CI 95% Wilson [{a:.1%}, {b:.1%}]   sel §7: {sel}')

kH = sum(1 for v in H.values() if lolos(v))
print(f'\n  kutub positif {kH}/{len(H)} = {kH / len(H):.1%}  <- ~75% menurut konstruksi, bukan pembanding')

print('\n=== SEKUNDER: kontras per saluran (T - H), tanpa skor gabungan (F43) ===')
print(f'{"saluran":<14}{"mean H":>10}{"mean T":>10}{"selisih":>10}{"CI 95%":>22}{"MDE":>9}  vonis')
print('-' * 88)
for c in ('density', 'persistence', 'coverage', 'gini', 'top8share', 'fineGrain'):
    a = [v[c] for v in T.values()]
    b = [v[c] for v in H.values()]
    d, l, h, mde = welch(a, b)
    print(f'{c:<14}{st.mean(b):>10.4f}{st.mean(a):>10.4f}{d:>+10.4f}'
          f'{f"[{l:+.4f}, {h:+.4f}]":>22}{mde:>9.4f}  '
          f'{"BEDA NYATA" if l > 0 or h < 0 else "di bawah ambang"}')

hasil = {}
for nama, sub in (('pra20', {k: T[k] for k in PRA if k in T}), ('penuh40', T)):
    k = sum(1 for v in sub.values() if lolos(v))
    p, a, b = wilson(k, len(sub))
    hasil[nama] = {'k': k, 'n': len(sub), 'p': p, 'ci95': [a, b]}
json.dump({'_note': 'TASTE-01 v3. Korpus positif 17, kutub negatif 40, penjaga gini.',
           'gerbang': {'lantai': Q1, 'lantaiCI95': [lo, hi], 'langit': Q3,
                       'penjagaGini': GG, 'celah': [atas_dg, bawah_nyata]},
           'lajuLolos': hasil,
           'perSitusT': {k: {'density': v['density'], 'gini': v['gini'], 'lolos': lolos(v)}
                         for k, v in T.items()}},
          open(os.path.join(DIR, 'hasil-v3.json'), 'w'), indent=1, ensure_ascii=False)
print(f"\nditulis: {os.path.join(DIR, 'hasil-v3.json')}\n")
