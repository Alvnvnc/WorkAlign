#!/usr/bin/env python3
"""Board LANTAI-03 — sesi ketiga, hari kalender BERBEDA; instrumen identik.

Sepuluh perbandingan: pasangan identik (4 penyajian), pasangan jauh (3), dan
pasangan dekat (3). Instrumen identik dengan F258/F262/F263/F264: render 1:1,
satu pertanyaan, pilihan biner tanpa opsi "sama".

Beda dari LANTAI-02 hanya: benih, urutan, sisi, hari — dan papan kini menuliskan
stempel waktu peramban ke dalam teks yang disalin (protocol.md §2 penguatan 2).

Kartu ditambal ke ukuran bita seragam supaya ukuran berkas tidak membocorkan
apa pun. Artefak asli run lain tidak disentuh.

Pemakaian: python3 generate-board.py
"""
import hashlib
import json
import os
import shutil

E = '/home/alvn/Documents/Riset/Workalign/experiments'
PASANGAN = {
    'I': (f'{E}/BAHASA-01/runs/W-K/index.html', f'{E}/BAHASA-01/runs/W-K/index.html', 4),
    'J': (f'{E}/EXPERT-PAIR-02/runs/B2-K/index.html', f'{E}/EXPERT-PAIR-02/runs/B2-H/index.html', 3),
    'D': (f'{E}/EXPERT-PAIR-03/runs/G-K/index.html', f'{E}/EXPERT-PAIR-03/runs/G-E/index.html', 3),
}
PADDING = 16000


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


BENIH = hashlib.sha256(('LANTAI-03|' + sha('protocol.md')).encode()).hexdigest()


def h(s):
    return int(hashlib.sha256((s + BENIH).encode()).hexdigest(), 16)


# ---- susun urutan: penyajian pasangan yang sama tidak pernah berdempetan ----
antre = []
for k, (_, _, n) in PASANGAN.items():
    antre += [(k, i) for i in range(n)]
susun = []
sisa = sorted(antre, key=lambda x: h(f'{x[0]}-{x[1]}-urut'))
while sisa:
    for i, kand in enumerate(sisa):
        if not susun or kand[0] != susun[-1][0]:
            susun.append(sisa.pop(i))
            break
    else:                                   # hanya tersisa pasangan yang sama
        susun.append(sisa.pop(0))
for a, b in zip(susun, susun[1:]):
    assert a[0] != b[0], 'dua penyajian pasangan yang sama berdempetan'

# ---- kartu ----
shutil.rmtree('board/kartu', ignore_errors=True)
os.makedirs('board/kartu', exist_ok=True)
kunci, banding = {}, []
for n, (pas, ke) in enumerate(susun, 1):
    kiri, kanan, _ = PASANGAN[pas]
    # sisi bergantian: penyajian genap menukar
    if ke % 2 == 1:
        kiri, kanan = kanan, kiri
    kode = [f'{n}A', f'{n}B']
    for kd, src in zip(kode, (kiri, kanan)):
        d = f'board/kartu/{kd}'
        os.makedirs(d, exist_ok=True)
        isi = open(src, 'rb').read().split(b'\n<!-- penyama ukuran')[0]
        if not isi.endswith(b'\n'):
            isi += b'\n'
        sisa_bita = PADDING - len(isi) - len(b'<!-- penyama ukuran  -->\n')
        assert sisa_bita >= 0, f'PADDING terlalu kecil untuk {src}'
        open(f'{d}/index.html', 'wb').write(
            isi + b'<!-- penyama ukuran ' + b' ' * sisa_bita + b' -->\n')
        kunci[kd] = {'pasangan': pas, 'penyajian': ke + 1, 'sumber': src,
                     'sha256_sumber': sha(src)}
    banding.append({'n': n, 'kode': kode})

bagian = '\n'.join(f"""
  <section class="bd" data-n="{c['n']}">
    <h2>Perbandingan {c['n']} dari 10</h2>
    <p class="tip">Tekan kode untuk menukar halaman. Ukuran render 1:1. Jawab
    dengan kesan pertama; tidak apa-apa bila terasa sulit dipisahkan.</p>
    <div class="tab">
      <button class="lihat" data-src="kartu/{c['kode'][0]}/index.html">{c['kode'][0]}</button>
      <button class="lihat" data-src="kartu/{c['kode'][1]}/index.html">{c['kode'][1]}</button>
    </div>
    <iframe title="Perbandingan {c['n']}"></iframe>
    <div class="jwb">
      <div class="row"><span class="q">Lebih authored / lebih sedikit terasa generic AI</span>
        <button class="pil" data-v="{c['kode'][0]}">{c['kode'][0]}</button>
        <button class="pil" data-v="{c['kode'][1]}">{c['kode'][1]}</button></div>
    </div>
  </section>""" for c in banding)

