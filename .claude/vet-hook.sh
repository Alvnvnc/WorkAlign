#!/usr/bin/env bash
# Pemaksaan ATURAN-HARNESS §1 lewat hook PostToolUse.
#
# §6 mencontohkan perintah ber-`jq`. jq TIDAK terpasang di mesin ini, sehingga
# contoh itu akan menjadi hook yang diam-diam tidak berbuat apa-apa — hukumnya
# tampak terpenuhi padahal tidak. Pembungkus ini memakai python3 (sudah pasti
# ada, karena vet-check.py sendiri python) dan mempertahankan perilaku yang §6
# nyatakan: "setiap suntingan artefak langsung diberi tahu vonis basi".
#
# Keluar 0 SELALU — hook ini memberi tahu, tidak memblokir (semangat `|| true`).
set -u
REPO="/home/alvn/Documents/Riset/Workalign"
f=$(python3 -c 'import sys,json
try: d=json.load(sys.stdin)
except Exception: d={}
print((d.get("tool_input") or {}).get("file_path") or "")' 2>/dev/null)

case "$f" in
  */runs/*/index.html) ;;
  *) exit 0 ;;
esac

if out=$(python3 "$REPO/experiments/tools/vet-check.py" "$f" 2>&1); then
  exit 0
fi
python3 - "$f" "$out" <<'PY'
import json, sys
pesan = f"ATURAN-HARNESS §1 — {sys.argv[1]}\n{sys.argv[2]}\nArtefak ini BELUM SELESAI sampai `node experiments/tools/vet.js <artefak> <dir>/vet` keluar kode 0 pada versi finalnya."
print(json.dumps({"systemMessage": pesan,
                  "hookSpecificOutput": {"hookEventName": "PostToolUse",
                                         "additionalContext": pesan}}))
PY
exit 0
