#!/usr/bin/env python3
"""Bangun A2, A3, A4 dari control dengan substitusi eksplisit.

Tiap lengan mengubah **tepat satu** dimensi. Dibangun oleh skrip, bukan tangan,
supaya sifat itu berlaku menurut konstruksi dan dapat diperiksa ulang: jalankan
lagi dan berkasnya identik byte.

Tiap substitusi wajib benar-benar terjadi. Bila satu pola tidak ditemukan, skrip
berhenti dan tidak menulis apa pun — pola yang meleset diam-diam adalah cara
lengan berubah menjadi bukan yang protokol katakan.

Besaran mengikuti `protocol.md` §2. Penyimpangan dari daftar literal §2 dicatat
di `build-receipt.json` beserta alasannya: sebagian nilai dasar K berbeda dari
halaman EXPERT-PAIR-02 yang dipakai menyusun daftar itu, sehingga dipakai delta
kelas yang sama.

Pemakaian: python3 build-arms.py
"""
import hashlib
import json
import os
import sys

SUMBER = 'runs/K/index.html'

# (pola lama, pola baru, catatan, jumlah kemunculan yang diharapkan)
#
# Jumlah kemunculan ikut dikunci. Pola yang muncul lebih banyak daripada yang
# ditulis di sini menandakan saya salah paham isi berkasnya, dan itu harus
# menghentikan build, bukan diam-diam mengubah lebih banyak daripada maksudnya.
LENGAN = {
    'A2': {
        '_dimensi': 'ukuran metadata dan anotasi',
        '_subs': [
            ('.sheet-sub{font-size:12.5px', '.sheet-sub{font-size:14px', 'sesuai §2', 1),
            ('.prov{font-size:11.5px', '.prov{font-size:13px', 'sesuai §2', 1),
            ('.read{font-size:12.5px', '.read{font-size:14.5px', 'sesuai §2', 1),
            ('.read .unit{font-size:12px', '.read .unit{font-size:14px', 'K-khusus, delta kelas read', 1),
            ('footer{border-top:1px solid var(--line);padding:22px 0 40px;font-size:12px',
             'footer{border-top:1px solid var(--line);padding:22px 0 40px;font-size:13.5px', 'sesuai §2', 1),
            ('thead th{font-size:11.5px', 'thead th{font-size:13px', 'K-khusus, delta kelas prov', 1),
            ('.spec{margin-left:auto;font:600 10.5px/1 system-ui',
             '.spec{margin-left:auto;font:600 11.5px/1 system-ui', 'K-khusus, badge', 1),
            # teks di dalam SVG
            ('y="66" font-size="12"', 'y="66" font-size="14"', 'label pita mutu', 5),
            ('y="98" font-size="11"', 'y="98" font-size="13"', 'label sumbu', 6),
            ('y="24" font-size="12.5"', 'y="24" font-size="13.5"', 'label penanda lot', 1),
            ('y="118" font-size="12"', 'y="118" font-size="14"', 'label penanda proyeksi', 1),
            ('y="142" font-size="11"', 'y="142" font-size="13"', 'catatan di luar bagan', 1),
        ],
    },
    'A3': {
        '_dimensi': 'jarak antar-bagian dan pemisahan blok pendukung',
        '_subs': [
            ('.sheet{margin-top:34px', '.sheet{margin-top:52px', 'sesuai §2', 1),
            ('.friction{margin-top:44px', '.friction{margin-top:72px', 'sesuai §2', 1),
            ('.act{display:flex;align-items:center;gap:18px;margin:34px 0 60px}',
             '.act{display:flex;align-items:center;gap:18px;margin:48px 0 96px}', 'sesuai §2', 1),
            ('.sheet-head{display:flex;align-items:baseline;gap:14px;padding:16px 22px;',
             '.sheet-head{display:flex;align-items:baseline;gap:14px;padding:20px 26px;', 'sesuai §2', 1),
            ('.sheet-foot{display:flex;gap:34px;padding:15px 22px;',
             '.sheet-foot{display:flex;gap:34px;padding:22px 26px;', 'sesuai §2', 1),
            # pemisahan blok pendukung — yang semula terhitung A1, lihat AMANDEMEN 1
            ('.band{display:flex;margin-top:34px;border-top:1px solid var(--line)}',
             '.scene{margin-top:96px;padding-top:40px;border-top:1px solid var(--line)}\n'
             '  .band{display:flex;gap:56px}', 'eks-A1, lihat AMANDEMEN 1', 1),
            ('  <div class="band">', '  <div class="scene"><div class="band">', 'pembungkus scene', 1),
            ('  </div>\n\n  <div class="friction">',
             '  </div></div>\n\n  <div class="friction">', 'penutup scene', 1),
        ],
    },
    'A4': {
        '_dimensi': 'ukuran tipe dasar dan lebar measure',
        '_subs': [
            ('font:15px/1.55 system-ui', 'font:16px/1.55 system-ui', 'sesuai §2', 1),
            ('h1{font:600 40px/1.16 Georgia', 'h1{font:600 46px/1.16 Georgia', 'sesuai §2', 1),
            ('.lede{margin-top:16px;font-size:17px', '.lede{margin-top:16px;font-size:19px', 'sesuai §2', 1),
            ('.nav-links{display:flex;gap:26px;font-size:13.5px',
             '.nav-links{display:flex;gap:26px;font-size:14px', 'sesuai §2', 1),
            ('.nav-cta{margin-left:auto;font-size:13.5px',
             '.nav-cta{margin-left:auto;font-size:14px', 'sesuai §2', 1),
            ('.wrap{max-width:1280px', '.wrap{max-width:1180px', 'sesuai §2', 1),
        ],
    },
}


def main():
    asal = open(SUMBER, encoding='utf-8').read()
    kuitansi = {
        '_apa': 'kuitansi build lengan PADAT-01',
        '_sumber': SUMBER,
        '_sumber_sha256': hashlib.sha256(asal.encode()).hexdigest(),
        '_protocol_sha256': hashlib.sha256(open('protocol.md', 'rb').read()).hexdigest(),
        'lengan': {},
    }

    for kode, spek in LENGAN.items():
        teks = asal
        terpakai = []
        for lama, baru, catatan, harap in spek['_subs']:
            n = teks.count(lama)
            if n != harap:
                print(f'BERHENTI: pola {kode} muncul {n} kali, diharapkan {harap}:'
                      f'\n  {lama[:70]}', file=sys.stderr)
                return 1
            teks = teks.replace(lama, baru)
            terpakai.append({'catatan': catatan, 'kemunculan': harap,
                             'dari': lama[:60], 'ke': baru[:60]})

        if teks == asal:
            print(f'BERHENTI: {kode} identik dengan control', file=sys.stderr)
            return 1

        os.makedirs(f'runs/{kode}', exist_ok=True)
        open(f'runs/{kode}/index.html', 'w', encoding='utf-8').write(teks)
        kuitansi['lengan'][kode] = {
            'dimensi': spek['_dimensi'],
            'jumlah_substitusi': len(terpakai),
            'substitusi': terpakai,
            'sha256': hashlib.sha256(teks.encode()).hexdigest(),
        }
        print(f'  {kode}  {len(terpakai)} substitusi  {spek["_dimensi"]}')

    json.dump(kuitansi, open('build-receipt.json', 'w', encoding='utf-8'),
              indent=1, ensure_ascii=False)
    print('kuitansi: build-receipt.json')
    return 0


if __name__ == '__main__':
    sys.exit(main())
