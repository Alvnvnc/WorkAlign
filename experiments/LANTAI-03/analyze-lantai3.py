#!/usr/bin/env python3
"""Dekode LANTAI-03 dan gabungkan dengan LANTAI-01 + LANTAI-02.

DITULIS SEBELUM VONIS MASUK (protocol.md §2 penguatan 1). Sha256 skrip ini
dicatat di board/board-receipt.json saat board dibuat; bila skrip ini berubah
sesudah vonis, kedua sha wajib dilaporkan (protocol.md §7).

Syarat hari berbeda (§1) DIPERIKSA, tidak diasumsikan dan tidak dibaca dari
bendera yang saya tulis sendiri di verdict.json: ia dihitung ulang dari stempel
peramban dan dari mtime verdict.json.

Pemakaian: python3 analyze-lantai3.py
"""
import hashlib
import json
import math
import os
import re
from collections import Counter

NAMA = {'I': 'identik', 'J': 'jauh', 'D': 'dekat'}
HARI1 = ('../LANTAI-01', '../LANTAI-02')      # keduanya 18 Agustus 2026


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


def tanggal_mtime(p):
    import datetime
    return datetime.datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d')


def muat(dirr):
    """Kembalikan (baris, verdict). Satu baris = satu penyajian."""
    kunci = json.load(open(f'{dirr}/board-key.json', encoding='utf-8'))['kunci']
    v = json.load(open(f'{dirr}/verdict.json', encoding='utf-8'))
    baris = []
    for n, kd in sorted(v['pilihan'].items(), key=lambda x: int(x[0])):
        a = kunci[f'{n}A']
        baris.append({'sesi': dirr.strip('./'), 'pasangan': a['pasangan'],
                      'penyajian': a['penyajian'], 'sisi': kd[-1],
                      'pilih': kunci[kd]['sumber'].split('/experiments/')[-1]})
    return baris, v


def tanggal_verdict(dirr, v):
    """Tanggal pengisian: stempel peramban bila ada, lalu bendera lama, lalu mtime."""
    stempel = v.get('_stempel_peramban') or ''
    m = re.match(r'(\d{4}-\d{2}-\d{2})', stempel)
    if m:
        return m.group(1), 'stempel peramban'
    for k in ('_tanggal_pengisian', '_tanggal'):
        if v.get(k):
            return v[k], f'field {k}'
    return tanggal_mtime(f'{dirr}/verdict.json'), 'mtime verdict.json'


def ringkas(baris, p):
    sub = [b for b in baris if b['pasangan'] == p]
    if not sub:
        return None
    sumber = Counter(b['pilih'] for b in sub)
    sisi = Counter(b['sisi'] for b in sub)
    modus, n = sumber.most_common(1)[0]
    return {'n': len(sub), 'sumber': dict(sumber), 'sisi': dict(sisi),
            'modus': modus, 'jumlah_modus': n, 'unanim': n == len(sub)}


def p_dua_sisi(k, n):
    """Peluang binomial dua-sisi: sisi terbanyak >= k dari n, koin adil."""
    ekor = sum(math.comb(n, i) for i in range(k, n + 1))
    return min(1.0, 2 * ekor / 2 ** n)


# ---------------------------------------------------------------- muat
s3, v3 = muat('.')
t3, asal3 = tanggal_verdict('.', v3)

hari1_baris, hari1_tanggal = [], []
for d in HARI1:
    b, v = muat(d)
    hari1_baris += b
    hari1_tanggal.append(tanggal_verdict(d, v)[0])

syarat_hari = all(t3 != t for t in hari1_tanggal)
jarak_hari = None
try:
    import datetime
    d3 = datetime.date.fromisoformat(t3)
    jarak_hari = min(abs((d3 - datetime.date.fromisoformat(t)).days) for t in hari1_tanggal)
except Exception:
    pass

