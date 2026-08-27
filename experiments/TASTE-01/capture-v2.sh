#!/bin/zsh
# Tangkap KEDUA kutub dengan instrumen v2 (hero2 + nobadge), dua replikat.
#
# Ke direktori BARU. Tangkapan v1 di CORPUS-H01/capture/ adalah dasar gerbang
# G6 v2 dan pembanding 107 artefak riwayat — tidak boleh ditimpa.
#
# Kenapa kedua kutub: kegagalan deteksi chrome v1 BERKORELASI DENGAN KUTUB
# (bespoke pakai nav selebar penuh, templat pakai nav pil mengambang). Memperbaiki
# hanya satu sisi akan menukar satu bias dengan bias lain.
set -u
cd "$(dirname "$0")"
mkdir -p capture-v2/pos capture-v2/neg

tangkap () {  # $1=url $2=path-keluaran
  [[ -s "$2" ]] && { echo "  $(basename $2) sudah ada"; return; }
  timeout 150 node ../tools/shot.js "$1" "$2" 1440 900 3000 nocmp,nobadge,hero2 \
    > "${2%.png}.log" 2>&1
  local rc=$?
  local info=$(grep -o "hero2:.*potong y=[0-9]*" "${2%.png}.log" | head -c 46)
  [[ $rc -ne 0 ]] && info="GAGAL rc=$rc"
  [[ -z "$info" ]] && info=$(grep -o "hero2:.*" "${2%.png}.log" | head -c 46)
  printf "  %-28s %s\n" "$(basename $2)" "$info"
}

echo "=== KUTUB POSITIF (13 situs acuan) ==="
grep -vE "^(mombak|agreena|isometric|charm|climeworks|normative|perennial)" ../CORPUS-H01/sites-ok.txt \
| while read -r nama url; do
  [[ -z "$nama" ]] && continue
  tangkap "$url" "capture-v2/pos/${nama}.png"
  tangkap "$url" "capture-v2/pos/${nama}-rep2.png"
done
for pair in "alethia https://alethia.earth" "pachama https://pachama.com" "watershed https://watershed.com"; do
  set -- ${=pair}
  tangkap "$2" "capture-v2/pos/${1}.png"
  tangkap "$2" "capture-v2/pos/${1}-rep2.png"
done

echo "=== KUTUB NEGATIF (20 templat) ==="
python3 -c "
import json
for s in json.load(open('frame/kutub-negatif.json'))['diambil']: print(s['nama'], s['url'])
" | while read -r nama url; do
  tangkap "$url" "capture-v2/neg/${nama}.png"
  tangkap "$url" "capture-v2/neg/${nama}-rep2.png"
done
echo "=== selesai ==="
