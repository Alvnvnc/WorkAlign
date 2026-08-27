#!/bin/zsh
# TASTE-01 v3 — instrumen hero3, korpus positif 17, kutub negatif 40.
#
# Berubah dari v2:
#   - hero3: pita chrome dihitung dari elemen INTERAKTIF, bukan <a> saja.
#     agreena membangun navnya dari <button> dan karena itu terbuang salah.
#   - dcl: perennial/charm tak pernah mencapai networkidle; itu batas alat,
#     bukan sifat situsnya.
#   - korpus positif 13 -> 17 (agreena, isometric, perennial, charm kembali).
#     climeworks & normative TETAP keluar: keduanya memulangkan halaman
#     verifikasi bot, tertangkap `error-screen.py` (97,3% satu warna).
#   - kutub negatif 20 -> 40 dari bingkai sha256 yang sama.
set -u
cd "$(dirname "$0")"
mkdir -p capture-v3/pos capture-v3/neg

tangkap () {
  [[ -s "$2" ]] && return
  timeout 170 node ../tools/shot.js "$1" "$2" 1440 900 4000 nocmp,nobadge,hero3,dcl > "${2%.png}.log" 2>&1
  local rc=$? info
  info=$(grep -oE "hero3:.*potong y=[0-9]+|hero3: tak ada chrome" "${2%.png}.log" | head -1)
  [[ $rc -ne 0 ]] && info="GAGAL rc=$rc"
  printf "  %-30s %s\n" "$(basename $2)" "${info:-?}"
}

echo "=== KUTUB POSITIF (17) ==="
cat > /tmp/taste01-pos.txt <<'EOF'
regrow https://www.regrow.ag/
boomitra https://boomitra.com/
varaha https://www.varaha.earth/
sylvera https://www.sylvera.com/
patch https://www.patch.io/
cur8 https://cur8.earth/
persefoni https://www.persefoni.com/
sweep https://www.sweep.net/
greenly https://greenly.earth/
terraformation https://terraformation.com/
alethia https://alethia.earth
pachama https://pachama.com
watershed https://watershed.com
agreena https://agreena.com/
isometric https://isometric.com/
perennial https://www.perennial.earth/
charm https://charmindustrial.com/
EOF
while read -r nama url; do
  [[ -z "$nama" ]] && continue
  tangkap "$url" "capture-v3/pos/${nama}.png"
  tangkap "$url" "capture-v3/pos/${nama}-rep2.png"
done < /tmp/taste01-pos.txt

echo "=== KUTUB NEGATIF (40) ==="
python3 -c "
import json
for s in json.load(open('frame/kutub-negatif.json'))['diambil']: print(s['nama'], s['url'])
" | while read -r nama url; do
  tangkap "$url" "capture-v3/neg/${nama}.png"
  tangkap "$url" "capture-v3/neg/${nama}-rep2.png"
done
echo "=== selesai ==="
