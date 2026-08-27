#!/usr/bin/env python3
"""COMPO-02 — hantam SETIAP klausul blok `composition` ke SETIAP situs referensi.

Kenapa begini, bukan lewat hero-composition.js
----------------------------------------------
`hero-composition.js` membaca DOM. Referensi kami cuma PNG hero-only, dan
mengunjungi ulang situsnya berarti bingkai yang berbeda dari yang menghasilkan
label mata dan angka `split` (COMPO-01). Jadi klausulnya diukur dari piksel,
dengan basis L* CIE dan ambang T=16 yang sama seperti detail-density v2 dan
composition-shape v2 — supaya satu tabel, satu bingkai, satu basis.

Ini implementasi TERPISAH dari composition-shape.js (Python vs Node). Itu
disengaja: kalau keduanya sepakat pada besaran yang bertampalan, itu cek silang;
kalau tidak, salah satunya salah dan ketahuan.

Pola F108/F141: gerbang yang gagal pada data referensinya sendiri sudah terjadi
lima kali. Percobaan ini menanyakannya secara langsung dan menyeluruh.
"""
import json, math, sys, pathlib
from PIL import Image

T = 16                 # ambang |grad L*| terlihat
TRIM = 0.005           # persentil pangkas kotak-batas: 0,5% tiap sisi, supaya
                       # piksel nyasar tidak menentukan margin
DL_GROUND = 4          # dL* yang dianggap "bukan ground" (= ambang lihat)

SRGB = [((c/255)/12.92 if c/255 <= 0.04045 else (((c/255)+0.055)/1.055)**2.4) for c in range(256)]
def lstar(y): return 116*(y**(1/3))-16 if y > 0.008856 else 903.3*y
LUT = [lstar(SRGB[c]) for c in range(256)]

def measure(png):
    im = Image.open(png).convert('RGB'); W, H = im.size
    px = im.load()
    L = [[0.0]*W for _ in range(H)]
    for y in range(H):
        row = L[y]
        for x in range(W):
            r, g, b = px[x, y]
            row[x] = 0.2126*LUT[r] + 0.7152*LUT[g] + 0.0722*LUT[b]

    xs, ys, right = [], [], 0
    for y in range(1, H-1):
        for x in range(1, W-1):
            gx = L[y][x+1] - L[y][x-1]; gy = L[y+1][x] - L[y-1][x]
            if math.hypot(gx, gy) >= T:
                xs.append(x); ys.append(y)
                if x > W/2: right += 1
    if not xs: return None
    xs.sort(); ys.sort()
    n = len(xs); lo = int(n*TRIM); hi = n-1-lo
    x0, x1, y0, y1 = xs[lo], xs[hi], ys[lo], ys[hi]

    # ground modus dari histogram L* 1-satuan
    hist = [0]*101
    for y in range(H):
        for x in range(W): hist[max(0, min(100, round(L[y][x])))] += 1
    modeL = hist.index(max(hist))
    nonGround = sum(1 for y in range(0, H, 2) for x in range(0, W, 2)
                    if abs(L[y][x]-modeL) > DL_GROUND) / ((H//2)*(W//2))

    return {'contentWidthShare': (x1-x0)/W, 'contentHeightShare': (y1-y0)/H,
            'marginLeftPx': x0, 'marginRightPx': W-1-x1,
            'rightHalfAreaShare': right/n, 'backdropShare': nonGround, 'W': W, 'H': H}


# --- klausul, disalin verbatim dari DETAIL-04/design-rules-agent-v3.json -----
CLAUSES = [
    ('frame.contentWidthShare  >= 0,80', lambda m: m['contentWidthShare'] >= 0.80),
    ('frame.marginMaxPx        <= 144',  lambda m: max(m['marginLeftPx'], m['marginRightPx']) <= 144),
    ('verticalFill.heightShare >= 0,90', lambda m: m['contentHeightShare'] >= 0.90),
    ('halves.rightHalfArea     >= 0,30', lambda m: m['rightHalfAreaShare'] >= 0.30),
    ('backdrop.minViewportShare>= 0,30', lambda m: m['backdropShare'] >= 0.30),
]

if __name__ == '__main__':
    man = json.load(open(sys.argv[1]))
    base = pathlib.Path(sys.argv[1]).parent
    out = {}
    for s in man['samples']:
        m = measure(base / s['png'])
        if m: out[s['label']] = m
    json.dump(out, open(sys.argv[2], 'w'), indent=2)

    groups = man['groups']
    print(f"\n{'sampel':20}" + "".join(f"{c.split()[0][:11]:>13}" for c, _ in CLAUSES))
    for gname in ('H', 'ARTEFAK'):
        if gname not in groups: continue
        print(f"\n--- {gname} ---")
        for l in groups[gname]:
            if l not in out: continue
            m = out[l]
            print(f"{l:20}" + "".join(f"{('LULUS' if f(m) else 'GAGAL'):>13}" for _, f in CLAUSES))
    print(f"\n{'klausul':36} {'gagal REFERENSI':>18} {'gagal ARTEFAK':>16}")
    Hn = [l for l in groups.get('H', []) if l in out]
    An = [l for l in groups.get('ARTEFAK', []) if l in out]
    for c, f in CLAUSES:
        hg = [l for l in Hn if not f(out[l])]
        ag = [l for l in An if not f(out[l])]
        print(f"{c:36} {f'{len(hg)}/{len(Hn)}':>18} {f'{len(ag)}/{len(An)}':>16}")
        if hg: print(f"{'':36}   -> {', '.join(x[2:] for x in hg)}")
