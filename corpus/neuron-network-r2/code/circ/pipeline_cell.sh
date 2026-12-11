#!/bin/bash
# Side A of PREREG-CIRC's decision pipeline, for ONE cell that run_matrix.py has trained. Not run on any trained fit
# before the matrix (the writer's limit, 2026-12-11).
#
#   pipeline_cell.sh CELL_DIR [PY] [PROCS] [CONTROLS_JSON]
#     CELL_DIR       run_matrix.py's folder of the cell (manifest.json, frozen-cell.json, runs/<fit>/)
#     PY             a python with python-flint 0.9.0 (code/rv/PINS.json); default the venv-r2 of the session
#     PROCS          fits verified at once (each one thread; the caps are per-process CPU time); default 4
#     CONTROLS_JSON  optional: {"check1_calibration_K1_K5": true, ...} for count_a.py (a missing control = not fired)
#
# Writes a NEW folder CELL_DIR/side-a/attempt-N (N = the next free number; nothing is overwritten, D8). Per fit, in
# CELL_DIR/side-a/attempt-N/fits/<fit>/:
#   1. verify/   verify_circ.py run      WV-A on every ball of the ladder (stop after the first REFUTED) and at 1/2,
#                                        robust.cases/certs.jsonl for B, r* (verifier A only), verify-a.json
#   2.           checkb.js bundle        checker B (code/checkb, frozen) on the robustness bundle -> b-robust.jsonl
#   3.           verify_circ.py standing the standing per radius and check 2 -> standing.json
#   4. match/    match_a.py run          the match classifier at the cell's radius -> match-a.json, match bundle
#   5.           checkb.js bundle        B on the match bundle -> b-match.jsonl
#   6.           match_a.py final        the class stands only on B's acceptances -> match.json
#   7.           count_a.py fit-summary  the fit's side-A summary -> summary.json
# Then count_a.py cell -> attempt-N/count-a.json (the per-cell counts; for the primary cell, side A's S+ and S-).
# Logs: attempt-N/pipeline.log (every line stamped by date -u, $HOME written as ~) and fits/<fit>/steps.log.
# Exit status (D10): 0 iff every Python step of every fit exited 0 and count-a.json was written. B's own exit status
# (0 all ACCEPT, 1 some REJECT, 2 NO-CLAIM) is recorded, not judged here: a REJECT reaches the standing and the count.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
CHECKB="$HERE/../checkb/checkb.js"

tilde() { sed "s#${HOME}#~#g"; }

if [ "${1:-}" = "--one" ]; then
  # internal: one fit.  --one PY CELL_DIR ATTEMPT_DIR CELL FIT  (the fit's folder name comes last, from xargs)
  PY="$2"; CD="$3"; AT="$4"; CELL="$5"; FIT="$6"
  RUN="$CD/runs/$FIT"; F="$AT/fits/$FIT"; FC="$CD/frozen-cell.json"
  mkdir -p "$F"
  SL="$F/steps.log"
  st() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tilde >> "$SL"; }
  BAD=0
  py() { local name="$1"; shift; st "start $name"; "$PY" "$@" >> "$SL" 2>&1; local e=$?; st "end $name: exit $e";
         [ "$e" -eq 0 ] || BAD=1; }
  b() { local name="$1" cases="$2" certs="$3" out="$4"
        if [ ! -s "$cases" ]; then st "$name: empty bundle, B not run"; return; fi
        st "start $name"; node "$CHECKB" bundle "$cases" "$certs" --out "$out" 2>&1 | tail -n 3 | tilde >> "$SL"
        st "end $name: exit ${PIPESTATUS[0]}"; }
  py verify "$HERE/verify_circ.py" run --run-dir "$RUN" --cell "$CELL" --out "$F/verify" --frozen-cell "$FC"
  b checkb-robust "$F/verify/robust.cases.jsonl" "$F/verify/robust.certs.jsonl" "$F/verify/b-robust.jsonl"
  if [ -s "$F/verify/b-robust.jsonl" ]; then
    py standing "$HERE/verify_circ.py" standing --out "$F/verify" --b-results "$F/verify/b-robust.jsonl"
  else
    py standing "$HERE/verify_circ.py" standing --out "$F/verify"
  fi
  py match "$HERE/match_a.py" run --run-dir "$RUN" --verify-dir "$F/verify" --out "$F/match"
  b checkb-match "$F/match/match.cases.jsonl" "$F/match/match.certs.jsonl" "$F/match/b-match.jsonl"
  if [ -s "$F/match/b-match.jsonl" ]; then
    py match-final "$HERE/match_a.py" final --out "$F/match" --b-results "$F/match/b-match.jsonl"
  else
    py match-final "$HERE/match_a.py" final --out "$F/match"
  fi
  py summary "$HERE/count_a.py" fit-summary --run-dir "$RUN" --verify-dir "$F/verify" --match-dir "$F/match" \
     --out "$F/summary.json"
  st "fit done: $([ $BAD -eq 0 ] && echo ok || echo 'a step failed')"
  exit $BAD
