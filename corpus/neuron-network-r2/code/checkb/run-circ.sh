#!/bin/bash
# Checker B, circuits extension (PREREG-CIRC): reproduce every control on hand-built inputs.
#   bash run-circ.sh
# Writes out-circ/ (inputs/, controls.jsonl, match-controls.jsonl, e2e-*.standings.jsonl, each
# step's stdout) and logs/run-circ.log ($HOME written as ~, every time read from date -u in the
# line that writes it). No trained circuit is read, trained or queried.
# Exit 0 iff every step exits as it must:
#   frozen 0 (checker B's frozen files equal code/rv/FROZEN.json); circ-controls 0;
#   the CLIs on hand inputs: circuit_b 0 / 1 / 2, match_b 0 / 1 / 2, count_b 0 / 1, as listed below.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
OUT=out-circ
I="$OUT/inputs"
mkdir -p "$OUT" logs
LOG=logs/run-circ.log
: > "$LOG"
tilde() { sed "s#${HOME}#~#g"; }
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" | tilde >> "$LOG"; }
BAD=0
step() { # step <expected exit> <name> <command...>
  local want="$1" name="$2"; shift 2
  log "start $name: $*"
  "$@" > "$OUT/$name.stdout" 2>&1
  local got=$?
  tilde < "$OUT/$name.stdout" | tail -n 4 | sed 's/^/    /' >> "$LOG"
  if [ "$got" -eq "$want" ]; then log "end $name: exit $got (as required)"; else log "end $name: exit $got, REQUIRED $want"; BAD=1; fi
}

log "checker B circuits run; node $(node --version); dir $HERE"
log "sha256 of B's sources (frozen, then new):"
shasum -a 256 rat.js net.js forward.js tree.js wv.js rv.js check.js checkb.js forward-images.js compare.js selftest.js handtest.js run.sh \
  circ_b.js circuit_b.js match_b.js count_b.js circ-controls.js run-circ.sh | tilde | sed 's/^/    /' >> "$LOG"

step 0 frozen node -e '
const fs = require("fs"), c = require("crypto");
const F = JSON.parse(fs.readFileSync("../rv/FROZEN.json", "utf8")).checker_B;
let bad = 0;
for (const [p, h] of Object.entries(F)) {
  const f = p.replace("../checkb/", "");
  const g = c.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
  console.log((g === h ? "same " : "DIFFERS ") + f);
  if (g !== h) bad++;
}
console.log(`frozen: ${Object.keys(F).length} files, ${bad} differ`);
process.exitCode = bad ? 1 : 0;'

step 0 circ-controls node circ-controls.js "$OUT"

# The command lines on the hand-built inputs that circ-controls.js wrote.
step 0 cli-circuit-c3 node circuit_b.js "$I"/C3-E1.json "$I"/C3-E1prime.json "$I"/C3-ANDpair.json "$I"/C3-E4perm-L4.json "$I"/C3-PAR3planted.json --out "$OUT/cli-c3.standings.jsonl"
step 0 cli-match-c3 node match_b.js "$I"/C3-E1.json "$I"/C3-E1prime.json "$I"/C3-ANDpair.json "$I"/C3-E4perm-L4.json "$I"/C3-PAR3planted.json --out "$OUT/cli-c3.match.jsonl"
step 1 cli-match-reject node match_b.js "$I"/X-E1-anet-full.json
step 2 cli-match-undecided node match_b.js "$I"/X-E1-gate-missing.json
step 1 cli-circuit-tampered node circuit_b.js "$I"/Y-E1-tampered.json
step 2 cli-circuit-refused node circuit_b.js "$I"/Y-E1-refused.json
step 0 cli-count-R50 node count_b.js "$OUT/e2e-R50.standings.jsonl"
step 0 cli-count-R10 node count_b.js "$OUT/e2e-R10.standings.jsonl"
step 1 cli-count-control node count_b.js "$OUT/e2e-R59-1control.standings.jsonl"

log "sha256 of the outputs:"
(cd "$OUT" && shasum -a 256 *.jsonl *.stdout inputs/*.json) | tilde | sed 's/^/    /' >> "$LOG"
if [ "$BAD" -eq 0 ]; then log "run-circ.sh: every step exited as required: exit 0"; else log "run-circ.sh: a step did not exit as required: exit 1"; fi
exit "$BAD"
