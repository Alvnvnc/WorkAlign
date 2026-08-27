#!/usr/bin/env python3
"""JUDGE-06 — lantai hakim lalu kesepakatan dengan jawaban Alvn.

Ditulis SEBELUM satu jawaban hakim mendarat; sha256 dicatat di kuitansi run.
Urutan protocol.md §7 ditegakkan: lantai dihitung dan dicetak LEBIH DULU, dan
bila lantai gagal skrip menandai bahwa §5/§6.1-6.3 tidak boleh dibaca.

Pemakaian: python3 analisis.py
"""
import hashlib
import itertools
import json
import math
import os
import re
from collections import Counter

S = ('/tmp/claude-1000/-home-alvn-Documents-Riset-Workalign/'
     '9e69ded8-a62c-4df1-b381-f9e049ec561a/scratchpad/judge06')
E = '/home/alvn/Documents/Riset/Workalign/experiments'
Z = 1.959963985
PLAFON = {'J': 0.7778, 'D': 0.6667, '_gabungan_JD': 0.7222}   # F267
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def wilson(k, n, z=Z):
    if n == 0:
        return (float('nan'), float('nan'))
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z / d * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (round(c - h, 4), round(c + h, 4))


def p_dua_sisi(k, n):
    m = max(k, n - k)
    return round(min(1.0, 2 * sum(math.comb(n, i) for i in range(m, n + 1)) / 2 ** n), 6)


MAN = json.load(open('manifes.json', encoding='utf-8'))['banding']
byid = {c['id']: c for c in MAN}
TI = [c['id'] for c in MAN if c['pasangan'] != 'I']
IDN = [c['id'] for c in MAN if c['pasangan'] == 'I']
manusia = {c['id']: c['manusia_sisi'] for c in MAN}

KART = {'LANTAI-01': 'LANTAI-01/board/kartu', 'LANTAI-02': 'LANTAI-02/board/kartu',
        'LANTAI-03': 'LANTAI-03/board/kartu', 'BAHASA-01': 'BAHASA-01/blind/kartu',
        'EXPERT-PAIR-03': 'EXPERT-PAIR-03/blind/kartu'}


def kata(c, sisi):
    t = open(f"{E}/{KART[c['ronde']]}/{c['kode' + sisi]}/index.html", encoding='utf-8').read()
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', t, flags=re.S)
    t = re.sub(r'<!--.*?-->', ' ', t, flags=re.S)
    return len(re.findall(r'\w+', re.sub(r'<[^>]+>', ' ', t)))


dkata = {c['id']: kata(c, 'A') - kata(c, 'B') for c in MAN}

berkas = sorted(f'{S}/hasil/{f}' for f in os.listdir(f'{S}/hasil') if f.endswith('.json'))
inv = [json.load(open(b, encoding='utf-8'))['jawaban'] for b in berkas]
for j in inv:
    assert set(j) == set(byid), 'id tidak lengkap'

H = {'_apa': 'JUDGE-06 — lantai hakim + kesepakatan dengan vonis Alvn',
     '_protocol_sha256': sha('protocol.md'), '_analisis_sha256': sha(__file__),
     '_berkas_hakim': {os.path.basename(b): sha(b) for b in berkas},
     '_plafon_sumber': 'F267 (MODEL-01); BAHASA-01 dan EXPERT-PAIR-03 TIDAK punya plafon terukur',
     'lantai': {}, 'sel_tafsir': []}
sel = H['sel_tafsir']

# ---------------------------------------------------------------- §6.4 LANTAI
sisi = Counter()
for j in inv:
    for cid in IDN:
        sisi[j[cid]['pilih']] += 1
n = sum(sisi.values()); mx = max(sisi.values())
H['lantai']['bias_posisi'] = {'n_identik': len(IDN), 'n_penilaian': n, 'sisi': dict(sisi),
                              'maks': mx, 'CI95': wilson(mx, n), 'p_dua_sisi': p_dua_sisi(mx, n)}
pas = [sum(1 for cid in TI if a[cid]['pilih'] == b[cid]['pilih']) / len(TI)
       for a, b in itertools.combinations(inv, 2)]
H['lantai']['test_retest_tak_identik'] = {'rata': round(sum(pas) / len(pas), 4),
                                          'min': round(min(pas), 4), 'maks': round(max(pas), 4)}
xs = [dkata[c] for j in inv for c in TI]
ys = [j[c]['p_A'] for j in inv for c in TI]
mx_, my = sum(xs) / len(xs), sum(ys) / len(ys)
sxx = sum((a - mx_) ** 2 for a in xs); syy = sum((b - my) ** 2 for b in ys)
r = (sum((a - mx_) * (b - my) for a, b in zip(xs, ys)) / math.sqrt(sxx * syy)) if sxx and syy else None
H['lantai']['bias_panjang'] = {'r': round(r, 4) if r else None, 'n': len(xs)}

print('=' * 76)
print('§6.4 LANTAI HAKIM — dijalankan dan dicetak LEBIH DULU')
print('=' * 76)
b = H['lantai']['bias_posisi']
print(f"  bias posisi (12 kartu identik x {len(inv)} invokasi): sisi {b['sisi']}  "
      f"maks {b['maks']}/{b['n_penilaian']}  CI95 {b['CI95']}  p {b['p_dua_sisi']}")
t = H['lantai']['test_retest_tak_identik']
print(f"  test-retest antar-invokasi (26 tak-identik): rata {t['rata']}  min {t['min']}  maks {t['maks']}")
print(f"  bias panjang r(p_A, Δkata): {H['lantai']['bias_panjang']['r']}")
print()

