#!/usr/bin/env python3
"""Terapkan aturan §4 protocol.md pada keluaran jarak.json + m4.json.

Aturan dijalankan MESIN supaya pemilihan saluran tidak bisa digeser tangan
sesudah angkanya terlihat (§6). Skrip ini tidak memutuskan apa pun sendiri:
ia hanya menuruti §4 butir 1-4 dan menghitung lantai kebetulannya.

Pemakaian: python3 terapkan-aturan.py
"""
import json
import math

J = json.load(open('jarak.json', encoding='utf-8'))
M = json.load(open('m4.json', encoding='utf-8'))
V = {n: json.load(open(f'../{p}/vet/vet-verdict.json', encoding='utf-8'))
     ['tangkapan']['rep1']['density']
     for n, p in [('J-B2-K', 'EXPERT-PAIR-02/runs/B2-K'), ('J-B2-H', 'EXPERT-PAIR-02/runs/B2-H'),
                  ('D-G-K', 'EXPERT-PAIR-03/runs/G-K'), ('D-G-E', 'EXPERT-PAIR-03/runs/G-E')]}

sumbu = []
for ch in J['channels']:
    k = ch['key']
    jv = J['within']['J']['channels'][k]['median']
    dv = J['within']['D']['channels'][k]['median']
    sumbu.append({'sumbu': k, 'label': ch['label'], 'J': jv, 'D': dv,
                  'lantai_ekstraksi': J['floor'][k],
                  'lantai_tangkapan': J['captureFloor'][k],
                  'informatif_J_lebih_besar': jv > dv,
                  'rasio_J_per_D': round(jv / dv, 4) if dv else None})

sumbu.append({'sumbu': 'M4_rentang_tipe', 'label': 'rentang tipe (DOM, F261)',
              'J': M['selisih_rentang_tipe']['J'], 'D': M['selisih_rentang_tipe']['D'],
              'lantai_ekstraksi': 0.0, 'lantai_tangkapan': 0.0,
              'informatif_J_lebih_besar': M['informatif_J_lebih_besar_dari_D'],
              'rasio_J_per_D': round(M['selisih_rentang_tipe']['J']
                                     / M['selisih_rentang_tipe']['D'], 4)})

info = [s for s in sumbu if s['informatif_J_lebih_besar']]
n = len(sumbu)
k = len(info)
# Lantai kebetulan: tiap sumbu punya peluang 0,5 memberi J>D bila tak ada kaitan.
p_ge_k = sum(math.comb(n, i) for i in range(k, n + 1)) / 2 ** n

out = {
    '_apa': 'SELISIH-01 — penerapan MESIN aturan §4 pada dua jangkar',
    '_aturan': 'protocol.md §4: saluran informatif = J > D; ambang usulan = nilai J '
               'pada saluran informatif; nol informatif -> kalibrasi GAGAL.',
    '_lantai': {'ekstraksi': 'nol persis di enam saluran (jarak.json floor)',
                'tangkapan': 'nol persis — rep1 dan rep2 tiap lengan byte-identik'},
    'sumbu': sumbu,
    'informatif': [s['sumbu'] for s in info],
    'non_informatif': [s['sumbu'] for s in sumbu if not s['informatif_J_lebih_besar']],
    'kalibrasi_gagal_menurut_huruf_aturan': k == 0,
    'ambang_usulan_besar': {s['sumbu']: s['J'] for s in info},
    'lantai_kebetulan': {
        'sumbu_total': n, 'informatif': k,
        'harapan_bila_tak_ada_kaitan': n / 2,
        'p_setidaknya_sebanyak_ini_bila_koin': round(p_ge_k, 4),
        '_arti': 'Tiap sumbu berpeluang 0,5 memberi J>D bila tidak ada kaitan sama '
                 'sekali. Angka ini mengukur seberapa TIDAK mengejutkan hasil '
                 'pemilihan saluran, bukan seberapa kuat ambangnya.'},
    'konteks_densitas_vet': {
        '_status': 'KONTEKS SAJA — dilarang jadi ambang (protocol.md §4 butir 5)',
        'nilai': V,
        'selisih_J': round(abs(V['J-B2-K'] - V['J-B2-H']), 5),
        'selisih_D': round(abs(V['D-G-K'] - V['D-G-E']), 5)},
    '_status_ambang': 'USULAN. Ambang dari dua pasangan adalah KEPUTUSAN, bukan '
                      'pengukuran (protocol.md §5). Menunggu pengesahan Alvn.',
}
json.dump(out, open('usulan.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

w = max(len(s['sumbu']) for s in sumbu)
print(f"{'sumbu'.ljust(w)}  {'J':>9}  {'D':>9}  {'J/D':>7}  informatif")
for s in sumbu:
    print(f"{s['sumbu'].ljust(w)}  {s['J']:>9.5f}  {s['D']:>9.5f}  "
          f"{(s['rasio_J_per_D'] or 0):>7.2f}  {'YA' if s['informatif_J_lebih_besar'] else '—'}")
print()
print('informatif      :', k, 'dari', n, '| harapan bila tak ada kaitan:', n / 2)
print('p (>= k, koin)  :', round(p_ge_k, 4))
print('ambang usulan   :', out['ambang_usulan_besar'])
print('densitas vet    : selisih J', out['konteks_densitas_vet']['selisih_J'],
      '· selisih D', out['konteks_densitas_vet']['selisih_D'], '(konteks, bukan ambang)')
