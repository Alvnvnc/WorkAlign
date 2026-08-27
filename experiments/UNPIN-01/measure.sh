#!/bin/sh
# UNPIN-01 — seluruh pengukuran satu batch, satu perintah.
# Dijalankan dari experiments/. Semua gerbang di batch yang sama, sesuai
# kewajiban LOOP-PROTOCOL §G5×G6.
set -e
cd "$(dirname "$0")/.."
mkdir -p UNPIN-01/measure

echo "== 1. render 1440x900"
for a in A1 A2 A3 A4 A5 B1 B2 B3 B4 B5; do
  node tools/render.js "UNPIN-01/runs/$a/index.html" "UNPIN-01/runs/$a/render.png" \
       "UNPIN-01/measure/$a.els.json" >/dev/null
  echo "   $a"
done

echo "== 2. manifest"
python3 UNPIN-01/build-manifests.py

echo "== 3. G5 — sebaran rupa (visual-distance, hero-only)"
node tools/visual-distance.js UNPIN-01/samples-visual.json UNPIN-01/measure/visual-distance.json

echo "== 4. G6 — kepadatan detail + penjaga persistence"
node tools/detail-density.js UNPIN-01/samples-density.json UNPIN-01/measure/detail-density.json

echo "== 5. lantai cacat — render-defects"
node tools/render-defects.js UNPIN-01/measure/defects.json \
  A1=UNPIN-01/runs/A1/index.html A2=UNPIN-01/runs/A2/index.html A3=UNPIN-01/runs/A3/index.html \
  A4=UNPIN-01/runs/A4/index.html A5=UNPIN-01/runs/A5/index.html \
  B1=UNPIN-01/runs/B1/index.html B2=UNPIN-01/runs/B2/index.html B3=UNPIN-01/runs/B3/index.html \
  B4=UNPIN-01/runs/B4/index.html B5=UNPIN-01/runs/B5/index.html

echo "== 6. lantai cacat — keterbacaan teks"
node tools/text-legibility.js UNPIN-01/measure/legibility.json \
  A1=UNPIN-01/runs/A1/index.html A2=UNPIN-01/runs/A2/index.html A3=UNPIN-01/runs/A3/index.html \
  A4=UNPIN-01/runs/A4/index.html A5=UNPIN-01/runs/A5/index.html \
  B1=UNPIN-01/runs/B1/index.html B2=UNPIN-01/runs/B2/index.html B3=UNPIN-01/runs/B3/index.html \
  B4=UNPIN-01/runs/B4/index.html B5=UNPIN-01/runs/B5/index.html

echo "== selesai. Komposisi TIDAK diukur — tanpa gerbang, dinilai mata (wajib dinyatakan)."
