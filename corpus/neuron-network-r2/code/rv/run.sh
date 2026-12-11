#!/bin/sh
# Reproduces verifier A's side of the calibration (DEV-PROTOCOL-R2 sections 5 and 10) into a NEW attempt folder
# calib/out/attempt-<N> (nothing is overwritten, D8):
#   run_calib.py   K1 to K9 against CALIB.md's block, with A's self-check on every certificate
#   red_a.py       red controls 2, 3, 5, 10, 12, 16, and the tampered bundles for B (4, 6, 7, 8, 9)
#   k10.py         K10's 1,000 random untrained cases and A's certificates for B (A does not judge K10)
#   static_check   no float on A's decision path, with its planted-float control
# The verdict of each step is its exit status (D10); the summary line is written with the clock read in the same
# command (D9). PY must be a Python with python-flint 0.9.0 (PINS.json); $HOME is replaced by ~ in the logs.
cd "$(dirname "$0")" || exit 1
PY=${PY:-python3}
"$PY" -c 'import flint, sys; sys.exit(0 if flint.__version__ == "0.9.0" else 1)' || { echo "PY has no python-flint 0.9.0"; exit 1; }
mkdir -p calib/out
N=1
while [ -e "calib/out/attempt-$N" ] || [ -e "calib/out/attempt-$N.tar.gz" ]; do N=$((N + 1)); done
OUT="calib/out/attempt-$N"
mkdir -p "$OUT"
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
"$PY" calib/run_calib.py "$OUT" > "$OUT/run_calib.stdout" 2>&1; e1=$?
"$PY" calib/red_a.py "$OUT" > "$OUT/red_a.stdout" 2>&1; e2=$?
"$PY" calib/k10.py "$OUT" > "$OUT/k10.stdout" 2>&1; e3=$?
"$PY" static_check.py > "$OUT/static.log" 2>&1; e4=$?
for f in "$OUT"/*.log "$OUT"/*.stdout; do
  [ -f "$f" ] && sed -i.bak "s#$HOME#~#g" "$f" && rm -f "$f.bak"
done
end=$(date -u +%Y-%m-%dT%H:%M:%SZ)
line="attempt-$N run.sh $start to $end with $("$PY" --version 2>&1) flint 0.9.0: K1-K9=$e1 red_a=$e2 k10=$e3 static=$e4"
echo "$line" | tee -a calib/out/runs.log
[ "$e1" -eq 0 ] && [ "$e2" -eq 0 ] && [ "$e3" -eq 0 ] && [ "$e4" -eq 0 ]
