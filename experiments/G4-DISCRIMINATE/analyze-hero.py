#!/usr/bin/env python3
"""G4-DISCRIMINATE tahap 2 — ukur ulang dengan lingkup viewport pertama.

Tahap 1 menemukan sepuluh besaran yang "terpisah penuh" dan harus membuang
sebagian besarnya: referensi diukur sebagai halaman penuh, artefak sebagai hero
tunggal, jadi setiap besaran berupa CACAHAN lebih besar untuk referensi secara
konstruksi (kelas kesalahan F102).

Di sini keduanya diukur dengan alat yang sama pada lingkup yang sama
(`design-rules-scoped.js --viewport 900`), dan tiga hal dilaporkan berdampingan:

  A. gerbang validitas — apakah halaman yang dipotong masih layak diukur;
  B. pemisahan pada lingkup hero, per besaran;
  C. seberapa jauh angka ARTEFAK bergeser saat dilingkupi. Kalau artefak memang
     halaman satu-viewport, pergeserannya harus ~nol — itu kontrol internal yang
     membuktikan pelingkupan memotong referensi, bukan menggeser dua-duanya.
"""
import json, glob, re

REF = ['alethia', 'pachama', 'watershed']
ART = [f'{p}{i}' for p in ('RD', 'RE', 'RF') for i in range(1, 6)]
HERO = 'G4-DISCRIMINATE/hero'
FULL_ART = {}
for f in sorted(glob.glob('DETAIL-0*/measure/R*.json')):
    if '.comp.' in f:
        continue
    d = json.load(open(f))
    if d.get('axes'):
        FULL_ART[d['label']] = d
FULL_REF = {r: json.load(open(f'G4-DISCRIMINATE/ref/{r}.json')) for r in REF}


def load(lbl):
    return json.load(open(f'{HERO}/{lbl}.json'))


def sig(d, axis):
    return {s['name']: s for s in d['axes'][axis]['signals']} if d.get('axes') else {}


def num(s, pat):
    m = re.search(pat, s or '')
    return float(m.group(1)) if m else None


def quantities(d):
    r = d['rules']
    b, c = sig(d, 'bespoke'), sig(d, 'coherent')
    ts, sp = r['typeScale'], r['spacing']
    rad = r.get('radius')
    g = lambda m, k, p: num(m[k]['detail'], p) if k in m else None
    return {
        'pangsa ukuran font stok (%)': g(b, 'font non-stok', r'([\d.]+)%'),
        'pangsa spasi stok (%)': g(b, 'spasi non-stok', r'([\d.]+)%'),
        'tracking optis (Δ em)': g(b, 'tracking optis', r'Δ ([\d.]+)'),
        'pangsa area aksen (%)': g(c, 'kehematan aksen', r'([\d.]+)%'),
        'measure (karakter/baris)': g(c, 'measure terkendali', r'±(\d+)'),
        'jumlah radius berbeda': len(rad) if isinstance(rad, list) else None,
        'jumlah ukuran font': len(ts['sizes']),
        'sebaran rasio tangga': ts.get('ratioSpread'),
        'jumlah nilai spasi unik': len(sp['uniqueValues']),
        'jumlah warna palet': len(r['colour']['palette']),
        'elemen teks': d['validity']['textElements'],
        'pangsa area teks': d['validity']['textAreaShare'],
    }


# ---------- A. gerbang validitas ----------
print('=' * 94)
print('A. GERBANG VALIDITAS pada lingkup hero — halaman yang dipotong masih layak diukur?')
print('=' * 94)
for lbl in REF + ['generik'] + ART:
    d = load(lbl)
    v = d['validity']
    bad = [c['name'] for c in v['checks'] if not c['ok']]
    axes = d.get('axes') or {}
    sc = f"KHAS {axes['bespoke']['score']}/5 · BERISISTEM {axes['coherent']['score']}/4" if axes else 'TIDAK DISKOR'
    print(f"  {lbl:16s} elemen teks {v['textElements']:4d} · pangsa area teks {v['textAreaShare']:.4f} · "
          f"{'LULUS' if not bad else 'GAGAL: ' + ', '.join(bad):28s} · {sc}")

print()
print('=' * 94)
print('B. PEMISAHAN pada lingkup hero (referensi 3 vs artefak 15)')
print('=' * 94)
qref = {r: quantities(load(r)) for r in REF}
qart = {a: quantities(load(a)) for a in ART if load(a).get('axes') is not None or True}
qgen = quantities(load('generik'))
keys = list(quantities(load('alethia')))

print(f"{'besaran':30s} {'referensi':22s} {'artefak':22s} {'generik':>9s}  vonis")
sep_keys = []
for k in keys:
    rv = [q[k] for q in qref.values() if q.get(k) is not None]
    av = [q[k] for q in qart.values() if q.get(k) is not None]
    g = qgen.get(k)
    if len(rv) < 3 or len(av) < 10:
        print(f"{k:30s} {'data tak lengkap (ref %d/3, art %d/15)' % (len(rv), len(av))}")
        continue
    sep = min(rv) > max(av) or max(rv) < min(av)
    if sep:
        sep_keys.append(k)
    gs = '' if g is None else f'{g:.4g}'
    print(f"{k:30s} {min(rv):>9.4g}–{max(rv):<11.4g} {min(av):>9.4g}–{max(av):<11.4g} {gs:>9s}  "
          f"{'TERPISAH PENUH' if sep else 'tumpang tindih'}")

print()
print('=' * 94)
print('C. KONTROL INTERNAL — pergeseran angka ARTEFAK akibat pelingkupan')
print('=' * 94)
print('   (artefak adalah halaman hero tunggal; kalau pelingkupan benar, pergeserannya ~nol)')
moved = {}
for k in keys:
    ds = []
    for a in ART:
        if a not in FULL_ART:
            continue
        f = quantities(FULL_ART[a]).get(k)
        h = quantities(load(a)).get(k)
        if f is not None and h is not None and f != 0:
            ds.append(abs(h - f) / abs(f))
    if ds:
        moved[k] = max(ds)
for k, v in sorted(moved.items(), key=lambda x: -x[1]):
    print(f"   {k:30s} pergeseran relatif maks {v * 100:6.1f}%")

print()
print('=' * 94)
print('BANDINGKAN dengan tahap 1 (referensi halaman penuh):')
qref_full = {r: quantities(FULL_REF[r]) for r in REF}
qart_full = {a: quantities(FULL_ART[a]) for a in ART if a in FULL_ART}
for k in keys:
    rvF = [q[k] for q in qref_full.values() if q.get(k) is not None]
    avF = [q[k] for q in qart_full.values() if q.get(k) is not None]
    rvH = [q[k] for q in qref.values() if q.get(k) is not None]
    avH = [q[k] for q in qart.values() if q.get(k) is not None]
    if len(rvF) < 3 or len(avF) < 10 or len(rvH) < 3 or len(avH) < 10:
        continue
    sF = min(rvF) > max(avF) or max(rvF) < min(avF)
    sH = min(rvH) > max(avH) or max(rvH) < min(avH)
    if sF != sH:
        print(f"  BERUBAH  {k:30s} halaman-penuh {'terpisah' if sF else 'tumpang tindih':15s} -> hero {'terpisah' if sH else 'tumpang tindih'}")
print(f"\nTerpisah penuh pada lingkup hero: {len(sep_keys)} — {sep_keys}")