open('board/judge.html', 'w', encoding='utf-8').write(f"""<!doctype html>
<html lang="id"><head><meta charset="utf-8"><title>LANTAI-03 — board</title>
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
 <h1>LANTAI-03 — board</h1>
 <p><b>Sepuluh perbandingan, satu pertanyaan tiap satu — sesi ketiga.</b> Ini bukan
 uji halaman: yang sedang diukur adalah <b>seberapa stabil jawabannya dari hari ke
 hari</b>. Tidak ada halaman baru di sini, dan tidak ada yang bisa menang.</p>
 <p>Sebagian perbandingan akan terasa pernah Anda lihat — memang pernah, dua hari
 lalu. <b>Jangan mencoba mengingat jawaban lama</b>; kalau ingatan itu muncul,
 biarkan saja, lalu jawab dengan apa yang Anda lihat sekarang.</p>
 <p>Beberapa perbandingan sengaja sulit, dan beberapa mungkin terasa mustahil
 dipisahkan. Itu bagian dari pengukuran — pilih saja yang terasa lebih tepat,
 jangan menahan diri karena ragu. Tidak ada opsi "sama", dan itu disengaja.</p>
 <p>Setelah sepuluh jawaban terisi, tekan <b>Salin jawaban</b> dan tempelkan ke
 percakapan. Teks yang tersalin memuat stempel waktu pengisian — biarkan ia ikut.
 Lihat pada jendela selebar minimal 1440 px.</p>
</header>{bagian}
<div class="bar">
  <span class="sisa" id="sisa"></span>
  <textarea id="out" readonly></textarea>
  <button class="salin" id="salin">Salin jawaban</button>
</div>
<script>
 var jwb = {{}};
 function stempel() {{
   var d = new Date(), p = function (n) {{ return (n < 10 ? '0' : '') + n; }};
   var o = -d.getTimezoneOffset(), s = o < 0 ? '-' : '+';
   o = Math.abs(o);
   return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' +
     p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()) +
     s + p(Math.floor(o / 60)) + ':' + p(o % 60);
 }}
 document.querySelectorAll('.bd').forEach(function (s) {{
   var f = s.querySelector('iframe'), t = s.querySelectorAll('.lihat');
   function lihat(b) {{ t.forEach(function (x) {{ x.classList.remove('on'); }});
     b.classList.add('on'); f.src = b.dataset.src; }}
   t.forEach(function (b) {{ b.onclick = function () {{ lihat(b); }}; }});
   lihat(t[0]);
   var n = s.dataset.n;
   s.querySelectorAll('.pil').forEach(function (p) {{
     p.onclick = function () {{
       s.querySelectorAll('.pil').forEach(function (x) {{ x.classList.remove('on'); }});
       p.classList.add('on');
       jwb[n] = p.dataset.v;
       susun();
     }};
   }});
 }});
 function susun() {{
   var n = document.querySelectorAll('.bd').length, bag = [], isi = 0;
   for (var i = 1; i <= n; i++) {{
     var a = jwb[i] || '?';
     if (jwb[i]) isi++;
     bag.push(i + ': ' + a);
   }}
   var sisa = n - isi;
   document.getElementById('out').value = 'LANTAI-03 — ' + bag.join(' · ') +
     (sisa ? '' : ' | diisi ' + stempel());
   document.getElementById('sisa').textContent =
     sisa ? sisa + ' jawaban lagi' : 'lengkap';
 }}
 susun();
 document.getElementById('salin').onclick = function () {{
   susun();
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

json.dump({'_apa': 'Kunci LANTAI-03. JANGAN DIBUKA sebelum verdict.json tersimpan.',
           '_benih': BENIH, '_susunan': susun, 'kunci': kunci},
          open('board-key.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

json.dump({'_apa': 'kuitansi board LANTAI-03 — sengaja TANPA pemetaan kode ke pasangan',
           '_benih_rumus': 'sha256("LANTAI-03|" + sha256(protocol.md))',
           '_benih': BENIH,
           'jumlah_perbandingan': len(banding),
           'kode': [c['kode'] for c in banding],
           'ukuran_kartu_seragam_bita': PADDING,
           'protocol_sha256': sha('protocol.md'),
           'generator_sha256': sha(__file__),
           'analyzer_sha256_sebelum_vonis': sha('analyze-lantai3.py'),
           'jurnal_sha256': sha('../../halusinasi/97.md'),
           'board_sha256': sha('board/judge.html'),
           '_catatan': 'Pasangan mana yang identik, jauh, atau dekat DISENGAJA tidak '
                       'ada di berkas ini. analyzer_sha256_sebelum_vonis membuktikan '
                       'skrip analisis sudah ada sebelum satu jawaban masuk.'},
          open('board/board-receipt.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('board :', 'board/judge.html', f'({len(banding)} perbandingan)')
print('kunci :', 'board-key.json (tersegel — tidak dicetak)')
