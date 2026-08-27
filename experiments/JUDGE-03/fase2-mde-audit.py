#!/usr/bin/env python3
"""Audit pasca-data: MDE yang diwajibkan protocol-fase2 tetapi tak ditulis skrip terkunci.

Tidak mengganti atau mengimpor fase2-kontras.py. Membaca sumber mentah yang sama,
menghitung SE/df Welch tanpa pembulatan, dan menulis dua konvensi MDE secara
terpisah agar tidak memilih yang menguntungkan setelah melihat hasil.
"""
import json
import math
import statistics as st
from pathlib import Path

HERE = Path(__file__).resolve().parent
VONIS = HERE.parent / 'JUDGE-02' / 'vonis.txt'


def t975(df):
    tab = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447,
           7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228, 12: 2.179, 14: 2.145,
           16: 2.120, 18: 2.101, 20: 2.086, 25: 2.060, 30: 2.042}
    if df in tab:
        return tab[df]
    keys = sorted(tab)
    if df > keys[-1]:
        z = 1.959964
        return z + (z**3 + z) / (4 * df)
    lo = max(k for k in keys if k < df)
    hi = min(k for k in keys if k > df)
    weight = (df - lo) / (hi - lo)
    return tab[lo] * (1 - weight) + tab[hi] * weight


judges = {
    name: json.loads((HERE / f'fase2-hakim-{name}.json').read_text())
    for name in 'ABC'
}
scores = {
    code: st.mean(judges[name][code]['keyakinan'] for name in 'ABC')
    for code in judges['A']
}
verdicts = dict(
    line.strip().split('=', 1)
    for line in VONIS.read_text().splitlines()
    if '=' in line
)
kirim = [scores[code] for code, verdict in verdicts.items() if verdict == 'KIRIM']
buang = [scores[code] for code, verdict in verdicts.items() if verdict == 'BUANG']
var_k, var_b = st.variance(kirim), st.variance(buang)
se = math.sqrt(var_k / len(kirim) + var_b / len(buang))
df = (var_k / len(kirim) + var_b / len(buang)) ** 2 / (
    (var_k / len(kirim)) ** 2 / (len(kirim) - 1)
    + (var_b / len(buang)) ** 2 / (len(buang) - 1)
)

out = {
    '_status': 'AUDIT PASCA-DATA; menutup kewajiban MDE, bukan analisis terkunci',
    'source': 'fase2-hakim-{A,B,C}.json + JUDGE-02/vonis.txt',
    'nKirim': len(kirim),
    'nBuang': len(buang),
    'seExact': se,
    'dfExact': df,
    'mdeInterpolatedDf': t975(df) * se,
    'mdeConservativeJudge02Convention': t975(round(df)) * se,
    'note': 'Konvensi kedua meniru analyze-laci.py: t975(round(df))*SE.'
}
(HERE / 'fase2-mde-audit.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
print(json.dumps(out, indent=1, ensure_ascii=False))
