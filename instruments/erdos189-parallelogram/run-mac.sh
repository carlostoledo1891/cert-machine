#!/usr/bin/env bash
# run-mac.sh — the Mac rows of the erdos189-parallelogram lane (corpus/erdos189-parallelogram/PREREG.md): B1, F1, MUT,
# KR, K2 and CTRL C1–C3 through tools/lean-intake.js (spec corpus/lean-intake/erdos189-parallelogram/spec.json), then
# AX + F1P (Ax.lean), SGN (Sgn.lean) and `leanchecker --fresh` in the same checkout. NOT RUN. Written 2026-12-01.
#
# usage (from anywhere):  bash instruments/erdos189-parallelogram/run-mac.sh [--day YYYY-MM-DD]
#
# Disk rule (PREREG S-7): starts only with >= 13 GiB free on the work directory's volume; a watchdog stops every
# step below 2 GiB (writes <out>/DISK-STOP and kills the run). The work directory is left in place; deleting it after
# the records are written is the operator's step (PREREG "Machines and money").
set -uo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
ID=erdos189-parallelogram
DAY=$(date -u +%F); [ "${1:-}" = --day ] && DAY=$2
WORK=${LEAN_INTAKE_WORK:-$HOME/Projects/lean-intake-work/$ID}
CAN=$WORK/canonical
OUT=$ROOT/corpus/erdos189-parallelogram/runs/mac-$DAY
TCB=$HOME/.elan/toolchains/leanprover--lean4---v4.33.1/bin
mkdir -p "$OUT" "$WORK"
[ -e "$OUT/run-mac.exit" ] && { echo "$OUT already holds a run; use another --day"; exit 2; }
freegib() { df -k "$WORK" | awk 'NR==2{printf "%d", $4/1048576}'; }
F0=$(freegib); echo "free at start: $F0 GiB (rule: >= 13)" | tee "$OUT/disk.txt"
[ "$F0" -ge 13 ] || { echo "not started: $F0 GiB free, the rule asks 13" | tee "$OUT/run-mac.not-run"; exit 3; }
date -u +%FT%TZ > "$OUT/start.txt"; shasum -a 256 "$0" "$ROOT/tools/lean-intake.js" "$ROOT/corpus/lean-intake/$ID/spec.json" \
  "$ROOT/instruments/erdos189-parallelogram/Ax.lean" "$ROOT/instruments/erdos189-parallelogram/Sgn.lean" > "$OUT/instruments.sha256"
git -C "$ROOT" rev-parse HEAD > "$OUT/cert-machine-head.txt"

# the watchdog: every 30 s; below 2 GiB the run is stopped (S-7)
( while sleep 30; do f=$(freegib); echo "$(date -u +%T) $f" >> "$OUT/disk.txt"
    if [ "$f" -lt 2 ]; then echo "stopped: $f GiB free at $(date -u +%FT%TZ)" > "$OUT/DISK-STOP"; pkill -f "lean-intake.js run $ID"; pkill -f 'lake (build|env)'; exit; fi
  done ) &
WD=$!
trap 'kill $WD 2>/dev/null' EXIT

# 1. lean-intake (pin, toolchain, cache, canonical, assemble, claim, f1, f3, mutants, reds, leanchecker, nanoda)
LEAN_INTAKE_CLAIM_SPARSE=1 node "$ROOT/tools/lean-intake.js" run $ID --day "$DAY" 2>&1 | tee "$OUT/lean-intake.out"
echo "${PIPESTATUS[0]}" > "$OUT/lean-intake.exit"
[ -e "$OUT/DISK-STOP" ] && { echo 1 > "$OUT/run-mac.exit"; exit 1; }

# 2. the claimant's module must have built (B1); every later step needs it
CLAIMMOD=Intake.Claim.proofs_Erdos189_erdos_189_variants_parallelogram
FACTS=$ROOT/corpus/lean-intake/$ID/runs/$DAY
if [ "$(cat "$FACTS/claim.exit" 2>/dev/null)" != 0 ]; then
  echo "not started: the claimant's module did not build (claim.exit $(cat "$FACTS/claim.exit" 2>/dev/null))" | tee "$OUT/extra.not-run"
  # B1-diag (S-4): the module alone, once, with the site's options (autoImplicit on) to separate the package's stricter
  # options from an elaboration error; recorded, never a verdict by itself
  (cd "$CAN" && lake env lean -DautoImplicit=true -DrelaxedAutoImplicit=true "Intake/Claim/proofs_Erdos189_erdos_189_variants_parallelogram.lean") > "$OUT/B1-diag.log" 2>&1
  echo $? > "$OUT/B1-diag.exit"; echo 1 > "$OUT/run-mac.exit"; exit 1
fi
grep -n "declaration uses 'sorry'" "$FACTS/claim.log" > "$OUT/B1-sorry.txt"; echo "sorry warnings: $(grep -c . "$OUT/B1-sorry.txt")" >> "$OUT/B1-sorry.txt"

# 3. AX + F1P, SGN: cert-machine's files, `lake env lean` in the same checkout (Lean's kernel at elaboration)
step() {  # NAME SECONDS CMD...
  local n=$1 s=$2; shift 2; local t0; t0=$(date +%s)
  (cd "$CAN" && "$@") > "$OUT/$n.log" 2>&1; local e=$?
  echo $e > "$OUT/$n.exit"; echo $(( $(date +%s) - t0 )) > "$OUT/$n.seconds"; echo "$n exit $e"
}
cp "$ROOT/instruments/erdos189-parallelogram/Ax.lean" "$CAN/CertMachineAx.lean"
cp "$ROOT/instruments/erdos189-parallelogram/Sgn.lean" "$CAN/CertMachineSgn.lean"
shasum -a 256 "$CAN/CertMachineAx.lean" "$CAN/CertMachineSgn.lean" > "$OUT/copies.sha256"
step AX 3600 lake env lean CertMachineAx.lean
step SGN 3600 lake env lean CertMachineSgn.lean
# 4. KR's second form: leanchecker --fresh on the F1 module (lean-intake ran --verbose); a missing flag is a tool fact
step KRF 7200 lake env "$TCB/leanchecker" --fresh Intake.F1

echo "free at end: $(freegib) GiB" >> "$OUT/disk.txt"
date -u +%FT%TZ > "$OUT/end.txt"
(cd "$OUT" && shasum -a 256 $(ls | grep -v '^RESULTS.sha256$') > RESULTS.sha256)
echo 0 > "$OUT/run-mac.exit"
