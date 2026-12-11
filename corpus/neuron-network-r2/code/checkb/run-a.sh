#!/bin/bash
# Checker B on side A's own control outputs, through the adapter (adapt_a.js), with B's decision files
# unchanged (circuit_b.js, match_b.js, count_b.js and the frozen checker).
#   bash run-a.sh [controls-a dir]      default ../circ/controls-a
# Writes out-a/ and logs/run-a.log ($HOME written as ~, every time read from date -u in the line that
# writes it). Exit 0 iff: B's decision files have the sha256 reported on 2026-12-11 (match_b.js: after amendment 1), the frozen files
# equal code/rv/FROZEN.json, and run_a_check3.js processed every item (exit 0). Disagreements between
# A and B are reported in the log and in out-a/items.jsonl; they are not an exit status.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
CA="${1:-../circ/controls-a}"
OUT=out-a
mkdir -p "$OUT" logs
LOG=logs/run-a.log
: > "$LOG"
tilde() { sed "s#${HOME}#~#g"; }
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tilde >> "$LOG"; }
BAD=0
step() {
  local want="$1" name="$2"; shift 2
  log "start $name: $*"
  "$@" > "$OUT/$name.stdout" 2>&1
  local got=$?
  tilde < "$OUT/$name.stdout" | sed 's/^/    /' >> "$LOG"
  if [ "$got" -eq "$want" ]; then log "end $name: exit $got (as required)"; else log "end $name: exit $got, REQUIRED $want"; BAD=1; fi
}
log "checker B on side A's outputs; node $(node --version); controls dir $CA"
log "sha256 of B's files used:"
shasum -a 256 circ_b.js circuit_b.js match_b.js count_b.js adapt_a.js run_a_check3.js run-a.sh | tilde | sed 's/^/    /' >> "$LOG"
step 0 decision-files-fixed shasum -a 256 -c - <<'SUMS'
0e478a12e56fcf2389dbfabca3eac4e52a5d3eae7e3f6da167880d61b6e39d62  circ_b.js
fc61c06371399bea13b5c10360987733a6d6b33c7b1b03cdf672d58a92aa096f  circuit_b.js
08b9f8ec84857df43c39faa38f551860857027639bc7fbae510cc0befdb3d87d  match_b.js
15077378199e5e5309752f329dd41323cf49ada2270ef4cd2526f5d87e2a32cb  count_b.js
SUMS
step 0 frozen node -e '
const fs = require("fs"), c = require("crypto");
const F = JSON.parse(fs.readFileSync("../rv/FROZEN.json", "utf8")).checker_B;
let bad = 0;
for (const [p, h] of Object.entries(F)) { const f = p.replace("../checkb/", ""); if (c.createHash("sha256").update(fs.readFileSync(f)).digest("hex") !== h) { bad++; console.log("DIFFERS " + f); } }
console.log(`frozen: ${Object.keys(F).length} files, ${bad} differ`); process.exitCode = bad ? 1 : 0;'
log "sha256 of A's inputs read (controls-a, data only):"
(cd "$CA" && find . -type f \( -name '*.jsonl' -o -name '*.json' \) | sort | xargs shasum -a 256) | tilde | sed 's/^/    /' >> "$LOG"
step 0 run-a-check3 node run_a_check3.js "$CA" "$OUT"
log "sha256 of the outputs:"
(cd "$OUT" && find . -type f | sort | xargs shasum -a 256) | tilde | sed 's/^/    /' >> "$LOG"
if [ "$BAD" -eq 0 ]; then log "run-a.sh: every step exited as required: exit 0"; else log "run-a.sh: a step did not exit as required: exit 1"; fi
exit "$BAD"
