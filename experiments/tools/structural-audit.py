#!/usr/bin/env python3
"""Structural audit: "dipaku atau dihitung?" (pinned or derived?)

Motivated by F28: a render-based critique loop cannot distinguish "correct
because the mechanism is correct" from "correct because the number was pinned".
This audit finds the latter by reading source, with no rendering at all.

Every rule is anchored on what the REFERENCE does, not on taste. A construct is
only flagged when the reference derives the same quantity by a mechanism that
adapts to content, and the artifact fixes it instead.

Derived quantities are read from the reference's measured layout, so the
"magic number" rule (R7) is grounded in real geometry rather than guesswork.

Usage: structural-audit.py [--json out.json]
"""
import json, re, sys, os, glob

REF_MEASURE = 'HERO-01/ground-truth/reference-measurements.json'
REF_HTML = 'HERO-01/ground-truth/reference.html'

# --- derived quantities from the reference layout -----------------------------
def derived_quantities():
    m = json.load(open(REF_MEASURE))
    sec, cont = m['section']['box'], m['container']['box']
    q = {}
    q[cont['y']] = f"offset pemusatan vertikal = (tinggi section {sec['height']} - tinggi konten {cont['height']}) / 2"
    q[cont['x']] = f"offset pemusatan horizontal = (lebar section {sec['width']} - lebar container {cont['width']}) / 2"
    q[cont['height']] = "tinggi total blok konten (turunan dari isi)"
    return q

# --- source extraction --------------------------------------------------------
def load_norm(path):
    src = open(path, encoding='utf-8', errors='replace').read()
    return re.sub(r'\s+', ' ', src), src

def tag_for(norm, el):
    """The opening tag that carries data-el="el" (attributes may span lines)."""
    m = re.search(r'<[a-zA-Z]+[^>]*data-el="%s"[^>]*>' % re.escape(el), norm)
    return m.group(0) if m else None

def inner_of(raw, el):
    """Rough inner HTML of the element carrying data-el (for <br> detection)."""
    m = re.search(r'<([a-zA-Z]+)[^>]*data-el="%s"[^>]*>(.*?)</\1>' % re.escape(el),
                  re.sub(r'\s+', ' ', raw), re.S)
    return m.group(2) if m else ''

def has(tag, *pats):
    return tag is not None and any(re.search(p, tag) for p in pats)

def px_values(tag, prop_pats):
    out = []
    if not tag:
        return out
    for p in prop_pats:
        out += [int(x) for x in re.findall(p, tag)]
    return out

# --- rules --------------------------------------------------------------------
def audit_hero(path, derived):
    norm, raw = load_norm(path)
    findings = []
    T = {el: tag_for(norm, el) for el in
         ('section', 'container', 'heading', 'description', 'primary-cta', 'secondary-cta', 'eyebrow', 'metadata')}

    # R1 - hardcoded block offset instead of centering
    off = px_values(T['container'], [r'mt-\[(\d+)px\]', r'pt-\[(\d+)px\]', r'margin-top:\s*(\d+)px'])
    sec_centers = has(T['section'], r'items-center', r'align-items:\s*center', r'place-items-center')
    if off:
        why = derived.get(off[0], '')
        findings.append(('R1', 'TINGGI', 'container',
                         f"offset vertikal dipaku ({off[0]}px)" + (f" — persis {why}" if why else ''),
                         'reference memusatkan dengan flex; nilai paku hanya benar pada satu tinggi konten'))
    elif not sec_centers:
        findings.append(('R1', 'SEDANG', 'section',
                         'tidak ada pemusatan flex maupun offset eksplisit yang terdeteksi',
                         'mekanisme pemusatan tidak terbaca dari sumber'))

    # R2 - forced <br> without a width fallback
    if '<br' in inner_of(raw, 'heading'):
        if not has(T['heading'], r'max-w-\[', r'max-width:'):
            findings.append(('R2', 'TINGGI', 'heading',
                             '<br> paksa TANPA max-width cadangan',
                             'jumlah baris bergantung sepenuhnya pada teks saat ini; teks lain tidak akan membungkus benar'))

    # R3 - whitespace-nowrap on a text block
    for el in ('heading', 'description', 'metadata', 'eyebrow'):
        if has(T[el], r'whitespace-nowrap', r'white-space:\s*nowrap'):
            sev = 'TINGGI' if el in ('heading', 'description') else 'RENDAH'
            findings.append(('R3', sev, el, 'whitespace-nowrap',
                             'blok teks tidak akan pernah membungkus; teks lebih panjang meluber/terpotong'))

    # R4 - fixed height on a text-bearing element
    for el in ('heading', 'description', 'metadata'):
        h = px_values(T[el], [r'\bh-\[(\d+)px\]', r'(?<!max-)height:\s*(\d+)px'])
        if h:
            findings.append(('R4', 'SEDANG', el, f'tinggi dipaku ({h[0]}px)',
                             'tinggi seharusnya turunan dari jumlah baris'))

    # R5 - absolute positioning of flow content
    for el in ('container', 'heading', 'description', 'primary-cta', 'metadata'):
        if has(T[el], r'\babsolute\b', r'position:\s*absolute'):
            findings.append(('R5', 'TINGGI', el, 'absolute positioning pada konten alir',
                             'reference memakai flow/flex; posisi absolut tidak beradaptasi'))

    # R6 - fixed width where the reference constrains with max-width
    for el in ('heading', 'description'):
        w = px_values(T[el], [r'(?<!max-)\bw-\[(\d+)px\]', r'(?<!max-)(?<!-)width:\s*(\d+)px'])
        if w:
            findings.append(('R6', 'SEDANG', el, f'lebar dipaku w-[{w[0]}px]',
                             'reference memakai max-width (membatasi, bukan memaku)'))
        if not w and not has(T[el], r'max-w-\[', r'max-width:'):
            findings.append(('R6', 'SEDANG', el, 'tidak ada batas lebar sama sekali',
                             'lebar akan mengikuti container/konten, bukan aturan desain'))

    # R7 - literal magic numbers equal to derived reference quantities
    for val, why in derived.items():
        for el, tag in T.items():
            if not tag:
                continue
            if re.search(r'\[%dpx\]' % val, tag) or re.search(r':\s*%dpx' % val, tag):
                if not any(f[0] == 'R1' and str(val) in f[3] for f in findings):
                    findings.append(('R7', 'TINGGI', el, f'angka turunan dipaku: {val}px',
                                     why))

    # R8 - fixed CTA width instead of padding-driven
    for el in ('primary-cta', 'secondary-cta'):
        w = px_values(T[el], [r'(?<!max-)\bw-\[(\d+)px\]'])
        if w:
            findings.append(('R8', 'SEDANG', el, f'lebar tombol dipaku ({w[0]}px)',
                             'label lain akan meluber atau tidak pas; reference memakai padding'))
    return findings


