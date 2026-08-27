#!/usr/bin/env python3
"""REAL-02d pixel probe. Programmatic sampling of reference frames and my own
renders (explicitly permitted by the freezer policy). No web access."""
import sys, json
import numpy as np
from PIL import Image

def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int16)

def white_edge(a, thr=238, frac=0.80):
    """topmost row index r such that rows r..r+40 are >=frac near-white."""
    m = (a.min(axis=2) >= thr).mean(axis=1)
    H = len(m)
    for r in range(H - 41):
        if m[r:r + 41].min() >= frac:
            return r
    return None

def lime_bbox(a, region=None):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mask = (g > 195) & (r > 155) & (r < 235) & (b > 110) & (b < 200) & (g - b > 45)
    if region:
        y0, y1, x0, x1 = region
        m2 = np.zeros_like(mask); m2[y0:y1, x0:x1] = mask[y0:y1, x0:x1]; mask = m2
    ys, xs = np.nonzero(mask)
    if not len(ys): return None
    return dict(x0=int(xs.min()), x1=int(xs.max()), y0=int(ys.min()), y1=int(ys.max()), n=int(len(ys)))

def ink_bbox(a, region, dark=True, thr=110):
    """bbox of dark (or bright) pixels inside region=(y0,y1,x0,x1)."""
    y0, y1, x0, x1 = region
    sub = a[y0:y1, x0:x1]
    m = (sub.max(axis=2) < thr) if dark else (sub.min(axis=2) > thr)
    ys, xs = np.nonzero(m)
    if not len(ys): return None
    return dict(x0=int(xs.min()) + x0, x1=int(xs.max()) + x0,
                y0=int(ys.min()) + y0, y1=int(ys.max()) + y0, n=int(len(ys)))

def rowprofile(a, region, dark=True, thr=110):
    y0, y1, x0, x1 = region
    sub = a[y0:y1, x0:x1]
    m = (sub.max(axis=2) < thr) if dark else (sub.min(axis=2) > thr)
    return [(y0 + i, int(c)) for i, c in enumerate(m.sum(axis=1))]

def bands(a, n=9):
    """mean luminance per horizontal band + per 3x3 tile mean RGB."""
    H, W, _ = a.shape
    out = {}
    hs = H // 3; ws = W // 3
    for i in range(3):
        for j in range(3):
            t = a[i * hs:(i + 1) * hs, j * ws:(j + 1) * ws]
            out[f't{i}{j}'] = [round(float(t[..., k].mean()), 1) for k in range(3)]
    out['mean'] = [round(float(a[..., k].mean()), 1) for k in range(3)]
    return out

def diff(a, b):
    d = np.abs(a - b)
    return dict(mae=round(float(d.mean()), 2), pct_gt8=round(float((d.max(axis=2) > 8).mean() * 100), 2))

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'edge':
        for p in sys.argv[2:]:
            print(p, 'white_edge=', white_edge(load(p)))
    elif cmd == 'lime':
        for p in sys.argv[2:]:
            print(p, lime_bbox(load(p)))
    elif cmd == 'bands':
        for p in sys.argv[2:]:
            print(p, json.dumps(bands(load(p))))
    elif cmd == 'diff':
        print(sys.argv[2], sys.argv[3], diff(load(sys.argv[2]), load(sys.argv[3])))
    elif cmd == 'ink':
        p = sys.argv[2]; reg = tuple(int(v) for v in sys.argv[3].split(','))
        dark = sys.argv[4] == 'dark' if len(sys.argv) > 4 else True
        thr = int(sys.argv[5]) if len(sys.argv) > 5 else 110
        print(p, ink_bbox(load(p), reg, dark, thr))
    elif cmd == 'rows':
        p = sys.argv[2]; reg = tuple(int(v) for v in sys.argv[3].split(','))
        dark = sys.argv[4] == 'dark' if len(sys.argv) > 4 else True
        thr = int(sys.argv[5]) if len(sys.argv) > 5 else 110
        for y, c in rowprofile(load(p), reg, dark, thr):
            if c: print(y, c)
