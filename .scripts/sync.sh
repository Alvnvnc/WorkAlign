#!/usr/bin/env bash
# Sinkronisasi repo Workalign: commit lokal, rebase dari origin, push.
# Dipanggil systemd timer di laptop, atau cron di cortex, atau manual.
set -uo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR" || exit 1

exec 9>"$REPO_DIR/.scripts/.sync.lock"
flock -n 9 || { echo "$(date -u +%FT%TZ) sync lain sedang berjalan, lewati"; exit 0; }

# Jangan commit di tengah proses vet/loop yang sedang menulis artefak.
if pgrep -f 'experiments/tools/vet\.js' >/dev/null 2>&1; then
  echo "$(date -u +%FT%TZ) LEWATI: vet.js sedang berjalan, tunda sinkron ronde ini"
  exit 0
fi

# Proses panjang: git add -A + rebase --autostash mengganti inode berkas yang
# sedang ditulis. Run JUDGE-07 pertama mati karenanya (halusinasi/109.md).
# Penjaga berkas-PID, BUKAN pgrep -f: pgrep -f cocok dengan baris perintah shell
# mana pun yang kebetulan memuat polanya — positif palsu yang sudah terjadi.
for _pid in "$HOME"/judge07-out/*.pid; do
  [ -e "$_pid" ] || continue
  if kill -0 "$(cat "$_pid" 2>/dev/null)" 2>/dev/null; then
    echo "$(date -u +%FT%TZ) LEWATI: proses panjang hidup ($(basename "$_pid"))"
    exit 0
  fi
  rm -f "$_pid"
done

export GIT_SSH_COMMAND="ssh -o BatchMode=yes -o ConnectTimeout=10"
BRANCH="$(git symbolic-ref --short HEAD 2>/dev/null || echo main)"
HOST="$(hostname -s)"
STAMP="$(date -u +%FT%TZ)"

git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "workalign: auto-sync ${STAMP} [${HOST}]"
  echo "${STAMP} committed perubahan lokal"
fi

if git remote get-url origin >/dev/null 2>&1; then
  if ! git pull --rebase --autostash -q origin "$BRANCH" 2>/dev/null; then
    echo "${STAMP} WARN: pull/rebase gagal (konflik) — rebase dibatalkan, perlu resolusi manual"
    git rebase --abort 2>/dev/null || true
    exit 1
  fi
  if ! git push -q origin "$BRANCH" 2>/dev/null; then
    echo "${STAMP} WARN: push gagal"
    exit 1
  fi
  echo "${STAMP} sinkron dengan origin (${BRANCH})"
else
  echo "${STAMP} belum ada remote 'origin', hanya commit lokal"
fi
