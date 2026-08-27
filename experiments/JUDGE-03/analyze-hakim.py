#!/usr/bin/env python3
"""JUDGE-03 — analisis vonis hakim, DIKUNCI SEBELUM DATA (protocol.md §4).

Masukan: hakim-A.json, hakim-B.json, hakim-C.json, hakim-A2.json di dir ini,
masing-masing {kode: {vonis: PRODUKSI|TEMPLAT, keyakinan: 0-100}}.

  PRIMER    : AUC skor-berarah rata-rata hakim A+B+C lawan provenans.
              Skor berarah = +keyakinan (PRODUKSI) / -keyakinan (TEMPLAT).
              Sel tafsir (dikunci): > 0,9088 menang · [0,64, 0,91] setara ·
              < 0,64 lebih buruk dari density.
  SEKUNDER  : AUC per hakim; kesepakatan antar-hakim (r Pearson skor berarah +
              persen vonis sama); efek posisi per hakim.
  LANTAI    : test-retest A lawan A2 — persen vonis sama, rata |delta skor|,
              delta AUC. A2 TIDAK ikut primer.

Pemakaian: analyze-hakim.py
"""
import json
import math
import os
import random
import sys

DIR = os.path.dirname(os.path.abspath(__file__))
random.seed(20260809)
B = 4000
BASELINE = {'auc': 0.7853, 'ciAtas': 0.9088, 'ciBawah': 0.6397}


def skor(j):
    return {k: (v['keyakinan'] if v['vonis'] == 'PRODUKSI' else -v['keyakinan'])
            for k, v in j.items()}


def auc(a, b):
    n = 0.0
    for x in a:
        for y in b:
            n += 1.0 if x > y else 0.5 if x == y else 0.0
    return n / (len(a) * len(b))


def pearson(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sx = math.sqrt(sum((x - mx) ** 2 for x in xs))
    sy = math.sqrt(sum((y - my) ** 2 for y in ys))
    if sx == 0 or sy == 0:
        return 0.0
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / (sx * sy)


def main():
    K = json.load(open(os.path.join(DIR, 'kunci-buta.json')))
    truth = {k: v['provenans'] for k, v in K['kunci'].items()}
    urutan = K['urutanPerHakim']
    H = [k for k, t in truth.items() if t == 'H']
    T = [k for k, t in truth.items() if t == 'T']

    hakim = {}
    for h in ('A', 'B', 'C', 'A2'):
        p = os.path.join(DIR, f'hakim-{h}.json')
        if not os.path.exists(p):
            sys.exit(f'belum ada: {p}')
        j = json.load(open(p))
        kurang = sorted(set(truth) - set(j))
        if kurang:
            print(f'PERINGATAN hakim {h}: {len(kurang)} kode tanpa vonis: {kurang[:5]}')
        hakim[h] = skor(j)

    hasil = {'baselineDensity': BASELINE, 'nH': len(H), 'nT': len(T),
             'seed': 20260809, 'bootstrap': B}

    print(f"\nJUDGE-03 — {len(H)} H lawan {len(T)} T · baseline density AUC {BASELINE['auc']}\n")
    for h in ('A', 'B', 'C'):
        s = hakim[h]
        a = auc([s[k] for k in H if k in s], [s[k] for k in T if k in s])
        hasil.setdefault('perHakim', {})[h] = round(a, 4)
        print(f'  hakim {h}  AUC {a:.4f}')

    # primer: rata-rata skor berarah A+B+C
    rata = {k: sum(hakim[h][k] for h in 'ABC' if k in hakim[h]) /
               max(1, sum(1 for h in 'ABC' if k in hakim[h])) for k in truth}
    aH = [rata[k] for k in H]
    aT = [rata[k] for k in T]
    t = auc(aH, aT)
    boot = []
    for _ in range(B):
        boot.append(auc([random.choice(aH) for _ in aH], [random.choice(aT) for _ in aT]))
    boot.sort()
    lo, hi = boot[int(0.025 * B)], boot[int(0.975 * B)]
    sel = ('MENANG — penilaian mengalahkan piksel' if lo > BASELINE['ciAtas'] else
           'lebih buruk dari density' if hi < BASELINE['ciBawah'] else
           'setara — CI bertindih dengan density')
    print(f'\n  PRIMER (rata A+B+C)  AUC {t:.4f}  CI95 [{lo:.4f}, {hi:.4f}]')
    print(f'  -> sel tafsir: {sel}')
    hasil['primer'] = {'auc': round(t, 4), 'ci95': [round(lo, 4), round(hi, 4)], 'sel': sel}

    # kesepakatan antar-hakim
    print('\n  kesepakatan antar-hakim:')
    for x, y in (('A', 'B'), ('A', 'C'), ('B', 'C')):
        ks = [k for k in truth if k in hakim[x] and k in hakim[y]]
        r = pearson([hakim[x][k] for k in ks], [hakim[y][k] for k in ks])
        sama = sum(1 for k in ks if (hakim[x][k] > 0) == (hakim[y][k] > 0)) / len(ks)
        print(f'    {x}-{y}  r {r:+.3f}  vonis sama {sama:.0%}')
        hasil.setdefault('antarHakim', {})[f'{x}-{y}'] = {'r': round(r, 3), 'vonisSama': round(sama, 3)}

    # efek posisi
    print('\n  efek posisi (r skor-berarah lawan urutan tampil):')
    for h in ('A', 'B', 'C'):
        ks = [k for k in urutan[h] if k in hakim[h]]
        r = pearson([hakim[h][k] for k in ks], list(range(len(ks))))
        print(f'    hakim {h}  r {r:+.3f}')
        hasil.setdefault('efekPosisi', {})[h] = round(r, 3)

    # lantai test-retest
    ks = [k for k in truth if k in hakim['A'] and k in hakim['A2']]
    sama = sum(1 for k in ks if (hakim['A'][k] > 0) == (hakim['A2'][k] > 0)) / len(ks)
    dm = sum(abs(hakim['A'][k] - hakim['A2'][k]) for k in ks) / len(ks)
    a2 = auc([hakim['A2'][k] for k in H if k in hakim['A2']],
             [hakim['A2'][k] for k in T if k in hakim['A2']])
    print(f'\n  LANTAI test-retest A/A2: vonis sama {sama:.0%} · rata |delta skor| {dm:.1f} '
          f'· AUC A2 {a2:.4f} (A {hasil["perHakim"]["A"]:.4f})')
    hasil['lantaiRetest'] = {'vonisSama': round(sama, 3), 'rataDeltaSkor': round(dm, 1),
                             'aucA2': round(a2, 4)}

    out = os.path.join(DIR, 'hasil-hakim.json')
    json.dump(hasil, open(out, 'w'), indent=1, ensure_ascii=False)
    print(f'\nditulis: {out}\n')


if __name__ == '__main__':
    main()
