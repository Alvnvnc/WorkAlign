#!/usr/bin/env python3
"""PINTAS-01 — AUC tiap ciri sepele, mesin disalin dari JUDGE-03/analyze-hakim.py.

Penjaga §3: pipeline wajib mereproduksi baseline density F227 (AUC 0,7853 ± 0,0002)
sebelum satu ciri baru dilaporkan.

Pemakaian: python3 auc.py
"""
import hashlib
import json
import random

HAKIM = {'auc': 0.9831, 'ci': [0.9529, 1.0]}      # F227
BASELINE = 0.7853                                  # F227 density
TOL = 0.0002
SEED, B = 20260809, 4000                           # identik JUDGE-03
CIRI = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8']
NAMA = {'P1': 'jumlah warna berbeda', 'P2': 'entropi warna', 'P3': 'fraksi gradien halus',
        'P4': 'fraksi piksel rata', 'P5': 'rata saturasi', 'P6': 'fraksi nyaris putih',
        'P7': 'entropi luminans', 'P8': 'gini kepadatan tepi', 'density': 'density (baseline F227)'}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()


def auc(a, b):                                     # disalin apa adanya
    n = 0.0
    for x in a:
        for y in b:
            n += 1.0 if x > y else 0.5 if x == y else 0.0
    return n / (len(a) * len(b))


D = json.load(open('ciri.json', encoding='utf-8'))['ciri']
H = [k for k, v in D.items() if v['provenans'] == 'H']
T = [k for k, v in D.items() if v['provenans'] == 'T']
assert (len(H), len(T)) == (17, 40), (len(H), len(T))


def nilai(f):
    aH = [D[k][f] for k in H]; aT = [D[k][f] for k in T]
    t = auc(aH, aT)
    random.seed(SEED)
    boot = sorted(auc([random.choice(aH) for _ in aH], [random.choice(aT) for _ in aT])
                  for _ in range(B))
    lo, hi = boot[int(0.025 * B)], boot[int(0.975 * B)]
    # arah tanda bukan bagian hipotesis: pakai arah yang memisahkan
    if t < 0.5:
        t, lo, hi = 1 - t, 1 - hi, 1 - lo
        arah = 'terbalik (T > H)'
    else:
        arah = 'lurus (H > T)'
    return {'auc': round(t, 4), 'ci95': [round(lo, 4), round(hi, 4)], 'arah': arah}


# ---------------------------------------------------------------- penjaga
g = nilai('density')
lulus = abs(g['auc'] - BASELINE) <= TOL
print(f"PENJAGA §3 — density AUC dihitung ulang: {g['auc']}  (F227: {BASELINE}, toleransi ±{TOL})")
print(f"            {'LULUS' if lulus else 'GAGAL'}\n")
if not lulus:
    json.dump({'_apa': 'PINTAS-01 GAGAL PENJAGA', 'density_dihitung_ulang': g,
               'baseline_F227': BASELINE}, open('hasil.json', 'w'), indent=1)
    raise SystemExit('Penjaga gagal — tidak ada angka baru ditulis (protocol.md §3).')

hasil = {'_apa': 'PINTAS-01 — AUC ciri piksel sepele lawan AUC hakim F227',
         '_protocol_sha256': sha('protocol.md'), '_ciri_sha256': sha('ciri.json'),
         '_mesin': f'auc() disalin dari JUDGE-03/analyze-hakim.py; benih {SEED}, bootstrap {B}',
         '_penjaga': {'density_dihitung_ulang': g['auc'], 'baseline_F227': BASELINE,
                      'toleransi': TOL, 'lulus': True},
         '_acuan': {'hakim_F227': HAKIM, 'density_F227': BASELINE},
         'ciri': {}}

print(f"{'ciri':28} {'AUC':>7}  {'CI 95%':>18}  {'>density?':>10}  tumpang tindih hakim?")
baris = []
for f in CIRI:
    r = nilai(f)
    tumpang = r['ci95'][1] >= HAKIM['ci'][0] and r['ci95'][0] <= HAKIM['ci'][1]
    r['lebih_dari_density'] = r['auc'] > BASELINE
    r['tumpang_tindih_selang_hakim'] = bool(tumpang)
    r['nama'] = NAMA[f]
    hasil['ciri'][f] = r
    baris.append((f, r))
    print(f"{NAMA[f]:28} {r['auc']:>7.4f}  [{r['ci95'][0]:.4f} · {r['ci95'][1]:.4f}]  "
          f"{str(r['lebih_dari_density']):>10}  {'YA' if tumpang else 'tidak'}   {r['arah']}")

terbaik = max(baris, key=lambda x: x[1]['auc'])
hasil['ciri_terbaik'] = {'kode': terbaik[0], **terbaik[1]}
ada_tumpang = [f for f, r in baris if r['tumpang_tindih_selang_hakim']]
hasil['ada_pintasan_setara_hakim'] = bool(ada_tumpang)
hasil['ciri_tumpang_tindih'] = ada_tumpang

sel = []
if ada_tumpang:
    sel.append(f'PINTASAN DITEMUKAN: {ada_tumpang} punya selang yang bertumpang tindih dengan '
               f'selang hakim [0,9529 · 1,0000]. Tugas F227 DAPAT diselesaikan tanpa menyentuh '
               f'taste. Angka F227 TETAP BERDIRI; TAFSIRNYA TURUN — ia bukti hakim mengalahkan '
               f'density pada tugas yang punya pintasan, bukan bukti diskriminasi taste.')
else:
    sel.append('Tidak ada ciri dalam daftar yang menyamai selang hakim. BUKTI LEMAH (§6): '
               'daftar ciri dipilih sesudah hasil F227 diketahui dan tidak pernah bisa lengkap. '
               'DILARANG dilaporkan sebagai "tidak ada pintasan".')
if terbaik[1]['auc'] > BASELINE:
    sel.append(f"Ciri sepele terbaik ({NAMA[terbaik[0]]}, AUC {terbaik[1]['auc']}) MENGALAHKAN "
               f"baseline density F227 ({BASELINE}). Perbandingan yang adil untuk hakim "
               f"seharusnya melawan ciri sepele terbaik, bukan melawan density.")
hasil['sel_tafsir'] = sel
json.dump(hasil, open('hasil.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print()
print(f"ciri sepele terbaik: {NAMA[terbaik[0]]}  AUC {terbaik[1]['auc']} "
      f"{terbaik[1]['ci95']}  ({terbaik[1]['arah']})")
print(f"hakim F227         : AUC {HAKIM['auc']} {HAKIM['ci']}")
print(f"density F227       : AUC {BASELINE}")
print()
for s in sel:
    print('SEL  ' + s)
