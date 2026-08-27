#!/usr/bin/env python3
"""Kontrak isi protocol.md §4 — diperiksa mesin, bukan diingat.

Lengan yang gagal DIBANGUN ULANG, bukan diloloskan. Skrip ini juga memeriksa
kesetiaan gambar: setiap koordinat pita sempadan pada SVG tiap lengan wajib sama
dengan yang `gambar_penampang.geometri()` hitung dari angka pasal (F229/F230).
"""
import json
import re
import sys
import gambar_penampang as GP

WAJIB = [
    ('keputusan pembaca', r'sebelum rencana bangunan digambar'),
    ('Pasal 9 · 10 m', r'10 m'), ('Pasal 9 · 15 m', r'15 m'), ('Pasal 9 · 30 m', r'30 m'),
    ('syarat ≤ 3 m', r'kedalaman ≤ 3 m'),
    ('syarat > 3 s.d. 20 m', r'> 3 m s\.d\. 20 m'),
    ('syarat > 20 m', r'kedalaman > 20 m'),
    ('diukur dari tepi palung', r'tepi palung'),
    ('Pasal 11 · 3 m', r'3 m dari tepi luar kaki tanggul|3 m<'),
    ('Pasal 12 · 5 m', r'5 m'),
    ('kaki tanggul', r'kaki tanggul'),
    ('Pasal 10 · 100 m', r'100 m'), ('Pasal 10 · 50 m', r'50 m'),
    ('DAS 500 km²', r'500 km²'),
    ('Pasal 13 · pasang rata-rata', r'pasang rata-rata'),
    ('friksi palung bukan air', r'bukan dari air yang Anda lihat'),
    ('“paling sedikit”', r'paling sedikit'),
    ('ditetapkan pemerintah', r'ditetapkan oleh Menteri'),
    ('Pasal 22 ayat (2)', r'Pasal 22 ayat \(2\)'),
    ('larangan tanggul', r'selain rumput'),
    ('label entitas fiktif', r'ENTITAS FIKTIF|entitas\s+fiktif'),
    ('label demonstrasi', r'demonstrasi'),
    ('sumber PP 38/2011', r'PP No\. 38 Tahun 2011|PP 38/2011'),
]
PARAM = {'K': dict(W=760, H=400, skala=4.4, y_frac=0.66, dalam_frac=0.22),
         'P': dict(W=520, H=250, skala=3.0, y_frac=0.62, dalam_frac=0.24),
         'E': dict(W=1440, H=800, skala=9, y_frac=0.40, dalam_frac=0.30)}

hasil, gagal = {}, False
for arm, par in PARAM.items():
    t = open(f'runs/{arm}/index.html', encoding='utf-8').read()
    kurang = [n for n, pat in WAJIB if not re.search(pat, t, re.IGNORECASE)]
    g = GP.geometri(par['W'], par['H'], par['skala'], par['y_frac'], par['dalam_frac'])
    beda = []
    for k in g['kelas']:
        for x in (k['x_kiri'], g['tepi_kanan']):
            if f'x="{x:.1f}" y="{g["y_tanah"]:.1f}"' not in t:
                beda.append(f'{k["m"]} m @ x={x:.1f}')
    hasil[arm] = {'isi_kurang': kurang, 'koordinat_tak_cocok': beda,
                  'lolos': not kurang and not beda}
    gagal |= not hasil[arm]['lolos']
    print(f'{arm}: isi {len(WAJIB) - len(kurang)}/{len(WAJIB)} · '
          f'koordinat {"cocok" if not beda else "TAK COCOK " + str(beda)} · '
          f'{"LOLOS" if hasil[arm]["lolos"] else "GAGAL " + str(kurang)}')

json.dump({'_apa': 'Kontrak isi §4 + kesetiaan koordinat gambar', 'butir_wajib': len(WAJIB),
           'hasil': hasil}, open('cek-isi.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
sys.exit(1 if gagal else 0)
