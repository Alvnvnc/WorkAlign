#!/usr/bin/env python3
"""JUDGE-05 §6/§7/§9 — buka segel dan bandingkan ramalan hakim dengan jawaban Alvn.

SEGEL (protocol.md §9): skrip ini MENOLAK berjalan sampai kedua vonis manusia
KONSEP-01 tersimpan. Penolakannya `assert`, bukan ingatan saya.

Ditulis SEBELUM satu jawaban hakim mendarat; sha256-nya dicatat di kuitansi run.

Pemakaian: python3 analisis.py
"""
import hashlib
import json
import math
import os
from collections import Counter

K = '/home/alvn/Documents/Riset/Workalign/experiments/KONSEP-01'
S = ('/tmp/claude-1000/-home-alvn-Documents-Riset-Workalign/'
     '9e69ded8-a62c-4df1-b381-f9e049ec561a/scratchpad/judge05')
Z = 1.959963985
BAR = 0.78          # plafon atenuasi F267, pasangan J
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

# ---------------------------------------------------------------- SEGEL
for sesi in (1, 2):
    v = f'{K}/verdict-s{sesi}.json'
    assert os.path.exists(v), (
        f'SEGEL UTUH: {v} belum ada. protocol.md §9 melarang membuka ramalan '
        f'sebelum KEDUA vonis manusia tersimpan. Skrip berhenti.')
print('segel dibuka: kedua vonis manusia KONSEP-01 ada.')


def wilson(k, n, z=Z):
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z / d * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return (round(c - h, 4), round(c + h, 4))


man = json.load(open('manifes.json', encoding='utf-8'))['banding']
label, arm_of = {}, {}
manusia = {}
for sesi in (1, 2):
    kunci = json.load(open(f'{K}/board-key-s{sesi}.json', encoding='utf-8'))['kunci']
    pil = json.load(open(f'{K}/verdict-s{sesi}.json', encoding='utf-8'))['pilihan']
    for c in man:
        if c['sesi'] != sesi:
            continue
        label[c['id']] = kunci[c['kodeA']]['pasangan']
        arm_of[c['id']] = {s: kunci[c['kode' + s]]['sumber'].rstrip('/index.html').split('/')[-1]
                           for s in ('A', 'B')}
        manusia[c['id']] = pil[str(c['n'])][-1]          # 'A' atau 'B'

TI = [c['id'] for c in man if label[c['id']] != 'I']      # 18 tak-identik
IDN = [c['id'] for c in man if label[c['id']] == 'I']     # 6 identik

hasil = {'_apa': 'JUDGE-05 — pembukaan segel dan perbandingan dengan vonis Alvn',
         '_protocol_sha256': sha('protocol.md'), '_rubrik_sha256': sha('rubrik.md'),
         '_analisis_sha256': sha(__file__), '_bar': BAR,
         'n_primer': len(TI), 'per_lengan': {}, 'sel_tafsir': []}
sel = hasil['sel_tafsir']

# --------------------------------------------- plafon empiris dari data manusia
plafon = {}
for pas in ('KE', 'KP', 'PE'):
    ids = [i for i in TI if label[i] == pas]
    c = Counter(arm_of[i][manusia[i]] for i in ids)
    modus, k = c.most_common(1)[0]
    plafon[pas] = {'n': len(ids), 'lengan': dict(c), 'modus': modus,
                   'p_manusia': round(k / len(ids), 4),
                   'brier_oracle': round((k / len(ids)) * (1 - k / len(ids)), 4)}
hasil['plafon_empiris'] = plafon

