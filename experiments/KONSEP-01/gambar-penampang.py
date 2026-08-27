#!/usr/bin/env python3
"""Generator penampang melintang sempadan — SATU sumber geometri untuk ketiga lengan.

Pelajaran F229/F230: grafik yang koordinatnya ditulis tangan dapat menyatakan
kebalikan datanya sambil lolos seluruh pemeriksaan. Maka setiap koordinat di sini
DITURUNKAN dari angka pasal PP 38/2011 lewat satu skala, dan `koordinat()`
mengembalikannya supaya dapat diperiksa mesin (`cek-gambar.py`).

Ketiga lengan memakai geometri yang sama persis; yang berbeda hanya gayanya.
"""

SKALA = 4.4                      # px per meter, mendatar
PALUNG_LEBAR_M = 60              # lebar palung di permukaan, demonstrasi
KELAS = [                        # (meter, syarat kedalaman, huruf pasal 9)
    (10, "kedalaman ≤ 3 m", "a"),
    (15, "kedalaman > 3 m s.d. 20 m", "b"),
    (30, "kedalaman > 20 m", "c"),
]
TANGGUL_M = 3                    # Pasal 11, dari tepi luar kaki tanggul


def geometri(W, H, y_tanah=None):
    """Seluruh koordinat diturunkan dari meter, tidak satu pun ditulis tangan."""
    palung_px = PALUNG_LEBAR_M * SKALA
    cx = W / 2
    kiri, kanan = cx - palung_px / 2, cx + palung_px / 2
    y0 = y_tanah if y_tanah is not None else H * 0.62
    dalam = H * 0.20                      # kedalaman gambar, dilebihkan; dilabeli
    return {
        'skala_px_per_m': SKALA, 'W': W, 'H': H,
        'palung_lebar_m': PALUNG_LEBAR_M, 'palung_lebar_px': palung_px,
        'tepi_kiri': kiri, 'tepi_kanan': kanan, 'y_tanah': y0, 'y_dasar': y0 + dalam,
        'kelas': [{'m': m, 'syarat': s, 'huruf': h,
                   'px': m * SKALA,
                   'x_kiri': kiri - m * SKALA, 'x_kanan': kanan + m * SKALA}
                  for m, s, h in KELAS],
    }


