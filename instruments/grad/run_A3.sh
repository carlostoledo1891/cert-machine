#!/bin/sh
# A3 pipeline (after A4): batteries, controls P11-P17, then the rows; both deciders; records under runs/a3/.
# One caffeinate (the caller), nice, 4 GB per row, battery guard 25 % (stop and report).
set -u
G=/Users/carlostoledo/Projects/cert-machine/instruments/grad
OUT=/Users/carlostoledo/Projects/cert-machine/corpus/grad-conjecture/runs/a3
mkdir -p "$OUT/battery" "$OUT/controls" "$OUT/rows"
batt() { pmset -g batt | grep -o '[0-9]*%' | tr -d '%'; }
run() { d=$1; name=$2; shift 2
  b=$(batt); if [ "${b:-100}" -lt 25 ]; then echo "STOP battery $b% before $name" >> "$OUT/LOG"; exit 3; fi
  s=$(date +%s); "$@" > "$OUT/$d/$name.json" 2> "$OUT/$d/$name.err"; rc=$?
  echo "$d/$name exit=$rc $(( $(date +%s) - s ))s $(date -u +%H:%M:%S)" >> "$OUT/LOG"; return $rc; }
PY="nice -n 10 python3 -I"; JS="nice -n 10 node --max-old-space-size=4096"
echo "A3 start ${1:-controls} $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> "$OUT/LOG"
if [ "${1:-}" != rowsonly ]; then
# batteries (P14): green on the code, red under the mutations
run battery D1 $PY $G/battery_trig.py "$OUT/battery/points-and-D1.json.data"
run battery D2 $JS $G/js/battery_trig.js "$OUT/battery/points-and-D1.json.data"
run battery D1-mutant env GRAD_MUTATE=atan_noremainder $PY $G/battery_trig.py /dev/null
run battery D2-mutant env GRAD_MUTATE=asin_off $JS $G/js/battery_trig.js "$OUT/battery/points-and-D1.json.data"
# controls
run controls P11-D1 $PY $G/d1_coords.py LS D --plant P11; run controls P11-D2 $JS $G/js/d2_coords.js LS D --plant P11
run controls P12-D1 $PY $G/d1_coords.py LS D --plant P12; run controls P12-D2 $JS $G/js/d2_coords.js LS D --plant P12
run controls ineq-D1 $PY $G/d1_ineq.py; run controls ineq-D2 $JS $G/js/d2_ineq.js          # P16, P17 (and the rows I1-I4)
run controls axis-D1 $PY $G/d1_axis.py; run controls axis-D2 $JS $G/js/d2_axis.js          # P13 (and the I2 rows)
run controls num-D1 $PY $G/d1_num.py; run controls num-D2 $JS $G/js/d2_num.js              # P15 (and B2AVG, J)
echo "controls done $(date -u +%Y-%m-%dT%H:%M:%SZ) - the agent checks every control before the rows stage" >> "$OUT/LOG"
fi
if [ "${1:-}" = rows ] || [ "${1:-}" = rowsonly ]; then
  for L in A B C D; do run rows LS-$L-D1 $PY $G/d1_coords.py LS $L; run rows LS-$L-D2 $JS $G/js/d2_coords.js LS $L; done
  for L in "tau1=2/5" "tau1=-2/5" "tau1=0 (control)"; do T=$(echo "$L" | tr -dc 'a-z0-9=-'); run rows IS-$T-D1 $PY $G/d1_coords.py IS "$L"; run rows IS-$T-D2 $JS $G/js/d2_coords.js IS "$L"; done
  run rows ni-num-D1 $PY $G/d1_ni_num.py; run rows ni-num-D2 $JS $G/js/d2_ni_num.js
fi
echo "A3 end $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> "$OUT/LOG"
