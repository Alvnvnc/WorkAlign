#!/usr/bin/env python3
"""PINTAS-01 — hitung delapan ciri piksel sepele pada 57 tangkapan F227.

Ciri dikunci di protocol.md §4 sebelum satu dihitung. Tidak satu pun memuat
gagasan tentang mutu. P8 (gini) datang dari detail-density.js, bukan dihitung
ulang di sini.

Pemakaian: python3 ciri.py
"""
import json
import math
import os
import subprocess

import numpy as np
from PIL import Image

E = '/home/alvn/Documents/Riset/Workalign/experiments'
K = json.load(open(f'{E}/JUDGE-03/kunci-buta.json', encoding='utf-8'))['kunci']

SRGB = np.array([(c / 255) / 12.92 if c / 255 <= 0.04045 else (((c / 255) + 0.055) / 1.055) ** 2.4
                 for c in range(256)])


def sd3(Y):
    """sd lokal 3x3, lewat integral image (rata kuadrat - kuadrat rata)."""
    p = np.pad(Y, 1, mode='edge')
    s = np.zeros_like(Y); s2 = np.zeros_like(Y)
    for dy in range(3):
        for dx in range(3):
            w = p[dy:dy + Y.shape[0], dx:dx + Y.shape[1]]
            s += w; s2 += w * w
    m = s / 9.0
    return np.sqrt(np.maximum(s2 / 9.0 - m * m, 0.0))


def ciri(path):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im, dtype=np.uint8)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    Y = SRGB[r] * 0.2126 + SRGB[g] * 0.7152 + SRGB[b] * 0.0722

    # P1/P2 — warna terkuantisasi 4 bit/kanal
    q = ((r >> 4).astype(np.int32) << 8) | ((g >> 4).astype(np.int32) << 4) | (b >> 4)
    cnt = np.bincount(q.ravel(), minlength=4096).astype(np.float64)
    p = cnt[cnt > 0] / cnt.sum()
    P1 = float((cnt > 0).sum())
    P2 = float(-(p * np.log2(p)).sum())

    # P3/P4 — tekstur lokal
    s = sd3(Y)
    P3 = float(((s >= 0.002) & (s <= 0.02)).mean())
    P4 = float((s < 0.002).mean())

    # P5 — saturasi HSL
    rn, gn, bn = r / 255.0, g / 255.0, b / 255.0
    mx = np.maximum(np.maximum(rn, gn), bn); mn = np.minimum(np.minimum(rn, gn), bn)
    l = (mx + mn) / 2; d = mx - mn
    den = 1 - np.abs(2 * l - 1)
    P5 = float(np.where(den > 1e-9, d / np.maximum(den, 1e-9), 0.0).mean())

    # P6 — nyaris putih
    P6 = float((Y > 0.95).mean())

    # P7 — entropi luminans 32 bin
    h = np.histogram(Y, bins=32, range=(0, 1))[0].astype(np.float64)
    h = h[h > 0] / h.sum()
    P7 = float(-(h * np.log2(h)).sum())
    return {'P1': P1, 'P2': P2, 'P3': P3, 'P4': P4, 'P5': P5, 'P6': P6, 'P7': P7}


# ---- density + gini dari detail-density.js, alat yang sama dengan F227 ----
os.makedirs('ukur', exist_ok=True)
man = {'samples': [{'label': k, 'png': os.path.relpath(f"{E}/{v['sumber']}", 'ukur')}
                   for k, v in sorted(K.items())]}
json.dump(man, open('ukur/manifest.json', 'w'), indent=1)
subprocess.run(['node', f'{E}/tools/detail-density.js', 'manifest.json', 'ukur.json'],
               cwd='ukur', check=True, capture_output=True)
U = json.load(open('ukur/ukur.json', encoding='utf-8'))['perSample']

out = {}
for i, (k, v) in enumerate(sorted(K.items()), 1):
    c = ciri(f"{E}/{v['sumber']}")
    c['P8'] = U[k]['gini']
    c['density'] = U[k]['density']
    c['provenans'] = v['provenans']
    c['nama'] = v['nama']
    out[k] = c
    if i % 12 == 0:
        print(f'  {i}/57 …')

json.dump({'_apa': 'PINTAS-01 — delapan ciri piksel sepele + density pada 57 tangkapan F227',
           '_populasi': 'JUDGE-03/kunci-buta.json, tidak diubah',
           '_alat_density': 'tools/detail-density.js (alat yang sama dengan F227)',
           'ciri': out}, open('ciri.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print('ditulis: ciri.json  (57 tangkapan × 9 besaran)')
