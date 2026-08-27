#!/usr/bin/env python3
"""VET-CHECK — pemeriksa kuitansi, murah, untuk hook.

vet.js mahal (dua tangkapan browser, ±60 detik). Hook yang menjalankannya pada
setiap penulisan berkas akan melumpuhkan loop. Maka pemaksaannya dipecah dua:

  vet.js       mahal, dijalankan agent secara sadar sebagai langkah loop
  vet-check.py murah (<10 ms), dijalankan HOOK: apakah ada vonis yang SEGAR
               (sha256 artefak == sha256 di vonis) dan LOLOS?

Artefak yang diedit setelah vet terakhir -> hash tak cocok -> ditolak. Tidak
ada cara lolos selain menjalankan vet lagi pada versi final. Itu ikatannya.

Pemakaian: vet-check.py <artefak.html> [<vet-verdict.json>]
  (bawaan: <dir-artefak>/vet/vet-verdict.json)
Kode keluar: 0 sah+lolos · 1 tidak
"""
import hashlib
import json
import os
import sys


def main(art, vonis_path=None):
    if vonis_path is None:
        vonis_path = os.path.join(os.path.dirname(os.path.abspath(art)), 'vet', 'vet-verdict.json')
    if not os.path.exists(vonis_path):
        print(f'vet-check: BELUM ADA VONIS ({vonis_path}) — jalankan: '
              f'node experiments/tools/vet.js {art} {os.path.dirname(vonis_path)}')
        return 1
    v = json.load(open(vonis_path))
    h = hashlib.sha256(open(art, 'rb').read()).hexdigest()
    if v.get('sha256Masukan') != h:
        print('vet-check: VONIS BASI — artefak berubah setelah vet terakhir. Jalankan vet lagi.')
        return 1
    if not v.get('lolos'):
        gagal = [n for n, a in v.get('aturan', {}).items() if not a.get('lolos')]
        print(f'vet-check: vonis segar tapi GAGAL (kode {v.get("kodeKeluar")}; aturan: {gagal or v.get("tangkapan", {}).get("galat")})')
        return 1
    print('vet-check: sah — vonis segar dan lolos. (lolos != bagus; statusTaste di vonis.)')
    return 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('Pemakaian: vet-check.py <artefak.html> [<vet-verdict.json>]')
    sys.exit(main(*sys.argv[1:3]))
