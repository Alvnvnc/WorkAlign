#!/usr/bin/env python3
"""Periksa apakah dua halaman memuat teks tampak yang identik.

Dipakai untuk menegakkan syarat lengan H pada `protocol.md` §2: lengan
hierarki+readability menahan copy dan aset tetap, jadi satu-satunya yang boleh
berubah adalah hierarki, ukuran, ruang, dan urutan baca — bukan kata-katanya.

Alat ini TIDAK menyentuh gerbang, ambang, atau instrumen mana pun. Ia hanya
membandingkan dua berkas dan tidak punya ambang yang bisa dilonggarkan.

Keluar 0 bila identik, 1 bila berbeda.

Pemakaian: python3 text-identity.py <a.html> <b.html>
"""
import re
import sys
import unicodedata


def teks_tampak(html: str) -> str:
    html = re.sub(r'<!--.*?-->', ' ', html, flags=re.S)
    html = re.sub(r'<(style|script)\b.*?</\1>', ' ', html, flags=re.S | re.I)
    html = re.sub(r'<[^>]+>', '\x00', html)          # tag jadi pemisah
    teks = html.replace('\x00', ' ')
    teks = (teks.replace('&lt;', '<').replace('&gt;', '>')
                .replace('&amp;', '&').replace('&nbsp;', ' '))
    teks = unicodedata.normalize('NFC', teks)
    return re.sub(r'\s+', ' ', teks).strip()


def potongan(html: str) -> list:
    return sorted(p for p in teks_tampak(html).split(' ') if p)


def label_aria(html: str) -> list:
    return sorted(re.sub(r'\s+', ' ', m).strip()
                  for m in re.findall(r'aria-label="([^"]*)"', html))


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__.strip().splitlines()[-1])
        return 64
    a, b = (open(p, encoding='utf-8').read() for p in sys.argv[1:3])
    ta, tb = teks_tampak(a), teks_tampak(b)

    urut = ta == tb
    multiset = potongan(a) == potongan(b)
    aria = label_aria(a) == label_aria(b)

    print(f'  teks berurut identik : {"ya" if urut else "TIDAK"}')
    print(f'  multiset kata identik: {"ya" if multiset else "TIDAK"}')
    print(f'  aria-label identik   : {"ya" if aria else "TIDAK"}')

    if not multiset:
        ka, kb = potongan(a), potongan(b)
        hanya_a = [w for w in ka if w not in kb]
        hanya_b = [w for w in kb if w not in ka]
        print(f'  hanya di {sys.argv[1]}: {hanya_a[:24]}')
        print(f'  hanya di {sys.argv[2]}: {hanya_b[:24]}')
    elif not urut:
        print('  catatan: kata sama, urutan berbeda (relokasi antar-scene)')

    return 0 if (multiset and aria) else 1


if __name__ == '__main__':
    sys.exit(main())
