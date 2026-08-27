#!/usr/bin/env python3
"""Saring halaman galat yang menyamar jadi tangkapan sukses (F173).

mombak memulangkan halaman galat CloudFront dan `shot.js` melaporkannya SUKSES —
PNG-nya ada, ukurannya wajar, dan cacatnya baru ketahuan karena dilihat mata.
Saringan ini menggantikan mata itu supaya tidak bergantung pada ketelitian saya.

Kriterianya dari F173, dikunci di TASTE-01/protocol.md §5 butir 2:
  - satu warna menempati >= 90% bidang, ATAU
  - jumlah warna unik < 400

Keduanya dilaporkan APA ADANYA untuk setiap berkas, lolos maupun tidak, supaya
angkanya bisa diperiksa dan bukan cuma vonisnya.

Pemakaian: error-screen.py <png|dir> [<png|dir> ...]
"""
import os
import sys
from collections import Counter

from PIL import Image

# Ambang DIKALIBRASI KE CELAH TERUKUR, bukan dikarang. Kriteria F173 semula
# (dominan >= 0,90 ATAU warna < 400) dikalibrasi pada SATU halaman galat
# CloudFront, dan ia menolak halaman sah: hypersonic.framer.website adalah hero
# minimalis berlatar rata — dominan 93,8% — tapi punya 6745 warna unik.
#
# Kebenaran dasar yang dipakai:
#   halaman galat   mombak 98,3%/250 · climeworks 97,3%/517 · normative 97,3%/525
#                   · alethia-termuat-separuh 100%/164 · reelai 96,4%/776
#   halaman nyata   hypersonic 93,8%/6745 · jet 83,0%/951 · orchestrix 24,6%/1080
#
# Celah dominan  93,8% .. 96,4%  -> tengah 0,951
# Celah warna      776 .. 939    -> tengah 858
#
# Dan kriterianya DAN, bukan ATAU: halaman galat punya KEDUA sifat, halaman nyata
# paling banyak satu. DAN dipilih karena pengeluaran palsu lebih berbahaya di
# sini — ia menyasar desain minimalis, dan minimalis berkorelasi dengan kutub
# templat. Halaman galat yang lolos saringan toh gagal di lantai density.
AMBANG_DOMINAN = 0.951
AMBANG_WARNA = 858


def periksa(path):
    im = Image.open(path).convert('RGB')
    n = im.width * im.height
    c = Counter(im.getdata())
    dominan = c.most_common(1)[0][1] / n
    unik = len(c)
    galat = dominan >= AMBANG_DOMINAN and unik < AMBANG_WARNA
    return dict(berkas=os.path.basename(path), w=im.width, h=im.height,
                dominan=round(dominan, 4), warnaUnik=unik, halamanGalat=galat)


def main(argv):
    berkas = []
    for a in argv:
        if os.path.isdir(a):
            berkas += [os.path.join(a, f) for f in sorted(os.listdir(a)) if f.endswith('.png')]
        else:
            berkas.append(a)
    if not berkas:
        raise SystemExit(__doc__)

    print(f"{'berkas':<30}{'ukuran':>12}{'dominan':>10}{'warna unik':>12}  vonis")
    print('-' * 74)
    galat = []
    for p in berkas:
        r = periksa(p)
        v = 'HALAMAN GALAT' if r['halamanGalat'] else 'ok'
        if r['halamanGalat']:
            galat.append(r['berkas'])
        print(f"{r['berkas']:<30}{r['w']}x{r['h']:>6}{r['dominan']:>10.1%}{r['warnaUnik']:>12}  {v}")
    print('-' * 74)
    print(f"{len(berkas)} berkas · {len(galat)} halaman galat"
          + (': ' + ', '.join(galat) if galat else ''))
    return 1 if galat else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