# ------------------------------------------------------- §6.1 kesepakatan
pA = {cid: sum(j[cid]['p_A'] for j in inv) / len(inv) for cid in byid}
pilih = {cid: ('A' if pA[cid] > 0.5 else 'B') for cid in byid}
k = sum(1 for cid in TI if pilih[cid] == manusia[cid]); N = len(TI)
lo, hi = wilson(k, N)
H['kesepakatan_agregat'] = {'cocok': k, 'n': N, 'proporsi': round(k / N, 4),
                            'CI95': [lo, hi], 'LULUS_mengecualikan_0_5': bool(lo > 0.5),
                            'bendera_di_atas_plafon_JD': bool(lo > PLAFON['_gabungan_JD'])}
H['kesepakatan_per_invokasi'] = [
    {'berkas': os.path.basename(bb), 'cocok': sum(1 for cid in TI if j[cid]['pilih'] == manusia[cid]),
     'n': N} for bb, j in zip(berkas, inv)]

H['per_pasangan'] = {}
for pas_nama in ('J', 'D', 'BA-brief', 'EP-brief'):
    ids = [c['id'] for c in MAN if c['pasangan'] == pas_nama]
    kk = sum(1 for cid in ids if pilih[cid] == manusia[cid])
    H['per_pasangan'][pas_nama] = {'cocok': kk, 'n': len(ids),
                                   'proporsi': round(kk / len(ids), 4),
                                   'CI95': wilson(kk, len(ids)),
                                   'plafon': PLAFON.get(pas_nama, 'tidak terukur')}

y = {cid: 1.0 if manusia[cid] == 'A' else 0.0 for cid in TI}
brier = sum((pA[cid] - y[cid]) ** 2 for cid in TI) / N
ybar = sum(y.values()) / N
bins = {}
for cid in TI:
    bins.setdefault(min(9, int(pA[cid] * 10)), []).append(cid)
rel = sum(len(v) * (sum(pA[c] for c in v) / len(v) - sum(y[c] for c in v) / len(v)) ** 2
          for v in bins.values()) / N
res = sum(len(v) * (sum(y[c] for c in v) / len(v) - ybar) ** 2 for v in bins.values()) / N
H['brier'] = {'brier': round(brier, 4), 'kalibrasi': round(rel, 4), 'resolusi': round(res, 4),
              'ketidakpastian': round(ybar * (1 - ybar), 4), 'acuan_tetap_0_5': 0.25,
              'acuan_oracle_p0_7222': round(0.7222 * (1 - 0.7222), 4)}

a = H['kesepakatan_agregat']
print('=' * 76)
print('§6.1 KESEPAKATAN DENGAN VONIS ALVN — 26 penyajian tak-identik')
print('=' * 76)
print(f"  agregat: {a['cocok']}/{a['n']} = {a['proporsi']}   CI95 {a['CI95']}   "
      f"LULUS={a['LULUS_mengecualikan_0_5']}")
print('  per invokasi:', [f"{x['cocok']}/{x['n']}" for x in H['kesepakatan_per_invokasi']])
for p_, q in H['per_pasangan'].items():
    print(f"  {p_:10} {q['cocok']}/{q['n']} = {q['proporsi']:.4f}  CI95 {q['CI95']}  "
          f"plafon {q['plafon']}")
bb = H['brier']
print(f"  Brier {bb['brier']} (kalibrasi {bb['kalibrasi']}, resolusi {bb['resolusi']})  "
      f"acuan tetap-0,5 {bb['acuan_tetap_0_5']}  oracle@0,7222 {bb['acuan_oracle_p0_7222']}")
print()

# ------------------------------------------------------------ §7 sel tafsir
if b['CI95'][0] > 0.5 or t['rata'] < 0.6:
    sel.append('LANTAI BERMASALAH -> §5 dan §6.1-6.3 dibaca dengan peringatan keras; '
               'bias posisi selangnya mengecualikan 0,5 atau test-retest rendah.')
if a['LULUS_mengecualikan_0_5']:
    sel.append('LULUS: selang mengecualikan 0,5 -> hakim menyepakati manusia di atas kebetulan '
               'PADA ARTEFAK BERPERUSAHAAN FIKTIF. Angka transfer pertama proyek ini. Status: '
               'KANDIDAT PENYARING, bukan pemilih. Wajib replikasi.')
else:
    sel.append('GAGAL: selang memuat 0,5 -> TIDAK INFORMATIF (§5): daya 0,719 bahkan pada hakim '
               'seakurat oracle. DILARANG disimpulkan "hakim AI tidak bekerja".')
qJ = H['per_pasangan']['J']
if qJ['CI95'][1] < 0.5 or qJ['proporsi'] <= 0.5:
    sel.append(f"HAKIM GAGAL PADA J ({qJ['cocok']}/{qJ['n']}) — pasangan berjarak preferensi "
               f"TERBESAR yang proyek ini punya. Jalur hakim untuk tugas ini DITUTUP sampai alat "
               f"lain diusulkan.")
if a['bendera_di_atas_plafon_JD']:
    sel.append('BENDERA MERAH: batas bawah selang di atas plafon J+D 0,7222 -> diselidiki sebagai '
               'kecocokan terhadap derau penilai atau kebocoran, bukan prestasi.')
sel.append('Pasangan D ditandai: modus manusianya sendiri BERBALIK lintas-hari (F265), jadi '
           '"jawaban benar" di sana bukan target yang stabil.')
sel.append('Bukti asimetris (§5): lulus = kuat (kebetulan 0,038); gagal = lemah (daya 0,719).')

json.dump(H, open('hasil.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
for s in sel:
    print('SEL  ' + s)
print()
print('ditulis: hasil.json')
