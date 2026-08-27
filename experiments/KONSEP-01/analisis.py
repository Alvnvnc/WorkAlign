#!/usr/bin/env python3
"""Dekode vonis KONSEP-01 dan terapkan sel §9.

DITULIS SEBELUM SATU JAWABAN MASUK; sha256-nya dicatat di kuitansi board tiap
sesi. Bila skrip ini berubah sesudah vonis, kedua sha wajib dilaporkan.

Aturan vonis (F265) tidak dilonggarkan: sebuah pasangan punya ARAH hanya bila
modusnya sama pada DUA sesi berbeda hari; bila tidak, ia SERI.

Pemakaian: python3 analisis.py
"""
import hashlib
import json
import math
import os
import re
from collections import Counter

PASANGAN = {'KE': 'E lawan house UI', 'KP': 'prompt-3D lawan house UI',
            'PE': 'E lawan prompt-3D', 'I': 'identik (lantai bias posisi)'}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def p_dua_sisi(k, n):
    m = max(k, n - k)
    return round(min(1.0, 2 * sum(math.comb(n, i) for i in range(m, n + 1)) / 2 ** n), 6)


def muat(sesi):
    kf, vf = f'board-key-s{sesi}.json', f'verdict-s{sesi}.json'
    if not (os.path.exists(kf) and os.path.exists(vf)):
        return None, None
    kunci = json.load(open(kf, encoding='utf-8'))['kunci']
    v = json.load(open(vf, encoding='utf-8'))
    baris = []
    for n, kd in sorted(v['pilihan'].items(), key=lambda x: int(x[0])):
        a = kunci[f'{n}A']
        baris.append({'sesi': sesi, 'pasangan': a['pasangan'], 'penyajian': a['penyajian'],
                      'sisi': kd[-1],
                      'lengan': kunci[kd]['sumber'].rstrip('/index.html').split('/')[-1]})
    return baris, v


def tanggal(v):
    m = re.match(r'(\d{4}-\d{2}-\d{2})', v.get('_stempel_peramban', '') or '')
    return m.group(1) if m else v.get('_tanggal_pengisian', '?')


def ringkas(baris, p):
    sub = [b for b in baris if b['pasangan'] == p]
    if not sub:
        return None
    c = Counter(b['lengan'] for b in sub)
    modus, k = c.most_common(1)[0]
    return {'n': len(sub), 'lengan': dict(c), 'sisi': dict(Counter(b['sisi'] for b in sub)),
            'modus': modus, 'jumlah_modus': k, 'unanim': k == len(sub)}


sesi = {}
for i in (1, 2):
    b, v = muat(i)
    if b:
        sesi[i] = {'baris': b, 'verdict': v, 'tanggal': tanggal(v)}

if not sesi:
    raise SystemExit('Belum ada vonis. Jalankan lagi sesudah verdict-s1.json ada.')

hasil = {'_apa': 'Dekode KONSEP-01 + sel §9', '_protocol_sha256': sha('protocol.md'),
         '_analyzer_sha256_saat_jalan': sha(__file__),
         'sesi_ada': sorted(sesi), 'tanggal': {i: s['tanggal'] for i, s in sesi.items()},
         'per_pasangan': {}, 'sel_tafsir': []}
sel = hasil['sel_tafsir']

lengkap = len(sesi) == 2
hari_beda = lengkap and sesi[1]['tanggal'] != sesi[2]['tanggal']
hasil['dua_sesi'] = lengkap
hasil['syarat_hari_berbeda_terpenuhi'] = hari_beda
if not lengkap:
    sel.append('BARU SATU SESI -> tidak ada vonis. F265 menuntut kesepakatan modus pada '
               'dua sesi berbeda hari; angka di bawah deskriptif dan TIDAK boleh dipakai '
               'memilih apa pun.')
elif not hari_beda:
    sel.append('SYARAT HARI GAGAL -> kedua sesi pada hari yang sama; ini BUKAN kesepakatan '
               'lintas-hari (F264). Tidak ada vonis.')

