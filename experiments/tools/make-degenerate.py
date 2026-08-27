#!/usr/bin/env python3
"""Bangkitkan kasus DEGENERAT untuk mengkalibrasi penjaga anti-curang.

Kenapa
------
Penjaga G6 berbunyi `persistence >= min(korpus H)`. Bentuk itu rapuh: ia dipatok
ke statistik paling ekstrem dari korpus, sehingga SATU situs menentukan vonis
semua situs lain, dengan bootstrap CI [0,1484 · 0,5430] (F208).

Tapi tugas penjaga itu klaim MEKANISME, bukan klaim distribusi: ia menolak
kepadatan yang tidak selamat dari kabur — detail palsu, bukan struktur. Klaim
mekanisme dikalibrasi ke kasus yang mekanismenya diketahui, bukan ke kuantil
korpus.

Berkas ini membangkitkan kasus-kasus itu supaya penjaganya bisa dipatok ke
sesuatu yang artinya tetap meski korpusnya berganti.

Semuanya 1440x900, deterministik (seed tetap), supaya bisa dibangkitkan ulang
persis.
"""
import os
import sys

import numpy as np
from PIL import Image

W, H = 1440, 900
SEED = 20260807


def simpan(nama, arr, out):
    Image.fromarray(arr.astype(np.uint8), 'RGB').save(os.path.join(out, nama + '.png'))
    return nama


def bangkit(out):
    os.makedirs(out, exist_ok=True)
    rng = np.random.default_rng(SEED)
    dibuat = []

    # 1. derau seragam penuh — kepadatan setinggi mungkin, struktur NOL.
    #    Ini kecurangan paling murni: setiap sel punya gradien, tak satu pun
    #    selamat dari kabur.
    dibuat.append(simpan('derau-seragam', rng.integers(0, 256, (H, W, 3)), out))

    # 2. derau garam-merica pada latar kertas — bentuk kecurangan yang lebih
    #    halus: bidang bersih ditaburi titik.
    a = np.full((H, W, 3), 244.0)
    m = rng.random((H, W)) < 0.06
    a[m] = 20
    dibuat.append(simpan('garam-merica', a, out))

    # 3. papan catur 1 piksel — tekstur terhalus yang mungkin. Kepadatan penuh,
    #    dan seluruhnya lenyap pada kabur pertama.
    yy, xx = np.mgrid[0:H, 0:W]
    a = np.where(((yy + xx) % 2)[:, :, None], 235, 25) * np.ones((1, 1, 3))
    dibuat.append(simpan('catur-1px', a, out))

    # 4. papan catur 40 piksel — STRUKTUR kasar. Pembanding di arah sebaliknya:
    #    ia harus punya persistence TINGGI, karena memang selamat dari kabur.
    a = np.where((((yy // 40) + (xx // 40)) % 2)[:, :, None], 235, 25) * np.ones((1, 1, 3))
    dibuat.append(simpan('catur-40px', a, out))

    # 5. bidang kosong — batas bawah kepadatan.
    dibuat.append(simpan('kosong', np.full((H, W, 3), 244.0), out))

    # 6. gradien halus — tak ada tepi sama sekali, tapi bukan bidang rata.
    g = np.linspace(210, 250, W)[None, :, None] * np.ones((H, 1, 3))
    dibuat.append(simpan('gradien-halus', g, out))

    # 7-9. tekstur SAMAR — kecurangan yang justru dirancang ditangkap
    #      `persistence`: cukup terlihat pada ambang gradien rendah, lenyap pada
    #      ambang tinggi. Amplitudonya disapu supaya celahnya bisa dilihat.
    for amp in (3, 6, 10):
        a = np.full((H, W, 3), 240.0) + rng.normal(0, amp, (H, W, 1))
        dibuat.append(simpan(f'derau-samar-{amp}', np.clip(a, 0, 255) * np.ones((1, 1, 3)), out))

    return dibuat



if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'degenerate'
    d = bangkit(out)
    print(f'{len(d)} kasus degenerat ditulis ke {out}/ (seed {SEED}):')
    for n in d:
        print('  ', n)
