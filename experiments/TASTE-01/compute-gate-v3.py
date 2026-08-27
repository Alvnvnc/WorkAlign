#!/usr/bin/env python3
"""Hitung gerbang G6 v3 — tiga aturan dengan STATUS BERBEDA, bukan satu ambang.

Kenapa v3
---------
v2 memakai dua aturan yang keduanya dipatok ke kuantil korpus:
`density >= Q1(H)` dan `persistence >= min(H)`. Keduanya rapuh, dan yang kedua
tidak menangkap kecurangan yang dirancang ditangkapnya (F209).

v3 memisahkan tiga pertanyaan yang selama ini tercampur:

  1. KELAYAKAN — apakah halamannya benar-benar kosong?
     Punya celah kosong terukur: degenerat 0,00007 lawan halaman nyata terendah
     0,0171. Ambang di tengah celah. Menggagalkan.

  2. DERAU — apakah kepadatannya palsu?
     Punya celah kosong terukur pada `gini`: degenerat <=0,0408 lawan halaman
     nyata >=0,3365. Ambang di tengah celah. Menggagalkan. (F210)

  3. KEGENERIKAN — apakah halamannya generik?
     TIDAK punya celah: kedua kutub bertindih 44% rentang. Tidak ada ambang yang
     memisahkan, dan mengarang satu berarti mengarang celah. Ini TITIK KERJA:
     keputusan biaya, bukan statistik. Nilainya WAJIB diberikan dari luar, dan
     kurva pertukarannya ada di `operating-point.json`.

Aturan 1 dan 2 ditaruh di celah kosong, jadi stabil menurut konstruksi.
Aturan 3 tidak berpura-pura begitu.

Bersama-sama aturan 1+2 menolak 9 dari 9 kasus degenerat; gerbang v2 menolak 5.

Pemakaian:
    python3 compute-gate-v3.py                 # titik kerja = Q1(H), untuk kesinambungan
    python3 compute-gate-v3.py --titik-kerja 0.06
"""
import json
import os
import statistics as st
import sys

DIR = os.path.dirname(os.path.abspath(__file__))

P = json.load(open(os.path.join(DIR, 'measure/density-v3.json')))['perSample']
D = json.load(open(os.path.join(DIR, 'measure/degenerate.json')))['perSample']
H = {k[2:]: v for k, v in P.items() if k.startswith('H-') and '#' not in k}
T = {k[2:]: v for k, v in P.items() if k.startswith('T-') and '#' not in k}
nyata = list(H.values()) + list(T.values())

# --- aturan 1: kelayakan, di tengah celah ---------------------------------
kosong = [D[k]['density'] for k in D if D[k]['density'] < 0.01]
k_atas, k_bawah = max(kosong), min(v['density'] for v in nyata)
KELAYAKAN = (k_atas + k_bawah) / 2

# --- aturan 3 dulu, karena aturan 2 butuh tahu siapa yang lolos lantai ----
arg = sys.argv
TITIK = float(arg[arg.index('--titik-kerja') + 1]) if '--titik-kerja' in arg else \
    st.quantiles(sorted(v['density'] for v in H.values()), n=4, method='exclusive')[0]

# --- aturan 2: derau, di tengah celah pada gini ---------------------------
lolos_lantai = [k for k in D if D[k]['density'] >= KELAYAKAN]
d_atas = max(D[k]['gini'] for k in lolos_lantai)
d_bawah = min(v['gini'] for v in nyata)
DERAU = (d_atas + d_bawah) / 2


def vonis(v):
    return {'kelayakan': v['density'] >= KELAYAKAN,
            'derau': v['gini'] >= DERAU,
            'kegenerikan': v['density'] >= TITIK}


