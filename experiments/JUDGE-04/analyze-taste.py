#!/usr/bin/env python3
"""JUDGE-04: baca vonis sortir palet buta, buka kunci, laporkan persis yang
dipraregistrasikan.

Dijalankan SETELAH 16/16 selesai. Membaca berkas teks keluaran tombol
"salin hasil" di sortir.html:

    P01=KUAT
    P02=BUANG
    ...
    PERINGKAT=P03>P07>P11

Yang dihitung (praregistrasi §5-§6):

  PRIMER      : isi tiga laci per palet, kategorikal, tanpa skor gabungan
  LANTAI DERAU: kesepakatan 4 pasangan ulangan + kesepakatan kebetulan Sum p_i^2
  SEKUNDER    : peringkat tiga besar dari laci KUAT (deskriptif)
  DESKRIPTIF  : sebaran laci per tema

Skrip ini sengaja TIDAK menghitung skor mutu, tidak mengurutkan palet dengan
angka generator, dan tidak memakai gerbang apa pun sebagai pemilih
(ATURAN-HARNESS.md §4).

Pemakaian: analyze-taste.py <vonis.txt> [kunci-buta.json]
"""
import json
import os
import sys
from collections import Counter, defaultdict

DIR = os.path.dirname(os.path.abspath(__file__))
LACI = ('KUAT', 'LEMAH', 'BUANG')


def baca_vonis(path):
    vonis, peringkat = {}, []
    for baris in open(path, encoding='utf-8'):
        baris = baris.strip()
        if not baris or '=' not in baris:
            continue
        kiri, kanan = baris.split('=', 1)
        kiri, kanan = kiri.strip(), kanan.strip()
        if kiri.upper() == 'PERINGKAT':
            peringkat = [x.strip().upper() for x in kanan.split('>') if x.strip()]
        else:
            vonis[kiri.upper()] = kanan.upper()
    return vonis, peringkat


