#!/bin/zsh
# Tangkap kutub negatif TASTE-01 dengan parameter IDENTIK korpus positif
# (VIS-01/protocol.md §119): 1440 900 3000 nocmp,hero — supaya satu-satunya
# yang berbeda antara kedua kutub adalah situsnya.
#
# Dua replikat per situs untuk lantai tangkapan. Lantai operatif = MAKSIMUM,
# bukan median (VIS-01/F90).
set -u
cd "$(dirname "$0")"
mkdir -p capture

REP="${1:-1}"          # 1 atau 2
SUF=""
[[ "$REP" == "2" ]] && SUF="-rep2"

python3 -c "
import json
d=json.load(open('frame/kutub-negatif.json'))
for s in d['diambil']: print(s['nama'], s['url'])
" | while read -r nama url; do
  out="capture/${nama}${SUF}.png"
  log="capture/${nama}${SUF}.log"
  if [[ -s "$out" ]]; then echo "$nama$SUF  sudah ada, dilewati"; continue; fi
  timeout 150 node ../tools/shot.js "$url" "$out" 1440 900 3000 nocmp,hero > "$log" 2>&1
  rc=$?
  if [[ $rc -ne 0 ]]; then
    echo "$nama$SUF  GAGAL rc=$rc"
    echo "rc=$rc" >> "$log"
  else
    sz=$(stat -c%s "$out" 2>/dev/null || echo 0)
    echo "$nama$SUF  ok  ${sz}B  $(head -c 120 "$log" | tr '\n' ' ')"
  fi
done
echo "=== replikat $REP selesai ==="
