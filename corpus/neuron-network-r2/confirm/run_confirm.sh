#!/bin/bash
# The confirmation runner of PREREG-R2, on the Mac, under caffeinate -i -s (no idle or system sleep while it runs;
# the pilot's P1 lost 16 minutes to a sleep). Every argument goes to run_confirm.py, which runs in verifier A's
# Python (python-flint 0.9.0, no torch); training runs in round 1's torch Python as a separate process.
#
#   run_confirm.sh run --attempt attempt-1 --seal-commit <the commit that seals PREREG-R2>
#   run_confirm.sh run --attempt attempt-1 --seal-commit <C> --resume
#   run_confirm.sh dry --attempt dry-1                      (UNTRAINED networks, synthetic inputs, no seal needed)
#   run_confirm.sh pins --write | --check
#
# PY_R, PY_T and NODE may be set in the environment; the defaults are the session's venvs (pilot/PINS.json).
# One thread per process: OMP/MKL/OPENBLAS/VECLIB set to 1 here and again by run_confirm.py for every child.
# The exit status is run_confirm.py's (D10).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
SCR=/private/tmp/claude-501/s/750449882107/scratchpad
export PY_R="${PY_R:-$SCR/venv-r2/bin/python}"
export PY_T="${PY_T:-$SCR/venv-torch/bin/python}"
export NODE="${NODE:-node}"
export PYTHONDONTWRITEBYTECODE=1 OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1
export CONFIRM_CAFFEINATE=1
for x in "$PY_R" "$PY_T"; do [ -x "$x" ] || { echo "missing interpreter: $x"; exit 1; }; done
if [ "${1:-}" = "pins" ]; then exec "$PY_R" "$HERE/run_confirm.py" "$@"; fi
exec /usr/bin/caffeinate -i -s "$PY_R" "$HERE/run_confirm.py" "$@"
