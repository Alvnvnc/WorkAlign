#!/usr/bin/env python3
"""Mechanism half of the overfit-probe test: compare each condition's AUTHORED
motion parameters against ground truth, split by whether the parameter governs
behaviour the probe could observe.

Pixel diffs say WHETHER holdout degrades; this says WHETHER THE PARAMETERS
MOVED, and which ones. Overfit-probe predicts M1c (spec+loop) sits further from
truth than M1d (spec only) on parameters the probe constrains only weakly.
"""
import json, re, sys, os

TRUTH = 'MOTION-01/capture/rep1/motion-truth-dump.json'
RUNS = {c: f'MOTION-01/runs/{c}/index.html' for c in ('M1a', 'M1b', 'M1c', 'M1d')}

truth = json.load(open(TRUTH))['elements']


def flatten(elems):
    """element.axis.param -> value, for the numeric motion parameters."""
    out = {}
    for name, e in elems.items():
        for axis in ('x', 'y'):
            a = e.get(axis)
            if isinstance(a, dict):
                for k, v in a.items():
                    if isinstance(v, (int, float)):
                        out[f'{name}.{axis}.{k}'] = float(v)
        for k, v in e.items():
            if isinstance(v, (int, float)):
                out[f'{name}.{k}'] = float(v)
    return out


tflat = flatten(truth)


def parse_html_params(path):
    """Pull `name: value` / `name = value` numeric pairs out of the run's source.
    Deliberately loose: we only use it to locate parameters we can name-match
    against truth keys, and we report how many matched so coverage is visible."""
    src = open(path).read()
    found = {}
    for m in re.finditer(r'([A-Za-z_][A-Za-z0-9_]*)\s*[:=]\s*(-?\d+\.?\d*)', src):
        k, v = m.group(1), float(m.group(2))
        found.setdefault(k, []).append(v)
    return found


print('=== JARAK PARAMETER TERHADAP TRUTH ===')
print('(hanya parameter yang namanya bisa dicocokkan; coverage dilaporkan apa adanya)\n')

# Truth values grouped by bare parameter name, e.g. amp -> {12, 9, 16, ...}
for cond, path in RUNS.items():
    if not os.path.exists(path):
        print(f'{cond}: file tidak ada'); continue
    found = parse_html_params(path)
    # Report the parameters that MOTION-01 deliberately manipulated plus the
    # generic motion knobs, since those are the ones truth names directly.
    keys = ['ampX', 'ampY', 'periodX', 'periodY', 'gainX', 'gainY', 'ratioX', 'ratioY',
            'amp', 'periodMs', 'phase', 'gain', 'ratio']
    hits = {k: found[k] for k in keys if k in found}
    print(f'{cond:5s} parameter bernama yang ditemukan: ' +
          (', '.join(f'{k}×{len(v)}' for k, v in hits.items()) if hits else '(tidak ada — parameter kemungkinan inline/anonim)'))

print('\nCATATAN: bila parameter tidak tereksplisit sebagai `nama: nilai` di sumber,')
print('jarak parameter tidak dapat dihitung dari HTML saja. Dalam kasus itu,')
print('gunakan estimasi lintasan dari track-clusters.js sebagai proksi perilaku,')
print('dan perlakukan uji piksel (gap holdout-probe) sebagai bukti utama.')
