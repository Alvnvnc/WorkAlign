#!/usr/bin/env python3
"""G4-DISCRIMINATE — apakah gerbang keempat masih memisahkan?

15 artefak agent dari tiga batch berturut-turut mendapat KHAS 5/5. Sebuah gerbang
yang dilewati semuanya bukan bukti mutu; ia gerbang yang mungkin berhenti
mengukur. Skrip ini menanyakan dua hal yang berbeda:

  1. Pada tingkat SINYAL (lulus/gagal): berapa sinyal yang masih memisahkan
     referensi dari artefak?
  2. Pada tingkat BESARAN MENTAH di baliknya: adakah kuantitas yang masih
     memisahkan bersih, yaitu rentang referensi dan rentang artefak tidak
     bertumpang tindih sama sekali?

Pertanyaan kedua penting justru ketika jawaban pertama nol: sinyal biner bisa
jenuh sementara besaran di baliknya masih jauh. Kalau begitu, G4 butuh sinyal
baru — bukan dipensiunkan.

Kontrol generik disertakan sebagai jangkar negatif: apa pun yang tidak
memisahkannya dari referensi adalah besaran yang memang tidak mengukur apa-apa.
"""
import json, glob, re, statistics

REF = ['alethia', 'pachama', 'watershed']


def load(path):
    with open(path) as f:
        return json.load(f)


def sig(d, axis):
    return {s['name']: s for s in d['axes'][axis]['signals']}


def num(s, pat, cast=float):
    m = re.search(pat, s or '')
    return cast(m.group(1)) if m else None


def quantities(d):
    """Besaran mentah di balik sinyal, plus beberapa yang belum jadi sinyal."""
    r = d['rules']
    b, c = sig(d, 'bespoke'), sig(d, 'coherent')
    ts, sp = r['typeScale'], r['spacing']
    q = {
        # --- di balik sinyal KHAS ---
        'pangsa ukuran font stok (%)': num(b['font non-stok']['detail'], r'([\d.]+)%'),
        'pangsa spasi stok (%)': num(b['spasi non-stok']['detail'], r'([\d.]+)%'),
        'jumlah radius berbeda': (lambda v: len(v) if isinstance(v, list) else len((v or {}).get('values', []) or []))(r.get('radius')) or None,
        'tracking optis (Δ em)': num(b['tracking optis']['detail'], r'Δ ([\d.]+)'),
        'pangsa area stack sistem (%)': (lambda t: (t or {}).get('systemStackAreaShare', (t or {}).get('systemShare', (t or {}).get('systemAreaShare'))))(r.get('typeface')),
        # --- di balik sinyal BERISISTEM ---
        'kecocokan tangga (%)': num(c['skala geometrik']['detail'], r'([\d.]+)%'),
        'ritme spasi (%)': num(c['ritme spasi']['detail'], r'([\d.]+)%'),
        'pangsa area aksen (%)': num(c['kehematan aksen']['detail'], r'([\d.]+)%'),
        'measure (karakter/baris)': num(c['measure terkendali']['detail'], r'±(\d+)'),
        # --- belum jadi sinyal apa pun ---
        'jumlah ukuran font': len(ts['sizes']),
        'sebaran rasio tangga': ts.get('ratioSpread'),
        'jumlah nilai spasi unik': len(sp['uniqueValues']),
        'jumlah warna palet': len(r['colour']['palette']),
        'elemen teks': d['validity']['textElements'],
        'pangsa area teks': d['validity']['textAreaShare'],
    }
    return q


rows = {}
for name in REF + ['kontrol-generik']:
    f = f"G4-DISCRIMINATE/ref/{'generik' if name == 'kontrol-generik' else name}.json"
    rows[name] = load(f)

art = {}
for f in sorted(glob.glob('DETAIL-0*/measure/R*.json')):
    if '.comp.' in f:
        continue
    d = load(f)
    if d.get('axes'):
        art[d['label']] = d

print(f"referensi {len(REF)} · kontrol generik 1 · artefak agent {len(art)}\n")

# ---------- 1. tingkat sinyal ----------
print("=" * 96)
print("1. TINGKAT SINYAL — berapa yang masih memisahkan referensi dari artefak")
print("=" * 96)
print(f"{'sinyal':30s} {'referensi (3)':16s} {'artefak (15)':16s} {'generik':10s} memisahkan?")
for axis in ('bespoke', 'coherent'):
    for nm in sig(rows['alethia'], axis):
        rv = [sig(rows[r], axis)[nm]['points'] for r in REF]
        av = [sig(d, axis)[nm]['points'] for d in art.values()]
        gv = sig(rows['kontrol-generik'], axis)[nm]['points']
        sep = 'YA' if (min(rv) > max(av) or max(rv) < min(av)) else '—'
        print(f"{nm:30s} {sum(rv)}/3 lulus{'':7s} {sum(av)}/15 lulus{'':5s} {gv}/1{'':7s} {sep}")

# ---------- 2. besaran mentah ----------
print()
print("=" * 96)
print("2. BESARAN MENTAH — adakah yang rentangnya TIDAK bertumpang tindih")
print("=" * 96)
qref = {r: quantities(rows[r]) for r in REF}
qart = {k: quantities(d) for k, d in art.items()}
qgen = quantities(rows['kontrol-generik'])

print(f"{'besaran':32s} {'referensi (min–maks)':24s} {'artefak (min–maks)':24s} {'generik':>10s}  vonis")
for key in quantities(rows['alethia']):
    rv = [q[key] for q in qref.values() if q.get(key) is not None]
    av = [q[key] for q in qart.values() if q.get(key) is not None]
    g = qgen.get(key)
    if len(rv) < 3 or len(av) < 10:
        print(f"{key:32s} {'data tak lengkap':24s} {f'ref {len(rv)}/3 · art {len(av)}/15':24s}")
        continue
    sep = min(rv) > max(av) or max(rv) < min(av)
    # apakah ia juga memisahkan kontrol generik dari referensi?
    gsep = g is not None and (g < min(rv) or g > max(rv))
    verdict = ('TERPISAH PENUH' if sep else 'tumpang tindih')
    if sep and not gsep:
        verdict += ' (tapi generik ikut di sisi referensi — hati-hati)'
    print(f"{key:32s} {min(rv):>10.4g}–{max(rv):<12.4g} {min(av):>10.4g}–{max(av):<12.4g} {('—' if g is None else f'{g:.4g}'):>10s}  {verdict}")

# ---------- 3. ringkas ----------
print()
sepq = []
for key in quantities(rows['alethia']):
    rv = [q[key] for q in qref.values() if q.get(key) is not None]
    av = [q[key] for q in qart.values() if q.get(key) is not None]
    if len(rv) == 3 and len(av) >= 10 and (min(rv) > max(av) or max(rv) < min(av)):
        sepq.append(key)
print(f"Besaran yang masih memisahkan penuh: {len(sepq)} — {sepq}")
