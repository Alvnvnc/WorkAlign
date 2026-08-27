#!/usr/bin/env python3
"""Bangun board buta EXPERT-PAIR-02 dan kunci tersegelnya.

Kode dan urutan tampil ditentukan sha256, bukan pilihan penyusun. Skrip ini
menulis pemetaan HANYA ke `blind-key.json`; ia tidak pernah mencetaknya ke
keluaran, dan `blind/blind-receipt.json` sengaja memuat algoritma serta hash
tanpa satu pun pasangan kode->versi.

Board menukar halaman pada ukuran 1:1 dan TIDAK memperkecilnya. Alasannya
mengikat: readability adalah salah satu sumbu treatment (lengan H), jadi menilai
lewat render terskala akan mengukur hal lain.

Pemakaian: python3 generate-blind.py
"""
import hashlib
import html as H
import json
import os

BENIH = 'EXPERT-PAIR-02-blind-20260813'
BRIEF = ['B1', 'B2', 'B3']
VERSI = ['K', 'H', 'M']


def h(s):
    return hashlib.sha256((s + BENIH).encode()).hexdigest()


def sha_berkas(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


# --- kode global: 9 halaman diurut hash, lalu diberi P01..P09 ----------------
semua = [(b, v) for b in BRIEF for v in VERSI]
kode = {bv: f'P{i + 1:02d}'
        for i, bv in enumerate(sorted(semua, key=lambda bv: h(bv[0] + bv[1])))}

# --- kelompok: ketiga brief juga diacak namanya -----------------------------
label = dict(zip(sorted(BRIEF, key=lambda b: h(b + '-kelompok')), ['A', 'B', 'C']))

# --- urutan tampil di dalam kelompok ---------------------------------------
urut = {b: sorted(VERSI, key=lambda v: h(b + v + '-tampil')) for b in BRIEF}

os.makedirs('blind', exist_ok=True)

kartu = []
for b in sorted(BRIEF, key=lambda b: label[b]):
    kartu.append({
        'kelompok': label[b],
        'kode': [kode[(b, v)] for v in urut[b]],
        'berkas': [f'../runs/{b}-{v}/index.html' for v in urut[b]],
    })

# ---------------------------------------------------------------- board -----
bagian = []
for k in kartu:
    tombol = '\n'.join(
        f'      <button data-src="{H.escape(s)}" data-kode="{c}">{c}</button>'
        for c, s in zip(k['kode'], k['berkas']))
    bagian.append(f"""
  <section class="kel" id="kel-{k['kelompok']}">
    <h2>Kelompok {k['kelompok']}</h2>
    <p class="tip">Tiga versi dari satu brief yang sama. Tekan kode untuk
    menukar halaman. Ukuran render 1:1 — jangan menilai lewat jendela sempit.</p>
    <div class="tab">
{tombol}
    </div>
    <iframe title="Kelompok {k['kelompok']}"></iframe>
  </section>""")

judge = """<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>EXPERT-PAIR-02 — board buta</title>
<style>
 body{margin:0;background:#15181A;color:#E6EAEC;
      font:15px/1.6 system-ui,-apple-system,sans-serif}
 header{padding:22px 28px;border-bottom:1px solid #2C3134}
 h1{font-size:19px;margin:0 0 8px}
 header p{margin:0;color:#9AA4A9;max-width:92ch;font-size:14px}
 header b{color:#E6EAEC}
 .kel{padding:26px 28px;border-bottom:1px solid #2C3134}
 h2{font-size:16px;margin:0 0 4px}
 .tip{margin:0 0 14px;color:#9AA4A9;font-size:13.5px}
 .tab{display:flex;gap:10px;margin-bottom:14px}
 button{font:600 14px system-ui;color:#E6EAEC;background:#22282B;
        border:1px solid #394044;padding:9px 20px;border-radius:3px;cursor:pointer}
 button.on{background:#E6EAEC;color:#15181A;border-color:#E6EAEC}
 iframe{width:1440px;height:900px;border:1px solid #394044;background:#fff;
        display:block}
 footer{padding:24px 28px;color:#9AA4A9;font-size:13.5px;max-width:92ch}
</style></head>
<body>
<header>
 <h1>EXPERT-PAIR-02 — board buta</h1>
 <p>Tiga kelompok, tiga versi tiap kelompok. Kode dan urutan ditentukan sha256.
 Beri <b>dua urutan terpisah</b> untuk tiap kelompok:
 <b>(1) mana yang paling authored / paling sedikit terasa generic AI</b>, dan
 <b>(2) mana yang paling layak dikirim</b>. Vonis disimpan sebelum kunci dibuka.
 Lihat pada jendela selebar minimal 1440 px; render sengaja tidak diperkecil
 karena keterbacaan termasuk yang sedang diuji.</p>
</header>
__BAGIAN__
<footer>Setelah selesai, sebutkan urutannya sebagai kode, contoh
 &ldquo;Kelompok A authored: P04 &gt; P09 &gt; P02; layak kirim: P09 &gt; P04 &gt; P02&rdquo;.</footer>
<script>
 document.querySelectorAll('.kel').forEach(function (kel) {
   var f = kel.querySelector('iframe');
   var t = kel.querySelectorAll('button');
   function pilih(b) {
     t.forEach(function (x) { x.classList.remove('on'); });
     b.classList.add('on');
     f.src = b.dataset.src;
   }
   t.forEach(function (b) { b.onclick = function () { pilih(b); }; });
   pilih(t[0]);
 });
</script>
</body></html>
"""
open('blind/judge.html', 'w', encoding='utf-8').write(
    judge.replace('__BAGIAN__', '\n'.join(bagian)))

# ------------------------------------------------------------------ kunci ---
json.dump({
    '_apa': 'Kunci buta EXPERT-PAIR-02. DIKUNCI SEBELUM satu vonis pun masuk. '
            'JANGAN DIBUKA sebelum verdict.json tersimpan.',
    '_benih': BENIH,
    '_aturan': 'kode global = urut sha256(brief+versi+benih) -> P01..P09; '
               'label kelompok = urut sha256(brief+"-kelompok"+benih); '
               'urutan tampil = urut sha256(brief+versi+"-tampil"+benih)',
    'kunci': {kode[(b, v)]: {'brief': b, 'versi': v, 'kelompok': label[b],
                             'sha256': sha_berkas(f'runs/{b}-{v}/index.html')}
              for b in BRIEF for v in VERSI},
}, open('blind-key.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

# --------------------------------------------------------------- kuitansi ---
json.dump({
    '_apa': 'kuitansi board buta — sengaja TANPA pemetaan kode ke versi',
    '_benih': BENIH,
    'jumlah_kartu': len(semua),
    'kelompok': [{'kelompok': k['kelompok'], 'kode': k['kode']} for k in kartu],
    'protocol_sha256': sha_berkas('protocol.md'),
    'briefs_sha256': sha_berkas('briefs.md'),
    'board_sha256': sha_berkas('blind/judge.html'),
    '_catatan': 'Render 1:1, tidak diperkecil, karena keterbacaan adalah salah '
                'satu sumbu treatment.',
}, open('blind/blind-receipt.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)

print('board  : blind/judge.html')
print('kunci  : blind-key.json (tersegel — tidak dicetak)')
print('kuitansi: blind/blind-receipt.json')
