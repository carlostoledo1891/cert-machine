#!/bin/bash
# Checker B on all 14 cells of the matrix (the highest side-A attempt of each), through the adapter.
#   bash run-cells.sh
# Order: B's side for every cell (run_cells_b.js; every count-b.json written and hashed in the log)
# BEFORE any count-a.json is read (compare_cells.js). Decision files are checked against their pins.
# Adapted inputs go to a scratch folder (deleted fit by fit); their sha256 are kept per cell.
# Exit 0 iff every step exits as required.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
MX=../circ/matrix
OUT=out-cells
SCR="${TMPDIR:-/tmp}/checkb-cells-inputs.$$"
mkdir -p "$OUT" logs "$SCR"
LOG=logs/run-cells.log
: > "$LOG"
tilde() { sed -e "s#${HOME}#~#g" -e "s#${SCR}#<scratch>#g"; }
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tilde >> "$LOG"; }
BAD=0
step() {
  local want="$1" name="$2"; shift 2
  log "start $name: $*"
  "$@" > "$OUT/$name.stdout" 2>&1
  local got=$?
  tilde < "$OUT/$name.stdout" > "$OUT/$name.stdout.t" && mv "$OUT/$name.stdout.t" "$OUT/$name.stdout"
  sed 's/^/    /' "$OUT/$name.stdout" >> "$LOG"
  if [ "$got" -eq "$want" ]; then log "end $name: exit $got (as required)"; else log "end $name: exit $got, REQUIRED $want"; BAD=1; fi
}
log "checker B on the 14 cells; node $(node --version); matrix $MX"
log "sha256 of B's files used:"
shasum -a 256 rat.js net.js forward.js tree.js wv.js rv.js check.js circ_b.js circuit_b.js match_b.js count_b.js adapt_a.js run_cells_b.js compare_cells.js run-cells.sh | tilde | sed 's/^/    /' >> "$LOG"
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
log "sha256 of A's bundles B reads (per cell, a hash of the sorted per-file sha256 list; the full list in out-cells/a-inputs.sha256):"
(cd "$MX" && find . -path '*/side-a/attempt-*/fits/*' \( -name '*.cases.jsonl' -o -name '*.certs.jsonl' \) -o -path '*/runs/*' \( -name export.json -o -name fit.json \) | sort | xargs shasum -a 256) > "$OUT/a-inputs.sha256"
log "    a-inputs.sha256: $(wc -l < "$OUT/a-inputs.sha256" | tr -d ' ') files, sha256 $(shasum -a 256 "$OUT/a-inputs.sha256" | cut -d' ' -f1)"
step 0 b-side node run_cells_b.js "$MX" "$OUT" "$SCR"
log "count-b.json written for every cell, before any count-a.json is read:"
(cd "$OUT" && shasum -a 256 */count-b.json) | sed 's/^/    /' >> "$LOG"
log "now reading A's count-a.json files:"
(cd "$MX" && find . -path '*/side-a/attempt-*/count-a.json' | sort | xargs shasum -a 256) | sed 's/^/    /' >> "$LOG"
step 0 compare node compare_cells.js "$MX" "$OUT"
rm -rf "$SCR"
if [ "$BAD" -eq 0 ]; then log "run-cells.sh: every step exited as required: exit 0"; else log "run-cells.sh: a step did not exit as required: exit 1"; fi
exit "$BAD"
