#!/usr/bin/env python3
"""Samakan ukuran bita keenam artefak supaya ukuran berkas tidak membocorkan
pasangan mana yang diulang di board buta.

Penambal adalah komentar HTML berisi spasi, ditaruh setelah </html>; ia tidak
dirender, tidak mengubah DOM, dan tidak mengubah kepadatan. Setiap berkas WAJIB
divet ulang sesudah skrip ini jalan (ATURAN-HARNESS §1).

Pemakaian: python3 samakan-ukuran.py
"""
import glob
import os

TARGET = 12000
berkas = sorted(glob.glob('runs/*/index.html'))
for p in berkas:
    isi = open(p, 'rb').read()
    isi = isi.split(b'\n<!-- penyama ukuran')[0]
    if not isi.endswith(b'\n'):
        isi += b'\n'
    sisa = TARGET - len(isi) - len(b'<!-- penyama ukuran  -->\n')
    if sisa < 0:
        raise SystemExit(f'TARGET terlalu kecil untuk {p}')
    open(p, 'wb').write(isi + b'<!-- penyama ukuran ' + b' ' * sisa + b' -->\n')
print('disamakan:', len(berkas), 'berkas ->', TARGET, 'bita')
