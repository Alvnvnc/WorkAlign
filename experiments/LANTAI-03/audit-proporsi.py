#!/usr/bin/env python3
"""Audit proporsi PASCA-DATA untuk LANTAI-03 — deskriptif, bukan aturan keputusan.

Ditulis SESUDAH vonis masuk. Ia TIDAK dapat mengubah vonis: sel keputusan §4
berbasis MODUS dan sudah dijalankan oleh analyze-lantai3.py yang di-hash sebelum
vonis. Berkas ini ada untuk satu hal: mencegah angka modus dibaca lebih besar
daripada yang bisa ia tanggung.

Preseden bentuk: JUDGE-03 `fase2-mde-audit.py` (F234).
LOOP-PROTOCOL §5a butir 4 mempensiunkan "y dari 5" sebagai statistik pembanding;
aturan yang sama berlaku untuk "3 dari 3" di sini.

Pemakaian: python3 audit-proporsi.py
"""
import json
import math
from collections import Counter

D = json.load(open('decision.json', encoding='utf-8'))
Z = 1.959963985


def wilson(k, n, z=Z):
    if n == 0:
        return (float('nan'), float('nan'))
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z / d * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (round(c - h, 4), round(c + h, 4))


def p_dua_sisi(k, n):
    """Peluang eksak dua-sisi bahwa sisi terbanyak >= max(k, n-k), koin adil."""
    m = max(k, n - k)
    ekor = sum(math.comb(n, i) for i in range(m, n + 1))
    return round(min(1.0, 2 * ekor / 2 ** n), 6)


out = {'_apa': 'Audit proporsi pasca-data LANTAI-03 — DESKRIPTIF, tidak mengubah vonis §4',
       '_sumber': 'decision.json (dibuat analyze-lantai3.py, di-hash sebelum vonis)',
       '_null': 'lemparan koin adil (0,5) — null yang paling murah hati kepada alat ini',
       'proporsi': {}}

for p in ('J', 'D'):
    q = D['per_pasangan'][p]
    gab = Counter(q['hari1_gabungan']['sumber'])
    gab.update(q['LANTAI-03']['sumber'])
    n = sum(gab.values())
    modus, k = gab.most_common(1)[0]
    out['proporsi'][f'{p}_gabungan_3_sesi'] = {
        'nama': q['nama'], 'modus': modus, 'k': k, 'n': n,
        'proporsi': round(k / n, 4), 'CI95_wilson': wilson(k, n),
        'p_dua_sisi_koin': p_dua_sisi(k, n),
        'per_sesi': {'hari1': f"{q['hari1_gabungan']['jumlah_modus']}/{q['hari1_gabungan']['n']}",
                     'LANTAI-03': f"{q['LANTAI-03']['jumlah_modus']}/{q['LANTAI-03']['n']}"},
        'modus_cocok_dengan_hari1': q['modus_cocok_dengan_hari1'],
    }

sI = D['sisi_identik_gabungan']
kI = sI['maks']
nI = sI['n']
out['proporsi']['I_sisi_gabungan'] = {
    'nama': 'identik (bias posisi)', 'k': kI, 'n': nI, 'proporsi': round(kI / nI, 4),
    'CI95_wilson': wilson(kI, nI), 'p_dua_sisi_koin': p_dua_sisi(kI, nI), 'sisi': sI['sisi']}

lk = D['laju_kecocokan_penyajian']
out['proporsi']['laju_kecocokan_penyajian'] = {
    'nama': 'penyajian yang menunjuk modus gabungan pasangannya',
    'k': lk['cocok'], 'n': lk['dari'], 'proporsi': round(lk['cocok'] / lk['dari'], 4),
    'CI95_wilson': wilson(lk['cocok'], lk['dari']),
    '_catatan': 'BUKAN sampel bebas: penyajian dalam satu sesi berbagi kesempatan, '
                'urutan, dan kelelahan; modus pembandingnya diturunkan dari data yang '
                'sama. CI ini optimistis menurut konstruksi.'}

out['_peluang_kesepakatan_modus_kebetulan'] = {
    'dua_sesi': 0.5, 'tiga_sesi': 0.25,
    '_arti': 'Kesepakatan modus antar-sesi punya lantai kebetulan yang tinggi; ia '
             'bendera, bukan bukti.'}
out['_kesimpulan_yang_boleh'] = [
    'Setiap CI 95% di berkas ini memuat 0,5. Tidak satu pun proporsi di sini '
    'memisahkan diri dari lemparan koin pada n yang ada.',
    'Yang memisahkan J dari D BUKAN angka-angka ini melainkan sel §4 yang dikunci '
    'sebelum data: modus J bertahan antar-hari, modus D berbalik.',
    'Arah kontaminasi §5 tetap berlaku: stabil = bukti LEMAH (ingatan membantu), '
    'tidak stabil = bukti KUAT (ia melawan ingatan).',
]

json.dump(out, open('audit-proporsi.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
for k, v in out['proporsi'].items():
    print(f"{k:32} {v['k']:>2}/{v['n']:<2} = {v['proporsi']:.4f}  "
          f"CI95 {v['CI95_wilson']}  p2 {v.get('p_dua_sisi_koin', '—')}")
