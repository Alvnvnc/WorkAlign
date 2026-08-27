#!/usr/bin/env python3
"""Dekode vonis buta EXPERT-PAIR-03 dan terapkan sel tafsir protocol.md §6.

Dijalankan SESUDAH verdict.json tersimpan. Skrip ini tidak memilih apa pun:
ia memetakan kode kartu ke lengan, menguji lantai §4, lalu membaca sel yang
sudah dikunci.

Datum primer tiap brief diambil dari **penyajian pertama**; penyajian kedua pada
brief yang diulang dipakai hanya untuk lantai — konvensi yang sama dipakai
BAHASA-01 (F258).

Pemakaian: python3 analyze-buta.py
"""
import hashlib
import json

kunci = json.load(open('blind-key.json', encoding='utf-8'))['kunci']
meta = json.load(open('blind-key.json', encoding='utf-8'))
vonis = json.load(open('verdict.json', encoding='utf-8'))['perbandingan']

baris = []
for n, jwb in sorted(vonis.items(), key=lambda x: int(x[0])):
    kA, kB = kunci[f'{n}A'], kunci[f'{n}B']
    assert kA['brief'] == kB['brief']
    pilih_auth = kunci[jwb['authored']]['lengan']
    pilih_kirim = ('sama' if jwb['kirim'] == 'sama'
                   else kunci[jwb['kirim']]['lengan'])
    baris.append({'perbandingan': int(n), 'brief': kA['brief'],
                  'penyajian': kA['penyajian'],
                  'sisi': {'A': kA['lengan'], 'B': kB['lengan']},
                  'authored': pilih_auth, 'kirim': pilih_kirim})

# ---- lantai §4 ----
diulang = meta['_diulang']
dua = [b for b in baris if b['brief'] == diulang]
sisi_tertukar = dua[0]['sisi']['A'] != dua[1]['sisi']['A']
lantai_lulus = dua[0]['authored'] == dua[1]['authored']

# ---- primer: penyajian pertama tiap brief ----
primer = [b for b in baris if b['penyajian'] == 1]
menang_E = sum(1 for b in primer if b['authored'] == 'E')
menang_K = sum(1 for b in primer if b['authored'] == 'K')
kirim = {'E': sum(1 for b in primer if b['kirim'] == 'E'),
         'K': sum(1 for b in primer if b['kirim'] == 'K'),
         'sama': sum(1 for b in primer if b['kirim'] == 'sama')}

if not lantai_lulus:
    sel = 'ulangan berbalik -> run TIDAK BERDAYA; tidak ada klaim'
elif menang_E == 3:
    sel = 'E menang 3/3 -> didukung pada ketiga geometri, tetap BUKTI LEMAH (§7)'
elif menang_E == 2:
    sel = 'E menang 2/3 -> didukung dengan satu pengecualian'
elif menang_E == 1:
    sel = 'E menang 1/3 -> efek bergantung materi; M4+M5 TIDAK DIPROMOSIKAN'
else:
    sel = 'K menang 3/3 -> M4+M5 DITOLAK, dan ini bukti kuat (melawan arah bias)'

hasil = {'_apa': 'Dekode vonis buta EXPERT-PAIR-03 + sel tafsir §6',
         '_verdict_sha256': hashlib.sha256(open('verdict.json', 'rb').read()).hexdigest(),
         '_protocol_sha256': hashlib.sha256(open('protocol.md', 'rb').read()).hexdigest(),
         'per_perbandingan': baris,
         'lantai': {'brief_diulang': diulang,
                    'sisi_benar_benar_tertukar': sisi_tertukar,
                    'pilihan_penyajian_1': dua[0]['authored'],
                    'pilihan_penyajian_2': dua[1]['authored'],
                    'lulus': lantai_lulus},
         'primer_authored': {'E': menang_E, 'K': menang_K},
         'sekunder_kirim': kirim,
         'sel_tafsir': sel}
json.dump(hasil, open('decision.json', 'w', encoding='utf-8'),
          indent=1, ensure_ascii=False)

print('brief  penyajian  sisi A/B   authored  kirim')
for b in baris:
    print(f"  {b['brief']}        {b['penyajian']}      "
          f"{b['sisi']['A']}/{b['sisi']['B']}       {b['authored']}        {b['kirim']}")
print()
print('LANTAI  brief diulang:', diulang,
      '| sisi tertukar:', sisi_tertukar,
      '| penyajian 1 ->', dua[0]['authored'],
      '| penyajian 2 ->', dua[1]['authored'],
      '| LULUS' if lantai_lulus else '| BERBALIK')
print('PRIMER  authored: E', menang_E, '· K', menang_K)
print('SEKUNDER kirim  :', kirim)
print('SEL     ', sel)
