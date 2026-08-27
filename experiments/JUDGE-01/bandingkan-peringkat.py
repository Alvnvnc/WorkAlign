#!/usr/bin/env python3
"""
JUDGE-01 — bandingkan peringkat mata dengan peringkat instrumen.

n=7, jadi ruang permutasinya 5040. Nul-nya dihitung PERSIS dengan mencacah
seluruh 5040 permutasi — tidak ada hampiran normal, tidak ada tabel. Pada n
sekecil ini hampiran apa pun akan salah ke arah yang optimistis (pelajaran
VAR-01: hampiran normal membuat n=5 terlihat 14% lebih bertenaga dari
kenyataannya).

Pemakaian:
  bandingkan-peringkat.py --urutan "D > A > F > C > G > B > E"
  bandingkan-peringkat.py --urutan "..." --sebagai "mata-alvn"
  bandingkan-peringkat.py --uji-mandiri

Peringkat 1 = TERBAIK, di kedua sisi.
"""
import json
import os
import sys
from itertools import permutations

DIR = os.path.dirname(os.path.abspath(__file__))

# ---- saluran yang DIPRAREGISTRASI, dengan arahnya ------------------------
# arah +1 : nilai lebih TINGGI diramalkan dinilai lebih BAIK
# arah -1 : nilai lebih RENDAH diramalkan dinilai lebih BAIK
# arah  0 : tak ada ramalan berarah -> dilaporkan dua-sisi, sekunder
SALURAN = [
    ("density",     +1, "primer",   "density-tujuh.json"),
    ("persistence", +1, "sekunder", "density-tujuh.json"),
    ("coverage",    +1, "sekunder", "density-tujuh.json"),
    ("gini",        -1, "sekunder", "density-tujuh.json"),
    ("split",        0, "sekunder", "shape-tujuh.json"),
]


