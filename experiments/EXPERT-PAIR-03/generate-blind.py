#!/usr/bin/env python3
"""Board buta EXPERT-PAIR-03.

Empat perbandingan berpasangan: tiga brief, ditambah satu pasangan yang diulang
dengan **sisi tertukar** untuk mengukur lantai (protocol.md §4). Halaman
disajikan 1:1 karena ukuran huruf dan bidang termasuk yang sedang diuji.

Benih dikunci di protocol.md §4:
    benih = sha256("EXPERT-PAIR-03|" + sha256(briefs.md))

Pemetaan hanya ditulis ke `blind-key.json` dan tidak pernah dicetak. Kartu
disalin ke direktori berkode supaya nama lengan tidak terbaca dari DOM.

Pemakaian: python3 generate-blind.py
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys

BRIEF = ['T', 'G', 'K']


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


BENIH = hashlib.sha256(('EXPERT-PAIR-03|' + sha('briefs.md')
                        + '|amandemen-1').encode()).hexdigest()  # protocol.md Amandemen 1


def h(s):
    return int(hashlib.sha256((s + BENIH).encode()).hexdigest(), 16)


# ------------------------------------------------- gerbang manipulasi ------
if not os.path.exists('manipulation-receipt.json'):
    sys.exit('BERHENTI: jalankan cek-mekanisme.js lebih dulu (protocol.md §3).')
manip = json.load(open('manipulation-receipt.json', encoding='utf-8'))
if not manip.get('seluruh_manipulasi_mendarat'):
    sys.exit('BERHENTI: manipulasi tidak mendarat; run batal sebagai uji M4+M5.')

# ------------------------------------------------- kuitansi copy ------------
copy_receipt = {'_apa': 'kuitansi identitas copy antar-lengan EXPERT-PAIR-03',
                '_protocol_sha256': sha('protocol.md'),
                '_briefs_sha256': sha('briefs.md'),
                'per_brief': {}}
lulus = True
for b in BRIEF:
    k, e = f'runs/{b}-K/index.html', f'runs/{b}-E/index.html'
    t = subprocess.run(['python3', '../EXPERT-PAIR-02/text-identity.py', k, e],
                       capture_output=True, text=True)
    multiset = 'multiset kata identik: ya' in t.stdout
    aria = 'aria-label identik   : ya' in t.stdout
    vet = {a: json.load(open(f'runs/{b}-{a}/vet/vet-verdict.json', encoding='utf-8'))
           for a in ('K', 'E')}
    row = {'copy_multiset_identik': multiset, 'aria_identik': aria,
           'sha256': {'K': sha(k), 'E': sha(e)},
           'vet_sha_cocok': {a: vet[a].get('sha256Masukan') == sha(f'runs/{b}-{a}/index.html')
                             for a in ('K', 'E')}}
    row['lulus'] = multiset and aria and all(row['vet_sha_cocok'].values())
    lulus = lulus and row['lulus']
    copy_receipt['per_brief'][b] = row
copy_receipt['lulus_semua'] = lulus
copy_receipt['_catatan'] = ('Lulus berarti kata-kata kedua lengan identik sebagai '
                            'multiset dan vonis vet segar terhadap berkas final. '
                            'Ia tidak menyatakan apa pun tentang mutu.')
json.dump(copy_receipt, open('copy-receipt.json', 'w', encoding='utf-8'),
          indent=1, ensure_ascii=False)
if not lulus:
    sys.exit('BERHENTI: copy tidak identik atau vonis vet basi; lihat copy-receipt.json')

# ------------------------------------------------------------- board -------
diulang = sorted(BRIEF, key=lambda b: h(b + '-ulang'))[0]
urut = sorted(BRIEF, key=lambda b: h(b + '-urut'))
i0 = urut.index(diulang)
sah = []
for p in range(4):
    s = list(urut)
    s.insert(p, diulang)
    a, z = s.index(diulang), len(s) - 1 - s[::-1].index(diulang)
    if z - a >= 2:
        sah.append((p, s))
p, susun = sorted(sah, key=lambda x: h('sisip-' + str(x[0])))[0]

shutil.rmtree('blind/kartu', ignore_errors=True)
os.makedirs('blind/kartu', exist_ok=True)
banding, kunci = [], {}
terlihat = set()
for n, b in enumerate(susun, 1):
    pertama = b not in terlihat
    terlihat.add(b)
    kiri_E = (h(b + '-sisi') % 2 == 0) if pertama else (h(b + '-sisi') % 2 == 1)
    sisi = ('E', 'K') if kiri_E else ('K', 'E')
    kode = [f'{n}A', f'{n}B']
    for kd, arm in zip(kode, sisi):
        d = f'blind/kartu/{kd}'
        os.makedirs(d, exist_ok=True)
        shutil.copyfile(f'runs/{b}-{arm}/index.html', f'{d}/index.html')
        kunci[kd] = {'brief': b, 'lengan': arm, 'perbandingan': n,
                     'penyajian': 1 if pertama else 2}
    banding.append({'n': n, 'kode': kode})

bagian = '\n'.join(f"""
  <section class="bd" data-n="{c['n']}">
    <h2>Perbandingan {c['n']}</h2>
    <p class="tip">Dua versi dari satu brief yang sama, dengan kata-kata yang
    sama persis. Tekan kode untuk menukar halaman. Ukuran render 1:1.</p>
    <div class="tab">
      <button class="lihat" data-src="kartu/{c['kode'][0]}/index.html">{c['kode'][0]}</button>
      <button class="lihat" data-src="kartu/{c['kode'][1]}/index.html">{c['kode'][1]}</button>
    </div>
    <iframe title="Perbandingan {c['n']}"></iframe>
    <div class="jwb">
      <div class="row"><span class="q">Lebih authored / lebih sedikit terasa generic AI</span>
        <button class="pil" data-k="a" data-v="{c['kode'][0]}">{c['kode'][0]}</button>
        <button class="pil" data-k="a" data-v="{c['kode'][1]}">{c['kode'][1]}</button></div>
      <div class="row"><span class="q">Lebih layak dikirim</span>
        <button class="pil" data-k="b" data-v="{c['kode'][0]}">{c['kode'][0]}</button>
        <button class="pil" data-k="b" data-v="{c['kode'][1]}">{c['kode'][1]}</button>
        <button class="pil" data-k="b" data-v="sama">sama</button></div>
    </div>
  </section>""" for c in banding)

open('blind/judge.html', 'w', encoding='utf-8').write(f"""<!doctype html>
<html lang="id"><head><meta charset="utf-8"><title>EXPERT-PAIR-03 — board buta</title>
<style>
 body{{margin:0 0 130px;background:#15181A;color:#E6EAEC;font:15px/1.6 system-ui,sans-serif}}
 header{{padding:22px 28px;border-bottom:1px solid #2C3134}}
 h1{{font-size:19px;margin:0 0 8px}} h2{{font-size:16px;margin:0 0 4px}}
 header p{{margin:0 0 8px;color:#9AA4A9;max-width:96ch;font-size:14px}}
 header b{{color:#E6EAEC}}
 .bd{{padding:26px 28px;border-bottom:1px solid #2C3134}}
 .tip{{margin:0 0 14px;color:#9AA4A9;font-size:13.5px}}
 .tab{{display:flex;gap:10px;margin-bottom:14px}}
 .lihat{{font:600 14px system-ui;color:#E6EAEC;background:#22282B;
        border:1px solid #394044;padding:9px 22px;border-radius:3px;cursor:pointer}}
 .lihat.on{{background:#E6EAEC;color:#15181A;border-color:#E6EAEC}}
 iframe{{width:1440px;height:900px;border:1px solid #394044;background:#fff;display:block}}
 .jwb{{margin-top:16px;border:1px solid #394044;padding:14px 16px;border-radius:3px}}
 .row{{display:flex;align-items:center;gap:10px;flex-wrap:wrap}}
 .row+.row{{margin-top:10px}}
 .q{{font-size:13.5px;color:#9AA4A9;min-width:42ch}}
 .pil{{font:600 13.5px system-ui;color:#E6EAEC;background:#1B2124;
      border:1px solid #394044;padding:8px 18px;border-radius:3px;cursor:pointer}}
 .pil.on{{background:#4B8F6B;border-color:#4B8F6B;color:#fff}}
 .bar{{position:fixed;left:0;right:0;bottom:0;background:#0E1113;
      border-top:1px solid #2C3134;padding:14px 28px;display:flex;gap:14px;
      align-items:center;z-index:9}}
 .bar textarea{{flex:1;height:56px;background:#15181A;color:#E6EAEC;
      border:1px solid #394044;border-radius:3px;padding:8px 10px;
      font:13px/1.5 ui-monospace,monospace;resize:none}}
 .salin{{font:600 14px system-ui;color:#15181A;background:#E6EAEC;border:0;
      padding:14px 24px;border-radius:3px;cursor:pointer;white-space:nowrap}}
 .salin.ok{{background:#4B8F6B;color:#fff}}
 .sisa{{font-size:13px;color:#9AA4A9;white-space:nowrap}}
</style></head><body>
<header>
 <h1>EXPERT-PAIR-03 — board buta</h1>
 <p><b>Empat perbandingan.</b> Tiap satu memuat dua versi dari brief yang sama,
 dengan kata-kata <b>sama persis</b> — yang berbeda hanya tata letak, skala
 huruf, dan cara bidangnya memotong tepi layar.</p>
 <p>Tekan kode di atas untuk menukar halaman, lalu tekan jawabannya di kotak
 bawah tiap perbandingan. Setelah delapan jawaban terisi, tekan
 <b>Salin jawaban</b> di bilah bawah dan tempelkan ke percakapan.</p>
 <p>Lihat pada jendela selebar minimal 1440 px; render sengaja tidak diperkecil.</p>
</header>{bagian}
<div class="bar">
  <span class="sisa" id="sisa"></span>
  <textarea id="out" readonly></textarea>
  <button class="salin" id="salin">Salin jawaban</button>
</div>
<script>
 var jwb = {{}};
 document.querySelectorAll('.bd').forEach(function (s) {{
   var f = s.querySelector('iframe'), t = s.querySelectorAll('.lihat');
   function lihat(b) {{ t.forEach(function (x) {{ x.classList.remove('on'); }});
     b.classList.add('on'); f.src = b.dataset.src; }}
   t.forEach(function (b) {{ b.onclick = function () {{ lihat(b); }}; }});
   lihat(t[0]);
   var n = s.dataset.n;
   s.querySelectorAll('.pil').forEach(function (p) {{
     p.onclick = function () {{
       s.querySelectorAll('.pil[data-k="' + p.dataset.k + '"]')
        .forEach(function (x) {{ x.classList.remove('on'); }});
       p.classList.add('on');
       jwb[n + p.dataset.k] = p.dataset.v;
       susun();
     }};
   }});
 }});
 function susun() {{
   var n = document.querySelectorAll('.bd').length, bag = [], isi = 0;
   for (var i = 1; i <= n; i++) {{
     var a = jwb[i + 'a'] || '?', b = jwb[i + 'b'] || '?';
     if (jwb[i + 'a']) isi++; if (jwb[i + 'b']) isi++;
     bag.push(i + ': authored ' + a + ', kirim ' + b);
   }}
   document.getElementById('out').value = 'EXPERT-PAIR-03 — ' + bag.join(' · ');
   var sisa = n * 2 - isi;
   document.getElementById('sisa').textContent =
     sisa ? sisa + ' jawaban lagi' : 'lengkap';
 }}
 susun();
 document.getElementById('salin').onclick = function () {{
   var ta = document.getElementById('out');
   ta.removeAttribute('readonly'); ta.select(); ta.setSelectionRange(0, 99999);
   var ok = false;
   try {{ ok = document.execCommand('copy'); }} catch (e) {{}}
   if (!ok && navigator.clipboard) {{ navigator.clipboard.writeText(ta.value); ok = true; }}
   ta.setAttribute('readonly', '');
   var b = this;
   b.textContent = ok ? 'Tersalin' : 'Salin manual dari kotak';
   b.classList.toggle('ok', ok);
   setTimeout(function () {{ b.textContent = 'Salin jawaban'; b.classList.remove('ok'); }}, 2200);
 }};
</script></body></html>""")

json.dump({'_apa': 'Kunci buta EXPERT-PAIR-03. JANGAN DIBUKA sebelum verdict.json tersimpan.',
           '_benih': BENIH, '_diulang': diulang, '_susunan': susun,
           'kunci': kunci},
          open('blind-key.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

json.dump({'_apa': 'kuitansi board buta — sengaja TANPA pemetaan kode ke lengan',
           '_benih_rumus': 'sha256("EXPERT-PAIR-03|" + sha256(briefs.md) + "|amandemen-1")',
           '_benih': BENIH,
           'jumlah_perbandingan': len(banding),
           'kode': [c['kode'] for c in banding],
           'ada_satu_pasangan_diulang_dengan_sisi_tertukar': True,
           'protocol_sha256': sha('protocol.md'),
           'board_sha256': sha('blind/judge.html'),
           '_catatan': 'Perbandingan mana yang merupakan ulangan DISENGAJA tidak '
                       'ada di berkas ini. Menyebutkannya akan menghancurkan '
                       'justru lantai yang hendak diukur.'},
          open('blind/blind-receipt.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('manipulasi M4+M5 : mendarat semua')
print('copy identik     :', lulus)
print('board            : blind/judge.html')
print('kunci            : blind-key.json (tersegel — tidak dicetak)')
