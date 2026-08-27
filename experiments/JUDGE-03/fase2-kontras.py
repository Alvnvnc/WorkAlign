#!/usr/bin/env python3
"""JUDGE-03 fase 2 — kontras skor hakim antar-laci Alvn. DIKUNCI SEBELUM sortir.

Dijalankan SETELAH sortir tiga laci selesai, dengan berkas vonis yang sama
dengan analyze-laci.py (format `L01=KIRIM` per baris).

PRIMER (protocol-fase2.md §4): kontras skor-berarah rata hakim A+B+C,
KIRIM − BUANG, arah ramalan +, CI-t 95% (Welch). Karena seluruh vonis fase 2
PRODUKSI, skor-berarah = keyakinan.
SEKUNDER: Spearman skor lawan urutan laci (BUANG=0, PERBAIKI=1, KIRIM=2).

Pemakaian: fase2-kontras.py <vonis.txt>
"""
import json
import math
import os
import statistics as st
import sys

DIR = os.path.dirname(os.path.abspath(__file__))


def t975(df):
    tab = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365,
           8: 2.306, 9: 2.262, 10: 2.228, 12: 2.179, 14: 2.145, 16: 2.120,
           18: 2.101, 20: 2.086, 25: 2.060, 30: 2.042}
    if df in tab:
        return tab[df]
    ks = sorted(tab)
    if df > ks[-1]:
        z = 1.959964
        return z + (z**3 + z) / (4 * df)
    lo = max(k for k in ks if k < df)
    hi = min(k for k in ks if k > df)
    w = (df - lo) / (hi - lo)
    return tab[lo] * (1 - w) + tab[hi] * w


def welch(a, b):
    if len(a) < 2 or len(b) < 2:
        return None
    ma, mb = st.mean(a), st.mean(b)
    va, vb = st.variance(a), st.variance(b)
    se = math.sqrt(va / len(a) + vb / len(b))
    if se == 0:
        return {'d': ma - mb, 'lo': ma - mb, 'hi': ma - mb, 'df': len(a) + len(b) - 2}
    df = (va / len(a) + vb / len(b)) ** 2 / (
        (va / len(a)) ** 2 / (len(a) - 1) + (vb / len(b)) ** 2 / (len(b) - 1))
    t = t975(df)
    return {'d': ma - mb, 'lo': ma - mb - t * se, 'hi': ma - mb + t * se,
            'df': round(df, 1), 'se': se}


def spearman(x, y):
    def rk(v):
        s = sorted(range(len(v)), key=lambda i: v[i])
        r = [0.0] * len(v)
        i = 0
        while i < len(s):
            j = i
            while j + 1 < len(s) and v[s[j + 1]] == v[s[i]]:
                j += 1
            for t in range(i, j + 1):
                r[s[t]] = (i + j) / 2 + 1
            i = j + 1
        return r
    a, b = rk(x), rk(y)
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    sa = math.sqrt(sum((v - ma) ** 2 for v in a))
    sb = math.sqrt(sum((v - mb) ** 2 for v in b))
    return 0.0 if sa == 0 or sb == 0 else \
        sum((p - ma) * (q - mb) for p, q in zip(a, b)) / (sa * sb)


def main(vonis_path):
    J = {h: {k: v['keyakinan'] for k, v in
             json.load(open(os.path.join(DIR, f'fase2-hakim-{h}.json'))).items()}
         for h in 'ABC'}
    skor = {k: (J['A'][k] + J['B'][k] + J['C'][k]) / 3 for k in J['A']}
    vonis = {}
    for ln in open(vonis_path):
        ln = ln.strip()
        if '=' in ln:
            k, l = ln.split('=', 1)
            vonis[k.strip()] = l.strip().upper()
    laci = {'KIRIM': [], 'PERBAIKI': [], 'BUANG': []}
    for k, l in vonis.items():
        if k in skor and l in laci:
            laci[l].append(skor[k])
    print(f"\nJUDGE-03 fase 2 — kontras skor hakim antar-laci Alvn")
    for l in ('KIRIM', 'PERBAIKI', 'BUANG'):
        if laci[l]:
            print(f"  {l:<9} n={len(laci[l]):<3} skor rata {st.mean(laci[l]):.1f}")
    w = welch(laci['KIRIM'], laci['BUANG'])
    hasil = {'perLaci': {l: {'n': len(v), 'rata': round(st.mean(v), 1) if v else None}
                         for l, v in laci.items()}}
    if w is None:
        print('  laci terlalu kecil untuk kontras — hasil kategorikal, dilaporkan apa adanya')
        hasil['primer'] = None
    else:
        sel = ('CI mengecualikan 0, arah +' if w['lo'] > 0 else
               'CI mengecualikan 0, arah -' if w['hi'] < 0 else 'CI memuat 0')
        print(f"  PRIMER KIRIM-BUANG = {w['d']:+.1f} [{w['lo']:+.1f}, {w['hi']:+.1f}] df {w['df']}")
        print(f"  -> {sel} (sel tafsir protocol-fase2.md §4)")
        hasil['primer'] = {**{k: round(v, 2) for k, v in w.items()}, 'sel': sel}
    urut = {'BUANG': 0, 'PERBAIKI': 1, 'KIRIM': 2}
    ks = [k for k in vonis if k in skor and vonis[k] in urut]
    rho = spearman([skor[k] for k in ks], [urut[vonis[k]] for k in ks])
    print(f"  SEKUNDER rho(skor, laci) = {rho:+.3f}")
    hasil['sekunder'] = {'rhoSkorLaci': round(rho, 3)}
    out = os.path.join(DIR, 'fase2-kontras.json')
    json.dump(hasil, open(out, 'w'), indent=1, ensure_ascii=False)
    print(f"ditulis: {out}\n")


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Pemakaian: fase2-kontras.py <vonis.txt>')
    main(sys.argv[1])
