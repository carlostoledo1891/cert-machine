#!/usr/bin/env bash
# sealed-draw.sh — the weight-edits lane's two sealed test sets (notes/weight-edits-2026-11-29/PREREG-draft.md, "Sealing";
# the red-team's A3-1, A3-2, A3-4, A3-5, desk-confirmed 2026-12-01). The pattern of hol4/delta3/harness/regen-key.sh,
# with no plaintext anywhere: draw_sets.py makes the salts (os.urandom) and the sets in memory, pipes each package into
# openssl and checks it by decrypting into memory. Only corpus/weight-edits/test-1.tar.enc, test-2.tar.enc and
# SEALED.json are written.
#
# THE OPERATOR RUNS THIS HIMSELF, in a Terminal window, with NO Claude, Codex or other agent session open:
#     cd ~/Projects/cert-machine && bash instruments/weight-edits/sealed-draw.sh
# Passphrases: one per package (test-1, test-2), each at least 7 EFF diceware words (about 90 bits), made for this and
# used for nothing else; typed only at openssl's own prompt (no flag, no variable, no file). Keep them apart: test-2's is
# needed only after test-1's rows are recorded.
#
# Test mode (for the builder only, a throwaway passphrase, never the repository):
#     WE_DRYRUN_PASS=<throwaway> bash sealed-draw.sh --dry-run <an empty folder outside the repository>
set -euo pipefail
umask 077
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
if [ "${1:-}" = "--dry-run" ]; then
  OUT="$(cd "${2:?--dry-run needs an empty folder outside the repository}" && pwd)"
  case "$OUT/" in "$ROOT"/*) echo "refused: --dry-run writes outside the repository only"; exit 2;; esac
  [ -n "${WE_DRYRUN_PASS:-}" ] || { echo "refused: --dry-run needs WE_DRYRUN_PASS (a throwaway)"; exit 2; }
  exec python3 -I -B "$HERE/draw_sets.py" sealed --out-dir "$OUT" --dry-run-pass-env WE_DRYRUN_PASS
fi
[ $# -eq 0 ] || { echo "usage: bash sealed-draw.sh   (or --dry-run <folder>)"; exit 2; }
[ -t 0 ] && [ -t 1 ] || { echo "refused: run it in a terminal (openssl reads the passphrases from it)"; exit 2; }
cat <<'TXT'
The sealed draw of test-1 and test-2.
  - Close every Claude, Codex or other agent session before you go on.
  - You will be asked for TWO passphrases, one per package: each at least 7 EFF diceware words, used for nothing else.
  - openssl asks for each twice to encrypt, then once more to verify. Nothing readable is written to any disk.
TXT
read -r -p "Type yes to go on: " ok
[ "$ok" = yes ] || { echo "stopped"; exit 1; }
python3 -I -B "$HERE/draw_sets.py" sealed
echo "Next: commit corpus/weight-edits/SEALED.json, test-1.tar.enc and test-2.tar.enc (explicit files), push, stamp."
