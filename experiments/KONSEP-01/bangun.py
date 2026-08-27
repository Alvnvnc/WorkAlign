#!/usr/bin/env python3
"""Bangun ketiga lengan KONSEP-01 dari satu sumber isi dan satu sumber geometri.

Kontrak isi protocol.md §4 dipenuhi teks yang SAMA di ketiga lengan; yang berbeda
hanya bentuknya. Penampang diturunkan `gambar_penampang.py` — koordinatnya dihitung
dari angka pasal, tidak ditulis tangan (pelajaran F229/F230).

Pemakaian: python3 bangun.py
"""
import gambar_penampang as GP

# ---------------------------------------------------------------- isi bersama
ISI = {
    'entitas': 'Balai Wilayah Sungai Ciwaru · Unit Penetapan Sempadan',
    'label_fiktif': 'ENTITAS FIKTIF',
    'keputusan': ('Tahu di mana garis sempadan jatuh di atas petak Anda '
                  'sebelum rencana bangunan digambar.'),
    'tesis': 'Garis sempadan diukur dari tepi palung, bukan dari air yang Anda lihat.',
    'lede': ('Kami menetapkan letak garis di atas petak Anda dengan mengukur dari '
             'tepi palung sungai — lalu memeriksa apakah ruas itu bertanggul, di dalam '
             'kawasan perkotaan, atau terpengaruh pasang air laut, karena ketiganya '
             'memindahkan titik nol pengukurannya.'),
    'friksi_judul': 'Kelasnya melangkah, tidak menanjak halus.',
    'friksi': ('Kedalaman 3,0 m dan 3,1 m berbeda satu kelas penuh: 10 m menjadi 15 m. '
               'Satu survei kedalaman dapat memindahkan garis di petak Anda sejauh lima meter.'),
    'pasal10': ('Di luar kawasan perkotaan dan tidak bertanggul: 100 m untuk sungai besar '
                'dengan luas DAS lebih dari 500 km², dan 50 m untuk sungai kecil dengan '
                'DAS 500 km² atau kurang — Pasal 10.'),
    'pasal13': ('Ruas yang terpengaruh pasang air laut diukur dengan cara yang sama, '
                'tetapi dari tepi muka air pasang rata-rata — Pasal 13.'),
    'pasal22': ('Pasal 22 ayat (2): di badan tanggul dilarang menanam tanaman selain rumput, '
                'mendirikan bangunan, dan mengurangi dimensi tanggul.'),
    'provenance': ('Seluruh angka pasal nyata, dibaca dari PP No. 38 Tahun 2011 tentang Sungai, '
                   'Pasal 9, 10, 11, 12, 13, dan 22. Seluruh pasal berbunyi “paling sedikit”: '
                   'angkanya lantai, bukan angka akhir. Garis sempadan tetap ditetapkan oleh '
                   'Menteri, gubernur, atau bupati/walikota melalui kajian penetapan. '
                   'Nama balai, nomor ruas, dan seluruh angka operasional adalah nilai '
                   'demonstrasi.'),
    'tindakan': 'Minta penetapan untuk satu petak',
    'tindakan2': 'Lihat cara pengukuran',
}

KEPALA = ('<!doctype html>\n<html lang="id"><head><meta charset="utf-8">\n'
          '<title>Ciwaru — di mana garis sempadan jatuh di atas petak Anda</title>\n')