def svg(W=760, H=440, gaya='K'):
    g = geometri(W, H)
    kiri, kanan, y0, yd = g['tepi_kiri'], g['tepi_kanan'], g['y_tanah'], g['y_dasar']
    tebal = 15                                   # tebal pita sempadan tercat
    air_y = y0 + (yd - y0) * 0.55
    lereng = (yd - y0) * 0.65                    # lebar lereng palung mendatar

    P = {
        'K': dict(bg='#FBF8F1', tanah='#C3B79B', garis='#8C7F63', air='#C9D8DE',
                  airGaris='#7FA3B2', pita='#7C6A46', ink='#1A1A18', redup='#5C594F',
                  tanggul='#A89B7C', fs=12, fsk=11.5),
        'E': dict(bg='none', tanah='#8C7A57', garis='#5E5133', air='#7E9AA6',
                  airGaris='#B9CBD2', pita='#E8E2D2', ink='#F2EEE4', redup='#CFC7B4',
                  tanggul='#6F6041', fs=15, fsk=14),
        'P': dict(bg='none', tanah='#0E2A33', garis='#5FE3E0', air='#123F4C',
                  airGaris='#7BF0EC', pita='#8AF0E8', ink='#CFFCFA', redup='#5FB6B8',
                  tanggul='#12313B', fs=12.5, fsk=11.5),
    }[gaya]

    o = []
    a = o.append
    a(f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" '
      f'aria-label="Penampang melintang sungai dengan selubung sempadan 10, 15, dan 30 meter '
      f'diukur dari tepi palung">')
    if P['bg'] != 'none':
        a(f'<rect x="0" y="0" width="{W}" height="{H}" fill="{P["bg"]}"/>')

    # pita sempadan, dari yang terluar supaya yang dalam menimpa
    for i, k in enumerate(reversed(g['kelas'])):
        op = 0.18 + 0.16 * i
        a(f'<rect x="{k["x_kiri"]:.1f}" y="{y0 - tebal:.1f}" width="{k["px"]:.1f}" '
          f'height="{tebal}" fill="{P["pita"]}" opacity="{op:.2f}"/>')
        a(f'<rect x="{kanan:.1f}" y="{y0 - tebal:.1f}" width="{k["px"]:.1f}" '
          f'height="{tebal}" fill="{P["pita"]}" opacity="{op:.2f}"/>')

    # badan tanah dan palung
    a(f'<path d="M0 {y0:.1f} H{kiri:.1f} L{kiri + lereng:.1f} {yd:.1f} '
      f'H{kanan - lereng:.1f} L{kanan:.1f} {y0:.1f} H{W} V{H} H0 Z" fill="{P["tanah"]}"/>')
    a(f'<path d="M{kiri + (air_y - y0) / (yd - y0) * lereng:.1f} {air_y:.1f} '
      f'H{kanan - (air_y - y0) / (yd - y0) * lereng:.1f} '
      f'L{kanan - lereng:.1f} {yd:.1f} H{kiri + lereng:.1f} Z" fill="{P["air"]}"/>')
    a(f'<line x1="{kiri + (air_y - y0) / (yd - y0) * lereng:.1f}" y1="{air_y:.1f}" '
      f'x2="{kanan - (air_y - y0) / (yd - y0) * lereng:.1f}" y2="{air_y:.1f}" '
      f'stroke="{P["airGaris"]}" stroke-width="1.5"/>')
    a(f'<line x1="0" y1="{y0:.1f}" x2="{kiri:.1f}" y2="{y0:.1f}" stroke="{P["garis"]}" stroke-width="1.5"/>')
    a(f'<line x1="{kanan:.1f}" y1="{y0:.1f}" x2="{W}" y2="{y0:.1f}" stroke="{P["garis"]}" stroke-width="1.5"/>')

    # garis tepi palung — titik nol pengukuran
    for x in (kiri, kanan):
        a(f'<line x1="{x:.1f}" y1="{y0 - tebal - 118:.1f}" x2="{x:.1f}" y2="{yd:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1.6" stroke-dasharray="5 4"/>')
    a(f'<text x="{kiri:.1f}" y="{y0 - tebal - 126:.1f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["ink"]}">tepi palung — titik nol</text>')
    a(f'<text x="{kanan:.1f}" y="{y0 - tebal - 126:.1f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["ink"]}">tepi palung — titik nol</text>')

    # garis batas tiap kelas + label, di sisi kiri untuk angka, kanan untuk pasal
    for i, k in enumerate(g['kelas']):
        yl = y0 - tebal - 24 - i * 30
        a(f'<line x1="{k["x_kiri"]:.1f}" y1="{yl:.1f}" x2="{k["x_kiri"]:.1f}" y2="{y0:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<line x1="{k["x_kiri"]:.1f}" y1="{yl:.1f}" x2="{kiri:.1f}" y2="{yl:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<text x="{(k["x_kiri"] + kiri) / 2:.1f}" y="{yl - 6:.1f}" text-anchor="middle" '
          f'font-size="{P["fs"]}" fill="{P["ink"]}">{k["m"]} m · {k["syarat"]}</text>')
        a(f'<line x1="{kanan:.1f}" y1="{yl:.1f}" x2="{k["x_kanan"]:.1f}" y2="{yl:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<line x1="{k["x_kanan"]:.1f}" y1="{yl:.1f}" x2="{k["x_kanan"]:.1f}" y2="{y0:.1f}" '
          f'stroke="{P["ink"]}" stroke-width="1"/>')
        a(f'<text x="{k["x_kanan"] + 8:.1f}" y="{yl + 4:.1f}" font-size="{P["fs"]}" '
          f'fill="{P["redup"]}">Pasal 9 huruf {k["huruf"]}</text>')

    a(f'<text x="{(kiri + kanan) / 2:.1f}" y="{air_y - 8:.1f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["airGaris"]}">muka air pada hari survei · demonstrasi</text>')
    a(f'<text x="{(kiri + kanan) / 2:.1f}" y="{yd + 18:.1f}" text-anchor="middle" '
      f'font-size="{P["fsk"]}" fill="{P["redup"]}">palung sungai</text>')

    # sisipan tanggul: titik nol berpindah (Pasal 11 dan 12)
    tx, ty = W - 172, y0 + 34
    a(f'<g transform="translate({tx:.1f},{ty:.1f})">')
    a(f'<path d="M0 0 L26 -30 L64 -30 L90 0 Z" fill="{P["tanggul"]}"/>')
    a(f'<line x1="90" y1="0" x2="{90 + TANGGUL_M * SKALA:.1f}" y2="0" stroke="{P["ink"]}" stroke-width="2"/>')
    a(f'<text x="45" y="-36" text-anchor="middle" font-size="{P["fsk"]}" fill="{P["ink"]}">tanggul</text>')
    a(f'<text x="90" y="16" font-size="{P["fsk"]}" fill="{P["ink"]}">3 m dari tepi luar kaki tanggul</text>')
    a(f'<text x="90" y="31" font-size="{P["fsk"]}" fill="{P["redup"]}">Pasal 11 · di luar kota 5 m, Pasal 12</text>')
    a('</g>')

    a(f'<text x="14" y="20" font-size="{P["fsk"]}" fill="{P["redup"]}">'
      f'Skala mendatar 1 m = {SKALA} px · kedalaman dilebihkan untuk keterbacaan · '
      f'geometri petak demonstrasi</text>')
    a('</svg>')
    return '\n'.join(o)


if __name__ == '__main__':
    import json, sys
    if len(sys.argv) > 1 and sys.argv[1] == 'koordinat':
        print(json.dumps(geometri(760, 440), indent=1))
    else:
        print(svg())