fi

CELL_DIR="${1:?usage: pipeline_cell.sh CELL_DIR [PY] [PROCS] [CONTROLS_JSON]}"
PY="${2:-/private/tmp/claude-501/s/750449882107/scratchpad/venv-r2/bin/python}"
PROCS="${3:-4}"
CONTROLS="${4:-}"
CELL_DIR="$(cd "$CELL_DIR" && pwd)"
[ -f "$CELL_DIR/manifest.json" ] || { echo "refused: no manifest.json in $CELL_DIR" | tilde; exit 1; }
[ -f "$CELL_DIR/frozen-cell.json" ] || { echo "refused: no frozen-cell.json in $CELL_DIR" | tilde; exit 1; }
"$PY" -c "import sys, flint; sys.exit(0 if flint.__version__ == '0.9.0' else 1)" || {
  echo "refused: $PY has not python-flint 0.9.0" | tilde; exit 1; }
CELL="$("$PY" -c "import json,sys; print(json.load(open(sys.argv[1]))['cell'])" "$CELL_DIR/manifest.json")"
mkdir -p "$CELL_DIR/side-a"
N=1
while [ -e "$CELL_DIR/side-a/attempt-$N" ]; do N=$((N + 1)); done
ATT="$CELL_DIR/side-a/attempt-$N"
mkdir "$ATT" "$ATT/fits"
LOG="$ATT/pipeline.log"
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tilde >> "$LOG"; echo "$*" | tilde; }

log "side A pipeline, cell $CELL, attempt $N, $PROCS at once; python $PY; node $(node --version)"
log "sha256 of side A's code and of B's checker:"
(cd "$HERE" && shasum -a 256 side_a_lib.py verify_circ.py match_a.py count_a.py pipeline_cell.sh TRUNCATION.md \
  CALIB-MATCH.md ../checkb/checkb.js ../rv/FROZEN.json) | tilde | sed 's/^/    /' >> "$LOG"
log "sha256 of the cell's manifest.json and frozen-cell.json:"
shasum -a 256 "$CELL_DIR/manifest.json" "$CELL_DIR/frozen-cell.json" | tilde | sed 's/^/    /' >> "$LOG"

log "start fits"
ls -1 "$CELL_DIR/runs" | sort | while read -r fit; do
  printf '%s\0' "$fit"
done | xargs -0 -n 1 -P "$PROCS" bash "$HERE/pipeline_cell.sh" --one "$PY" "$CELL_DIR" "$ATT" "$CELL"
XE=$?
log "end fits: xargs exit $XE (0 = every fit's steps exited 0)"

SUMS=()
while IFS= read -r s; do SUMS+=("$s"); done < <(ls -1 "$ATT"/fits/*/summary.json 2>/dev/null | sort)
NRUNS=$(ls -1 "$CELL_DIR/runs" | wc -l | tr -d ' ')
log "summaries: ${#SUMS[@]} of $NRUNS fits"
CE=1
if [ "${#SUMS[@]}" -gt 0 ]; then
  if [ -n "$CONTROLS" ]; then
    "$PY" "$HERE/count_a.py" cell --cell "$CELL" --out "$ATT/count-a.json" --controls "$CONTROLS" "${SUMS[@]}" \
      2>&1 | tilde >> "$LOG"
  else
    "$PY" "$HERE/count_a.py" cell --cell "$CELL" --out "$ATT/count-a.json" "${SUMS[@]}" 2>&1 | tilde >> "$LOG"
  fi
  CE=${PIPESTATUS[0]}
fi
log "count_a.py cell: exit $CE"
if [ "$XE" -eq 0 ] && [ "$CE" -eq 0 ] && [ "${#SUMS[@]}" -eq "$NRUNS" ]; then EXIT=0; else EXIT=1; fi
log "exit $EXIT"
exit $EXIT
