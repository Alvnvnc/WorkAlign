#!/usr/bin/env python3
"""PEMISAHAN PER SALURAN: seberapa baik tiap saluran memisahkan dua populasi —
AUC Mann-Whitney dengan CI bootstrap, tanpa ambang, tanpa skor gabungan.

Kenapa ada
----------
Aturan-3 gerbang (kegenerikan) tidak punya celah pada density: tumpang tindih
44%, dan F214 menyimpulkan itu keputusan biaya. Tapi kesimpulan itu baru diuji
pada SATU saluran. Pertanyaan yang belum pernah ditanya lurus: adakah saluran
piksel lain yang memisahkan H dari T lebih baik daripada density?

AUC = P(sampel H acak > sampel T acak). 0,5 = buta; 1,0 atau 0,0 = pemisahan
sempurna. Dilaporkan per saluran, TIDAK digabungkan (F43). Arah tidak dipaksa:
|AUC−0,5| yang dibandingkan.

Ini analisis data yang SUDAH ADA (tanpa tangkapan baru), maka statusnya
eksploratif: saluran terbaik yang ditemukan di sini adalah KANDIDAT yang wajib
direplikasi pada korpus baru sebelum jadi aturan (§5a butir 6).

Pemakaian: channel-separation.py <density.json> <awalanA> <awalanB>
Contoh:    channel-separation.py TASTE-01/measure/density-v3.json H- T-
"""
import json
import random
import sys

random.seed(20260809)
B = 4000


def auc(a, b):
    """P(a > b) dengan koreksi seri 0,5 — Mann-Whitney U dinormalkan."""
    n = 0.0
    for x in a:
        for y in b:
            n += 1.0 if x > y else 0.5 if x == y else 0.0
    return n / (len(a) * len(b))


def main(path, pa, pb):
    P = json.load(open(path))['perSample']
    A = {k: v for k, v in P.items() if k.startswith(pa) and '#' not in k}
    Bp = {k: v for k, v in P.items() if k.startswith(pb) and '#' not in k}
    ch = sorted(k for k, v in next(iter(A.values())).items()
                if isinstance(v, (int, float)))
    print(f'\nPEMISAHAN {pa} (n={len(A)}) lawan {pb} (n={len(Bp)}) — AUC per saluran\n')
    print(f'{"saluran":<14}{"AUC":>7}{"CI95 bootstrap":>20}   |AUC-0,5|')
    print('-' * 60)
    hasil = {}
    urut = []
    for c in ch:
        a = [v[c] for v in A.values()]
        b = [v[c] for v in Bp.values()]
        t = auc(a, b)
        boot = []
        for _ in range(B):
            ra = [random.choice(a) for _ in a]
            rb = [random.choice(b) for _ in b]
            boot.append(auc(ra, rb))
        boot.sort()
        lo, hi = boot[int(0.025 * B)], boot[int(0.975 * B)]
        hasil[c] = {'auc': round(t, 4), 'ci95': [round(lo, 4), round(hi, 4)],
                    'jarak': round(abs(t - 0.5), 4),
                    'ciMemuatSetengah': lo <= 0.5 <= hi}
        urut.append((abs(t - 0.5), c, t, lo, hi))
    for j, c, t, lo, hi in sorted(urut, reverse=True):
        tanda = ' ' if lo <= 0.5 <= hi else '*'
        print(f'{c:<14}{t:>7.4f}{f"[{lo:.4f}, {hi:.4f}]":>20}   {j:.4f} {tanda}')
    print('-' * 60)
    print('* = CI mengecualikan 0,5. Eksploratif — kandidat, bukan temuan.\n')
    return {'_apa': f'AUC per saluran, {pa} lawan {pb}', '_sumber': path,
            '_status': 'EKSPLORATIF — analisis data lama; saluran terbaik wajib replikasi',
            'nA': len(A), 'nB': len(Bp), 'bootstrap': B, 'seed': 20260809,
            'saluran': hasil}


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    out = main(*sys.argv[1:4])
    with open('channel-separation.json', 'w') as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    print('ditulis: channel-separation.json\n')
