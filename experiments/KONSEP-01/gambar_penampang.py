#!/usr/bin/env python3
"""Generator penampang melintang sempadan — SATU sumber geometri untuk ketiga lengan.

Pelajaran F229/F230: grafik yang koordinatnya ditulis tangan dapat menyatakan
kebalikan datanya sambil lolos seluruh pemeriksaan. Maka setiap koordinat di sini
DITURUNKAN dari angka pasal PP 38/2011 lewat satu skala, dan `geometri()`
mengembalikannya supaya dapat diperiksa mesin (`cek-gambar.py`).

Skala boleh berbeda antar-lengan — itu keputusan gambar, dan tiap lengan mencetak
skalanya sendiri di gambarnya. Yang TIDAK boleh berbeda adalah angka meternya.
"""

PALUNG_LEBAR_M = 60
KELAS = [(10, "kedalaman ≤ 3 m", "a"),
         (15, "kedalaman > 3 m s.d. 20 m", "b"),
         (30, "kedalaman > 20 m", "c")]
TANGGUL_M = 3

GAYA = {
    'K': dict(bg='#FBF8F1', tanah='#C3B79B', garis='#8C7F63', air='#C9D8DE',
              airGaris='#5E8496', pita='#7C6A46', ink='#1A1A18', redup='#5C594F',
              tanggul='#A89B7C', fs=12, fsk=11.5),
    'E': dict(bg='none', tanah='#8B7A58', garis='#5E5133', air='#6E8C99',
              airGaris='#D3E0E5', pita='#F0EADA', ink='#2A2519', redup='#4A422E',
              tanggul='#6E6041', fs=15, fsk=15),
    'P': dict(bg='none', tanah='#0B2630', garis='#5FE3E0', air='#0F3A47',
              airGaris='#7BF0EC', pita='#8AF0E8', ink='#CFFCFA', redup='#63BEC0',
              tanggul='#103039', fs=12, fsk=11.5),
}


def geometri(W, H, skala, y_frac=0.62, dalam_frac=0.20):
    palung_px = PALUNG_LEBAR_M * skala
    cx = W / 2
    kiri, kanan = cx - palung_px / 2, cx + palung_px / 2
    y0 = H * y_frac
    return {
        'skala_px_per_m': skala, 'W': W, 'H': H,
        'palung_lebar_m': PALUNG_LEBAR_M, 'palung_lebar_px': palung_px,
        'tepi_kiri': kiri, 'tepi_kanan': kanan,
        'y_tanah': y0, 'y_dasar': y0 + H * dalam_frac,
        'kelas': [{'m': m, 'syarat': s, 'huruf': h, 'px': m * skala,
                   'x_kiri': kiri - m * skala, 'x_kanan': kanan + m * skala}
                  for m, s, h in KELAS],
    }


