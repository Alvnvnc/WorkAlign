#!/usr/bin/env python3
"""Dekode LANTAI-02 dan gabungkan dengan LANTAI-01.

Syarat hari berbeda (protocol.md §2) DIPERIKSA, tidak diasumsikan. Bila gagal,
skrip menolak menyebut hasilnya antar-sesi.

Pemakaian: python3 analyze-lantai2.py
"""
import hashlib
import json
from collections import Counter

NAMA = {'I': 'identik', 'J': 'jauh', 'D': 'dekat'}


def muat(dirr):
    kunci = json.load(open(f'{dirr}/board-key.json', encoding='utf-8'))['kunci']
    v = json.load(open(f'{dirr}/verdict.json', encoding='utf-8'))
    baris = []
    for n, kd in sorted(v['pilihan'].items(), key=lambda x: int(x[0])):
        a, b = kunci[f'{n}A'], kunci[f'{n}B']
        baris.append({'pasangan': a['pasangan'], 'penyajian': a['penyajian'],
                      'sisi': kd[-1],
                      'pilih': kunci[kd]['sumber'].split('/experiments/')[-1]})
    return baris, v


s1, v1 = muat('../LANTAI-01')
s2, v2 = muat('.')
hari_beda = v1['_tanggal'] != v2['_tanggal_pengisian']

def ringkas(baris, p):
    sub = [b for b in baris if b['pasangan'] == p]
    sumber = Counter(b['pilih'] for b in sub)
    sisi = Counter(b['sisi'] for b in sub)
    modus, n = sumber.most_common(1)[0]
    return {'n': len(sub), 'sumber': dict(sumber), 'sisi': dict(sisi),
            'modus': modus, 'jumlah_modus': n, 'unanim': n == len(sub)}

hasil = {'_apa': 'Dekode LANTAI-02 + gabungan dengan LANTAI-01',
         '_verdict_sha256': hashlib.sha256(open('verdict.json', 'rb').read()).hexdigest(),
         '_protocol_sha256': hashlib.sha256(open('protocol.md', 'rb').read()).hexdigest(),
         'syarat_hari_berbeda_terpenuhi': hari_beda,
         'tanggal': {'LANTAI-01': v1['_tanggal'], 'LANTAI-02': v2['_tanggal_pengisian']},
         'per_pasangan': {}}

for p in ('I', 'J', 'D'):
    a, b = ringkas(s1, p), ringkas(s2, p)
    hasil['per_pasangan'][p] = {
        'nama': NAMA[p], 'sesi1': a, 'sesi2': b,
        'modus_cocok': a['modus'] == b['modus'],
        'gabungan_sumber': dict(Counter([x['pilih'] for x in s1 + s2 if x['pasangan'] == p])),
        'gabungan_sisi': dict(Counter([x['sisi'] for x in s1 + s2 if x['pasangan'] == p])),
    }

tak_identik = [x for x in s1 + s2 if x['pasangan'] != 'I']
modus_gab = {p: Counter(x['pilih'] for x in tak_identik if x['pasangan'] == p).most_common(1)[0][0]
             for p in ('J', 'D')}
cocok = sum(1 for x in tak_identik if x['pilih'] == modus_gab[x['pasangan']])
hasil['laju_kecocokan_penyajian'] = {'cocok': cocok, 'dari': len(tak_identik)}
hasil['sisi_identik_gabungan'] = hasil['per_pasangan']['I']['gabungan_sisi']

sel = []
if not hari_beda:
    sel.append('SYARAT HARI GAGAL -> ini BUKAN pengukuran antar-sesi (§2). Sel §4 '
               'yang berbicara tentang "antar-sesi" TIDAK berlaku; yang terukur adalah '
               'pengulangan pada sesi kedua di hari yang sama.')
for p in ('J', 'D'):
    q = hasil['per_pasangan'][p]
    kata = 'COCOK' if q['modus_cocok'] else 'BERBALIK'
    sel.append(f"modus {p} ({q['nama']}) {kata} antar-sesi: sesi1 {q['sesi1']['jumlah_modus']}/"
               f"{q['sesi1']['n']} -> {q['sesi1']['modus']}; sesi2 {q['sesi2']['jumlah_modus']}/"
               f"{q['sesi2']['n']} -> {q['sesi2']['modus']}")
sI = hasil['per_pasangan']['I']['gabungan_sisi']
maks = max(sI.values())
sel.append(f"pasangan identik gabungan: sisi {sI} (maks {maks} dari 8) -> "
           + ('tanda bias posisi, bukti LEMAH' if maks >= 7 else
              'tidak ada bukti bias posisi pada n=8; BUKAN bukti ketiadaan bias'))
hasil['sel_tafsir'] = sel
json.dump(hasil, open('decision.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('syarat hari berbeda terpenuhi:', hari_beda,
      f"({v1['_tanggal']} vs {v2['_tanggal_pengisian']})")
print()
for p in ('I', 'J', 'D'):
    q = hasil['per_pasangan'][p]
    print(f"{p} ({q['nama']:8}) sesi1 {q['sesi1']['sumber']} | sisi {q['sesi1']['sisi']}")
    print(f"{'':13} sesi2 {q['sesi2']['sumber']} | sisi {q['sesi2']['sisi']}")
    print(f"{'':13} modus cocok: {q['modus_cocok']}")
print()
print('laju kecocokan penyajian (tak-identik):',
      f"{cocok}/{len(tak_identik)}")
print()
for s in sel:
    print('SEL  ' + s)
