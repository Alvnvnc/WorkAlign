#!/usr/bin/env python3
"""Pixel probe: row/column ink profiles + band segmentation for hero screenshots.
Usage: probe.py <img.png> [threshold] [maxy]
"""
import sys
from PIL import Image

path = sys.argv[1]
THR = int(sys.argv[2]) if len(sys.argv) > 2 else 200
MAXY = int(sys.argv[3]) if len(sys.argv) > 3 else 720

im = Image.open(path).convert('RGB')
W, H = im.size
px = im.load()
MAXY = min(MAXY, H)

rows = []
for y in range(MAXY):
    c = 0
    for x in range(W):
        r, g, b = px[x, y]
        if (r * 299 + g * 587 + b * 114) // 1000 < THR:
            c += 1
    rows.append(c)

# segment contiguous ink runs (allow 1px gaps)
bands = []
start = None
gap = 0
for y, c in enumerate(rows):
    if c > 0:
        if start is None:
            start = y
        gap = 0
    else:
        if start is not None:
            gap += 1
            if gap > 2:
                bands.append((start, y - gap))
                start = None
if start is not None:
    bands.append((start, MAXY - 1))

print(f"# {path}  thr={THR}  size={W}x{H}")
print(f"{'band':>4} {'y0':>4} {'y1':>4} {'h':>4} {'x0':>5} {'x1':>5} {'w':>5} {'cx':>7} {'peakrow':>7}")
for i, (y0, y1) in enumerate(bands):
    x0, x1 = W, -1
    for y in range(y0, y1 + 1):
        for x in range(W):
            r, g, b = px[x, y]
            if (r * 299 + g * 587 + b * 114) // 1000 < THR:
                if x < x0:
                    x0 = x
                if x > x1:
                    x1 = x
    peak = max(range(y0, y1 + 1), key=lambda y: rows[y])
    print(f"{i:>4} {y0:>4} {y1:>4} {y1-y0+1:>4} {x0:>5} {x1:>5} {x1-x0+1:>5} {(x0+x1)/2:>7.1f} {peak:>7}")
