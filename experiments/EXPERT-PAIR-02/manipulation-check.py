#!/usr/bin/env python3
"""Kuitansi manipulasi EXPERT-PAIR-02.

Menguji bahwa tiap lengan benar-benar mengubah sumbunya sendiri dan TIDAK
mengubah sumbu lengan lain, sesuai `protocol.md` §2:

  H (hierarki+readability) : copy dan aset TETAP  -> teks identik, bentuk identik
  M (material+copy)        : komposisi dasar TETAP -> rangka bagian identik,
                                                     teks WAJIB berbeda

Cek arah-negatif ikut dilaporkan: bila teks M ternyata identik dengan control,
treatment R6 tidak mendarat dan itu harus terlihat, bukan tersembunyi.

Alat ini tidak menyentuh gerbang, ambang, atau instrumen mana pun, dan tidak
punya ambang yang bisa dilonggarkan.

Pemakaian: python3 manipulation-check.py > manipulation-receipt.json
"""
import hashlib
import json
import re
import sys
import unicodedata

BRIEF = ['B1', 'B2', 'B3']
DIR = 'runs/{}-{}/index.html'


def baca(p):
    return open(p, encoding='utf-8').read()


def teks(html):
    html = re.sub(r'<!--.*?-->', ' ', html, flags=re.S)
    html = re.sub(r'<(style|script)\b.*?</\1>', ' ', html, flags=re.S | re.I)
    t = re.sub(r'<[^>]+>', ' ', html)
    t = (t.replace('&lt;', '<').replace('&gt;', '>')
          .replace('&amp;', '&').replace('&nbsp;', ' '))
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFC', t)).strip()


def bentuk(html):
    """Geometri data gambar: titik polyline, kotak, lingkaran. Bukan ukuran teks."""
    svg = ''.join(re.findall(r'<svg.*?</svg>', html, re.S))
    return {
        'polyline': re.findall(r'points="([^"]+)"', svg),
        'rect': re.findall(r'<rect x="([\d.]+)"\s+y="([\d.]+)" '
                           r'width="([\d.]+)" height="([\d.]+)"', svg),
        'circle': re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"', svg),
        'swatch': re.findall(r'background:(#[0-9A-Fa-f]{6})', html),
    }


def rangka(html):
    """Urutan bagian struktural halaman — 'komposisi dasar'."""
    body = html[html.find('<body'):]
    body = re.sub(r'<(style|script)\b.*?</\1>', ' ', body, flags=re.S | re.I)
    urut = re.findall(r'<(?:div|section|footer|nav|table)[^>]*class="([a-z-]+)"', body)
    inti = ['nav-in', 'hero', 'sheet', 'sheet-head', 'sheet-foot',
            'legend', 'band', 'friction', 'act', 'wrap']
    return [c for c in urut if c in inti]


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def main():
    hasil = {'_apa': 'kuitansi manipulasi EXPERT-PAIR-02',
             '_protokol_sha256': sha('protocol.md'),
             '_brief_sha256': sha('briefs.md'),
             'per_brief': {}}
    lulus = True

    for b in BRIEF:
        k, h, m = (baca(DIR.format(b, v)) for v in 'KHM')
        cek = {
            'H_teks_identik_dengan_K': teks(k) == teks(h),
            'H_bentuk_identik_dengan_K': bentuk(k) == bentuk(h),
            'M_teks_berbeda_dari_K': teks(k) != teks(m),
            'M_rangka_identik_dengan_K': rangka(k) == rangka(m),
            'sha256': {v: sha(DIR.format(b, v)) for v in 'KHM'},
        }
        # arah-negatif: kalau H mengubah teks atau M tidak mengubah teks, gagal
        cek['lulus'] = (cek['H_teks_identik_dengan_K']
                        and cek['H_bentuk_identik_dengan_K']
                        and cek['M_teks_berbeda_dari_K']
                        and cek['M_rangka_identik_dengan_K'])
        lulus = lulus and cek['lulus']
        hasil['per_brief'][b] = cek

    hasil['lulus_semua'] = lulus
    hasil['_catatan'] = (
        'Lulus di sini hanya berarti manipulasi mendarat sesuai praregistrasi. '
        'Ia tidak menyatakan apa pun tentang mutu; itu urusan vonis manusia.')
    json.dump(hasil, sys.stdout, indent=1, ensure_ascii=False)
    print()
    return 0 if lulus else 1


if __name__ == '__main__':
    sys.exit(main())
