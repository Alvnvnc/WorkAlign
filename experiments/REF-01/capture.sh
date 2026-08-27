#!/bin/zsh
# REF-01 — empat situs yang DISEBUT ALVN sebagai referensi, 9 Agustus 2026.
#
# Kenapa percobaan ini ada
# ------------------------
# Sampai kemarin tidak ada satu pun label manusia di dalam sistem. AWARD-01
# memasukkan satu label eksternal (alethia, juri Awwwards) dan hasilnya negatif
# untuk density (F218). Empat situs ini label yang BERBEDA dan lebih penting:
# penilaian Alvn sendiri, yaitu sasaran yang sebenarnya.
#
# Instrumen SAMA PERSIS dengan TASTE-01 v3 (hero3, dcl, nobadge, nocmp,
# 1440x900, tunggu 4000ms). Tidak ada satu flag pun yang diubah untuk situs ini
# — kalau diubah, angkanya tidak bisa dibandingkan dengan korpus H/T.
#
# RISIKO YANG DINYATAKAN DI MUKA: dua dari empat (21hrs, 2xa) situs pengalaman
# berat-JS. Kelas itulah yang paling mungkin tertangkap sebagai layar muat.
# Karena itu `error-screen.py` dijalankan atas hasilnya SEBELUM satu angka pun
# dibaca, dan kegagalan tangkapan dilaporkan sebagai hasil, bukan disembunyikan.
set -u
cd "$(dirname "$0")"
mkdir -p capture

tangkap () {
  [[ -s "$2" ]] && return
  timeout 170 node ../tools/shot.js "$1" "$2" 1440 900 4000 nocmp,nobadge,hero3,dcl > "${2%.png}.log" 2>&1
  local rc=$? info
  info=$(grep -oE "hero3:.*potong y=[0-9]+|hero3: tak ada chrome" "${2%.png}.log" | head -1)
  [[ $rc -ne 0 ]] && info="GAGAL rc=$rc"
  printf "  %-24s %s\n" "$(basename $2)" "${info:-?}"
}

echo "=== REFERENSI ALVN (4) ==="
cat > /tmp/ref01.txt <<'EOF'
wembi https://www.wembi.ai/
podium https://podium.global/
21hrs https://www.21hrs.space/
2xa https://2xa.studio/
EOF
while read -r nama url; do
  [[ -z "$nama" ]] && continue
  tangkap "$url" "capture/${nama}.png"
  tangkap "$url" "capture/${nama}-rep2.png"
done < /tmp/ref01.txt
echo "=== selesai ==="