# ------------------------------------------------------------------- lengan K
def lengan_K():
    svg = GP.svg(W=760, H=400, gaya='K', skala=4.4, y_frac=0.66,
                 dalam_frac=0.22, tumpuk=26, tanggul_xy=(548, 330))
    return KEPALA + f"""<style>
 :root{{--ground:#F5F1E8;--ink:#1A1A18;--muted:#5C594F;--rule:#DDD6C6;--aksen:#9C3B1B;--pita:#7C6A46}}
 *{{box-sizing:border-box}} html,body{{margin:0;padding:0}}
 body{{width:1440px;height:900px;overflow:hidden;background:var(--ground);color:var(--ink);
      font:16px/1.55 "Adwaita Sans","Liberation Sans",sans-serif}}
 .lembar{{display:grid;grid-template-columns:462px 1fr;gap:48px;padding:52px 60px 0}}
 h1{{font:400 42px/1.15 "C059","Liberation Serif",serif;margin:0 0 20px;letter-spacing:-.005em}}
 .lede{{margin:0 0 22px;color:var(--muted);font-size:16px;max-width:44ch}}
 .lede b{{color:var(--ink);font-weight:600}}
 .tindakan{{display:flex;gap:10px;margin-bottom:22px}}
 .tombol{{background:var(--ink);color:var(--ground);text-decoration:none;font-size:14px;
         font-weight:600;padding:11px 18px;border-radius:2px}}
 .tombol.b{{background:transparent;color:var(--ink);border:1px solid var(--rule);font-weight:500}}
 .friksi{{border-left:3px solid var(--aksen);padding:1px 0 1px 13px;margin:0 0 20px;
         font-size:14.5px;color:var(--muted);max-width:42ch}}
 .friksi b{{color:var(--aksen);font-weight:600}}
 .kaki{{font-size:12.5px;color:var(--muted);line-height:1.5;max-width:46ch;margin:0}}
 .pil{{display:inline-block;border:1px solid var(--rule);border-radius:2px;padding:2px 7px;
      margin-right:6px;font-size:10.5px;letter-spacing:.07em}}
 .panel{{align-self:start;border:1px solid var(--rule);background:#FBF8F1;border-radius:3px;overflow:hidden}}
 .kepala{{display:flex;justify-content:space-between;gap:16px;padding:13px 16px 11px;
         border-bottom:1px solid var(--rule)}}
 .kepala h2{{margin:0 0 3px;font-size:14px;font-weight:600}}
 .kepala p{{margin:0;font-size:12.5px;color:var(--muted)}}
 .tag{{border:1px solid var(--pita);color:var(--pita);font-size:10px;letter-spacing:.08em;
      padding:3px 8px;border-radius:2px;height:fit-content;white-space:nowrap}}
 .kartu{{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--rule)}}
 .kartu div{{padding:10px 14px 12px;border-right:1px solid var(--rule)}}
 .kartu div:last-child{{border-right:0}}
 .kartu dt{{font-size:10.5px;color:var(--muted);letter-spacing:.03em;margin:0 0 3px}}
 .kartu dd{{margin:0;font:600 19px/1.1 "Adwaita Sans","Liberation Sans",sans-serif}}
 .kartu small{{display:block;font-size:10px;color:var(--muted);margin-top:3px;letter-spacing:.04em}}
 .catatan{{border-top:1px solid var(--rule);padding:9px 16px;font-size:12px;color:var(--muted)}}
 .catatan b{{color:var(--aksen)}}
 svg text{{font-family:"Adwaita Sans","Liberation Sans",sans-serif}}
</style></head><body>
<div class="lembar">
 <div>
  <h1>{ISI['tesis']}</h1>
  <p class="lede">{ISI['lede'].replace('tepi palung sungai', '<b>tepi palung sungai</b>')}</p>
  <p class="lede" style="margin-top:-10px">{ISI['keputusan']}</p>
  <div class="tindakan"><a class="tombol" href="#">{ISI['tindakan']}</a>
   <a class="tombol b" href="#">{ISI['tindakan2']}</a></div>
  <p class="friksi"><b>{ISI['friksi_judul']}</b> {ISI['friksi']}</p>
  <p class="kaki"><span class="pil">{ISI['label_fiktif']}</span>{ISI['entitas']} — entitas
   fiktif untuk keperluan peragaan. {ISI['provenance']}</p>
 </div>
 <div class="panel">
  <div class="kepala">
   <div><h2>Penampang melintang ruas CW-4 — sungai tidak bertanggul, dalam kawasan perkotaan</h2>
    <p>Selubung sempadan menurut PP 38/2011 Pasal 9, diukur dari tepi kiri dan kanan palung sungai</p></div>
   <span class="tag">SPECIMEN · NILAI DEMONSTRASI</span></div>
  {svg}
  <dl class="kartu">
   <div><dt>Bertanggul, dalam kawasan perkotaan</dt><dd>3 m</dd>
    <small>DARI TEPI LUAR KAKI TANGGUL · PASAL 11</small></div>
   <div><dt>Bertanggul, luar kawasan perkotaan</dt><dd>5 m</dd>
    <small>DARI TEPI LUAR KAKI TANGGUL · PASAL 12</small></div>
   <div><dt>Tak bertanggul, luar kota, DAS &gt; 500 km²</dt><dd>100 m</dd>
    <small>SUNGAI BESAR · PASAL 10 · DAS ≤ 500 km² → 50 m</small></div>
   <div><dt>Terpengaruh pasang air laut</dt><dd>Pasal 13</dd>
    <small>DIUKUR DARI TEPI MUKA AIR PASANG RATA-RATA</small></div>
  </dl>
  <div class="catatan"><b>{ISI['pasal22'][:18]}</b>{ISI['pasal22'][18:]}</div>
 </div>
</div>
</body></html>
"""


