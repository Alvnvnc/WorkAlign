#!/usr/bin/env python3
"""Undian prompt kontrol lengan P — protocol.md §3a, dijalankan sekali.

indeks = int(sha256("KONSEP-01|P|" + sha256(protocol.md)), 16) mod 11
atas 11 prompt tersisa sesudah pengecualian teknis id 8 (butuh aset pihak ketiga),
urut menaik menurut id. Seluruh daftar kandidat ikut ditulis supaya undian yang
meleset tidak dapat disembunyikan.
"""
import hashlib
import json

sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
prompts = sorted(json.load(open('sumber/prompts.json', encoding='utf-8')), key=lambda x: x['id'])
DIKECUALIKAN = {8}
kandidat = [p for p in prompts if p['id'] not in DIKECUALIKAN]
benih = hashlib.sha256(('KONSEP-01|P|' + sha('protocol.md')).encode()).hexdigest()
i = int(benih, 16) % len(kandidat)
pilih = kandidat[i]

json.dump({
    '_apa': 'Undian prompt kontrol lengan P (protocol.md §3a)',
    '_sumber': 'github.com/mubbashirdevsite/3d-hero-prompts · data/prompts.json',
    '_sumber_sha256': sha('sumber/prompts.json'),
    '_tanggal_unduh': '2026-08-21',
    '_protocol_sha256': sha('protocol.md'),
    '_benih_rumus': 'sha256("KONSEP-01|P|" + sha256(protocol.md))',
    '_benih': benih,
    'dikecualikan': [{'id': p['id'], 'title': p['title'],
                      'alasan': 'butuh aset/layanan pihak ketiga yang di-host di luar'}
                     for p in prompts if p['id'] in DIKECUALIKAN],
    'kandidat': [{'id': p['id'], 'title': p['title'], 'tagLabel': p['tagLabel']} for p in kandidat],
    'indeks_terpilih': i,
    'terpilih': pilih,
}, open('sumber/undian-prompt.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('benih   :', benih[:24], '…')
print('kandidat:', len(kandidat), '| indeks', i)
print('TERPILIH:', pilih['id'], '·', pilih['title'], '·', pilih['tagLabel'])
print()
print('--- badan prompt, apa adanya ---')
print(pilih['prompt'])