hasil = {
    '_apa': 'Dekode LANTAI-03 + gabungan dengan LANTAI-01 dan LANTAI-02',
    '_verdict_sha256': sha('verdict.json'),
    '_protocol_sha256': sha('protocol.md'),
    '_analyzer_sha256_saat_jalan': sha(__file__),
    'tanggal': {'hari1': hari1_tanggal, 'LANTAI-03': t3, 'asal_tanggal_L03': asal3},
    'syarat_hari_berbeda_terpenuhi': syarat_hari,
    'jarak_hari_terkecil': jarak_hari,
    'per_pasangan': {},
}

# ------------------------------------------------- modus per pasangan
for p in ('I', 'J', 'D'):
    h1, sesi3 = ringkas(hari1_baris, p), ringkas(s3, p)
    entri = {'nama': NAMA[p], 'hari1_gabungan': h1, 'LANTAI-03': sesi3}
    if p != 'I':
        entri['modus_cocok_dengan_hari1'] = h1['modus'] == sesi3['modus']
        entri['per_sesi'] = {}
        for d in HARI1:
            b, _ = muat(d)
            r = ringkas(b, p)
            entri['per_sesi'][d.strip('./')] = {
                'modus': r['modus'], 'jumlah': f"{r['jumlah_modus']}/{r['n']}",
                'cocok_dengan_L03': r['modus'] == sesi3['modus']}
    hasil['per_pasangan'][p] = entri

# ------------------------------------- laju kecocokan per penyajian
tak_identik = [x for x in hari1_baris + s3 if x['pasangan'] != 'I']
modus_gab = {p: Counter(x['pilih'] for x in tak_identik if x['pasangan'] == p)
             .most_common(1)[0][0] for p in ('J', 'D')}
cocok = sum(1 for x in tak_identik if x['pilih'] == modus_gab[x['pasangan']])
hasil['laju_kecocokan_penyajian'] = {'cocok': cocok, 'dari': len(tak_identik),
                                     'modus_gabungan': modus_gab}

# --------------------------------------------- sisi pasangan identik
sisi_I = Counter(x['sisi'] for x in hari1_baris + s3 if x['pasangan'] == 'I')
maks = max(sisi_I.values())
n_I = sum(sisi_I.values())
hasil['sisi_identik_gabungan'] = {'sisi': dict(sisi_I), 'n': n_I, 'maks': maks,
                                  'p_dua_sisi_bila_koin_adil': round(p_dua_sisi(maks, n_I), 6)}

# ------------------------------ riwayat D termasuk EXPERT-PAIR-03 (deskriptif)
try:
    ep3 = json.load(open('../EXPERT-PAIR-03/decision.json', encoding='utf-8'))
    g = [c for c in ep3['per_perbandingan'] if c['brief'] == 'G']
    peta = {'K': 'EXPERT-PAIR-03/runs/G-K/index.html', 'E': 'EXPERT-PAIR-03/runs/G-E/index.html'}
    ep3_pilih = Counter(peta[c['authored']] for c in g)
    d_semua = Counter(x['pilih'] for x in hari1_baris + s3 if x['pasangan'] == 'D')
    d_semua.update(ep3_pilih)
    hasil['riwayat_D_termasuk_EXPERT_PAIR_03'] = {
        'EXPERT-PAIR-03': dict(ep3_pilih), 'total': dict(d_semua),
        '_catatan': 'DESKRIPTIF SAJA. Board EXPERT-PAIR-03 menanyakan DUA pertanyaan '
                    '(authored + kelayakan kirim dengan opsi "sama"); hanya pertanyaan '
                    'authored yang sebanding. Ia bukan bagian dari perbandingan §4.'}
except Exception as e:                              # noqa: BLE001
    hasil['riwayat_D_termasuk_EXPERT_PAIR_03'] = {'_gagal': str(e)}

# ------------------------------------------------------ sel tafsir §4
sel = []
if not syarat_hari:
    sel.append('SYARAT HARI GAGAL -> ini BUKAN pengukuran antar-hari (§1). Seluruh sel §4 '
               'yang berbicara "antar-hari" TIDAK berlaku.')
