#!/usr/bin/env python3
"""JUDGE-07 — gabungkan dua kartu 1440x900 jadi satu PNG 2880x900 untuk hakim.

Penyimpangan yang protocol.md §10 sudah nyatakan: `hermes chat` menerima SATU
gambar per kueri. Tiap kartu tetap dirender 1:1 pada 1440x900; yang berubah
pengantarannya. Tanpa pembatas, tanpa label, tanpa penskalaan — penambahan apa
pun di atas piksel kartu adalah perubahan instrumen.

KIRI = kode A, KANAN = kode B. Urutan/sisi/kode TIDAK diubah dari board manusia
(JUDGE-05 §5).
"""
import json, os, sys, hashlib
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__))
KP = os.path.join(D, 'kartu-png')
OUT = os.path.join(D, 'pasangan-png')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def bikin(ids, nama):
    os.makedirs(OUT, exist_ok=True)
    entri = []
    for i in ids:
        fa, fb = os.path.join(KP, f'{i}-A.png'), os.path.join(KP, f'{i}-B.png')
        if not (os.path.exists(fa) and os.path.exists(fb)):
            print(f'LEWAT (kartu belum ada): {i}', file=sys.stderr); continue
        a, b = Image.open(fa), Image.open(fb)
        if a.size != (1440, 900) or b.size != (1440, 900):
            raise SystemExit(f'UKURAN SALAH {i}: {a.size} {b.size} — harus 1440x900')
        c = Image.new('RGB', (2880, 900))
        c.paste(a, (0, 0)); c.paste(b, (1440, 0))
        p = os.path.join(OUT, f'{i}.png'); c.save(p)
        entri.append({'id': i, 'png': f'pasangan-png/{i}.png', 'sha256': sha(p),
                      'sha256_A': sha(fa), 'sha256_B': sha(fb)})
    m = {'_apa': f'manifes pasangan JUDGE-07 ({nama}) — TANPA pemetaan ke lengan/jawaban',
         '_ukuran': '2880x900 (dua kartu 1440x900 berdampingan, KIRI=A KANAN=B)',
         '_protocol_sha256': sha(os.path.join(D, 'protocol.md')),
         '_analyzer_sha256_sebelum_vonis': sha(os.path.join(D, 'analisis.py')),
         'jumlah': len(entri), 'pasangan': entri}
    f = os.path.join(D, f'pasangan-{nama}.json')
    json.dump(m, open(f, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'{nama}: {len(entri)} pasangan -> {os.path.basename(f)}')

if __name__ == '__main__':
    man = json.load(open(os.path.join(D, '../JUDGE-06/manifes.json'), encoding='utf-8'))
    bikin([b['id'] for b in man['banding']], 'retro')
    bikin([f'KS1-{n}' for n in range(1, 13)], 'konsep01-s1')
