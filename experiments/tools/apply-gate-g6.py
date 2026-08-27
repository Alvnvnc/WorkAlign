#!/usr/bin/env python3
"""Terapkan gerbang G6 v2 pada hasil detail-density.js.

Gerbangnya ATURAN, bukan konstanta (F175). Skrip ini membaca berkas gerbang yang
dihasilkan `CORPUS-H01/compute-gate.py` dan menerapkannya — jadi tak ada angka
ambang yang pernah disalin ke tempat kedua.

    python3 tools/apply-gate-g6.py <detail-density.json> [gate.json] [--grup A,B]

Tiga vonis, sengaja TIDAK dijumlahkan jadi satu skor (F43):
  LANTAI      density >= Q1(H)              -> menggagalkan
  PENJAGA     persistence >= min(pers H)    -> menggagalkan
  POSISI      di bawah / dalam / di atas pita [Q1,Q3]  -> dilaporkan saja
"""
import json, sys, statistics as st

args = [a for a in sys.argv[1:] if not a.startswith('--')]
flags = {a.split('=')[0].lstrip('-'): (a.split('=', 1)[1] if '=' in a else True)
         for a in sys.argv[1:] if a.startswith('--')}
if not args:
    sys.exit(__doc__)
SRC = args[0]
GATE = args[1] if len(args) > 1 else 'CORPUS-H01/gate-g6-v2.json'

g = json.load(open(GATE))
LO, HI = g['lantai']['nilai'], g['langitLangit']['nilai']
PG = g['penjagaPersistence']['nilai']

rows = {}
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if isinstance(v, dict) and isinstance(v.get('density'), (int, float)): rows[k] = v
            else: walk(v)
    elif isinstance(o, list):
        for v in o:
            if isinstance(v, dict) and 'label' in v and isinstance(v.get('density'), (int, float)):
                rows[v['label']] = v
            else: walk(v)
walk(json.load(open(SRC)))

groups = {}
d = json.load(open(SRC))
for key in ('groups', 'grup'):
    if isinstance(d, dict) and key in d and isinstance(d[key], dict):
        groups = d[key]; break
if not groups and flags.get('manifest'):
    groups = json.load(open(flags['manifest'])).get('groups', {})
if not groups:                       # manifest tak ikut; kelompokkan per awalan huruf
    for l in rows:
        pre = ''.join(c for c in l if not c.isdigit()) or l
        groups.setdefault(pre, []).append(l)
if flags.get('grup'):
    want = set(flags['grup'].split(','))
    groups = {k: v for k, v in groups.items() if k in want}

print(f"GERBANG G6 v{g['versi']}  —  {GATE}")
print(f"  lantai   density     >= {LO}      (menggagalkan)")
print(f"  penjaga  persistence >= {PG}      (menggagalkan)")
print(f"  pita     [{LO}, {HI}]             (posisi, TIDAK menggagalkan)")
print(f"  korpus   n={g['korpus']['n']}, metode {g['korpus']['metodeKuantil']}\n")

for gname, labels in groups.items():
    xs = [(l, rows[l]) for l in labels if l in rows]
    if not xs: continue
    dens = [x['density'] for _, x in xs]
    lolos = [l for l, x in xs if x['density'] >= LO]
    pgagal = [l for l, x in xs if x['persistence'] < PG]
    atas = [l for l, x in xs if x['density'] > HI]
    bawah = [l for l, x in xs if x['density'] < LO]
    print(f"{gname}  (n={len(xs)}, median {st.median(dens):.4f})")
    print(f"   LANTAI   lolos {len(lolos)}/{len(xs)}" + (f"   gagal: {', '.join(bawah)}" if bawah else ""))
    print(f"   PENJAGA  lolos {len(xs)-len(pgagal)}/{len(xs)}" + (f"   gagal: {', '.join(pgagal)}" if pgagal else ""))
    print(f"   POSISI   di bawah {len(bawah)} · dalam pita {len(xs)-len(bawah)-len(atas)} · di atas {len(atas)}"
          + (f"   ({', '.join(atas)})" if atas else ""))
    print()
