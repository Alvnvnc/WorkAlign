#!/usr/bin/env python3
"""Bangun board buta PADAT-01 dan kunci tersegelnya.

Lima kartu: empat versi ditambah satu ulangan. Ulangan memakai berkas yang sama
persis, jadi selisih posisi kedua kodenya adalah lantai test-retest penilai —
lihat `protocol.md` §3.

Kode, pilihan halaman yang diulang, dan urutan tampil seluruhnya ditentukan
sha256 dari benih terkunci. Skrip menulis pemetaan HANYA ke `blind-key.json`
dan tidak pernah mencetaknya.

Pemakaian: python3 generate-blind.py
"""
import hashlib
import html as H
import json
import os

BENIH = 'PADAT-01-blind-20260813'
VERSI = ['K', 'A2', 'A3', 'A4']
JARAK_MIN = 2          # AMANDEMEN 1: lima kartu, bukan enam


def h(s):
    return int(hashlib.sha256((s + BENIH).encode()).hexdigest(), 16)


def sha_berkas(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


# --- halaman mana yang diulang -----------------------------------------------
diulang = sorted(VERSI, key=lambda v: h(v + '-ulang'))[0]

# --- lima kartu: empat versi + satu salinan ----------------------------------
kartu = [(v, 1) for v in VERSI] + [(diulang, 2)]

# --- urutan tampil, dengan syarat jarak ulangan ------------------------------
putaran = 0
while True:
    urut = sorted(kartu, key=lambda kv: h(f'{kv[0]}#{kv[1]}-tampil-{putaran}'))
    pos = [i for i, (v, _) in enumerate(urut) if v == diulang]
    if abs(pos[0] - pos[1]) >= JARAK_MIN:
        break
    putaran += 1

# --- kode, diberikan menurut urutan hash yang berbeda ------------------------
kode_urut = sorted(range(len(urut)), key=lambda i: h(f'kode-{i}-{putaran}'))
kode = {}
for peringkat, i in enumerate(kode_urut):
    kode[i] = f'S{peringkat + 1:02d}'

os.makedirs('blind', exist_ok=True)

# Kartu disalin ke direktori BERKODE. Menunjuk langsung ke `runs/A2/index.html`
# akan membocorkan nama versi lewat atribut `data-src` — terbaca dari DOM, dan
# itu kebutaan yang hilang tanpa disadari.
for i, (v, _) in enumerate(urut):
    tujuan = f'blind/kartu/{kode[i]}'
    os.makedirs(tujuan, exist_ok=True)
    open(f'{tujuan}/index.html', 'w', encoding='utf-8').write(
        open(f'runs/{v}/index.html', encoding='utf-8').read())

tombol = '\n'.join(
    f'      <button data-src="kartu/{kode[i]}/index.html" '
    f'data-kode="{kode[i]}">{kode[i]}</button>'
    for i, (v, _) in enumerate(urut))

judge = f"""<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>PADAT-01 — board buta</title>
<style>
 body{{margin:0;background:#15181A;color:#E6EAEC;
      font:15px/1.6 system-ui,-apple-system,sans-serif}}
 header{{padding:22px 28px;border-bottom:1px solid #2C3134}}
 h1{{font-size:19px;margin:0 0 8px}}
 header p{{margin:0 0 8px;color:#9AA4A9;max-width:96ch;font-size:14px}}
 header b{{color:#E6EAEC}}
 .kel{{padding:26px 28px}}
 .tab{{display:flex;gap:10px;margin-bottom:14px}}
 button{{font:600 14px system-ui;color:#E6EAEC;background:#22282B;
        border:1px solid #394044;padding:9px 20px;border-radius:3px;cursor:pointer}}
 button.on{{background:#E6EAEC;color:#15181A;border-color:#E6EAEC}}
 iframe{{width:1440px;height:900px;border:1px solid #394044;background:#fff;
        display:block}}
 footer{{padding:24px 28px;color:#9AA4A9;font-size:13.5px;max-width:96ch}}
</style></head>
<body>
<header>
 <h1>PADAT-01 — board buta</h1>
 <p>Lima kartu dari satu brief yang sama. Perbedaannya <b>sengaja kecil</b>:
 kelimanya memakai kata yang sama persis, dan yang berbeda hanya ukuran huruf,
 jarak, atau lebar kolom. Beberapa pasangan mungkin terasa nyaris sama — itu
 diharapkan, dan menjawab &ldquo;nyaris sama&rdquo; adalah jawaban yang sah.</p>
 <p>Beri <b>dua urutan lengkap dari 1 sampai 5</b>:
 <b>(1) mana yang paling authored / paling sedikit terasa generic AI</b>, dan
 <b>(2) mana yang paling layak dikirim</b>. Bila urutan kedua sama dengan yang
 pertama, cukup katakan sama.</p>
 <p>Lihat pada jendela selebar minimal 1440 px; render sengaja tidak diperkecil
 karena ukuran huruf dan jarak justru yang sedang diuji.</p>
</header>
  <section class="kel">
    <div class="tab">
{tombol}
    </div>
    <iframe title="kartu"></iframe>
  </section>
<footer>Sebutkan urutannya sebagai kode, contoh
 &ldquo;authored: S03 &gt; S01 &gt; S05 &gt; S02 &gt; S04; kirim: sama&rdquo;.</footer>
<script>
 document.querySelectorAll('.kel').forEach(function (kel) {{
   var f = kel.querySelector('iframe');
   var t = kel.querySelectorAll('button');
   function pilih(b) {{
     t.forEach(function (x) {{ x.classList.remove('on'); }});
     b.classList.add('on');
     f.src = b.dataset.src;
   }}
   t.forEach(function (b) {{ b.onclick = function () {{ pilih(b); }}; }});
   pilih(t[0]);
 }});
</script>
</body></html>
"""
open('blind/judge.html', 'w', encoding='utf-8').write(judge)

json.dump({
    '_apa': 'Kunci buta PADAT-01. DIKUNCI SEBELUM satu vonis pun masuk.',
    '_benih': BENIH,
    '_aturan': 'halaman yang diulang = urut sha256(versi+"-ulang"+benih) ambil pertama; '
               'urutan tampil = urut sha256(versi#salinan+"-tampil-"+putaran+benih), '
               f'putaran dinaikkan sampai jarak kedua kode ulangan >= {JARAK_MIN}; '
               'kode = urut sha256("kode-"+indeks+"-"+putaran+benih) -> S01..S05',
    '_putaran': putaran,
    '_diulang': diulang,
    'kunci': {kode[i]: {'versi': v, 'salinan': s, 'posisi_tampil': i,
                        'sha256': sha_berkas(f'runs/{v}/index.html')}
              for i, (v, s) in enumerate(urut)},
}, open('blind-key.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

pos = [i for i, (v, _) in enumerate(urut) if v == diulang]
json.dump({
    '_apa': 'kuitansi board buta PADAT-01 — sengaja TANPA pemetaan kode ke versi',
    '_benih': BENIH,
    'jumlah_kartu': len(urut),
    'kode_urut_tampil': [kode[i] for i in range(len(urut))],
    'ada_satu_pasangan_ulangan': True,
    'syarat_jarak_terpenuhi': abs(pos[0] - pos[1]) >= JARAK_MIN,
    'jarak_minimum_disyaratkan': JARAK_MIN,
    'putaran_pengacakan': putaran,
    'protocol_sha256': sha_berkas('protocol.md'),
    'brief_sha256': sha_berkas('brief.md'),
    'board_sha256': sha_berkas('blind/judge.html'),
    '_catatan': 'Kode mana yang berpasangan DISENGAJA tidak ada di berkas ini dan '
                'hanya ada di blind-key.json. Menyebutkannya di kuitansi publik '
                'akan memberi tahu penilai dua kartu mana yang identik, dan itu '
                'menghancurkan justru lantai derau yang hendak diukur. Jarak '
                'sebenarnya juga ditahan; yang dilaporkan hanya bahwa syaratnya '
                'terpenuhi.',
}, open('blind/blind-receipt.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('board   : blind/judge.html')
print('kunci   : blind-key.json (tersegel — tidak dicetak)')
print('kuitansi: blind/blind-receipt.json')
