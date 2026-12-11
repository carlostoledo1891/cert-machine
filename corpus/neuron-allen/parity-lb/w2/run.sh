#!/bin/sh
# W2 calibration of PREREG-6 (rule D2) and its red controls (rule I9), then the extra grid self-test.
# C1-C4 must ACCEPT, R1-R4 must REJECT. Each control's line carries the UTC time read in the same command.
# Writes logs/calibration-<UTC stamp>.log and out/<UTC stamp>/<control>.json; nothing is overwritten (rule D8).
# Exit 0 iff every control fired and the self-test found no contradiction.
cd "$(dirname "$0")" || exit 2
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
LOG="logs/calibration-$STAMP.log"
OUT="out/$STAMP"
mkdir -p logs "$OUT"
fail=0
{
  echo "W2 calibration start $(date -u +%Y-%m-%dT%H:%M:%SZ) node $(node --version)"
  for f in calib/C1a calib/C1b calib/C2a calib/C2b calib/C3a calib/C3b calib/C4 calib/R1 calib/R2 calib/R3a calib/R3b calib/R4; do
    id=$(basename "$f")
    echo "--- $id $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    node calibrate.js "$f.json" --json "$OUT/$id.json"; rc=$?
    echo "    exit $rc $(date -u +%Y-%m-%dT%H:%M:%SZ)"
    [ $rc -eq 0 ] || fail=1
  done
  echo "--- selftest (extra, not a PREREG-6 control) $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  node selftest.js 300; rc=$?
  echo "    exit $rc $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  [ $rc -eq 0 ] || fail=1
  if [ $fail -eq 0 ]; then echo "W2 calibration ALL FIRED $(date -u +%Y-%m-%dT%H:%M:%SZ)"; else echo "W2 calibration FAILED $(date -u +%Y-%m-%dT%H:%M:%SZ)"; fi
  echo "exit $fail"
} 2>&1 | sed "s#$HOME#~#g" > "$LOG"
cat "$LOG"
tail -1 "$LOG" | grep -qx 'exit 0'