def main(vonis_path, kunci_path):
    kunci_raw = json.load(open(kunci_path, encoding='utf-8'))
    K = kunci_raw['kunci']
    vonis, peringkat = baca_vonis(vonis_path)

    tak_dikenal = sorted(set(vonis) - set(K))
    if tak_dikenal:
        sys.exit(f'kode di luar kunci: {tak_dikenal}')
    salah = {k: v for k, v in vonis.items() if v not in LACI}
    if salah:
        sys.exit(f'laci tak dikenal: {salah}')
    hilang = sorted(set(K) - set(vonis))
    if hilang:
        print(f'PERINGATAN: {len(hilang)} kartu tanpa vonis: {hilang}')
        print('  Sel tafsir praregistrasi mengandaikan 16/16; hasil di bawah ini parsial.\n')

    print(f"JUDGE-04 — sortir palet buta")
    print(f"  vonis        {len(vonis)}/{kunci_raw['jumlahKartu']} kartu")
    print(f"  registry     {kunci_raw['_sumber']['registry']}")
    print(f"  sha256       {kunci_raw['_sumber']['registry_sha256']}")
    print(f"  algorithm    {kunci_raw['_sumber']['registry_algorithm_version']}")

    # --- lantai derau: pasangan ulangan -------------------------------------
    salinan = defaultdict(list)
    for kode, v in vonis.items():
        salinan[K[kode]['palette']].append((K[kode]['salinanKe'], kode, v))
    pasangan = {p: sorted(s) for p, s in salinan.items() if len(s) == 2}

    marginal = Counter(vonis.values())
    n = sum(marginal.values())
    kebetulan = sum((c / n) ** 2 for c in marginal.values()) if n else float('nan')

    sepakat = {p: s[0][2] == s[1][2] for p, s in pasangan.items()}
    k_sepakat = sum(sepakat.values())
    n_pasang = len(pasangan)

    print(f"\nLANTAI DERAU — kesepakatan diri-sendiri pada kartu ulangan")
    for p, s in sorted(pasangan.items()):
        tanda = 'sepakat' if sepakat[p] else 'BEDA'
        print(f"  {s[0][1]} / {s[1][1]}  {s[0][2]:<6} vs {s[1][2]:<6} {tanda}")
    if n_pasang:
        print(f"  -> {k_sepakat}/{n_pasang} sepakat; kesepakatan kebetulan dari marginal Anda "
              f"= {kebetulan:.3f} (Sum p_i^2 atas {n} vonis)")
        if k_sepakat == n_pasang:
            sel = 'konsisten dalam-sesi; isi laci per palet boleh dilaporkan'
        elif k_sepakat >= 3:
            sel = ('zona abu; setiap klaim per-palet wajib membawa angka ulangan dan '
                   'kesepakatan kebetulan di kalimat yang sama')
        else:
            sel = ('konsistensi tidak terpisah dari kebetulan pada daya ini; KLAIM PER-PALET '
                   'DILARANG, hanya himpunan KUAT yang boleh diteruskan sebagai hipotesis')
        print(f"  -> sel tafsir praregistrasi §6: {sel}")
    else:
        sel = 'tidak ada pasangan ulangan lengkap — lantai derau tak terukur'
        print(f"  -> {sel}")

    # --- primer: isi laci per palet -----------------------------------------
    laci_palet, tidak_stabil = defaultdict(list), []
    for p, s in sorted(salinan.items()):
        nilai = {x[2] for x in s}
        if len(nilai) == 1:
            laci_palet[s[0][2]].append(p)
        else:
            tidak_stabil.append((p, [x[2] for x in s]))

    print(f"\nPRIMER — isi laci ({len(salinan)} palet bervonis, kategorikal, tanpa skor gabungan)")
    for l in LACI:
        anggota = sorted(laci_palet[l])
        print(f"  {l:<6} n={len(anggota):<3} {', '.join(anggota) if anggota else '-'}")
    if tidak_stabil:
        print(f"  TIDAK STABIL n={len(tidak_stabil)} " +
              ', '.join(f"{p} ({'/'.join(v)})" for p, v in tidak_stabil))
        print("  (praregistrasi §5: tidak dirata-rata, tidak masuk laci mana pun)")
    terisi = sum(1 for l in LACI if laci_palet[l])
    print(f"  -> {terisi} dari 3 laci terisi: " +
          ('mata Alvn memisahkan palet-palet ini' if terisi >= 2 else
           'tidak ada diskriminasi terdeteksi pada spesimen ini — bukan bukti palet setara, '
           'dan bukan izin memakai skor generator sebagai gantinya'))

    # --- deskriptif: sebaran per tema ---------------------------------------
    per_tema = defaultdict(Counter)
    for p, s in salinan.items():
        tema = next(K[kode]['theme'] for kode in K if K[kode]['palette'] == p)
        nilai = {x[2] for x in s}
        per_tema[tema][s[0][2] if len(nilai) == 1 else 'TIDAK STABIL'] += 1
    print("\nDESKRIPTIF — sebaran per tema (3 varian per tema; pengamatan, bukan uji)")
    for tema in sorted(per_tema):
        c = per_tema[tema]
        print(f"  {tema:<9} " + '  '.join(f"{l} {c[l]}" for l in LACI if c[l]) +
              (f"  TIDAK STABIL {c['TIDAK STABIL']}" if c['TIDAK STABIL'] else ''))

    # --- sekunder: peringkat -------------------------------------------------
    print("\nSEKUNDER — peringkat tiga besar dari laci KUAT (deskriptif)")
    nama_tidak_stabil = {p for p, _ in tidak_stabil}
    if peringkat:
        for i, kode in enumerate(peringkat, 1):
            if kode not in K:
                print(f"  {i}. {kode} — kode di luar kunci, diabaikan")
                continue
            catatan = []
            if vonis.get(kode) != 'KUAT':
                catatan.append('kartu ini bukan KUAT')
            if K[kode]['palette'] in nama_tidak_stabil:
                catatan.append('paletnya TIDAK STABIL lintas ulangan')
            print(f"  {i}. {kode} -> {K[kode]['palette']} ({K[kode]['theme']})"
                  + (f"  [PERINGATAN: {'; '.join(catatan)}]" if catatan else ''))
    else:
        print("  kosong — sah menurut praregistrasi §5")

    hasil = {
        'sumber': {'vonis': os.path.abspath(vonis_path), 'kunci': os.path.abspath(kunci_path),
                   'registry_sha256': kunci_raw['_sumber']['registry_sha256'],
                   'registry_algorithm_version': kunci_raw['_sumber']['registry_algorithm_version']},
        'vonisPerKode': vonis,
        'lantaiDerau': {'sepakat': k_sepakat, 'pasangan': n_pasang,
                        'kesepakatanKebetulan': kebetulan, 'marginal': dict(marginal),
                        'selTafsir': sel,
                        'detail': {p: {'kode': [x[1] for x in s], 'laci': [x[2] for x in s],
                                       'sepakat': sepakat[p]} for p, s in pasangan.items()}},
        'laciPerPalet': {l: sorted(laci_palet[l]) for l in LACI},
        'tidakStabil': {p: v for p, v in tidak_stabil},
        'perTema': {t: dict(c) for t, c in per_tema.items()},
        'peringkat': [{'kode': k, 'palette': K[k]['palette'], 'theme': K[k]['theme'],
                       'laciKartu': vonis.get(k),
                       'paletTidakStabil': K[k]['palette'] in nama_tidak_stabil}
                      for k in peringkat if k in K],
        'batasKlaim': [
            'satu penilai, satu duduk, satu spesimen — bukan preferensi pengguna atau pasar',
            'berlaku hanya untuk token registry pada sha256 di atas',
            'tidak ada skor gabungan; laci adalah kategori, bukan angka mutu',
            'gerbang/skor generator tidak dipakai memilih apa pun di sini',
        ],
    }
    out = os.path.join(DIR, 'hasil-sortir.json')
    json.dump(hasil, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f"\nditulis: {out}")
    print("BATAS KLAIM: " + ' · '.join(hasil['batasKlaim']))


if __name__ == '__main__':
    if len(sys.argv) not in (2, 3):
        sys.exit('Pemakaian: analyze-taste.py <vonis.txt> [kunci-buta.json]')
    main(sys.argv[1], sys.argv[2] if len(sys.argv) == 3 else os.path.join(DIR, 'kunci-buta.json'))