def audit_motion(path):
    """Motion domain: pinned means positions/frames baked in rather than a
    parameterised equation driven by time and input."""
    norm, raw = load_norm(path)
    findings = []
    has_raf = 'requestAnimationFrame' in raw
    named = re.findall(r'\b(amp[XY]?|period(?:Ms|[XY])?|gain[XY]?|ratio[XY]?|phase)\b\s*[:=]', raw)
    if not has_raf and '@keyframes' not in raw:
        findings.append(('M1', 'TINGGI', 'motion', 'tidak ada rAF maupun @keyframes',
                         'gerak kemungkinan statis/dipaku'))
    if not named:
        findings.append(('M2', 'SEDANG', 'motion', 'tidak ada parameter gerak bernama',
                         'nilai inline menyulitkan audit dan koreksi terarah'))
    else:
        findings.append(('M0', 'OK', 'motion', f'{len(set(named))} parameter gerak bernama ditemukan',
                         'gerak diparameterisasi (dihitung), bukan dipaku'))
    return findings


FAMILIES = [
    ('HERO-01',  ['HERO-01/runs/D0/index.html', 'HERO-01/runs/D1/index.html', 'HERO-01/runs/D2/index.html'], 'hero'),
    ('HERO-01b', ['HERO-01b/runs/D0b/index.html', 'HERO-01b/runs/D1b/index.html'], 'hero'),
    ('HERO-01L', ['HERO-01L/runs/%s/index.html' % r for r in ('A0', 'A1', 'A2', 'B0', 'B1', 'B2')], 'hero'),
    ('MOTION-01', ['MOTION-01/runs/%s/index.html' % r for r in ('M1a', 'M1b', 'M1c', 'M1d')], 'motion'),
]

def main():
    derived = derived_quantities()
    print('=== AUDIT STRUKTURAL: "dipaku atau dihitung?" ===')
    print('Aturan diikat pada mekanisme reference. Angka turunan yang dipakai R7:')
    for v, why in sorted(derived.items()):
        print(f'  {v}px = {why}')
    print()

    results = {}
    # reference itself, as the control: it must come out clean
    ref_findings = audit_hero(REF_HTML, derived)
    results['REFERENCE (kontrol)'] = ref_findings

    for fam, paths, kind in FAMILIES:
        for p in paths:
            if not os.path.exists(p):
                continue
            name = f'{fam}/{os.path.basename(os.path.dirname(p))}'
            results[name] = audit_hero(p, derived) if kind == 'hero' else audit_motion(p)

    order = {'TINGGI': 0, 'SEDANG': 1, 'RENDAH': 2, 'OK': 3}
    for name, fs in results.items():
        hi = sum(1 for f in fs if f[1] == 'TINGGI')
        md = sum(1 for f in fs if f[1] == 'SEDANG')
        badge = 'BERSIH' if not fs or all(f[1] == 'OK' for f in fs) else f'{hi} tinggi, {md} sedang'
        print(f'--- {name:22s} [{badge}]')
        for rule, sev, el, what, why in sorted(fs, key=lambda f: order.get(f[1], 9)):
            print(f'    [{sev:6s}] {rule} {el:14s} {what}')
            print(f'{"":13s}   -> {why}')
        if not fs:
            print('    (tidak ada konstruksi dipaku terdeteksi)')
        print()

    if '--json' in sys.argv:
        out = sys.argv[sys.argv.index('--json') + 1]
        json.dump({k: [dict(zip(('rule', 'severity', 'element', 'what', 'why'), f)) for f in v]
                   for k, v in results.items()}, open(out, 'w'), indent=2, ensure_ascii=False)
        print('ditulis:', out)

if __name__ == '__main__':
    main()
