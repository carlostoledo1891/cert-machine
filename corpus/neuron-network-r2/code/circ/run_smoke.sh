#!/bin/sh
# The smoke test of PREREG-CIRC (section "Training"), the only training allowed before its seal (I8):
# three development seeds (101, 202, 303), arm XOR-2, r_train = 0. It reads training loss, training accuracy and
# export fidelity ONLY. No robustness query (verifier A, checker B or any ball query) is run on a trained circuit.
#
# Steps, each verdict its exit status (D10), each logged with the clock read by date -u in the same command (D9):
#   seeds     make_seeds.py --check (seeds-circ.json re-derives)
#   data      make_data.py write / check / red (the three sets; re-derived; check 7's changed byte refused)
#   per seed  train.py (role dev) -> export.py check (the export re-derives) -> fidelity.py check (check 5)
#   red       fidelity.py red on the first run (check 5's planted mutations fire)
#   summary   summary.json: per seed the steps, status, final loss, training accuracy, fidelity, frozen.json sha256
# Output: a NEW folder smoke/attempt-<N> (nothing is overwritten, D8); one line appended to smoke/runs.log.
# TPY: Python 3.12.13 with torch 2.15.0 and numpy 2.5.5 (round 1's PINS.json, the venv-torch environment).
# FPY: Python 3.12.13 with python-flint 0.9.0 (code/rv/PINS.json, the venv-r2 environment).
# $HOME is written as ~ in every log.
cd "$(dirname "$0")" || exit 1
SCR=/private/tmp/claude-501/s/750449882107/scratchpad
TPY=${TPY:-$SCR/venv-torch/bin/python}
FPY=${FPY:-$SCR/venv-r2/bin/python}
"$TPY" -c 'import sys, torch, numpy; sys.exit(0 if (torch.__version__, numpy.__version__) == ("2.15.0", "2.5.5") else 1)' \
  || { echo "TPY has not torch 2.15.0 and numpy 2.5.5"; exit 1; }
"$FPY" -c 'import sys, flint; sys.exit(0 if flint.__version__ == "0.9.0" else 1)' \
  || { echo "FPY has not python-flint 0.9.0"; exit 1; }

mkdir -p smoke
N=1
while [ -e "smoke/attempt-$N" ]; do N=$((N + 1)); done
OUT="smoke/attempt-$N"
mkdir -p "$OUT/runs"
LOG="$OUT/smoke.log"
TMP=$(mktemp -d "${TMPDIR:-/tmp}/circ-smoke.XXXXXX") || exit 1

log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | sed "s#$HOME#~#g" >> "$LOG"; }
step() {  # step <name> <command...>: run it, append its output to the log, log its exit status
  name=$1; shift
  log "start $name"
  "$@" > "$TMP/out" 2>&1; e=$?
  sed "s#$HOME#~#g" "$TMP/out" >> "$LOG"
  log "exit $e $name"
  return $e
}

start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
log "smoke attempt-$N: $("$TPY" -c 'import platform, torch, numpy; print("python", platform.python_version(), "torch", torch.__version__, "numpy", numpy.__version__)') ; $("$FPY" -c 'import platform, flint; print("python", platform.python_version(), "flint", flint.__version__)')"
fail=0
step seeds-check "$TPY" make_seeds.py --check || fail=1
step data-write "$TPY" make_data.py write "$OUT/data" XOR 2 0 101 202 303 || fail=1
MSHA=$(shasum -a 256 "$OUT/data/manifest.json" | cut -d' ' -f1)
log "manifest.json sha256 $MSHA"
step data-check "$TPY" make_data.py check "$OUT/data" || fail=1
step data-red "$TPY" make_data.py red "$OUT/data" "$TMP" || fail=1
for s in 101 202 303; do
  R="$OUT/runs/XOR-2_r0_s$s"
  step "train-$s" "$TPY" train.py --role dev --arm XOR --n 2 --r 0 --seed "$s" --data-dir "$OUT/data" \
    --manifest-sha256 "$MSHA" --out "$R" || fail=1
  step "export-check-$s" "$TPY" export.py check "$R" || fail=1
  step "fidelity-$s" "$FPY" fidelity.py check "$R" "$OUT/data" "$MSHA" || fail=1
done
step fidelity-red "$FPY" fidelity.py red "$OUT/runs/XOR-2_r0_s101" "$OUT/data" "$MSHA" || fail=1
step summary "$TPY" - "$OUT" <<'EOF' || fail=1
import hashlib, json, os, sys
out = sys.argv[1]
rows = []
for s in (101, 202, 303):
    r = os.path.join(out, "runs", "XOR-2_r0_s%d" % s)
    fit = json.load(open(os.path.join(r, "fit.json")))
    fid = json.load(open(os.path.join(r, "fidelity.json")))
    fz = open(os.path.join(r, "frozen.json"), "rb").read()
    rows.append({"seed": s, "status": fit["status"], "steps": fit.get("steps"), "final_loss": fit.get("final_loss"),
                 "train_accuracy": fit.get("train_accuracy"), "fidelity": fid["verdict"],
                 "fidelity_mismatches": fid.get("mismatches"), "export_sha256": json.loads(fz)["export_sha256"],
                 "frozen_json_sha256": hashlib.sha256(fz).hexdigest()})
json.dump({"what": "PREREG-CIRC smoke: XOR-2, r_train = 0, development seeds; loss, training accuracy and fidelity only",
           "fits": rows}, open(os.path.join(out, "summary.json"), "w"), indent=1)
for x in rows:
    print("seed %(seed)d status %(status)s steps %(steps)s final_loss %(final_loss)r train %(train_accuracy)s "
          "fidelity %(fidelity)s frozen.json %(frozen_json_sha256)s" % x)
EOF
rm -rf "$TMP"
end=$(date -u +%Y-%m-%dT%H:%M:%SZ)
line="attempt-$N run_smoke.sh $start to $end: exit $fail (0 = every step exit 0: seeds, data, train, export, fidelity, red)"
log "$line"
echo "$line" | tee -a smoke/runs.log
exit $fail
