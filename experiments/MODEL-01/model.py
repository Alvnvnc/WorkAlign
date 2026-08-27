#!/usr/bin/env python3
"""MODEL-01 — Bradley–Terry + plafon atenuasi atas SELURUH vonis manusia yang ada.

Tidak ada data baru. Setiap komponen dibaca dari berkas ronde aslinya dan
DIVERIFIKASI terhadap isinya (assert), supaya salah ketik saya tidak bisa lolos.

Aturan protocol.md yang dijalankan skrip ini:
  §3 BT per komponen (specimen/brief x pertanyaan), prior ridge tau in {0,5;1;2}
  §4 enam keluaran wajib
  §5 tidak ada peringkat global — graf terputus per brief

Pemakaian: python3 model.py
"""
import hashlib
import itertools
import json
import math
import os
from collections import Counter

import numpy as np

E = '/home/alvn/Documents/Riset/Workalign/experiments'
TAU = [0.5, 1.0, 2.0]
TAU_KUNCI = 1.0
Z = 1.959963985
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def J(p):
    return json.load(open(os.path.join(E, p), encoding='utf-8'))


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


def bt(items, wins, tau):
    idx = {a: i for i, a in enumerate(items)}
    n = len(items)
    th = np.zeros(n)
    H = np.eye(n) / tau ** 2
    for _ in range(200):
        g = th / tau ** 2
        H = np.eye(n) / tau ** 2
        for (a, b), w in wins.items():
            i, j = idx[a], idx[b]
            s = 1 / (1 + math.exp(-(th[i] - th[j])))
            g[i] -= w * (1 - s)
            g[j] += w * (1 - s)
            v = w * s * (1 - s)
            H[i, i] += v; H[j, j] += v; H[i, j] -= v; H[j, i] -= v
        d = np.linalg.solve(H, g)
        th -= d
        if np.max(np.abs(d)) < 1e-11:
            break
    cov = np.linalg.inv(H)
    return th, np.sqrt(np.diag(cov)), cov, idx


def dari_peringkat(order):
    w = Counter()
    for a, b in itertools.combinations(order, 2):
        w[(a, b)] += 1
    return dict(w)


komponen, sumber = [], {}


def tambah(nama, ronde, pertanyaan, order, berkas, jalur):
    komponen.append({'nama': nama, 'ronde': ronde, 'pertanyaan': pertanyaan,
                     'items': list(order), 'order': list(order),
                     'wins': dari_peringkat(order), 'sumber': f'{berkas}#{jalur}'})
    sumber[berkas] = sha(os.path.join(E, berkas))


d = J('PADAT-01/decision.json')
assert d['vonis']['primer_authored'] == ['S02', 'S03', 'S01', 'S04', 'S05']
tambah('PADAT-01', 'PADAT-01', 'authored', d['vonis']['primer_authored'],
       'PADAT-01/decision.json', 'vonis.primer_authored')
tambah('PADAT-01', 'PADAT-01', 'kirim', d['vonis']['sekunder_kirim'],
       'PADAT-01/decision.json', 'vonis.sekunder_kirim')
PADAT_IDENTIK = tuple(d['lantai_test_retest']['muncul_sebagai'])
assert PADAT_IDENTIK == ('S02', 'S05')

d = J('EXPERT-PAIR-02/decision.json')['decode']
for grup in ('A', 'B', 'C'):
    for q in ('authored', 'kirim'):
        tambah(f"EXPERT-PAIR-02 {d[grup]['brief']}", 'EXPERT-PAIR-02', q, d[grup][q],
               'EXPERT-PAIR-02/decision.json', f'decode.{grup}.{q}')

for ronde in ('THEME-TYPE-01', 'THEME-TYPE-02', 'TYPE-COLOR-02'):
    dd = J(f'{ronde}/decision.json')['decoded_rankings']
    for q, order in dd.items():
        tambah(ronde, ronde, q, order, f'{ronde}/decision.json', f'decoded_rankings.{q}')


def lantai_pasangan():
    out = {}
    for pas in ('J', 'D', 'I'):
        pil = []
        for s in ('LANTAI-01', 'LANTAI-02', 'LANTAI-03'):
            k = J(f'{s}/board-key.json')['kunci']
            v = J(f'{s}/verdict.json')['pilihan']
            for n, kd in v.items():
                if k[f'{n}A']['pasangan'] == pas:
                    pil.append((k[kd]['sumber'].split('/experiments/')[-1], kd[-1]))
        out[pas] = pil
    return out


