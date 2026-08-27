#!/usr/bin/env bash
# JUDGE-07 — pembungkus run di cortex. Dipanggil: jalankan-di-cortex.sh retro|konsep01-s1
#
# GERBANG BAGIAN B: `konsep01-s1` MENOLAK jalan sebelum KONSEP-01/verdict-s1.json
# ada. protocol.md §9 melarang membuka board sebelum vonis Alvn tersimpan, dan
# larangan yang hanya ditulis adalah larangan yang tidak mengikat mesin.
set -uo pipefail
NAMA="${1:-retro}"
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ "$NAMA" = "konsep01-s1" ]; then
  V="$D/../KONSEP-01/verdict-s1.json"
  if [ ! -f "$V" ]; then
    echo "DITOLAK: $V belum ada."
    echo "Bagian B tidak boleh jalan sebelum Alvn menyimpan vonis sesi 1 (protocol.md §9)."
    exit 2
  fi
  echo "gerbang lolos: verdict-s1.json ada ($(stat -c%s "$V") bita)"
fi

M="$D/pasangan-$NAMA.json"
[ -f "$M" ] || { echo "manifes hilang: $M"; exit 1; }
echo "mulai $(date -u +%FT%TZ) — manifes $NAMA, $(python3 -c "import json;print(json.load(open('$M'))['jumlah'])") pasangan × 4 invokasi"
OUT="${JUDGE07_OUT:-$HOME/judge07-out}"; mkdir -p "$OUT"
exec python3 "$D/runner.py" "$NAMA"
