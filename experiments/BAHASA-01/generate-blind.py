#!/usr/bin/env python3
"""Kuitansi manipulasi + board buta BAHASA-01.

Empat perbandingan berpasangan: tiga brief, ditambah satu pasangan yang diulang
dengan **sisi tertukar** untuk mengukur lantai (protocol.md §4). Halaman
disajikan 1:1, ditukar lewat tombol, karena ukuran huruf dan bidang termasuk
yang sedang diuji.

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

BENIH = 'BAHASA-01-blind-20260813'
BRIEF = ['M', 'B', 'W']
NAMA = {'M': 'mutu madu', 'B': 'sertifikasi benih padi', 'W': 'pengawetan bambu'}


def h(s):
    return int(hashlib.sha256((s + BENIH).encode()).hexdigest(), 16)


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


# ---------------------------------------------------------- manipulasi ------
def cek(p):
    r = subprocess.run(['node', '../BENTUK-01/cek-bahasa.js', p],
                       capture_output=True, text=True)
    return 'LOLOS' in r.stdout.split('\n')[0]


manip = {'_apa': 'kuitansi manipulasi BAHASA-01',
         '_protocol_sha256': sha('protocol.md'),
         '_briefs_sha256': sha('briefs.md'),
         'per_brief': {}}
lulus = True
for b in BRIEF:
    k, s = f'runs/{b}-K/index.html', f'runs/{b}-S/index.html'
    t = subprocess.run(['python3', '../EXPERT-PAIR-02/text-identity.py', k, s],
                       capture_output=True, text=True)
    multiset = 'multiset kata identik: ya' in t.stdout
    aria = 'aria-label identik   : ya' in t.stdout
    row = {'S_lolos_cek_bahasa': cek(s), 'K_gagal_cek_bahasa': not cek(k),
           'copy_multiset_identik': multiset, 'aria_identik': aria,
           'sha256': {'K': sha(k), 'S': sha(s)}}
    row['lulus'] = all([row['S_lolos_cek_bahasa'], row['K_gagal_cek_bahasa'],
                        multiset, aria])
    lulus = lulus and row['lulus']
    manip['per_brief'][b] = row
manip['lulus_semua'] = lulus
manip['_catatan'] = ('Lulus berarti manipulasi mendarat sesuai praregistrasi §3. '
                     'Ia tidak menyatakan apa pun tentang mutu.')
json.dump(manip, open('manipulation-receipt.json', 'w', encoding='utf-8'),
          indent=1, ensure_ascii=False)
if not lulus:
    print('BERHENTI: manipulasi tidak mendarat; lihat manipulation-receipt.json',
          file=sys.stderr)
    sys.exit(1)

# ------------------------------------------------------------- board -------
diulang = sorted(BRIEF, key=lambda b: h(b + '-ulang'))[0]
urut = sorted(BRIEF, key=lambda b: h(b + '-urut'))
# sisipkan ulangan pada posisi terjauh dari kemunculan pertama
i0 = urut.index(diulang)
sisip = 3 if i0 == 0 else (0 if i0 == 2 else 3)
susun = list(urut)
susun.insert(sisip, diulang)

os.makedirs('blind/kartu', exist_ok=True)
banding, kunci = [], {}
for n, b in enumerate(susun, 1):
    ulangan = (b == diulang) and (susun.index(b) != n - 1 or susun.count(b) > 1
                                  and n - 1 != susun.index(b))
    # sisi: penyajian pertama pakai hash; penyajian kedua WAJIB tertukar
    pertama = n - 1 == susun.index(b)
    kiri_S = (h(f'{b}-sisi') % 2 == 0) if pertama else (h(f'{b}-sisi') % 2 == 1)
    sisi = [('S', 'K') if kiri_S else ('K', 'S')][0]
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
<html lang="id"><head><meta charset="utf-8"><title>BAHASA-01 — board buta</title>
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
 <h1>BAHASA-01 — board buta</h1>
 <p><b>Empat perbandingan.</b> Tiap satu memuat dua versi dari brief yang sama,
 dengan kata-kata <b>sama persis</b> — yang berbeda hanya tata letak, bentuk,
 dan tipografinya.</p>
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
   document.getElementById('out').value = 'BAHASA-01 — ' + bag.join(' · ');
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

json.dump({'_apa': 'Kunci buta BAHASA-01. JANGAN DIBUKA sebelum verdict.json tersimpan.',
           '_benih': BENIH, '_diulang': diulang, '_susunan': susun,
           'kunci': kunci},
          open('blind-key.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

json.dump({'_apa': 'kuitansi board buta — sengaja TANPA pemetaan kode ke lengan',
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

print('manipulasi: lulus semua ->', lulus)
print('board     : blind/judge.html')
print('kunci     : blind-key.json (tersegel — tidak dicetak)')
