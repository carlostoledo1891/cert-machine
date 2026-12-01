#!/usr/bin/env bash
# unseal.sh — open ONE sealed test package after its freeze (the red-team's A3-1: unsealing test-1 never decrypts or
# extracts anything of test-2). The operator types that package's passphrase at openssl's prompt; draw_sets.py decrypts
# into memory, checks every member against SEALED.json, writes only what is published at this unlock (test-N.jsonl,
# SN.hex, test-N-gen.jsonl: the pod's generation file with id, problem and seed only), and redraws the set from the
# revealed salt, byte for byte (test-2's redraw also needs the S1.hex published at the first unlock).
#     bash instruments/weight-edits/unseal.sh test-1        (after FINALISTS.json is committed, pushed and stamped)
#     bash instruments/weight-edits/unseal.sh test-2        (after test-1's rows are recorded)
# Test mode: WE_DRYRUN_PASS=<throwaway> bash unseal.sh test-1 --dry-run <the dry run's folder>
set -euo pipefail
umask 022
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
T="${1:?usage: bash unseal.sh test-1|test-2 [--dry-run DIR]}"
case "$T" in test-1|test-2) ;; *) echo "usage: bash unseal.sh test-1|test-2"; exit 2;; esac
if [ "${2:-}" = "--dry-run" ]; then
  OUT="$(cd "${3:?}" && pwd)"
  case "$OUT/" in "$ROOT"/*) echo "refused: --dry-run is outside the repository only"; exit 2;; esac
  [ -n "${WE_DRYRUN_PASS:-}" ] || { echo "refused: --dry-run needs WE_DRYRUN_PASS"; exit 2; }
  exec python3 -I -B "$HERE/draw_sets.py" unseal --test "$T" --out-dir "$OUT" --dry-run-pass-env WE_DRYRUN_PASS
fi
[ -t 0 ] || { echo "refused: run it in a terminal"; exit 2; }
python3 -I -B "$HERE/draw_sets.py" unseal --test "$T"
echo "Next: commit $T.jsonl, its salt file and $T-gen.jsonl (explicit files), push, stamp; then the session's manifest."
