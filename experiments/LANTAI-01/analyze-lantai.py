#!/usr/bin/env python3
"""Dekode LANTAI-01 dan terapkan sel tafsir protocol.md §4.

Dijalankan SESUDAH verdict.json tersimpan. Skrip ini tidak memilih apa pun.

Pemakaian: python3 analyze-lantai.py
"""
import hashlib
import json
from collections import Counter

key = json.load(open('board-key.json', encoding='utf-8'))
kunci = key['kunci']
pilih = json.load(open('verdict.json', encoding='utf-8'))['pilihan']

NAMA = {'I': 'identik', 'J': 'jauh', 'D': 'dekat'}
baris = []
for n, kd in sorted(pilih.items(), key=lambda x: int(x[0])):
    a, b = kunci[f'{n}A'], kunci[f'{n}B']
    assert a['pasangan'] == b['pasangan']
    dipilih = kunci[kd]
    baris.append({'perbandingan': int(n), 'pasangan': a['pasangan'],
                  'penyajian': a['penyajian'],
                  'sisi_dipilih': kd[-1],
                  'sumber_dipilih': dipilih['sumber'].split('/experiments/')[-1],
                  'sisi_A': a['sumber'].split('/experiments/')[-1],
                  'sisi_B': b['sumber'].split('/experiments/')[-1]})

hasil = {'_apa': 'Dekode LANTAI-01 + sel tafsir §4',
         '_verdict_sha256': hashlib.sha256(open('verdict.json', 'rb').read()).hexdigest(),
         '_protocol_sha256': hashlib.sha256(open('protocol.md', 'rb').read()).hexdigest(),
         'per_perbandingan': baris, 'per_pasangan': {}}

for p in ('I', 'J', 'D'):
    sub = [b for b in baris if b['pasangan'] == p]
    sisi = Counter(b['sisi_dipilih'] for b in sub)
    sumber = Counter(b['sumber_dipilih'] for b in sub)
    dom_sumber, n_dom = sumber.most_common(1)[0]
    hasil['per_pasangan'][p] = {
        'nama': NAMA[p], 'penyajian': len(sub),
        'sisi': dict(sisi),
        'sumber': dict(sumber),
        'konsisten': n_dom == len(sub),
        'terbanyak': {'sumber': dom_sumber, 'jumlah': n_dom, 'dari': len(sub)},
    }

I, J, D = (hasil['per_pasangan'][k] for k in ('I', 'J', 'D'))
sel = []
if J['konsisten'] and not D['konsisten']:
    sel.append('J konsisten 3/3 DAN D tidak konsisten -> tugas punya sinyal untuk '
               'selisih besar; selisih sekecil D di bawah derau. Aturan mengikat: '
               'klaim hanya dari pasangan yang konsisten pada >=3 penyajian bersisi bergantian.')
if not J['konsisten']:
    sel.append('J TIDAK konsisten -> tugas dua-pilihan tidak andal untuk apa pun; '
               'F236, F253, F258 TURUN STATUS menjadi tidak berdaya sampai alat diganti.')
if J['konsisten'] and D['konsisten']:
    sel.append('J dan D sama-sama konsisten -> derau lebih kecil daripada dugaan F262; '
               'pembalikan F262 jadi kejadian tunggal yang belum terjelaskan, dan BUKAN '
               'izin menghidupkan klaim EXPERT-PAIR-03.')
sisi_I = I['sisi']
if max(sisi_I.values()) == I['penyajian']:
    sel.append(f'I jatuh {I["penyajian"]}/{I["penyajian"]} pada satu sisi -> tanda BIAS POSISI '
               '(peluang 1/8 bila fair; bukti LEMAH). Run dua-pilihan berikutnya wajib '
               'menyeimbangkan sisi.')
else:
    sel.append('I terbelah -> tidak ada bukti bias posisi pada n=4. BUKAN bukti ketiadaan bias.')
hasil['sel_tafsir'] = sel
json.dump(hasil, open('decision.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('pasangan  penyajian  sisi  dipilih')
for b in baris:
    print(f"  {b['pasangan']} ({NAMA[b['pasangan']]:8})  {b['penyajian']}      "
          f"{b['sisi_dipilih']}     {b['sumber_dipilih']}")
print()
for p in ('I', 'J', 'D'):
    q = hasil['per_pasangan'][p]
    print(f"{p} ({q['nama']:8}) {q['penyajian']} penyajian | sisi {q['sisi']} | "
          f"terbanyak {q['terbanyak']['jumlah']}/{q['terbanyak']['dari']} "
          f"-> {q['terbanyak']['sumber']} | konsisten: {q['konsisten']}")
print()
for s in sel:
    print('SEL  ' + s)
