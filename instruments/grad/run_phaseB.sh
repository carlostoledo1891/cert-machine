#!/bin/sh
# Phase B final pipeline: every row both deciders, final code; records under corpus/grad-conjecture/runs/.
# One caffeinate (the caller), nice, stop at 20% battery, 4 GB per row (RLIMIT_AS in D1, --max-old-space-size in D2).
set -u
G=/Users/carlostoledo/Projects/cert-machine/instruments/grad
OUT=/Users/carlostoledo/Projects/cert-machine/corpus/grad-conjecture/runs
STAGE=${1:-all}
mkdir -p "$OUT/identities" "$OUT/subrows" "$OUT/sym" "$OUT/params"
batt() { pmset -g batt | grep -o '[0-9]*%' | tr -d '%'; }
run() { d=$1; name=$2; shift 2
  b=$(batt); if [ "${b:-100}" -lt 20 ]; then echo "STOP battery $b% before $name" >> "$OUT/LOG"; exit 3; fi
  s=$(date +%s); "$@" > "$OUT/$d/$name.json" 2> "$OUT/$d/$name.err"; rc=$?
  echo "$d/$name exit=$rc $(( $(date +%s) - s ))s $(date -u +%H:%M:%S)" >> "$OUT/LOG"; }
PY="nice -n 10 python3 -I"; JS="nice -n 10 node --max-old-space-size=4096"
echo "stage $STAGE start $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> "$OUT/LOG"
if [ "$STAGE" = all ] || [ "$STAGE" = fast ]; then
  for F in L2 I2 LS IS; do run identities D1-$F $PY $G/d1_rows.py $F; run identities D2-$F $JS $G/js/d2_rows.js $F; done
  for PF in P1:L2 P2:L2 P5:L2 P3:I2 P4:LS P10R:L2 P10W:L2; do P=${PF%%:*}; F=${PF##*:}
    run identities D1-$F-$P $PY $G/d1_rows.py $F --plant $P; run identities D2-$F-$P $JS $G/js/d2_rows.js $F --plant $P; done
  run identities D1-L2-P9 env GRAD_SABOTAGE=sqrt_chain $PY $G/d1_rows.py L2
  run identities D2-L2-P9 env GRAD_SABOTAGE=curl_x $JS $G/js/d2_rows.js L2
  run params D1 $PY $G/d1_params.py; run params D2 $JS $G/js/d2_params.js
  for F in L2 I2 LS IS; do run sym D1-$F $PY $G/d1_sym.py $F; run sym D2-$F $JS $G/js/d2_sym.js $F; done
fi
if [ "$STAGE" = all ] || [ "$STAGE" = sub ]; then
  for E in 1/2 1/4 7/10; do T=$(echo $E | tr / _)
    run subrows D2-L2-eps$T $JS $G/js/d2_subrows.js L2 --params "{\"eps\":\"$E\"}"
    run subrows D1-L2-eps$T $PY $G/d1_subrows.py L2 --params "{\"eps\":\"$E\"}"; done
  for T0 in 1/2 -1/2 0; do T=$(echo $T0 | tr / _)
    run subrows D2-I2-tau0$T $JS $G/js/d2_subrows.js I2 --params "{\"eps\":\"1/2\",\"tau0\":\"$T0\"}"
    run subrows D1-I2-tau0$T $PY $G/d1_subrows.py I2 --params "{\"eps\":\"1/2\",\"tau0\":\"$T0\"}"; done
fi
echo "stage $STAGE end $(date -u +%Y-%m-%dT%H:%M:%SZ)" >> "$OUT/LOG"
