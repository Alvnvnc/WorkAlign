#!/usr/bin/env python3
"""JUDGE-07 — runner hakim. DIJALANKAN DI CORTEX.

Instrumen terkunci protocol.md §4 (diwarisi JUDGE-05 §5):
  - dua kartu, render 1:1 pada 1440x900 (digabung jadi satu PNG, §10)
  - SATU pertanyaan, kata demi kata, tidak berubah
  - biner TANPA opsi "sama", ditambah peluang p_A
  - EMPAT invokasi INDEPENDEN per perbandingan (3+1), bentuk F227
  - lengan A: pertanyaan + kartu SAJA, tanpa satu pun aturan gaya

Tiap invokasi sesi hermes baru — tidak ada resume, tidak ada konteks bersama.
Hasil ditulis inkremental supaya bisa dilanjutkan tanpa mengulang invokasi.
"""
import json, os, re, subprocess, sys, time

D = os.path.dirname(os.path.abspath(__file__))
# Keluaran ditulis di LUAR repo. Sebab dicatat di halusinasi/109.md: repo ini
# di-`git add -A` + `pull --rebase --autostash` tiap 5 menit oleh cron, dan itu
# mengganti inode berkas yang sedang ditulis proses panjang — run pertama mati
# karenanya. Berkas hasil disalin MASUK repo hanya setelah run selesai.
OUTDIR = os.environ.get('JUDGE07_OUT') or os.path.expanduser('~/judge07-out')
MODEL = 'google/gemini-3.1-pro-preview'
INVOKASI = 4

PERTANYAAN = 'mana yang lebih authored / lebih sedikit terasa generic AI?'
PROMPT = f"""Gambar ini memuat DUA halaman web berdampingan, masing-masing dirender 1:1 pada 1440x900.
KIRI = A. KANAN = B.

Pertanyaan: {PERTANYAAN}

Kamu WAJIB memilih salah satu. Tidak ada opsi "sama".

Balas HANYA satu baris JSON, tanpa teks lain, tanpa blok kode:
{{"pilih":"A","p_A":0.72}}

p_A adalah peluang (0..1) bahwa A adalah jawabannya."""

def panggil(png):
    r = subprocess.run(['hermes', 'chat', '-Q', '--max-turns', '1', '-m', MODEL,
                        '--image', png, '-q', PROMPT],
                       capture_output=True, text=True, timeout=180)
    t = (r.stdout or '') + '\n' + (r.stderr or '')
    m = re.findall(r'\{[^{}]*"pilih"[^{}]*\}', t)
    if not m:
        return None, t.strip()[-300:]
    try:
        j = json.loads(m[-1])
    except Exception as e:
        return None, f'JSON tak terurai: {m[-1]!r} ({e})'
    if j.get('pilih') not in ('A', 'B'):
        return None, f'pilih tidak sah: {j!r}'
    p = j.get('p_A')
    try:
        p = float(p)
    except Exception:
        p = None
    return {'pilih': j['pilih'], 'p_A': p}, None

def main():
    nama = sys.argv[1] if len(sys.argv) > 1 else 'retro'
    manp = os.path.join(D, f'pasangan-{nama}.json')
    os.makedirs(OUTDIR, exist_ok=True)
    pidf = os.path.join(OUTDIR, f'{nama}.pid')
    open(pidf, 'w').write(str(os.getpid()))
    import atexit; atexit.register(lambda: os.path.exists(pidf) and os.remove(pidf))
    outp = os.path.join(OUTDIR, f'gemini-{nama}.json')
    man = json.load(open(manp, encoding='utf-8'))

    out = (json.load(open(outp, encoding='utf-8'))
           if os.path.exists(outp) else
           {'_apa': f'vonis mentah hakim Gemini JUDGE-07 ({nama})',
            '_PERINGATAN': 'BUKAN vonis manusia. TIDAK PERNAH menimpa verdict Alvn.',
            'model': MODEL, 'invokasi': INVOKASI, 'pertanyaan': PERTANYAAN,
            '_manifes_sha256': None, 'hasil': {}, 'gagal': []})
    out['_manifes_sha256'] = __import__('hashlib').sha256(open(manp, 'rb').read()).hexdigest()

    total = len(man['pasangan'])
    for n, e in enumerate(man['pasangan'], 1):
        got = out['hasil'].setdefault(e['id'], [])
        while len(got) < INVOKASI:
            png = os.path.join(D, e['png'])
            v, err = panggil(png)
            if v is None:
                out['gagal'].append({'id': e['id'], 'ke': len(got) + 1, 'sebab': err})
                print(f'  GAGAL {e["id"]} #{len(got)+1}: {err[:120]}', file=sys.stderr)
                time.sleep(3)
                if sum(1 for g in out['gagal'] if g['id'] == e['id']) >= 8:
                    print(f'  MENYERAH pada {e["id"]}', file=sys.stderr); break
                continue
            got.append(v)
            json.dump(out, open(outp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        print(f'[{n}/{total}] {e["id"]}: {[g["pilih"] for g in got]}', file=sys.stderr)
    json.dump(out, open(outp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'selesai -> {os.path.basename(outp)}  (gagal: {len(out["gagal"])})', file=sys.stderr)

if __name__ == '__main__':
    main()
