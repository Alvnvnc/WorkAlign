#!/usr/bin/env python3
"""Targeted probes: horizontal slice column-profile, and vertical slice row-profile.
Usage: probe2.py <img.png> <mode> ...
  cols <y0> <y1> <thr>   -> print runs of ink columns in band y0..y1
  rows <x0> <x1> <thr>   -> print runs of ink rows in column band
  px   <x> <y>           -> print pixel
  hline <y> <x0> <x1>    -> print color transitions along a row
  vline <x> <y0> <y1>    -> print color transitions along a column
"""
import sys
from PIL import Image

path, mode = sys.argv[1], sys.argv[2]
im = Image.open(path).convert('RGB')
W, H = im.size
px = im.load()
lum = lambda p: (p[0]*299 + p[1]*587 + p[2]*114)//1000

if mode == 'cols':
    y0, y1, thr = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    runs, start = [], None
    for x in range(W):
        ink = any(lum(px[x, y]) < thr for y in range(y0, y1+1))
        if ink and start is None: start = x
        elif not ink and start is not None:
            runs.append((start, x-1)); start = None
    if start is not None: runs.append((start, W-1))
    print(f"# cols y={y0}..{y1} thr={thr}  ({len(runs)} runs)")
    for a, b in runs: print(f"  x {a:>5}..{b:<5} w={b-a+1}")

elif mode == 'rows':
    x0, x1, thr = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    runs, start = [], None
    for y in range(H):
        ink = any(lum(px[x, y]) < thr for x in range(x0, x1+1))
        if ink and start is None: start = y
        elif not ink and start is not None:
            runs.append((start, y-1)); start = None
    if start is not None: runs.append((start, H-1))
    print(f"# rows x={x0}..{x1} thr={thr}  ({len(runs)} runs)")
    for a, b in runs: print(f"  y {a:>5}..{b:<5} h={b-a+1}")

elif mode == 'px':
    x, y = int(sys.argv[3]), int(sys.argv[4])
    print(f"({x},{y}) = {px[x,y]}  lum={lum(px[x,y])}")

elif mode == 'hline':
    y, x0, x1 = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    prev = None
    for x in range(x0, x1+1):
        c = px[x, y]
        if c != prev:
            print(f"  x={x:<5} {c}  lum={lum(c)}")
            prev = c

elif mode == 'vline':
    x, y0, y1 = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
    prev = None
    for y in range(y0, y1+1):
        c = px[x, y]
        if c != prev:
            print(f"  y={y:<5} {c}  lum={lum(c)}")
            prev = c