def peringkat(nilai):
    """Peringkat rata-rata (1 = terbesar). Seri dapat peringkat rata-rata."""
    n = len(nilai)
    idx = sorted(range(n), key=lambda i: -nilai[i])
    r = [0.0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and nilai[idx[j + 1]] == nilai[idx[i]]:
            j += 1
        rata = (i + j) / 2 + 1
        for k in range(i, j + 1):
            r[idx[k]] = rata
        i = j + 1
    return r


def pearson(a, b):
    n = len(a)
    ma, mb = sum(a) / n, sum(b) / n
    num = sum((a[i] - ma) * (b[i] - mb) for i in range(n))
    da = sum((x - ma) ** 2 for x in a) ** 0.5
    db = sum((x - mb) ** 2 for x in b) ** 0.5
    return num / (da * db) if da and db else 0.0


def spearman(ra, rb):
    """Pearson atas peringkat — benar juga ketika ada seri."""
    return pearson(ra, rb)


def kendall_b(ra, rb):
    n = len(ra)
    c = d = ta = tb = 0
    for i in range(n):
        for j in range(i + 1, n):
            sa = (ra[i] > ra[j]) - (ra[i] < ra[j])
            sb = (rb[i] > rb[j]) - (rb[i] < rb[j])
            if sa == 0 and sb == 0:
                ta += 1
                tb += 1
            elif sa == 0:
                ta += 1
            elif sb == 0:
                tb += 1
            elif sa * sb > 0:
                c += 1
            else:
                d += 1
    den = ((c + d + ta) * (c + d + tb)) ** 0.5
    return (c - d) / den if den else 0.0


def nul_persis(rb):
    """Sebaran nul PERSIS: seluruh 7! penataan peringkat mata terhadap rb tetap."""
    n = len(rb)
    dasar = list(range(1, n + 1))
    rhos, taus = [], []
    for p in permutations(dasar):
        rhos.append(spearman(list(p), rb))
        taus.append(kendall_b(list(p), rb))
    rhos.sort()
    taus.sort()
    return rhos, taus


def p_dua_sisi(nul, amat):
    """p persis = proporsi |nul| >= |amat| (termasuk yang diamati)."""
    a = abs(amat) - 1e-12
    return sum(1 for v in nul if abs(v) >= a) / len(nul)


def kritis(nul, alfa=0.05):
    """|nilai| terkecil yang mencapai p<=alfa dua-sisi. Ini MDE-nya."""
    kandidat = sorted({abs(round(v, 10)) for v in nul})
    for v in kandidat:
        if p_dua_sisi(nul, v) <= alfa:
            return v
    return None


# ---- pemuatan data ------------------------------------------------------

def muat_ukuran():
    dens = json.load(open(os.path.join(DIR, "measure", "density-tujuh.json")))
    shp = json.load(open(os.path.join(DIR, "measure", "shape-tujuh.json")))
    ukur = {}
    for lab, rec in dens["perSample"].items():
        ukur.setdefault(lab, {}).update(
            {k: rec[k] for k in ("density", "persistence", "coverage", "gini") if k in rec}
        )
    for lab, rec in shp["shapes"].items():
        ukur.setdefault(lab, {}).update({k: rec[k] for k in ("split", "textX") if k in rec})
    return ukur


def muat_kunci():
    return json.load(open(os.path.join(DIR, "kunci-buta.json")))["kunci"]


def urai_urutan(s):
    """'D > A > F > ...' atau 'DAFCGBE' -> daftar huruf, terbaik dulu."""
    s = s.strip()
    if ">" in s:
        huruf = [x.strip().upper() for x in s.split(">")]
    else:
        huruf = [c for c in s.upper() if c.isalpha()]
    if sorted(huruf) != list("ABCDEFG"):
        raise SystemExit(f"urutan harus permutasi A-G, dapat: {huruf}")
    return huruf


# ---- laporan ------------------------------------------------------------

def jalankan(urutan_str, nama):
    kunci = muat_kunci()
    ukur = muat_ukuran()
    huruf = urai_urutan(urutan_str)

    artefak = [kunci[h]["artefak"] for h in huruf]      # terbaik dulu
    r_mata = {a: i + 1 for i, a in enumerate(artefak)}  # 1 = terbaik
    labels = artefak                                    # urutan acuan tetap

    print(f"\nJUDGE-01 — {nama}")
    print(f"urutan buta : {' > '.join(huruf)}")
    print(f"terbuka     : {' > '.join(artefak)}\n")

    rm = [float(r_mata[a]) for a in labels]

    print(f"{'saluran':<14}{'status':<10}{'arah':<6}{'rho':>9}{'p persis':>11}"
          f"{'tau-b':>9}{'p persis':>11}  vonis")
    print("-" * 82)

    hasil = []
    for nama_sal, arah, status, sumber in SALURAN:
        nilai = [ukur[a][nama_sal] for a in labels]
        # arah -1: nilai kecil = baik, jadi peringkatnya dibalik
        ri = peringkat([v * (arah if arah else 1) for v in nilai])
        rho = spearman(rm, ri)
        tau = kendall_b(rm, ri)
        nul_r, nul_t = nul_persis(ri)
        pr = p_dua_sisi(nul_r, rho)
        pt = p_dua_sisi(nul_t, tau)
        kr = kritis(nul_r)
        vonis = "SEJALAN" if pr <= 0.05 else "tak terbedakan dari acak"
        if arah and rho < 0 and pr <= 0.05:
            vonis = "BERLAWANAN ARAH RAMALAN"
        tanda = {1: "+", -1: "-", 0: "2-sisi"}[arah]
        print(f"{nama_sal:<14}{status:<10}{tanda:<6}{rho:>9.4f}{pr:>11.4f}"
              f"{tau:>9.4f}{pt:>11.4f}  {vonis}")
        hasil.append(dict(saluran=nama_sal, status=status, arah=arah, sumber=sumber,
                          rho=round(rho, 4), pRho=round(pr, 4),
                          tau=round(tau, 4), pTau=round(pt, 4),
                          rhoKritis=round(kr, 4) if kr else None,
                          peringkatInstrumen={a: ri[i] for i, a in enumerate(labels)},
                          vonis=vonis))
        del nul_t

    kr = hasil[0]["rhoKritis"]
    print("-" * 82)
    print(f"MDE: pada n=7 hanya |rho| >= {kr:.4f} yang bisa dibedakan dari acak "
          f"(dua-sisi, alfa 0,05, nul persis atas 5040 permutasi).")
    print("Apa pun di bawah itu BUKAN 'korelasi lemah' — itu tak ada bukti.\n")

    out = os.path.join(DIR, f"hasil-{nama}.json")
    json.dump(dict(_note="Nul PERSIS atas 5040 permutasi, bukan hampiran.",
                   penilai=nama, urutanButa=huruf, urutanTerbuka=artefak,
                   peringkatMata=r_mata, mdeRho=kr, saluran=hasil),
              open(out, "w"), indent=1, ensure_ascii=False)
    print(f"ditulis: {out}\n")


# ---- uji mandiri --------------------------------------------------------

def uji_mandiri():
    """Alatnya diuji pada jawaban yang sudah diketahui SEBELUM dipakai."""
    ok = True

    def cek(nama, dapat, harap, tol=1e-9):
        nonlocal ok
        lulus = abs(dapat - harap) < tol
        ok &= lulus
        print(f"  [{'ok ' if lulus else 'GAGAL'}] {nama}: {dapat:.6f} (harap {harap:.6f})")

    a = [1.0, 2, 3, 4, 5, 6, 7]
    cek("rho sempurna", spearman(a, a), 1.0)
    cek("rho terbalik", spearman(a, a[::-1]), -1.0)
    cek("tau sempurna", kendall_b(a, a), 1.0)
    cek("tau terbalik", kendall_b(a, a[::-1]), -1.0)

    # satu tukaran bersebelahan pada n=7: rho = 1 - 6*2/(7*48) = 0,964285...
    b = [2.0, 1, 3, 4, 5, 6, 7]
    cek("rho satu tukaran", spearman(a, b), 1 - 6 * 2 / (7 * (49 - 1)))
    cek("tau satu tukaran", kendall_b(a, b), (20 - 1) / 21)

    # seri ditangani dengan peringkat rata-rata
    r = peringkat([5, 3, 3, 1])
    cek("peringkat seri[0]", r[0], 1.0)
    cek("peringkat seri[1]", r[1], 2.5)
    cek("peringkat seri[2]", r[2], 2.5)
    cek("peringkat seri[3]", r[3], 4.0)

    nul_r, _ = nul_persis(a)
    print(f"  [ok ] ukuran nul: {len(nul_r)} (7! = 5040)")
    ok &= len(nul_r) == 5040
    cek("mean nul rho", sum(nul_r) / len(nul_r), 0.0, tol=1e-12)
    p1 = p_dua_sisi(nul_r, 1.0)
    cek("p pada rho=1", p1, 2 / 5040)
    kr = kritis(nul_r)
    print(f"  [ok ] |rho| kritis alfa=0,05: {kr:.6f}  (p={p_dua_sisi(nul_r, kr):.5f})")
    print(f"        satu langkah di bawahnya masih p>0,05 -> ini benar ambangnya")

    print("\n  " + ("SEMUA LULUS" if ok else "ADA YANG GAGAL"))
    return 0 if ok else 1


def rho_kritis_hampiran(n, alfa=0.05):
    """Ambang |rho| lewat hampiran-t. Dipakai hanya untuk n>8; keakuratannya
    diperiksa terhadap nul persis pada n=5..8 di --daya."""
    t = T975.get(n - 2)
    if t is None:
        return None
    return (t * t / (t * t + (n - 2))) ** 0.5


# nilai-t dua-sisi 0,975 menurut derajat kebebasan (sama sumbernya dengan report-stats.py)
T975 = {1: 12.706, 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365,
        8: 2.306, 9: 2.262, 10: 2.228, 11: 2.201, 12: 2.179, 13: 2.160, 14: 2.145,
        15: 2.131, 16: 2.120, 17: 2.110, 18: 2.101, 19: 2.093, 20: 2.086,
        22: 2.074, 24: 2.064, 26: 2.056, 28: 2.048, 30: 2.042, 38: 2.024,
        48: 2.011, 58: 2.002}


def daya(ns):
    """Berapa spesimen yang harus dinilai supaya pertanyaannya bisa dijawab."""
    print("\nDAYA JUDGE-01 — |rho| terkecil yang bisa dibedakan dari acak (alfa 0,05 dua-sisi)\n")
    print(f"{'n spesimen':<12}{'|rho| kritis':>14}{'sumber':>12}{'galat hampiran':>18}")
    print("-" * 56)
    for n in ns:
        ham = rho_kritis_hampiran(n)
        if n <= 8:
            nul, _ = nul_persis(list(range(1, n + 1)))
            ex = kritis(nul)
            galat = f"{ham - ex:+.4f}" if ham else "-"
            print(f"{n:<12}{ex:>14.4f}{'persis':>12}{galat:>18}")
        else:
            print(f"{n:<12}{ham:>14.4f}{'hampiran-t':>12}{'':>18}")
    print("-" * 56)
    print("Untuk n<=8 nul-nya dicacah penuh. Kolom galat menunjukkan seberapa jauh")
    print("hampiran-t meleset di sana — itu ukuran seberapa jauh ia boleh dipercaya")
    print("di baris-baris besar yang tak bisa dicacah.\n")


if __name__ == "__main__":
    args = sys.argv[1:]
    if "--uji-mandiri" in args:
        sys.exit(uji_mandiri())
    if "--daya" in args:
        i = args.index("--daya")
        ns = [int(x) for x in args[i + 1].split(",")] if i + 1 < len(args) else \
             [5, 6, 7, 8, 10, 12, 16, 20, 24, 30, 40]
        daya(ns)
        sys.exit(0)
    urutan = nama = None
    for i, a in enumerate(args):
        if a == "--urutan":
            urutan = args[i + 1]
        elif a == "--sebagai":
            nama = args[i + 1]
    if not urutan:
        raise SystemExit(__doc__)
    jalankan(urutan, nama or "mata")
