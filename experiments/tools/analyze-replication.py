#!/usr/bin/env python3
"""Aggregate MOTION-01 replication and test the overfit-probe hypothesis.

Primary statistic is the WITHIN-SESSION gap:  gap = holdout_mean - probe_mean.
Rationale: session-level timing jitter inflates every phase together, so absolute
diffs are noisy across sessions; the within-session gap cancels that. Holdout
phases are intrinsically noisier than probe phases even for identical code, so
the gap must be read against the reference condition's own gap (the floor gap).

Overfit-probe predicts: gap(M1c, spec+loop) > gap(M1d, spec only), and
gap(M1c) > floor gap.
"""
import json, glob, os, math, statistics as st

REP = 'MOTION-01/replication'
PROBE = {'idle': 8, 'pointer': 9, 'scroll': 5}
HOLD = {'holdout-pointer': 4, 'holdout-scroll': 2}
CONDS = ['reference', 'M1a', 'M1b', 'M1c', 'M1d']


def wmean(ph, spec):
    num = den = 0.0
    for k, n in spec.items():
        if k in ph:
            num += ph[k]['mean'] * ph[k].get('n', n)
            den += ph[k].get('n', n)
    return num / den if den else float('nan')


def load(cond):
    rows = []
    for p in sorted(glob.glob(f'{REP}/{cond}-*-vs-canon.json')):
        d = json.load(open(p))
        pd = d['pixelDiffPct']
        ph = pd.get('perPhase', {})
        probe, hold = wmean(ph, PROBE), wmean(ph, HOLD)
        rows.append({'rep': os.path.basename(p), 'overall': pd['overall']['mean'],
                     'probe': probe, 'holdout': hold, 'gap': hold - probe})
    return rows


def welch(a, b):
    """Welch's t and two-sided p via a normal approximation to the t tail."""
    na, nb = len(a), len(b)
    if na < 2 or nb < 2:
        return float('nan'), float('nan'), float('nan')
    ma, mb = st.mean(a), st.mean(b)
    va, vb = st.variance(a), st.variance(b)
    se = math.sqrt(va / na + vb / nb)
    if se == 0:
        return float('inf'), 0.0, 0.0
    t = (ma - mb) / se
    df = (va / na + vb / nb) ** 2 / ((va / na) ** 2 / (na - 1) + (vb / nb) ** 2 / (nb - 1))
    # two-sided p from the normal approximation (df>=8 here; conservative enough
    # for a screening test, and reported alongside the raw separation check)
    p = math.erfc(abs(t) / math.sqrt(2))
    return t, df, p


def fmt(v, nd=4):
    return 'n/a' if v != v else f'{v:.{nd}f}'


data = {c: load(c) for c in CONDS}
print('=== MOTION-01 REPLIKASI (n per kondisi, diff vs capture/rep1 kanonik) ===\n')
print(f"{'kondisi':10s} {'n':>2s}  {'overall mean±sd':>20s}  {'probe mean±sd':>20s}  {'holdout mean±sd':>20s}  {'gap mean±sd':>20s}")
summary = {}
for c in CONDS:
    r = data[c]
    if not r:
        print(f'{c:10s}  0  (tidak ada data)')
        continue
    cols = {}
    for k in ('overall', 'probe', 'holdout', 'gap'):
        vals = [x[k] for x in r]
        cols[k] = (st.mean(vals), st.stdev(vals) if len(vals) > 1 else 0.0, vals)
    summary[c] = cols
    print(f'{c:10s} {len(r):2d}  ' + '  '.join(
        f'{fmt(cols[k][0]):>9s}±{fmt(cols[k][1]):<9s}' for k in ('overall', 'probe', 'holdout', 'gap')))

if 'M1c' in summary and 'M1d' in summary and 'reference' in summary:
    print('\n=== UJI HIPOTESIS OVERFIT-PROBE ===')
    fg = summary['reference']['gap']
    print(f"floor gap (reference vs dirinya sendiri): {fmt(fg[0])} ± {fmt(fg[1])}")
    print('  -> holdout memang lebih bising daripada probe bahkan untuk kode identik;'
          '\n     inilah baseline yang harus dilampaui sebuah klaim overfit.\n')

    for c in ('M1a', 'M1b', 'M1c', 'M1d'):
        if c not in summary:
            continue
        g = summary[c]['gap']
        t, df, p = welch(g[2], fg[2])
        print(f'  {c}: gap {fmt(g[0])} ± {fmt(g[1])}   vs floor: excess {fmt(g[0]-fg[0])}  '
              f'(Welch t={fmt(t,2)}, df={fmt(df,1)}, p≈{fmt(p,4)})')

    print('\n  KONTRAS UTAMA — M1c (spec+loop) vs M1d (spec saja):')
    for k in ('gap', 'holdout', 'overall'):
        a, b = summary['M1c'][k], summary['M1d'][k]
        t, df, p = welch(a[2], b[2])
        sep = 'TERPISAH PENUH' if (min(a[2]) > max(b[2]) or min(b[2]) > max(a[2])) else 'TUMPANG TINDIH'
        print(f'    {k:8s} M1c {fmt(a[0])}±{fmt(a[1])}  vs  M1d {fmt(b[0])}±{fmt(b[1])}   '
              f'selisih {fmt(a[0]-b[0]):>8s}  t={fmt(t,2)} p≈{fmt(p,4)}  [{sep}]')

    print('\n  Nilai mentah gap per rep (untuk inspeksi manual):')
    for c in CONDS:
        if c in summary:
            print(f'    {c:10s} ' + ' '.join(fmt(v) for v in summary[c]['gap'][2]))

json.dump({c: {k: {'mean': v[0], 'sd': v[1], 'values': v[2]} for k, v in cols.items()}
           for c, cols in summary.items()},
          open('MOTION-01/replication/aggregate.json', 'w'), indent=2)
print('\nditulis: MOTION-01/replication/aggregate.json')
