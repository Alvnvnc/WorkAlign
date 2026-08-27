#!/usr/bin/env python3
"""Standar pelaporan statistik proyek — rata-rata, selang, dan MDE.

Kenapa alat ini ada
-------------------
Selama delapan hari proyek ini melaporkan "median x, lolos y dari 5" dan
membandingkan kondisi dengan itu. Tiga hal salah di situ, semuanya terukur
(F195-F198):

  * median-dari-5 membuang 20% presisi (SE 0,0115 lawan 0,0092) dan sekali
    membalikkan TANDA sebuah kontras (UNPIN-03: median -0,0087, rata-rata +0,0010);
  * "y dari 5" adalah binomial n=5 — CI 95% untuk 4/5 kira-kira 0,28-0,99, jadi
    ia tidak membedakan apa pun;
  * hasil nol dilaporkan tanpa MDE, padahal MDE di n=5 (0,041) lebih besar
    daripada SETIAP efek yang pernah dikejar proyek ini.

Alat ini membuat standar barunya dapat dijalankan, bukan diingat.

    python3 tools/report-stats.py grup   <density.json> <manifest.json> [--grup A,B]
    python3 tools/report-stats.py kontras <density.json> <manifest.json> A B [...]

Yang dilaporkan untuk setiap grup : n, rata-rata, sd, CI 95% rata-rata, median.
Yang dilaporkan untuk setiap kontras: selisih rata-rata, CI 95%, MDE, vonis.

MDE memakai nilai-t, bukan hampiran normal. Pada n=5 per lengan hampiran normal
memberi 0,036 sementara nilai t yang benar memberi 0,041 — hampiran normal
TERLALU OPTIMIS pada n kecil, dan itu arah yang salah untuk keliru.
"""
import json, sys, math, statistics as st

# t dua-sisi 97,5% dan kuantil-t 80% (untuk daya), per derajat bebas
T975 = {1:12.706,2:4.303,3:3.182,4:2.776,5:2.571,6:2.447,7:2.365,8:2.306,9:2.262,
        10:2.228,12:2.179,14:2.145,16:2.120,18:2.101,20:2.086,25:2.060,30:2.042,
        40:2.021,60:2.000,120:1.980}
T80  = {1:1.376,2:1.061,3:0.978,4:0.941,5:0.920,6:0.906,7:0.896,8:0.889,9:0.883,
        10:0.879,12:0.873,14:0.868,16:0.865,18:0.862,20:0.860,25:0.856,30:0.854,
        40:0.851,60:0.848,120:0.845}
def tval(tab, df, inf):
    if df <= 0: return float('nan')
    ks = sorted(tab)
    if df >= ks[-1]: return inf
    for k in ks:
        if df <= k: return tab[k]
    return inf

def load_density(path):
    rows = {}
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if isinstance(v, dict) and isinstance(v.get('density'), (int, float)): rows.setdefault(k, v['density'])
                else: walk(v)
        elif isinstance(o, list):
            for v in o:
                if isinstance(v, dict) and 'label' in v and isinstance(v.get('density'), (int, float)):
                    rows.setdefault(v['label'], v['density'])
                else: walk(v)
    walk(json.load(open(path)))
    return rows

def ringkas(vals):
    n = len(vals); m = st.mean(vals)
    sd = st.stdev(vals) if n > 1 else 0.0
    hw = tval(T975, n-1, 1.960) * sd / math.sqrt(n) if n > 1 else float('nan')
    return dict(n=n, mean=m, sd=sd, lo=m-hw, hi=m+hw, median=st.median(vals))

def kontras(a, b, nama_a, nama_b):
    """b dikurangi a. Sigma digabung dari kedua lengan."""
    na, nb = len(a), len(b)
    va, vb = (st.variance(a) if na > 1 else 0), (st.variance(b) if nb > 1 else 0)
    df = na + nb - 2
    sp = math.sqrt(((na-1)*va + (nb-1)*vb) / df) if df > 0 else 0.0
    d = st.mean(b) - st.mean(a)
    se = sp * math.sqrt(1/na + 1/nb)
    hw = tval(T975, df, 1.960) * se
    mde = (tval(T975, df, 1.960) + tval(T80, df, 0.842)) * sp * math.sqrt(1/na + 1/nb)
    return dict(a=nama_a, b=nama_b, diff=d, lo=d-hw, hi=d+hw, sp=sp, mde=mde,
                signifikan=(d-hw)*(d+hw) > 0, terdeteksi=abs(d) >= mde)

def groups_from(manifest, density_rows, want=None):
    g = json.load(open(manifest)).get('groups', {})
    out = {}
    for k, labels in g.items():
        v = [density_rows[l] for l in labels if l in density_rows]
        if len(v) >= 2 and (want is None or k in want): out[k] = v
    return out

if __name__ == '__main__':
    mode = sys.argv[1]
    rows = load_density(sys.argv[2])
    flags = {a.split('=')[0].lstrip('-'): a.split('=', 1)[1] for a in sys.argv if a.startswith('--') and '=' in a}
    want = set(flags['grup'].split(',')) if 'grup' in flags else None
    G = groups_from(sys.argv[3], rows, want)

    if mode == 'grup':
        print(f"\n{'grup':10} {'n':>3} {'rata-rata':>11} {'CI 95%':>21} {'sd':>8} {'median':>9}")
        for k, v in G.items():
            r = ringkas(v)
            print(f"{k:10} {r['n']:3} {r['mean']:11.4f}   [{r['lo']:.4f}, {r['hi']:.4f}] {r['sd']:8.4f} {r['median']:9.4f}")
        print("\nmedian dilaporkan BERDAMPINGAN, tidak dipakai membandingkan (F197).")

    elif mode == 'kontras':
        pos = [a for a in sys.argv[4:] if not a.startswith('--')]
        print(f"\n{'kontras':18} {'selisih':>10} {'CI 95%':>23} {'MDE':>9}  vonis")
        for i in range(0, len(pos)-1, 2):
            a, b = pos[i], pos[i+1]
            if a not in G or b not in G: print(f"  {a} / {b}: grup tak ada"); continue
            r = kontras(G[a], G[b], a, b)
            v = ("BEDA NYATA" if r['signifikan'] else
                 "di bawah ambang deteksi" if abs(r['diff']) < r['mde'] else "tak meyakinkan")
            print(f"{b+' − '+a:18} {r['diff']:+10.4f}   [{r['lo']:+.4f}, {r['hi']:+.4f}] {r['mde']:9.4f}  {v}")
        print("\nHasil nol WAJIB dilaporkan bersama MDE-nya (F196).")
    else:
        sys.exit(__doc__)
