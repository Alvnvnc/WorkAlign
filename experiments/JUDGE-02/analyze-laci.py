#!/usr/bin/env python3
"""JUDGE-02: kontras density antar-laci dari vonis Alvn.

Dijalankan SETELAH sortir selesai. Membaca vonis dari berkas teks berformat
`L01=KIRIM` per baris (keluaran tombol "salin hasil" di sortir.html), menyatukan
dengan kunci-buta.json, dan menghitung persis yang dipraregistrasikan:

  PRIMER  : rata-rata density KIRIM - BUANG, CI 95% berbasis t (Welch)
  SENSITIVITAS: hal yang sama tanpa BT3/CW2/FT5 (tumpang tindih JUDGE-01)
  SEKUNDER: persistence, coverage, gini — kandidat replikasi, bukan temuan
  KATEGORIKAL: berapa dari 30 masuk KIRIM, CI Wilson

Pemakaian: analyze-laci.py <vonis.txt>
"""
import json
import math
import os
import statistics as st
import sys

DIR = os.path.dirname(os.path.abspath(__file__))
KONTAMINASI = {'BT3', 'CW2', 'FT5'}   # praregistrasi §5


def t975(df):
    # nilai-t dua-sisi 0,05; tabel kecil + hampiran Cornish-Fisher untuk df lain.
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
    na, nb = len(a), len(b)
    if na < 2 or nb < 2:
        return None
    ma, mb = st.mean(a), st.mean(b)
    va, vb = st.variance(a), st.variance(b)
    se = math.sqrt(va / na + vb / nb)
    if se == 0:
        return {'d': ma - mb, 'lo': ma - mb, 'hi': ma - mb, 'df': na + nb - 2, 'se': 0}
    df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1))
    t = t975(df)
    return {'d': ma - mb, 'lo': ma - mb - t * se, 'hi': ma - mb + t * se,
            'df': round(df, 1), 'se': se}


def wilson(k, n):
    z = 1.959964
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z / d * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return p, max(0, c - h), min(1, c + h)


def main(vonis_path):
    K = json.load(open(os.path.join(DIR, 'kunci-buta.json')))['kunci']
    vonis = {}
    for ln in open(vonis_path):
        ln = ln.strip()
        if not ln or '=' not in ln:
            continue
        kode, laci = ln.split('=', 1)
        vonis[kode.strip()] = laci.strip().upper()
    hilang = sorted(set(K) - set(vonis))
    if hilang:
        print(f'PERINGATAN: {len(hilang)} kode tanpa vonis: {hilang}')
    salah = {k: v for k, v in vonis.items() if v not in ('KIRIM', 'PERBAIKI', 'BUANG')}
    if salah:
        sys.exit(f'laci tak dikenal: {salah}')

    laci = {'KIRIM': [], 'PERBAIKI': [], 'BUANG': []}
    for kode, l in vonis.items():
        if kode in K:
            laci[l].append(K[kode])

    print(f"\nJUDGE-02 — n vonis {sum(len(v) for v in laci.values())}")
    for l in ('KIRIM', 'PERBAIKI', 'BUANG'):
        xs = [c['density'] for c in laci[l]]
        if xs:
            print(f"  {l:<9} n={len(xs):<3} density rata {st.mean(xs):.4f}"
                  f"{'  sd ' + format(st.stdev(xs), '.4f') if len(xs) > 1 else ''}")
        else:
            print(f"  {l:<9} n=0")

    k, n = len(laci['KIRIM']), sum(len(v) for v in laci.values())
    p, lo, hi = wilson(k, n)
    print(f"\nKATEGORIKAL: KIRIM {k}/{n} = {p:.0%}  Wilson 95% [{lo:.0%}, {hi:.0%}]")

    hasil = {'vonis': vonis, 'kategorikal': {'kirim': k, 'n': n, 'wilson': [lo, hi]}}
    for nama, saring in (('PRIMER (semua)', lambda c: True),
                         ('SENSITIVITAS (tanpa BT3/CW2/FT5)',
                          lambda c: c['artefak'] not in KONTAMINASI)):
        a = [c['density'] for c in laci['KIRIM'] if saring(c)]
        b = [c['density'] for c in laci['BUANG'] if saring(c)]
        w = welch(a, b)
        if w is None:
            print(f"\n{nama}: laci terlalu kecil (KIRIM {len(a)}, BUANG {len(b)}) — "
                  f"kontras tak terhitung; itu sendiri hasil kategorikal")
            hasil[nama] = {'nKirim': len(a), 'nBuang': len(b), 'kontras': None}
            continue
        mde = t975(round(w['df'])) * w['se']
        v = ('CI mengecualikan 0, arah +' if w['lo'] > 0 else
             'CI mengecualikan 0, arah -' if w['hi'] < 0 else 'CI memuat 0')
        print(f"\n{nama}: KIRIM-BUANG = {w['d']:+.4f} [{w['lo']:+.4f}, {w['hi']:+.4f}] "
              f"df {w['df']}  MDE {mde:.4f}\n  -> {v} (sel tafsir praregistrasi §4)")
        hasil[nama] = {'kontras': w, 'mde': mde, 'sel': v,
                       'nKirim': len(a), 'nBuang': len(b)}

    print("\nSEKUNDER (kandidat replikasi, bukan temuan):")
    for ch in ('persistence', 'coverage', 'gini'):
        a = [c[ch] for c in laci['KIRIM']]
        b = [c[ch] for c in laci['BUANG']]
        w = welch(a, b)
        if w:
            print(f"  {ch:<12} {w['d']:+.4f} [{w['lo']:+.4f}, {w['hi']:+.4f}]")
            hasil.setdefault('sekunder', {})[ch] = w

    out = os.path.join(DIR, 'hasil-laci.json')
    json.dump(hasil, open(out, 'w'), indent=1, ensure_ascii=False)
    print(f"\nditulis: {out}\n")


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Pemakaian: analyze-laci.py <vonis.txt>')
    main(sys.argv[1])