LAN = lantai_pasangan()
hasil = {'_apa': 'MODEL-01 — BT + plafon atenuasi atas vonis yang sudah ada',
         '_protocol_sha256': sha('protocol.md'), '_tau_terkunci': TAU_KUNCI,
         '_sumber_sha256': sumber, 'komponen': [], 'plafon': {}, 'ramalan': {},
         'bias_posisi': {}, 'tabel_penyajian': {}}

print('=' * 80)
print('1 · BRADLEY–TERRY PER KOMPONEN   (tau terkunci 1,0; sensitivitas 0,5 dan 2,0)')
print('=' * 80)
simpan_cov = {}
for k in komponen:
    b = {'nama': k['nama'], 'pertanyaan': k['pertanyaan'], 'items': k['items'],
         'order': k['order'], 'sumber': k['sumber'], 'theta': {}, 'rentang': {}}
    for tau in TAU:
        th, se, cov, idx = bt(k['items'], k['wins'], tau)
        b['theta'][str(tau)] = {a: round(float(th[idx[a]]), 4) for a in k['items']}
        b['rentang'][str(tau)] = round(float(th.max() - th.min()), 4)
        if tau == TAU_KUNCI:
            b['se'] = {a: round(float(se[idx[a]]), 4) for a in k['items']}
            simpan_cov[(k['nama'], k['pertanyaan'])] = (cov, idx)
    hasil['komponen'].append(b)
    r = b['rentang']
    print(f"{k['nama'][:24]:25} {k['pertanyaan'][:12]:13} k={len(k['items'])}  rentang θ: "
          f"τ0,5 {r['0.5']:6.3f} | τ1,0 {r['1.0']:6.3f} | τ2,0 {r['2.0']:6.3f}   "
          f"SE≈{list(b['se'].values())[0]:.3f}")
print()
print('  → Besaran θ berlipat mengikuti τ, bukan data. MLE tanpa prior MENYIMPANG')
print('    pada peringkat tunggal (pemisahan sempurna). Peringkat tunggal membawa')
print('    informasi URUTAN, bukan BESARAN. Itu hasil, bukan cacat skrip.')

print()
print('=' * 80)
print('2 · JANGKAR DERAU PADAT-01 — dua kartu BERKAS IDENTIK BYTE')
print('=' * 80)
for b in hasil['komponen']:
    if b['nama'] != 'PADAT-01':
        continue
    cov, idx = simpan_cov[(b['nama'], b['pertanyaan'])]
    a, c = PADAT_IDENTIK
    th = b['theta'][str(TAU_KUNCI)]
    dth = th[a] - th[c]
    vd = cov[idx[a], idx[a]] + cov[idx[c], idx[c]] - 2 * cov[idx[a], idx[c]]
    rent = b['rentang'][str(TAU_KUNCI)]
    habis = abs(dth) >= rent - 1e-9
    hasil['plafon'][f"jangkar_PADAT_{b['pertanyaan']}"] = {
        'pasangan_identik': list(PADAT_IDENTIK), 'delta_theta': round(dth, 4),
        'se_delta': round(float(math.sqrt(vd)), 4), 'rentang_komponen': rent,
        'jangkar_menghabiskan_rentang': bool(habis)}
    print(f"  {b['pertanyaan']:10} θ({a}) − θ({c}) = {dth:+.4f} ± {math.sqrt(vd):.4f}  |  "
          f"rentang komponen {rent:.4f}  →  "
          f"{'MENGHABISKAN SELURUH RENTANG' if habis else 'lebih kecil dari rentang'}")

print()
print('=' * 80)
print('3 · PLAFON ATENUASI — batas atas kesepakatan hakim mana pun')
print('=' * 80)
for pas in ('J', 'D'):
    c = Counter(s for s, _ in LAN[pas]); modus, k = c.most_common(1)[0]
    n = len(LAN[pas]); p = k / n; lo, hi = wilson(k, n)
    hasil['plafon'][pas] = {'modus': modus, 'k': k, 'n': n, 'p': round(p, 4),
                            'CI95_wilson': [lo, hi], 'plafon_hakim': round(p, 4)}
    print(f"  {pas}  {modus.split('/')[-2]:8}  p = {k}/{n} = {p:.4f}   CI95 [{lo} · {hi}]   "
          f"→ plafon hakim {p:.4f}")
print('  → Hakim yang skornya DI ATAS plafon sedang mencocoki derau penilai, bukan')
print('    menemukan preferensinya. Skor di atas plafon = bendera merah.')

