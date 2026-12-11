#!/bin/bash
# Checker B (DEV-PROTOCOL-R2 4.4): reproduce every check on the calibration bundles.
#   bash run.sh [attempt dir]      default: ../rv/calib/out/attempt-4
# Writes out/<bundle>.out (one JSON line per case), out/<step>.stdout (compare and selftest reports),
# and logs/run.log ($HOME written as ~, every time read from date -u in the line that writes it).
# Exit 0 iff every step's exit status is the one it must have:
#   K1..K10 bundles 0 (every case ACCEPT); each red-for-B bundle 1 (it holds tampered cases);
#   compare.js 0 (no disagreement with expect.jsonl / MANIFEST.json); selftest.js 0; handtest.js 0;
#   forward-images.js --selftest 0.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
ATT="${1:-../rv/calib/out/attempt-4}"
mkdir -p out logs
LOG=logs/run.log
: > "$LOG"
tilde() { sed "s#${HOME}#~#g"; }
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tilde >> "$LOG"; }
BAD=0
step() { # step <expected exit> <name> <command...>
  local want="$1" name="$2"; shift 2
  log "start $name: $*"
  "$@" > "out/$name.stdout" 2>&1
  local got=$?
  tilde < "out/$name.stdout" | tail -n 3 | sed 's/^/    /' >> "$LOG"
  if [ "$got" -eq "$want" ]; then log "end $name: exit $got (as required)"; else log "end $name: exit $got, REQUIRED $want"; BAD=1; fi
}

log "checker B run; node $(node --version); attempt dir $ATT"
log "sha256 of B's sources:"
shasum -a 256 rat.js net.js forward.js tree.js wv.js rv.js check.js checkb.js compare.js selftest.js handtest.js forward-images.js | tilde | sed 's/^/    /' >> "$LOG"
log "sha256 of the inputs:"
(cd "$ATT" && shasum -a 256 expect.jsonl K*.cases.jsonl K*.certs.jsonl red-for-B/*) | tilde | sed 's/^/    /' >> "$LOG"

step 0 handtest node handtest.js
step 0 forward-images-selftest node forward-images.js --selftest
for K in K1 K2 K3 K4 K5 K6 K7 K8 K9 K10; do
  step 0 "$K" node checkb.js bundle "$ATT/$K.cases.jsonl" "$ATT/$K.certs.jsonl" --out "out/$K.out"
done
for R in RC4 RC6 RC7 RC8 RC9; do
  step 1 "red-$R" node checkb.js bundle "$ATT/red-for-B/$R.cases.jsonl" "$ATT/red-for-B/$R.certs.jsonl" --out "out/red-$R.out"
done
step 0 compare node compare.js "$ATT" out
step 0 selftest node selftest.js "$ATT"
if [ "$BAD" -eq 0 ]; then log "run.sh: every step exited as required: exit 0"; else log "run.sh: a step did not exit as required: exit 1"; fi
exit "$BAD"