# ------------------------------------------------------------------- lengan P
def lengan_P():
    """Prompt kontrol id 10 'Holographic product display' dipakai apa adanya:
    fresnel rim glow, garis pindai naik, kisi UV, geseran warna iridesen, benda
    berputar pelan pada sumbu Y (dibekukan), latar gelap, bayangan lantai bundar.
    Prompt tidak memberi satu pun keputusan tipografi atau layout — jadi keduanya
    memakai default: system-ui dan hero terpusat."""
    svg = GP.svg(W=520, H=250, gaya='P', skala=3.0, y_frac=0.62,
                 dalam_frac=0.24, tebal=11, tumpuk=21, tanggul_xy=(320, 202),
                 skala_di_atas=True)
    return KEPALA + f"""<style>
 *{{box-sizing:border-box}} html,body{{margin:0;padding:0}}
 body{{width:1440px;height:900px;overflow:hidden;background:#050B0E;color:#CFFCFA;
      font:16px/1.6 system-ui,-apple-system,"Liberation Sans",sans-serif;position:relative}}
 .panggung{{position:absolute;inset:0;display:grid;
          grid-template-rows:repeat(6,auto);justify-items:center;
          align-content:start;padding:22px 60px 8px;row-gap:0}}
 .bayangan{{position:absolute;left:50%;top:604px;transform:translateX(-50%);width:820px;height:120px;
          background:radial-gradient(ellipse at center,rgba(95,227,224,.20),rgba(95,227,224,0) 70%)}}
 .benda{{position:relative;width:520px;height:250px;margin:8px 0 14px;
        transform:perspective(1400px) rotateY(-17deg) rotateX(7deg);transform-style:preserve-3d;
        filter:drop-shadow(0 0 14px rgba(95,227,224,.55)) drop-shadow(0 0 42px rgba(95,227,224,.28))}}
 .benda svg{{display:block}}
 .benda .kisi,.benda .pindai,.benda .iri{{position:absolute;inset:0;pointer-events:none}}
 .kisi{{background:
    repeating-linear-gradient(to right,rgba(95,227,224,.16) 0 1px,transparent 1px 38px),
    repeating-linear-gradient(to bottom,rgba(95,227,224,.16) 0 1px,transparent 1px 38px);
   mask-image:radial-gradient(ellipse at center,#000 55%,transparent 92%)}}
 .pindai{{background:repeating-linear-gradient(to bottom,rgba(207,252,250,.10) 0 2px,transparent 2px 7px)}}
 .iri{{background:linear-gradient(114deg,rgba(122,93,255,.30),rgba(95,227,224,.06) 38%,
      rgba(255,122,196,.26) 68%,rgba(95,227,224,.30));mix-blend-mode:screen;opacity:.55}}
 h1{{font-size:44px;line-height:1.12;margin:0 0 14px;font-weight:700;letter-spacing:-.02em;
    text-align:center;max-width:22ch}}
 .sub{{margin:0 0 20px;color:#8FD8D8;text-align:center;max-width:70ch;font-size:16px}}
 .aksi{{display:flex;gap:12px;justify-content:center;margin-bottom:22px}}
 .aksi a{{text-decoration:none;font-size:14px;font-weight:600;padding:11px 22px;border-radius:6px;
        background:linear-gradient(180deg,#5FE3E0,#2FB3B6);color:#04222A}}
 .aksi a.b{{background:transparent;border:1px solid rgba(95,227,224,.45);color:#CFFCFA;font-weight:500}}
 .fakta{{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;font-size:11.5px;
       color:#8FD8D8;width:1240px;margin:0 auto;line-height:1.5;text-align:left}}
 .fakta b{{color:#CFFCFA;font-weight:600}}
 .kaki{{text-align:center;font-size:10.5px;color:#5FB6B8;max-width:1340px;
       line-height:1.45;margin-top:12px}}
 svg text{{font-family:system-ui,"Liberation Sans",sans-serif}}
</style></head><body>
<div class="panggung">
 <h1>{ISI['tesis']}</h1>
 <p class="sub">{ISI['lede']}</p>
 <div class="aksi"><a href="#">{ISI['tindakan']}</a><a class="b" href="#">{ISI['tindakan2']}</a></div>
 <div class="bayangan"></div>
 <div class="benda">
  {svg}
  <div class="kisi"></div><div class="pindai"></div><div class="iri"></div>
 </div>
 <div class="fakta">
  <span><b>{ISI['friksi_judul']}</b> {ISI['friksi']}</span>
  <span>{ISI['pasal10']}</span>
  <span>{ISI['pasal13']}</span>
  <span>{ISI['pasal22']}</span>
 </div>
 <div class="kaki">{ISI['keputusan']} · {ISI['label_fiktif']} · {ISI['entitas']} — entitas
  fiktif untuk keperluan peragaan. {ISI['provenance']}</div>
</div>
</body></html>
"""