def svg(W, H, gaya, skala, y_frac=0.62, dalam_frac=0.20, tebal=15, tumpuk=30,
        anotasi_tambahan=False, tanggul_xy=None, skala_di_atas=False):
    g = geometri(W, H, skala, y_frac, dalam_frac)
    kiri, kanan, y0, yd = g['tepi_kiri'], g['tepi_kanan'], g['y_tanah'], g['y_dasar']
    P = GAYA[gaya]
    air_y = y0 + (yd - y0) * 0.55
    lereng = (yd - y0) * 0.62
    fr = (air_y - y0) / (yd - y0)
    o, a = [], None
    o = []
    a = o.append

    a(f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" '
      f'aria-label="Penampang melintang sungai: selubung sempadan 10, 15, dan 30 meter '
      f'diukur dari tepi palung, serta 3 meter dari tepi luar kaki tanggul">')
    if P['bg'] != 'none':
        a(f'<rect x="0" y="0" width="{W}" height="{H}" fill="{P["bg"]}"/>')

    for i, k in enumerate(reversed(g['kelas'])):
        op = 0.34 + 0.24 * i
        for x in (k['x_kiri'], kanan):
            a(f'<rect x="{x:.1f}" y="{y0:.1f}" width="{k["px"]:.1f}" '
              f'height="{tebal}" fill="{P["pita"]}" opacity="{op:.2f}"/>')

    a(f'<path d="M0 {y0:.1f} H{kiri:.1f} L{kiri + lereng:.1f} {yd:.1f} '
      f'H{kanan - lereng:.1f} L{kanan:.1f} {y0:.1f} H{W} V{H} H0 Z" fill="{P["tanah"]}"/>')
    a(f'<path d="M{kiri + fr * lereng:.1f} {air_y:.1f} H{kanan - fr * lereng:.1f} '
      f'L{kanan - lereng:.1f} {yd:.1f} H{kiri + lereng:.1f} Z" fill="{P["air"]}"/>')
    a(f'<line x1="{kiri + fr * lereng:.1f}" y1="{air_y:.1f}" x2="{kanan - fr * lereng:.1f}" '
      f'y2="{air_y:.1f}" stroke="{P["airGaris"]}" stroke-width="1.5"/>')
    for x1, x2 in ((0, kiri), (kanan, W)):
        a(f'<line x1="{x1:.1f}" y1="{y0:.1f}" x2="{x2:.1f}" y2="{y0:.1f}" '
          f'stroke="{P["garis"]}" stroke-width="1.5"/>')

    y_atas = y0 - tebal - 18 - (len(g['kelas']) - 1) * tumpuk - 26
    for x in (kiri, kanan):
        a(f'<line x1="{x:.1f}" y1="{y_atas:.1f}" x2="{x:.1f}" y2="{yd:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1.6" stroke-dasharray="5 4"/>')
        a(f'<text x="{x:.1f}" y="{y_atas - 8:.1f}" text-anchor="middle" '
          f'font-size="{P["fsk"]}" fill="{P["ink"]}">tepi palung — titik nol</text>')

    for i, k in enumerate(g['kelas']):
        yl = y0 - tebal - 18 - i * tumpuk
        a(f'<line x1="{k["x_kiri"]:.1f}" y1="{yl:.1f}" x2="{kiri:.1f}" y2="{yl:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<line x1="{k["x_kiri"]:.1f}" y1="{yl:.1f}" x2="{k["x_kiri"]:.1f}" y2="{y0 + tebal:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<text x="{kiri - 6:.1f}" y="{yl - 6:.1f}" text-anchor="end" '
          f'font-size="{P["fs"]}" fill="{P["ink"]}">{k["m"]} m · {k["syarat"]}</text>')
        a(f'<line x1="{kanan:.1f}" y1="{yl:.1f}" x2="{k["x_kanan"]:.1f}" y2="{yl:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<line x1="{k["x_kanan"]:.1f}" y1="{yl:.1f}" x2="{k["x_kanan"]:.1f}" y2="{y0 + tebal:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<text x="{kanan + 6:.1f}" y="{yl - 6:.1f}" '
          f'font-size="{P["fs"]}" fill="{P["redup"]}">Pasal 9 huruf {k["huruf"]}</text>')

    a(f'<text x="{(kiri + kanan) / 2:.1f}" y="{air_y - 9:.1f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["airGaris"]}">muka air pada hari survei · demonstrasi</text>')
    a(f'<text x="{(kiri + kanan) / 2:.1f}" y="{yd + 20:.1f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["redup"]}">palung sungai</text>')

    tw = 74 if skala < 7 else 110
    tx, ty = tanggul_xy if tanggul_xy else (W - tw - 200, y0 + (yd - y0) * 0.72)
    a(f'<g transform="translate({tx:.1f},{ty:.1f})">')
    a(f'<path d="M0 0 L{tw * .3:.0f} {-tw * .34:.0f} L{tw * .7:.0f} {-tw * .34:.0f} '
      f'L{tw:.0f} 0 Z" fill="{P["tanggul"]}"/>')
    a(f'<line x1="{tw:.0f}" y1="0" x2="{tw + TANGGUL_M * skala:.1f}" y2="0" '
      f'stroke="{P["ink"]}" stroke-width="2.4"/>')
    a(f'<text x="{tw / 2:.0f}" y="{-tw * .34 - 7:.0f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["ink"]}">tanggul</text>')
    a(f'<text x="0" y="{P["fsk"] + 10:.0f}" font-size="{P["fsk"]}" fill="{P["ink"]}">'
      f'3 m dari tepi luar kaki tanggul</text>')
    a(f'<text x="0" y="{2 * P["fsk"] + 16:.0f}" font-size="{P["fsk"]}" fill="{P["redup"]}">'
      f'Pasal 11 · di luar kota 5 m, Pasal 12</text>')
    a('</g>')

    if anotasi_tambahan:
        yb = 58
        for j, t in enumerate([
            'Di luar kawasan perkotaan dan tidak bertanggul: 100 m bila luas DAS lebih dari '
            '500 km², 50 m bila 500 km² atau kurang — Pasal 10.',
            'Ruas yang terpengaruh pasang air laut diukur dengan cara yang sama, tetapi dari '
            'tepi muka air pasang rata-rata — Pasal 13.',
            'Pasal 22 ayat (2): di badan tanggul dilarang menanam tanaman selain rumput, '
            'mendirikan bangunan, dan mengurangi dimensi tanggul.']):
            a(f'<text x="{W - 46}" y="{yb + j * (P["fsk"] + 8):.1f}" text-anchor="end" '
              f'font-size="{P["fsk"]}" fill="{P["redup"]}">{t}</text>')

    a(f'<text x="16" y="{14 if skala_di_atas else H - 12}" font-size="{P["fsk"]}" fill="{P["redup"]}">'
      f'Skala mendatar 1 m = {skala} px · kedalaman dilebihkan untuk keterbacaan · '
      f'geometri petak demonstrasi</text>')
    a('</svg>')
    return '\n'.join(o)
