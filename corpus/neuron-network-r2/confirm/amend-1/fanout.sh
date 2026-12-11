#!/bin/bash
# PREREG-R2 Amendment 1: run_confirm.sh's environment, then fanout.py (the sealed runner, its processes on pods).
#   fanout.sh run --attempt attempt-1 --seal-commit <seal> --amend-commit <Amendment 1> --pods <pods.json>
#   fanout.sh dry --attempt dry-N --pods <pods.json>
#   fanout.sh pins --write
# PY_R, PY_T and NODE as in run_confirm.sh (pilot/PINS.json). caffeinate -i -s for the whole run: the Mac
# orchestrates, trains, checks and keeps the record. The exit status is fanout.py's (D10).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
SCR=/private/tmp/claude-501/s/750449882107/scratchpad
export PY_R="${PY_R:-$SCR/venv-r2/bin/python}"
export PY_T="${PY_T:-$SCR/venv-torch/bin/python}"
export NODE="${NODE:-node}"
export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1
export CONFIRM_CAFFEINATE=1
for x in "$PY_R" "$PY_T"; do [ -x "$x" ] || { echo "missing interpreter: $x"; exit 1; }; done
if [ "${1:-}" = "pins" ]; then exec "$PY_R" "$HERE/fanout.py" "$@"; fi
exec /usr/bin/caffeinate -i -s "$PY_R" "$HERE/fanout.py" "$@"