for p, nama in PASANGAN.items():
    e = {'nama': nama, 'per_sesi': {i: ringkas(s['baris'], p) for i, s in sesi.items()}}
    if p != 'I' and lengkap:
        m1, m2 = e['per_sesi'][1]['modus'], e['per_sesi'][2]['modus']
        e['modus_cocok'] = m1 == m2
        e['vonis'] = ('ARAH: ' + m1) if (m1 == m2 and hari_beda) else 'SERI'
    gab = Counter()
    for i, s in sesi.items():
        gab.update(Counter(b['lengan'] for b in s['baris'] if b['pasangan'] == p))
    e['gabungan'] = dict(gab)
    if p == 'I':
        sisi = Counter(b['sisi'] for s in sesi.values() for b in s['baris'] if b['pasangan'] == 'I')
        n = sum(sisi.values())
        e['sisi_gabungan'] = {'sisi': dict(sisi), 'n': n, 'maks': max(sisi.values()),
                              'p_dua_sisi_koin': p_dua_sisi(max(sisi.values()), n)}
    hasil['per_pasangan'][p] = e

if lengkap and hari_beda:
    v = {p: hasil['per_pasangan'][p]['vonis'] for p in ('KE', 'KP', 'PE')}
    menang = lambda p, x: v[p] == 'ARAH: ' + x
    if menang('KE', 'E') and menang('PE', 'E'):
        sel.append('E menang KE dan PE -> sumber arah dari luar membeli sesuatu yang tidak '
                   'dibeli house UI maupun prompt-3D generik. KANDIDAT, bukan temuan mutu, '
                   'dan BUKTI LEMAH: §10 menyatakan pembangunnya mengharapkan hasil ini.')
    elif menang('KE', 'E'):
        sel.append('E menang KE tetapi tidak menang PE -> yang membeli kemenangan itu BUKAN '
                   'pengkondisian exemplar melainkan kehadiran materi/3D secara umum. '
                   'Hipotesis F259 TIDAK didukung.')
    elif menang('KE', 'K'):
        sel.append('K menang KE -> house UI menang KETIGA KALINYA setelah F253 dan F258, '
                   'dan menang melawan seluruh bias §10 yang memihak E. Hasil KUAT; wajib '
                   'dilaporkan sebagai pola berulang.')
    else:
        sel.append('KE SERI -> pengkondisian exemplar tidak terbukti pada rancangan ini. '
                   'Dilarang menyebutnya "arah menuju" atau "menang tipis".')
    if menang('KP', 'P') and menang('PE', 'P'):
        sel.append('P menang KP dan PE -> sumber termurah menang; argumen art direction dari '
                   'exemplar di 96.md MELEMAH.')
    if all(x == 'SERI' for x in v.values()):
        sel.append('KETIGA PASANGAN SERI -> hasil sah dan mahal: tiga sumber arah berbeda '
                   'menghasilkan konsep yang penilai ini tidak dapat bedakan. Langkah '
                   'berikutnya mengganti alat penilaian, bukan menambah lengan.')
    sI = hasil['per_pasangan']['I'].get('sisi_gabungan', {})
    if sI:
        sel.append(f"pasangan identik: sisi {sI['sisi']} (maks {sI['maks']} dari {sI['n']}, "
                   f"p dua-sisi {sI['p_dua_sisi_koin']}) -> "
                   + ('TANDA bias posisi, bukti LEMAH.' if sI['maks'] >= 5
                      else 'tidak ada bukti bias posisi; BUKAN bukti ketiadaan bias.'))
    sel.append('Kekuatan bukti: satu penilai, dua sesi, 24 penyajian. Studi kasus, tanpa p, '
               'tanpa CI. Kesepakatan modus dua sesi berpeluang kebetulan 0,5 per pasangan.')

json.dump(hasil, open('decision.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
for p, e in hasil['per_pasangan'].items():
    per = ' | '.join(f"s{i}: {r['lengan']}" for i, r in e['per_sesi'].items() if r)
    print(f"{p:3} {e['nama']:32} {per}   {e.get('vonis', '')}")
print()
for s in sel:
    print('SEL  ' + s)