else:
    sel.append(f'syarat hari terpenuhi: hari1 {sorted(set(hari1_tanggal))} vs LANTAI-03 {t3} '
               f'(jarak {jarak_hari} hari; tanggal L03 dari {asal3}).')

cocok_J = hasil['per_pasangan']['J']['modus_cocok_dengan_hari1']
cocok_D = hasil['per_pasangan']['D']['modus_cocok_dengan_hari1']
if not cocok_J:
    sel.append('modus J BERBALIK -> ketidakstabilan antar-hari terbukti pada pasangan '
               'berjarak preferensi terbesar. Tugas dua-pilihan DILARANG dipakai sebagai '
               'pemilih sampai alat penggantinya dikarakterisasi. Pilot boleh dibangun '
               'TANPA vonis pemilih.')
elif not cocok_D:
    sel.append('modus D BERBALIK, J cocok -> pasangan berselisih kecil wajib dilaporkan '
               'SERI. Alat hanya boleh dipakai untuk pasangan berselisih besar, dan '
               '"besar" wajib didefinisikan sebelum run.')
else:
    sel.append('modus J dan D COCOK dengan hari-1 -> syarat pemakaian penilai: kesepakatan '
               'modus pada >=2 sesi berbeda hari, masing-masing >=3 penyajian (>=6 '
               'penyajian). Unanimitas TIDAK dituntut. F236/F253/F258 TETAP didemosi.')

for p in ('J', 'D'):
    q = hasil['per_pasangan'][p]
    kata = 'COCOK' if q['modus_cocok_dengan_hari1'] else 'BERBALIK'
    sel.append(f"modus {p} ({q['nama']}) {kata}: hari1 {q['hari1_gabungan']['jumlah_modus']}/"
               f"{q['hari1_gabungan']['n']} -> {q['hari1_gabungan']['modus']}; "
               f"LANTAI-03 {q['LANTAI-03']['jumlah_modus']}/{q['LANTAI-03']['n']} -> "
               f"{q['LANTAI-03']['modus']}")

if hasil['per_pasangan']['J']['LANTAI-03']['unanim']:
    sel.append('J unanim 3/3 pada sesi ini -> DICATAT, TIDAK DIPAKAI (peluang 0,25 pada koin).')

pI = hasil['sisi_identik_gabungan']['p_dua_sisi_bila_koin_adil']
sel.append(f"pasangan identik gabungan: sisi {dict(sisi_I)} (maks {maks} dari {n_I}, "
           f"p dua-sisi bila koin adil {pI}) -> "
           + ('TANDA BIAS POSISI, bukti LEMAH (satu penilai). Run dua-pilihan berikutnya '
              'WAJIB menyeimbangkan sisi secara desain.'
              if maks >= 10 else
              f'tidak ada bukti bias posisi pada n={n_I}; BUKAN bukti ketiadaan bias.'))

sel.append('Kekuatan bukti: satu penilai, tiga sesi. Studi kasus, tanpa p, tanpa CI. '
           'Kesepakatan modus tiga sesi berpeluang 0,25 pada lemparan koin, dan ingatan '
           'penilai menguntungkan kestabilan (§5).')
hasil['sel_tafsir'] = sel

json.dump(hasil, open('decision.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('syarat hari berbeda terpenuhi:', syarat_hari,
      f'(hari1 {sorted(set(hari1_tanggal))} vs L03 {t3}, jarak {jarak_hari} hari)')
print()
for p in ('I', 'J', 'D'):
    q = hasil['per_pasangan'][p]
    print(f"{p} ({q['nama']:8}) hari1 {q['hari1_gabungan']['sumber']} | sisi {q['hari1_gabungan']['sisi']}")
    print(f"{'':13} L03   {q['LANTAI-03']['sumber']} | sisi {q['LANTAI-03']['sisi']}")
    if p != 'I':
        print(f"{'':13} modus cocok dengan hari-1: {q['modus_cocok_dengan_hari1']}")
print()
print('laju kecocokan penyajian (tak-identik):', f'{cocok}/{len(tak_identik)}')
print()
for s in sel:
    print('SEL  ' + s)