print()
print('=' * 80)
print('4 · UJI RAMALAN REPRODUKSIBILITAS   kecocokan berpasangan vs p² + (1−p)²')
print('=' * 80)
for pas in ('J', 'D'):
    pil = [s for s, _ in LAN[pas]]
    c = Counter(pil); modus, k = c.most_common(1)[0]; n = len(pil); p = k / n
    setuju = sum(1 for a, b2 in itertools.combinations(pil, 2) if a == b2)
    total = math.comb(n, 2); ramal = p ** 2 + (1 - p) ** 2
    hasil['ramalan'][pas] = {'p': round(p, 4), 'ramalan': round(ramal, 4),
                             'teramati': round(setuju / total, 4),
                             'k': setuju, 'n_pasang': total,
                             'selisih': round(setuju / total - ramal, 4)}
    print(f"  {pas}   p {p:.4f}   ramalan {ramal:.4f}   teramati {setuju}/{total} = "
          f"{setuju/total:.4f}   selisih {setuju/total - ramal:+.4f}")
print('  → p ditaksir dari data yang sama, jadi teramati bias TURUN menurut konstruksi.')

print()
print('=' * 80)
print('5 · BERAPA PENYAJIAN YANG SEBENARNYA DIBUTUHKAN')
print('=' * 80)


def maj(p, N):
    return sum(math.comb(N, i) * p ** i * (1 - p) ** (N - i) for i in range(N // 2 + 1, N + 1))


Ns = [3, 5, 7, 9, 15, 21]
print('   p     ' + ''.join(f'N={n:<8}' for n in Ns) + 'N agar CI Wilson > 0,5')
for p in (0.60, 0.70, 0.78, 0.90):
    n_ci = next((N for N in range(3, 2000)
                 if all(wilson(round(p * M), M)[0] > 0.5 for M in (N, N + 1, N + 2))), None)
    hasil['tabel_penyajian'][str(p)] = {
        'peluang_modus_benar': {str(n): round(maj(p, n), 4) for n in Ns},
        'N_agar_CI_di_atas_0_5': n_ci}
    print(f'  {p:.2f}   ' + ''.join(f'{maj(p, n):<10.4f}' for n in Ns) + f'{n_ci}')
print('  → Baris p = 0,78 adalah pasangan TERBAIK yang proyek ini punya (J).')

print()
print('=' * 80)
print('6 · BIAS POSISI PADA KARTU IDENTIK')
print('=' * 80)
sisi = Counter(s for _, s in LAN['I'])
n = sum(sisi.values()); mx = max(sisi.values())
hasil['bias_posisi']['LANTAI_identik'] = {'sisi': dict(sisi), 'n': n, 'maks': mx,
                                          'p_dua_sisi': p_dua_sisi(mx, n)}
print(f"  LANTAI kartu identik : sisi {dict(sisi)}  (maks {mx} dari {n}, "
      f"p dua-sisi {p_dua_sisi(mx, n)})")
print("  PADAT-01 dua salinan : peringkat 1 dan 5 dari 5 — jarak MAKSIMUM (F254)")

print()
print('=' * 80)
print('7 · KARAKTERISTIK OPERASI ATURAN VONIS YANG BENAR-BENAR KITA PAKAI (F265)')
print('=' * 80)
print('   Aturan: modus 3 penyajian pada DUA sesi harus sama, kalau tidak SERI.')
print()
print('   p      P(modus 3 benar)  P(dua sesi sepakat)  P(sepakat & BENAR)  P(benar | ada arah)')
hasil['karakteristik_aturan_F265'] = {}
for p in (0.60, 0.6667, 0.70, 0.7778, 0.90):
    m = maj(p, 3)
    sepakat = m * m + (1 - m) * (1 - m)
    benar = m * m
    kond = benar / sepakat
    hasil['karakteristik_aturan_F265'][f'{p:.4f}'] = {
        'P_modus3_benar': round(m, 4), 'P_dua_sesi_sepakat': round(sepakat, 4),
        'P_sepakat_dan_benar': round(benar, 4), 'P_benar_bila_ada_arah': round(kond, 4)}
    print(f'  {p:.4f}      {m:.4f}             {sepakat:.4f}              {benar:.4f}'
          f'              {kond:.4f}')
print()
print('   → Aturannya KONSERVATIF: ia sering mengembalikan SERI ketika ragu, dan')
print('     ketika ia memberi arah, arah itu benar dengan peluang tinggi. Yang mahal')
print('     bukan kesalahan arah, melainkan berapa sering ia menolak memutuskan.')

json.dump(hasil, open('hasil.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print()
print('ditulis: hasil.json')
