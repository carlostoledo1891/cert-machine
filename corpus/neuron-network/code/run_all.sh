#!/bin/sh
# Runs (a)-(d) and a static check: build the CONSTRUCTED circuits, check them with both evaluators, compare the evaluators on
# the exact grid, fire the red controls. Python standard library only. The verdict of each step is its
# exit status (rule D10); the summary line is written with the clock read in the same command (rule D9).
cd "$(dirname "$0")" || exit 1
PY=${PY:-python3}
mkdir -p out
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
$PY build_circuits.py > out/build.log 2>&1; e0=$?
$PY check_constructed.py > out/constructed.log 2>&1; e1=$?
$PY compare.py > out/compare.log 2>&1; e2=$?
$PY red_controls.py > out/red_controls.log 2>&1; e3=$?
$PY static_check.py > out/static.log 2>&1; e4=$?
end=$(date -u +%Y-%m-%dT%H:%M:%SZ)
line="run $start to $end with $($PY --version 2>&1): build=$e0 constructed=$e1 compare=$e2 red_controls=$e3 static=$e4"
echo "$line" | tee -a out/runs.log
[ "$e0" -eq 0 ] && [ "$e1" -eq 0 ] && [ "$e2" -eq 0 ] && [ "$e3" -eq 0 ] && [ "$e4" -eq 0 ]
