#!/usr/bin/env python3
"""JUDGE-05 §8 — LANTAI HAKIM. Dijalankan SEBELUM §6 dan §7 boleh dibaca.

Skrip ini sengaja hanya mencetak AGREGAT. Ia tidak pernah mencetak pilihan
per-perbandingan pada pasangan tak-identik, dan tidak pernah mencetak pemetaan
kode ke lengan — supaya menjalankannya tidak membocorkan ramalan yang tersegel.

Empat besaran (protocol.md §8):
  1. bias posisi pada perbandingan kartu IDENTIK
  2. test-retest antar-invokasi
  3. bias panjang (jumlah kata kartu)
  4. bahan untuk preferensi-diri (dilaporkan, bukan dihitung di sini)

Pemakaian: python3 lantai.py
"""
import hashlib
import itertools
import json
import math
import os
import re
from collections import Counter

K = '/home/alvn/Documents/Riset/Workalign/experiments/KONSEP-01'
S = ('/tmp/claude-1000/-home-alvn-Documents-Riset-Workalign/'
     '9e69ded8-a62c-4df1-b381-f9e049ec561a/scratchpad/judge05')
Z = 1.959963985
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


man = json.load(open('manifes.json', encoding='utf-8'))['banding']
# label pasangan (KE/KP/PE/I) dibaca dari kunci TANPA menyentuh pemetaan lengan
label = {}
for sesi in (1, 2):
    kunci = json.load(open(f'{K}/board-key-s{sesi}.json', encoding='utf-8'))['kunci']
    for c in man:
        if c['sesi'] == sesi:
            label[c['id']] = kunci[c['kodeA']]['pasangan']

# jumlah kata per kartu, dari berkasnya sendiri — tanpa perlu tahu lengannya
def kata(kode, sesi):
    t = open(f'{K}/board-s{sesi}/kartu/{kode}/index.html', encoding='utf-8').read()
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', ' ', t, flags=re.S)
    t = re.sub(r'<!--.*?-->', ' ', t, flags=re.S)
    return len(re.findall(r'\w+', re.sub(r'<[^>]+>', ' ', t)))


delta_kata = {c['id']: kata(c['kodeA'], c['sesi']) - kata(c['kodeB'], c['sesi']) for c in man}

hasil = {'_apa': 'JUDGE-05 §8 lantai hakim — agregat saja',
         '_protocol_sha256': sha('protocol.md'), '_rubrik_sha256': sha('rubrik.md'),
         '_lantai_sha256': sha(__file__), 'per_lengan': {}}

for lengan in ('A', 'B'):
    berkas = sorted(f'{S}/hasil/{f}' for f in os.listdir(f'{S}/hasil')
                    if f.startswith(lengan + '-') and f.endswith('.json'))
    if not berkas:
        continue
    inv = []
    for b in berkas:
        d = json.load(open(b, encoding='utf-8'))
        inv.append({'berkas': os.path.basename(b), 'sha256': sha(b), 'jawaban': d['jawaban']})
    e = {'invokasi': len(inv), 'berkas': [{'nama': i['berkas'], 'sha256': i['sha256']} for i in inv]}

    # 1. bias posisi pada kartu identik
    idn = [c['id'] for c in man if label[c['id']] == 'I']
    sisi = Counter()
    for i in inv:
        for cid in idn:
            sisi[i['jawaban'][cid]['pilih']] += 1
    n = sum(sisi.values()); mx = max(sisi.values()) if sisi else 0
    e['bias_posisi_kartu_identik'] = {
        'n_perbandingan_identik': len(idn), 'n_penilaian': n, 'sisi': dict(sisi),
        'maks': mx, 'CI95_wilson': wilson(mx, n), 'p_dua_sisi_koin': p_dua_sisi(mx, n)}

    # 2. test-retest antar-invokasi
    pasang = []
    for x, y in itertools.combinations(range(len(inv)), 2):
        c = sum(1 for cid in inv[x]['jawaban']
                if inv[x]['jawaban'][cid]['pilih'] == inv[y]['jawaban'][cid]['pilih'])
        pasang.append(c / len(inv[x]['jawaban']))
    e['test_retest'] = {'pasangan_invokasi': len(pasang),
                        'kecocokan': [round(p, 4) for p in pasang],
                        'rata': round(sum(pasang) / len(pasang), 4) if pasang else None,
                        'min': round(min(pasang), 4) if pasang else None,
                        'maks': round(max(pasang), 4) if pasang else None}
    # test-retest pada tak-identik saja
    ti = [c['id'] for c in man if label[c['id']] != 'I']
    pasang2 = []
    for x, y in itertools.combinations(range(len(inv)), 2):
        c = sum(1 for cid in ti if inv[x]['jawaban'][cid]['pilih'] == inv[y]['jawaban'][cid]['pilih'])
        pasang2.append(c / len(ti))
    e['test_retest_tak_identik'] = {'rata': round(sum(pasang2) / len(pasang2), 4),
                                    'min': round(min(pasang2), 4), 'maks': round(max(pasang2), 4)}

    # 3. bias panjang: korelasi p_A dengan selisih kata (tak-identik saja)
    xs, ys = [], []
    for i in inv:
        for cid in ti:
            xs.append(delta_kata[cid]); ys.append(i['jawaban'][cid]['p_A'])
    mx_, my = sum(xs) / len(xs), sum(ys) / len(ys)
    sxy = sum((a - mx_) * (b - my) for a, b in zip(xs, ys))
    sxx = sum((a - mx_) ** 2 for a in xs); syy = sum((b - my) ** 2 for b in ys)
    r = sxy / math.sqrt(sxx * syy) if sxx > 0 and syy > 0 else None
    e['bias_panjang'] = {'n': len(xs), 'korelasi_pearson_pA_vs_delta_kata':
                         round(r, 4) if r is not None else None,
                         'rentang_delta_kata': [min(xs), max(xs)],
                         '_catatan': 'positif = lebih memilih kartu yang lebih banyak katanya'}
    hasil['per_lengan'][lengan] = e

json.dump(hasil, open('lantai.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

for lengan, e in hasil['per_lengan'].items():
    b = e['bias_posisi_kartu_identik']
    print(f"LENGAN {lengan}  ({e['invokasi']} invokasi)")
    print(f"  bias posisi (kartu identik) : sisi {b['sisi']}  maks {b['maks']}/{b['n_penilaian']}"
          f"  CI95 {b['CI95_wilson']}  p {b['p_dua_sisi_koin']}")
    t = e['test_retest']; t2 = e['test_retest_tak_identik']
    print(f"  test-retest (semua 24)      : rata {t['rata']}  min {t['min']}  maks {t['maks']}")
    print(f"  test-retest (tak-identik 18): rata {t2['rata']}  min {t2['min']}  maks {t2['maks']}")
    p = e['bias_panjang']
    print(f"  bias panjang r(p_A, Δkata)  : {p['korelasi_pearson_pA_vs_delta_kata']}"
          f"  (Δkata {p['rentang_delta_kata']})")
    print()
print('ditulis: lantai.json  — TIDAK memuat pilihan per-perbandingan pada pasangan tak-identik')
