#!/bin/bash
# Checker B on the primary cell XOR-2 r = 3/8, side A attempt 2, through the adapter.
#   bash run-primary.sh
# Step order is the point: B's count (count-b.json) is written and hashed in the log BEFORE A's
# count-a.json is first read (by compare_primary.js). Decision files are checked against their pins.
# Exit 0 iff every step exits as required.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
CELL=../circ/matrix/XOR-2_r3-8.attempt-1/XOR-2_r3_8
SA="$CELL/side-a/attempt-2"
OUT=out-primary
mkdir -p "$OUT" logs
LOG=logs/run-primary.log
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
log "checker B on the primary cell; node $(node --version); cell $CELL; side A $SA"
log "sha256 of B's files used:"
shasum -a 256 rat.js net.js forward.js tree.js wv.js rv.js check.js circ_b.js circuit_b.js match_b.js count_b.js adapt_a.js run_primary.js compare_primary.js run-primary.sh | tilde | sed 's/^/    /' >> "$LOG"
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
log "sha256 of the inputs B reads (exports, fit.json, A's robustness and match bundles):"
(cd "$CELL" && find runs -name export.json -o -name fit.json | sort | xargs shasum -a 256; cd side-a/attempt-2 && find fits -name '*.cases.jsonl' -o -name '*.certs.jsonl' | sort | xargs shasum -a 256) | tilde | sed 's/^/    /' >> "$LOG"
step 0 b-side node run_primary.js "$CELL" "$SA" "$OUT"
log "count-b.json written: sha256 $(shasum -a 256 "$OUT/count-b.json" | cut -d' ' -f1); count-a.json not yet read"
log "now reading A's count-a.json: sha256 $(shasum -a 256 "$SA/count-a.json" | cut -d' ' -f1)"
step 0 compare node compare_primary.js "$SA" "$OUT"
if [ "$BAD" -eq 0 ]; then log "run-primary.sh: every step exited as required: exit 0"; else log "run-primary.sh: a step did not exit as required: exit 1"; fi
exit "$BAD"
