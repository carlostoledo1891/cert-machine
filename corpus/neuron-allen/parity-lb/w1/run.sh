#!/bin/sh
# W1 and the proposer for PREREG-6 (corpus/neuron-allen/PREREG-6.md).
# Reproduces, in order: W1's calibration C1-C4 and red controls R1-R4, W1's
# extra self-test, C5 (the proposer's recall at r = 1/5), and the search at
# r = 1/4.  Each step must hold before the next runs (set -e); nothing at
# r >= 1/4 is checked unless the calibration exits 0.
#
# The proposer's logs depend on timing (MILP time limits, the wall-clock cap),
# so a rerun gives a log of the same kind, not the same bytes; W1's verdict on
# any logged candidate is deterministic and can be re-checked with
#   python3 -I w1.py candidate.json --all
#
# Usage: sh run.sh [calib|selftest|c5|search|all]   (default all)
# New logs are written beside the committed ones with a .rerun suffix.
set -e
cd "$(dirname "$0")"
STEP=${1:-all}
VENV=${VENV:-${TMPDIR:-/tmp}/w1-proposer-venv}

venv() {
  if [ ! -x "$VENV/bin/python" ]; then
    python3 -m venv "$VENV"
    "$VENV/bin/pip" install -q -r requirements.txt
  fi
}

if [ "$STEP" = calib ] || [ "$STEP" = all ]; then
  python3 -I calibrate.py                       # exit 0 only if every line holds
fi

if [ "$STEP" = selftest ] || [ "$STEP" = all ]; then
  python3 -I selftest.py
fi

if [ "$STEP" = c5 ] || [ "$STEP" = all ]; then
  venv
  mkdir -p c5
  "$VENV/bin/python" -I proposer.py --r 1/5 --modes grid --budget-seconds 1800 \
    --log c5/c5-grid.rerun.jsonl --accepted c5/c5-accepted-grid.rerun.json --stop-on-accept \
    > c5/c5-grid.rerun.summary.json
  test -s c5/c5-accepted-grid.rerun.json || { echo "C5 failed: no accepted candidate at r = 1/5"; exit 1; }
fi

if [ "$STEP" = search ] || [ "$STEP" = all ]; then
  venv
  "$VENV/bin/python" -I proposer.py --r 1/4 --modes hand,grid,cegis,local --hand hand-r1_4.json \
    --budget-seconds 6900 --cegis-seconds 900 --log search-r1_4.rerun.jsonl \
    --accepted accepted.rerun.json --stop-on-accept > search-r1_4.rerun.summary.json
  sed -i.bak "s|$HOME|~|g" search-r1_4.rerun.jsonl search-r1_4.rerun.summary.json && rm -f ./*.bak
fi
