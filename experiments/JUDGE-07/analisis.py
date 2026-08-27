#!/usr/bin/env python3
"""JUDGE-07 — penganalisis. DITULIS DAN DI-HASH SEBELUM SATU VONIS MASUK.

Urutan wajib protocol.md: LANTAI (§7) lebih dulu. Bila lantai gagal, §6/§6b/§8
tidak dicetak sama sekali — bukan dicetak dengan peringatan.

Ambang, plafon, dan kriterium DIBACA dari protocol.md-nya sendiri lewat konstanta
di bawah yang menyalin §5/§6; nilai gerbang apa pun yang berasal dari berkas lain
dibaca dari berkas itu (F169).
"""
import json, math, hashlib, sys, os

D = os.path.dirname(os.path.abspath(__file__))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

# --- dari protocol.md §5 plafon (sumber: F267) ---
PLAFON = {'J': 7 / 9, 'D': 6 / 9, 'J+D': 13 / 18}
# --- dari protocol.md §6 kriterium ---
K_LULUS_N26 = 18

def wilson(k, n, z=1.645):          # satu-sisi 95% -> z 1,645
    if n == 0: return (0.0, 1.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    h = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return (max(0.0, c - h), min(1.0, c + h))

def modus(inv):
    a = sum(1 for i in inv if i['pilih'] == 'A')
    return 'A' if a * 2 > len(inv) else ('B' if a * 2 < len(inv) else None)

def main():
    hasil_p = os.path.join(D, sys.argv[1] if len(sys.argv) > 1 else 'gemini-retro.json')
    man = json.load(open(os.path.join(D, '../JUDGE-06/manifes.json'), encoding='utf-8'))
    raw = json.load(open(hasil_p, encoding='utf-8'))
    H = raw['hasil']

    out = {'_apa': 'Analisis JUDGE-07', '_model': raw.get('model'),
           '_protocol_sha256': sha(os.path.join(D, 'protocol.md')),
           '_analyzer_sha256': sha(os.path.abspath(__file__)),
           '_hasil_sha256': sha(hasil_p), '_invokasi_per_banding': raw.get('invokasi')}

    ident = [b for b in man['banding'] if b['pasangan'] == 'I']
    takid = [b for b in man['banding'] if b['pasangan'] != 'I']
    ident = [b for b in ident if b['id'] in H]
    takid = [b for b in takid if b['id'] in H]

    # ---------------- §7 LANTAI, dijalankan lebih dulu ----------------
    pilA = sum(1 for b in ident for i in H[b['id']] if i['pilih'] == 'A')
    ntot = sum(len(H[b['id']]) for b in ident)
    lo, hi = wilson(pilA, ntot, z=1.96)                    # dua-sisi untuk bias
    bias_lolos = ntot > 0 and lo <= 0.5 <= hi

    # test-retest: bagian invokasi yang sepakat dengan modus, atas SEMUA banding
    setuju = tot = 0
    for b in man['banding']:
        if b['id'] not in H: continue
        inv = H[b['id']]; m = modus(inv)
        if m is None: continue
        setuju += sum(1 for i in inv if i['pilih'] == m); tot += len(inv)
    trt = setuju / tot if tot else 0.0

    out['lantai'] = {
        'bias_posisi': {'pilih_A': pilA, 'dari': ntot,
                        'proporsi': round(pilA / ntot, 4) if ntot else None,
                        'CI95': [round(lo, 4), round(hi, 4)],
                        'lolos': bias_lolos,
                        '_baca': 'lolos bila CI MEMUAT 0,5 — kartu identik tak punya jawaban benar'},
        'test_retest': {'proporsi_sepakat_dengan_modus': round(trt, 4),
                        'dari_invokasi': tot,
                        '_baca': '1,0 = keempat invokasi selalu sama; 0,5 = koin'},
    }
    out['lantai']['LOLOS'] = bool(bias_lolos and trt >= 0.75)

    if not out['lantai']['LOLOS']:
        out['VONIS'] = ('LANTAI GAGAL — §7 melarang membaca §6, §6b, dan §8. '
                        'Tidak ada angka kesepakatan yang dicetak.')
        print(json.dumps(out, indent=1, ensure_ascii=False)); return

    # ---------------- §6 kesepakatan + §6b ukuran ----------------
    k = sum(1 for b in takid if modus(H[b['id']]) == b['manusia_sisi'])
    n = len(takid)
    lo1, _ = wilson(k, n)
    out['kesepakatan'] = {'k': k, 'n': n, 'proporsi': round(k / n, 4) if n else None,
                          'batas_bawah_Wilson_95_satu_sisi': round(lo1, 4),
                          'LULUS': bool(lo1 > 0.5),
                          '_kriterium': f'LULUS bila CI mengecualikan 0,5; pada n=26 berarti k>={K_LULUS_N26}',
                          '_plafon_J+D': round(PLAFON['J+D'], 4),
                          '_bendera_di_atas_plafon': bool(lo1 > PLAFON['J+D'])}

    per = {}
    for b in takid:
        g = b['pasangan']
        e = per.setdefault(g, {'k': 0, 'n': 0})
        e['n'] += 1; e['k'] += int(modus(H[b['id']]) == b['manusia_sisi'])
    for g, e in per.items():
        e['proporsi'] = round(e['k'] / e['n'], 4)
        e['plafon'] = round(PLAFON[g], 4) if g in PLAFON else None
        if g == 'D':
            e['_tanda'] = 'modus manusia sendiri BERBALIK lintas-hari (F265) — target tidak stabil'
    out['per_pasangan'] = per

    # Brier atas p_A terhadap sisi manusia
    br = []
    for b in takid:
        y = 1.0 if b['manusia_sisi'] == 'A' else 0.0
        for i in H[b['id']]:
            pa = i.get('p_A')
            if pa is None: continue
            br.append((pa - y) ** 2)
    if br:
        pbar = k / n if n else 0.5
        out['brier'] = {'skor': round(sum(br) / len(br), 4), 'dari': len(br),
                        'acuan_tetap_0,5': 0.25,
                        'oracle_p(1-p)': round(pbar * (1 - pbar), 4)}

    # bias panjang: korelasi p_A dengan selisih bita kartu
    KP = os.path.join(D, 'kartu-png')
    xs, ys = [], []
    for b in takid:
        fa = os.path.join(KP, f"{b['id']}-A.png"); fb = os.path.join(KP, f"{b['id']}-B.png")
        if not (os.path.exists(fa) and os.path.exists(fb)): continue
        dsz = os.path.getsize(fa) - os.path.getsize(fb)
        for i in H[b['id']]:
            if i.get('p_A') is None: continue
            xs.append(dsz); ys.append(i['p_A'])
    if len(xs) > 2:
        mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
        sx = math.sqrt(sum((x - mx) ** 2 for x in xs)); sy = math.sqrt(sum((y - my) ** 2 for y in ys))
        r = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / (sx * sy) if sx and sy else 0.0
        out['bias_panjang'] = {'r_pA_vs_selisih_bita': round(r, 4), 'n': len(xs)}

    # ---------------- §8 sel tafsir ----------------
    sel = []
    if out['kesepakatan']['LULUS']:
        sel.append('LULUS — kandidat penyaring, WAJIB replikasi. TETAP BUKAN PEMILIH '
                   '(ATURAN-HARNESS §4 tidak berubah oleh ronde ini).')
    else:
        sel.append('GAGAL — TIDAK INFORMATIF menurut §6: daya 0,72 bahkan pada hakim '
                   'seakurat oracle. DILARANG disimpulkan "Gemini tidak bisa menilai".')
    if 'J' in per and per['J']['proporsi'] <= 0.5:
        sel.append('KESEPAKATAN PADA J <= 0,5 — hakim gagal pada pasangan berjarak '
                   'preferensi TERBESAR. Jalur hakim model DITUTUP untuk tugas ini.')
    if out['kesepakatan']['_bendera_di_atas_plafon']:
        sel.append('BENDERA MERAH — batas bawah di atas plafon J+D; selidiki kecocokan '
                   'terhadap derau penilai atau kebocoran. JANGAN dirayakan.')
    out['sel_tafsir'] = sel
    print(json.dumps(out, indent=1, ensure_ascii=False))

if __name__ == '__main__':
    main()