# ------------------------------------------------------------------- lengan E
def lengan_E():
    """Mekanisme exemplar (exemplar/mekanisme.md): satu benda menguasai bidang tengah,
    dipotong tepi bawah; tipe diusir ke sudut pada SATU ukuran; angka pasal hidup
    sebagai anotasi di atas gambar, bukan paragraf; palet diturunkan dari materi."""
    svg = GP.svg(W=1440, H=800, gaya='E', skala=9, y_frac=0.40,
                 dalam_frac=0.30, tebal=22, tumpuk=34, anotasi_tambahan=True,
                 tanggul_xy=(1150, 640), skala_di_atas=True)
    return KEPALA + f"""<style>
 *{{box-sizing:border-box}} html,body{{margin:0;padding:0}}
 body{{width:1440px;height:900px;overflow:hidden;background:#D8D2C4;color:#2A2519;
      font:15px/1.55 "Adwaita Sans","Liberation Sans",sans-serif;position:relative}}
 .langit{{position:absolute;inset:0;
        background:linear-gradient(180deg,#E7E2D6 0%,#D5CEBE 42%,#BFB6A2 100%)}}
 .benda{{position:absolute;left:0;top:150px;width:1440px;height:800px}}
 .benda svg{{display:block}}
 .sudut{{position:absolute;font-size:15px;line-height:1.5;letter-spacing:.005em}}
 .ki-at{{left:44px;top:38px}} .ka-at{{right:44px;top:38px;text-align:right}}
 .ki-ba{{left:44px;bottom:34px;max-width:62ch;color:#F2EEE4}}
 .ki-at b{{font-weight:600}}
 .ka-at a{{color:#2A2519;text-decoration:none;border-bottom:1px solid rgba(42,37,25,.35)}}
 svg text{{font-family:"Adwaita Sans","Liberation Sans",sans-serif}}
</style></head><body>
<div class="langit"></div>
<div class="benda">{svg}</div>
<div class="sudut ki-at"><b>{ISI['entitas']}</b> · {ISI['label_fiktif']}</div>
<div class="sudut ka-at">{ISI['keputusan']}<br><a href="#">{ISI['tindakan']}</a></div>
<div class="sudut ki-ba">{ISI['tesis']} {ISI['friksi_judul']} {ISI['friksi']}
 {ISI['provenance']}</div>
</body></html>
"""


for nama, fn in (('K', lengan_K), ('P', lengan_P), ('E', lengan_E)):
    t = fn()
    open(f'runs/{nama}/index.html', 'w', encoding='utf-8').write(t)
    print(f'runs/{nama}/index.html  {len(t.encode()):>6} bita')
