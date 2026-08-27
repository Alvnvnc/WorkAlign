#!/usr/bin/env python3
"""JUDGE-07 Bagian B — bandingkan hakim Gemini dengan Alvn pada board KONSEP-01 s1.

protocol.md §3: bagian ini DESKRIPTIF, BUKAN UJI. n=12 dengan 3 pasangan x 3
penyajian + 3 identik tidak punya daya, dan itu dinyatakan SEBELUM angkanya ada.
Karena itu skrip ini sengaja TANPA PARAMETER BEBAS: ia menghitung kecocokan dan
mencetaknya. Tidak ada ambang, tidak ada kriterium, tidak ada sel tafsir.

Tidak menyentuh verdict-s1.json maupun KONSEP-01/analisis.py (§9).
"""
import json, os, hashlib, collections

D = os.path.dirname(os.path.abspath(__file__))
K = os.path.join(D, '../KONSEP-01')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

kunci = json.load(open(f'{K}/board-key-s1.json', encoding='utf-8'))['kunci']
alvn = json.load(open(f'{K}/verdict-s1.json', encoding='utf-8'))['pilihan']
gem = json.load(open(f'{D}/gemini-konsep01-s1.json', encoding='utf-8'))

def lengan(kode):
    return os.path.basename(os.path.dirname(kunci[kode]['sumber']))

def modus(inv):
    c = collections.Counter(i['pilih'] for i in inv)
    (a, na), = c.most_common(1)
    return a if na * 2 > len(inv) else None

print(f"model      : {gem['model']}")
print(f"pertanyaan : {gem['pertanyaan']}")
print(f"invokasi   : {gem['invokasi']} per perbandingan, gagal {len(gem['gagal'])}")
print(f"protocol   : {sha(os.path.join(D,'protocol.md'))[:16]}…\n")

print(f"{'n':>3} {'pasangan':9} {'Alvn':>6} {'Gemini':>7} {'cocok':>6}  {'suara Gemini'}")
cocok = 0; n_tot = 0
per = collections.defaultdict(lambda: {'cocok': 0, 'n': 0})
lengan_gem = collections.Counter(); lengan_alvn = collections.Counter()
for i in range(1, 13):
    kid = f'KS1-{i}'
    inv = gem['hasil'].get(kid, [])
    m = modus(inv)
    ka, kg = alvn[str(i)], (f'{i}{m}' if m else None)
    pas = kunci[ka]['pasangan']
    la = lengan(ka); lg = lengan(kg) if kg else '—'
    ok = (kg == ka)
    suara = ''.join(x['pilih'] for x in inv)
    print(f"{i:>3} {pas:9} {ka+'='+la:>6} {(kg+'='+lg) if kg else 'SERI':>7} {'ya' if ok else '-':>6}  {suara}")
    if pas != 'I':
        n_tot += 1; cocok += ok
        per[pas]['n'] += 1; per[pas]['cocok'] += ok
        lengan_gem[lg] += 1; lengan_alvn[la] += 1

print(f"\nkecocokan pada {n_tot} perbandingan TAK-IDENTIK: {cocok}/{n_tot}")
for p, e in sorted(per.items()):
    print(f"  {p}: {e['cocok']}/{e['n']}")
print(f"\nlengan yang DIPILIH Alvn  : {dict(lengan_alvn)}")
print(f"lengan yang DIPILIH Gemini: {dict(lengan_gem)}")
print("\nBACA SESUAI BATASNYA (protocol.md §3): deskriptif, tanpa daya, tanpa "
      "kriterium. 12 perbandingan, 3 pasangan. Bukan uji hakim — ujinya Bagian A.")
