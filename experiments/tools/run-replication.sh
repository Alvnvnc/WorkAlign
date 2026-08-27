#!/usr/bin/env bash
# MOTION-01 replication: n=5 capture sessions per condition, each diffed against
# the canonical capture/rep1. Tests the overfit-probe hypothesis (F18-rev) with
# enough samples to separate a real effect from session noise (F19).
set -u
cd "$(dirname "$0")" || exit 1

N=5
OUT=../MOTION-01/replication
CANON=../MOTION-01/capture/rep1
mkdir -p "$OUT"

# "reference" is the ground-truth page itself: its diff vs rep1 IS the noise floor.
declare -A SRC=(
  [reference]=../MOTION-01/reference.html
  [M1a]=../MOTION-01/runs/M1a/index.html
  [M1b]=../MOTION-01/runs/M1b/index.html
  [M1c]=../MOTION-01/runs/M1c/index.html
  [M1d]=../MOTION-01/runs/M1d/index.html
)

for cond in reference M1a M1b M1c M1d; do
  for i in $(seq 1 $N); do
    d="$OUT/$cond-$i"
    if [ -f "$OUT/$cond-$i-vs-canon.json" ]; then echo "skip $cond-$i (done)"; continue; fi
    node capture-trajectory.js "${SRC[$cond]}" "$d" >/dev/null 2>&1 || { echo "FAIL capture $cond-$i"; continue; }
    node track-clusters.js "$d" >/dev/null 2>&1
    node trajectory-noise-floor.js "$CANON" "$d" "$OUT/$cond-$i-vs-canon.json" >/dev/null 2>&1 \
      || { echo "FAIL diff $cond-$i"; continue; }
    # frames are large and re-derivable; keep only the JSON summaries
    rm -rf "$d/frames"
    echo "ok $cond-$i"
  done
done
echo "REPLICATION COMPLETE"