tolakD = sum(1 for k in D if not (vonis(D[k])['kelayakan'] and vonis(D[k])['derau']))
gate = {
    'gerbang': 'G6 — kepadatan detail', 'versi': 3,
    '_bentuk': 'TIGA ATURAN DENGAN STATUS BERBEDA. Dua ditaruh di celah kosong terukur dan '
               'stabil menurut konstruksi. Yang ketiga TIDAK punya celah dan tidak berpura-pura '
               'punya — ia titik kerja yang nilainya keputusan biaya, bukan keluaran statistik.',
    'menggantikan': {'versi': 2, 'lantai': 0.0759, 'penjaga': 'persistence >= min(H) = 0,1484',
                     'sebabnya': 'penjaga v2 meloloskan 4 dari 9 kasus degenerat, termasuk derau '
                                 'seragam murni (persistence 0,9771) — salah saluran, bukan salah '
                                 'ambang (F209). Lantai v2 dipatok ke kuantil ekor, dan CI-nya '
                                 'MELEBAR ketika korpus diperbesar 13->17 (F211).'},
    'kelayakan': {'aturan': 'density >= tengah celah(degenerat-kosong, halaman-nyata-terendah)',
                  'nilai': round(KELAYAKAN, 5), 'celah': [round(k_atas, 5), round(k_bawah, 4)],
                  'menggagalkan': True,
                  'menolakDiKorpus': {'H': sum(1 for v in H.values() if v['density'] < KELAYAKAN),
                                      'T': sum(1 for v in T.values() if v['density'] < KELAYAKAN)}},
    'penjagaDerau': {'aturan': 'gini >= tengah celah(degenerat-lolos-kelayakan, halaman-nyata-terendah)',
                     'nilai': round(DERAU, 4), 'celah': [round(d_atas, 4), round(d_bawah, 4)],
                     'menggagalkan': True,
                     'menolakDiKorpus': {'H': sum(1 for v in H.values() if v['gini'] < DERAU),
                                         'T': sum(1 for v in T.values() if v['gini'] < DERAU)}},
    'titikKerjaKegenerikan': {
        'aturan': 'density >= titik kerja — DIBERIKAN DARI LUAR, bukan dihitung',
        'nilai': round(TITIK, 4),
        'sumberNilaiIni': 'Q1(H), dipakai sebagai bawaan HANYA untuk kesinambungan dengan v2',
        'menggagalkan': True,
        'peringatan': 'Kedua kutub bertindih 44% rentang. Tidak ada ambang yang memisahkan mereka. '
                      'Memilih nilai yang memaksimalkan pemisahan pada kurva berarti menyetel '
                      'ambang ke data uji. Pilih menurut biaya relatif menolak-halaman-ahli '
                      'lawan meloloskan-halaman-generik.',
        'biayaNilaiIni': {'HTertolak': sum(1 for v in H.values() if v['density'] < TITIK),
                          'nH': len(H),
                          'TTertolak': sum(1 for v in T.values() if v['density'] < TITIK),
                          'nT': len(T)},
        'kurva': 'TASTE-01/operating-point.json'},
    'ujiDegenerat': {'kasus': len(D), 'ditolakV3': tolakD, 'ditolakV2': 5,
                     'catatan': 'aturan kelayakan + penjaga derau saja, tanpa titik kerja'},
    'korpus': {'H': sorted(H), 'nH': len(H), 'T': sorted(T), 'nT': len(T),
               'sumber': 'TASTE-01/measure/density-v3.json'},
}

out = os.path.join(DIR, 'gate-g6-v3.json')
json.dump(gate, open(out, 'w'), indent=1, ensure_ascii=False)

print(f"\nG6 v3 — tiga aturan, tiga status\n")
print(f"  1 KELAYAKAN   density >= {KELAYAKAN:.5f}   celah [{k_atas:.5f} .. {k_bawah:.4f}]   menggagalkan")
print(f"  2 DERAU       gini    >= {DERAU:.4f}    celah [{d_atas:.4f} .. {d_bawah:.4f}]    menggagalkan")
print(f"  3 KEGENERIKAN density >= {TITIK:.4f}    TIDAK ADA CELAH — titik kerja, diberikan dari luar")
print(f"\n  biaya titik kerja {TITIK:.4f}: menolak "
      f"{gate['titikKerjaKegenerikan']['biayaNilaiIni']['HTertolak']}/{len(H)} situs produksi nyata "
      f"dan {gate['titikKerjaKegenerikan']['biayaNilaiIni']['TTertolak']}/{len(T)} templat")
print(f"\n  uji degenerat: aturan 1+2 menolak {tolakD}/{len(D)} kecurangan (v2: 5/{len(D)})")
print(f"\nditulis: {out}\n")
