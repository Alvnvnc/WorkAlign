#!/usr/bin/env python3
"""Motion PIVOTS: turn a dense scroll trajectory into editable control points,
and score any candidate against them concretely.

Rationale: frames sampled at fixed intervals are disconnected points — they say
an element moved, not how. What defines a scroll animation is its PIVOTS: where
it mounts, where the change starts, where it settles, what value it holds
between them. Those pivots should be freely settable by hand, and the evaluation
should be a concrete pass/fail against them, in the same terms as the reference.

Two modes:
  extract  <trajectory.json> <pivots.json> [--role-map roles.json]
  score    <pivots.json> <candidate-trajectory.json> [report.json]

Scoring answers two different questions per pivot, because choreography has two
kinds of error:
  VALUE  error: at the reference's scroll position, is the value right?
  TIMING error: at what scroll does the candidate reach the reference's value?
"""
import json, sys, statistics as st

# channel -> (extractor, noise floor, minimum change worth calling a transition)
CHANNELS = {
    'opacity': (lambda s: s['op'], 0.01, 0.08),
    'yViewport': (lambda s: s['y'], 0.5, 12.0),
    'scale': (lambda s: s['sc'], 0.004, 0.03),
    'translateY': (lambda s: s['ty'], 0.5, 10.0),
}
DEFAULT_TOL = {'scrollY': 60, 'opacity': 0.08, 'posPx': 14, 'scale': 0.04}


def mad_sigma(xs):
    if len(xs) < 3:
        return 0.0
    m = st.median(xs)
    return 1.4826 * st.median([abs(x - m) for x in xs]) or 0.0


def detrend(ys, vs):
    """Remove the dominant linear response to scroll (flow = -1 px per px,
    fixed = 0), so only genuine animation remains."""
    if len(vs) < 3:
        return vs, 0.0
    slopes = [(vs[i + 1] - vs[i]) / (ys[i + 1] - ys[i]) for i in range(len(vs) - 1) if ys[i + 1] != ys[i]]
    m = st.median(slopes) if slopes else 0.0
    for canon in (-1.0, 0.0):
        if abs(m - canon) < 0.08:
            m = canon
            break
    return [v - m * (y - ys[0]) for y, v in zip(ys, vs)], m


def segments(ys, vs, noise, minchg):
    d, slope = detrend(ys, vs)
    diffs = [d[i + 1] - d[i] for i in range(len(d) - 1)]
    sigma = max(mad_sigma(diffs), noise)
    thr = 3 * sigma
    runs, cur = [], None
    for i, df in enumerate(diffs):
        if abs(df) > thr:
            cur = cur if cur is not None else i
        elif cur is not None:
            runs.append((cur, i)); cur = None
    if cur is not None:
        runs.append((cur, len(diffs)))
    merged = []
    for a, b in runs:
        if merged and a - merged[-1][1] <= 2:
            merged[-1] = (merged[-1][0], b)
        else:
            merged.append((a, b))
    out = []
    for a, b in merged:
        i0, i1 = a, min(b + 1, len(vs) - 1)
        if abs(vs[i1] - vs[i0]) < minchg:
            continue
        fp = []
        for t in (0.25, 0.5, 0.75):
            k = i0 + int(round(t * (i1 - i0)))
            span = (vs[i1] - vs[i0]) or 1e-9
            fp.append(round((vs[k] - vs[i0]) / span, 3))
        out.append({'onsetY': ys[i0], 'offsetY': ys[i1],
                    'widthY': ys[i1] - ys[i0],
                    'from': round(vs[i0], 3), 'to': round(vs[i1], 3),
                    'easingFingerprint': fp, 'slopeRegime': slope})
    return out


def extract(trajPath, outPath, roleMap=None):
    T = json.load(open(trajPath))
    roles = json.load(open(roleMap)) if roleMap else {}
    spec = {'source': T.get('url'), 'stepPx': T['stepPx'], 'maxY': T['maxY'],
            'tolerance': DEFAULT_TOL, 'elements': {}}
    for key, el in T['elements'].items():
        ss = el['samples']
        if len(ss) < 4:
            continue
        ys = [s['scrollY'] for s in ss]
        entry = {'role': roles.get(key), 'mountY': el['mountY'], 'unmountY': el['unmountY'], 'channels': {}}
        for cname, (get, noise, minchg) in CHANNELS.items():
            vs = [get(s) for s in ss]
            segs = segments(ys, vs, noise, minchg)
            if not segs:
                continue
            pivots = [{'name': 'mount', 'y': el['mountY'], 'v': round(vs[0], 3)}]
            for i, sg in enumerate(segs):
                pivots.append({'name': f'onset{i+1}', 'y': sg['onsetY'], 'v': sg['from']})
                pivots.append({'name': f'settle{i+1}', 'y': sg['offsetY'], 'v': sg['to']})
            entry['channels'][cname] = {'pivots': pivots, 'segments': segs}
        if entry['channels']:
            spec['elements'][key] = entry
    json.dump(spec, open(outPath, 'w'), indent=2, ensure_ascii=False)
    nseg = sum(len(c['segments']) for e in spec['elements'].values() for c in e['channels'].values())
    print(f'elemen bergerak: {len(spec["elements"])} (dari {len(T["elements"])} terlacak)')
    print(f'total transisi (segmen) terdeteksi: {nseg}')
    widths = sorted(s['widthY'] for e in spec['elements'].values()
                    for c in e['channels'].values() for s in c['segments'])
    if widths:
        print(f'lebar transisi (px scroll): min {widths[0]}, median {widths[len(widths)//2]}, max {widths[-1]}')
        for spacing in (300, 100, 50, 25):
            poor = sum(1 for w in widths if w / spacing < 3)
            print(f'  pada sampling {spacing:>3}px: {poor:>3}/{len(widths)} transisi dapat <3 sampel interior '
                  f'({100*poor/len(widths):.0f}% tak terkarakterisasi)')
    print('ditulis:', outPath)