for lengan in ('A', 'B'):
    berkas = sorted(f'{S}/hasil/{f}' for f in os.listdir(f'{S}/hasil')
                    if f.startswith(lengan + '-') and f.endswith('.json'))
    if not berkas:
        continue
    inv = [json.load(open(b, encoding='utf-8'))['jawaban'] for b in berkas]
    e = {'invokasi': len(inv), 'berkas_sha256': {os.path.basename(b): sha(b) for b in berkas}}

    # agregasi: rata p_A lintas invokasi
    pA = {cid: sum(i[cid]['p_A'] for i in inv) / len(inv) for cid in manusia}
    pilih = {cid: ('A' if pA[cid] > 0.5 else 'B') for cid in manusia}

    cocok = sum(1 for cid in TI if pilih[cid] == manusia[cid])
    n = len(TI)
    lo, hi = wilson(cocok, n)
    lulus = lo > 0.5 and lo <= BAR <= hi
    di_atas = lo > BAR
    e['kesepakatan_agregat'] = {'cocok': cocok, 'n': n, 'proporsi': round(cocok / n, 4),
                                'CI95_wilson': [lo, hi], 'lulus_kriteria': bool(lulus),
                                'selang_seluruhnya_di_atas_bar': bool(di_atas)}
    e['kesepakatan_per_invokasi'] = [
        {'berkas': os.path.basename(b),
         'cocok': sum(1 for cid in TI if i[cid]['pilih'] == manusia[cid]), 'n': n}
        for b, i in zip(berkas, inv)]

    # Brier + dekomposisi Murphy pada 18 tak-identik
    y = {cid: 1.0 if manusia[cid] == 'A' else 0.0 for cid in TI}
    brier = sum((pA[cid] - y[cid]) ** 2 for cid in TI) / n
    ybar = sum(y.values()) / n
    bins = {}
    for cid in TI:
        b_ = min(9, int(pA[cid] * 10))
        bins.setdefault(b_, []).append(cid)
    rel = sum(len(v) * (sum(pA[c] for c in v) / len(v) - sum(y[c] for c in v) / len(v)) ** 2
              for v in bins.values()) / n
    res = sum(len(v) * (sum(y[c] for c in v) / len(v) - ybar) ** 2 for v in bins.values()) / n
    unc = ybar * (1 - ybar)
    e['brier'] = {'brier': round(brier, 4), 'kalibrasi_reliability': round(rel, 4),
                  'resolusi': round(res, 4), 'ketidakpastian': round(unc, 4),
                  'identitas_murphy': round(unc - res + rel, 4),
                  'acuan_pemeramal_tetap_0_5': 0.25,
                  '_catatan': 'seluruh jarak antara tidak-berguna (0,2500) dan oracle pada '
                              'p=0,78 (0,1728) hanya 0,077 satuan Brier'}

    # modus per pasangan: hakim vs manusia
    e['per_pasangan'] = {}
    for pas in ('KE', 'KP', 'PE'):
        ids = [i for i in TI if label[i] == pas]
        ch = Counter(arm_of[i][pilih[i]] for i in ids)
        mh, kh = ch.most_common(1)[0]
        e['per_pasangan'][pas] = {'hakim_modus': mh, 'hakim': dict(ch),
                                  'manusia_modus': plafon[pas]['modus'],
                                  'cocok': mh == plafon[pas]['modus']}
    hasil['per_lengan'][lengan] = e

# ------------------------------------------------------------ sel tafsir §10
L = {k: v['kesepakatan_agregat']['lulus_kriteria'] for k, v in hasil['per_lengan'].items()}
if L.get('B') and not L.get('A'):
    sel.append('B lulus, A gagal -> rubrik konkret MEMBANTU. Kandidat, wajib replikasi '
               'sebelum dipakai.')
elif L.get('A') and not L.get('B'):
    sel.append('A lulus, B gagal -> rubrik adalah DERAU; berhenti membayarnya. Konsisten '
               'dengan klausul asimetri F58 dan dengan F227 yang tanpa rubrik.')
elif L.get('A') and L.get('B'):
    sel.append('keduanya lulus -> hakim sepakat pada resolusi ini; rubrik tidak menambah. '
               'Bar berikutnya replikasi, bukan promosi.')
else:
    sel.append('keduanya gagal -> TIDAK INFORMATIF (§6): daya hanya 0,627 bahkan pada hakim '
               'seakurat oracle. DILARANG disimpulkan sebagai "hakim AI tidak bekerja".')
for k, v in hasil['per_lengan'].items():
    if v['kesepakatan_agregat']['selang_seluruhnya_di_atas_bar']:
        sel.append(f'lengan {k}: selang SELURUHNYA di atas {BAR} -> BENDERA MERAH, diselidiki '
                   f'sebagai kecocokan terhadap derau penilai atau kebocoran, bukan prestasi.')
sel.append('Kekuatan bukti asimetris (§6): lulus = bukti kuat (peluang kebetulan 0,015); '
           'gagal = tidak informatif (daya 0,627 pada oracle).')

json.dump(hasil, open('decision.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print()
for pas, p in plafon.items():
    print(f"plafon empiris {pas}: manusia {p['lengan']} -> p {p['p_manusia']}  "
          f"Brier oracle {p['brier_oracle']}")
print()
for lengan, e in hasil['per_lengan'].items():
    a = e['kesepakatan_agregat']; b = e['brier']
    print(f"LENGAN {lengan}: kesepakatan {a['cocok']}/{a['n']} = {a['proporsi']}  "
          f"CI95 {a['CI95_wilson']}  LULUS={a['lulus_kriteria']}")
    print(f"   Brier {b['brier']} (kalibrasi {b['kalibrasi_reliability']}, resolusi "
          f"{b['resolusi']}, ketidakpastian {b['ketidakpastian']})  acuan tetap-0,5 = 0,25")
    for pas, q in e['per_pasangan'].items():
        print(f"   {pas}: hakim -> {q['hakim_modus']} | manusia -> {q['manusia_modus']}  "
              f"{'cocok' if q['cocok'] else 'BEDA'}")
    print()
for s in sel:
    print('SEL  ' + s)