def value_at(samples, get, y):
    prev = None
    for s in samples:
        if s['scrollY'] == y:
            return get(s)
        if s['scrollY'] > y:
            if prev is None:
                return get(s)
            f = (y - prev['scrollY']) / (s['scrollY'] - prev['scrollY'])
            return get(prev) + f * (get(s) - get(prev))
        prev = s
    return get(samples[-1]) if samples else None


def first_reaching(samples, get, target, tol, centerY=None, window=None):
    """Scroll position where the channel first reaches the target value.

    Searched inside a window around the reference pivot: scanning the whole
    sweep lets an unrelated coincidental match far away win, which inflated the
    timing floor to 35% failure on identical input.
    """
    best = None
    for s in samples:
        if centerY is not None and window is not None and abs(s['scrollY'] - centerY) > window:
            continue
        if abs(get(s) - target) <= tol:
            if best is None or abs(s['scrollY'] - (centerY if centerY is not None else s['scrollY'])) < abs(best - (centerY if centerY is not None else best)):
                best = s['scrollY']
    return best


def score(pivotPath, candPath, reportPath=None):
    P = json.load(open(pivotPath))
    C = json.load(open(candPath))
    tol = P.get('tolerance', DEFAULT_TOL)
    rows, missing = [], []
    for key, el in P['elements'].items():
        cand = C['elements'].get(key)
        if not cand:
            missing.append(key)
            continue
        for cname, ch in el['channels'].items():
            get, _, _ = CHANNELS[cname]
            vtol = tol['opacity'] if cname == 'opacity' else (tol['scale'] if cname == 'scale' else tol['posPx'])
            for pv in ch['pivots']:
                got = value_at(cand['samples'], get, pv['y'])
                if got is None:
                    continue
                dv = abs(got - pv['v'])
                win = max(200, ch.get('segments') and max(g['widthY'] for g in ch['segments']) or 200)
                reachY = first_reaching(cand['samples'], get, pv['v'], vtol, pv['y'], win)
                dy = abs(reachY - pv['y']) if reachY is not None else None
                rows.append({'element': key, 'channel': cname, 'pivot': pv['name'],
                             'refY': pv['y'], 'refV': pv['v'], 'gotV': round(got, 3),
                             'valueError': round(dv, 3), 'valueOK': dv <= vtol,
                             'timingErrorY': dy, 'timingOK': (dy is not None and dy <= tol['scrollY'])})
    n = len(rows)
    vok = sum(1 for r in rows if r['valueOK'])
    tok = sum(1 for r in rows if r['timingOK'])
    print(f'pivot dinilai       : {n}')
    print(f'elemen tak ditemukan: {len(missing)}')
    if n:
        print(f'VALUE  lolos toleransi: {vok}/{n} ({100*vok/n:.0f}%)   '
              f'median |dV| {st.median([r["valueError"] for r in rows]):.3f}')
        tv = [r['timingErrorY'] for r in rows if r['timingErrorY'] is not None]
        med = st.median(tv) if tv else float('nan')
        print(f'TIMING lolos toleransi: {tok}/{n} ({100*tok/n:.0f}%)   median |dScrollY| {med:.0f}px')
    if reportPath:
        json.dump({'summary': {'nPivots': n, 'valuePass': vok, 'timingPass': tok,
                               'missingElements': missing}, 'rows': rows},
                  open(reportPath, 'w'), indent=2, ensure_ascii=False)
        print('ditulis:', reportPath)


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in ('extract', 'score'):
        print(__doc__)
    elif sys.argv[1] == 'extract':
        rm = sys.argv[sys.argv.index('--role-map') + 1] if '--role-map' in sys.argv else None
        extract(sys.argv[2], sys.argv[3], rm)
    else:
        score(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
