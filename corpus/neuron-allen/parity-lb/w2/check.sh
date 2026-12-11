#!/bin/sh
# W2 on one candidate: ./check.sh CANDIDATE.json
# Pins the candidate (a copy named by its sha256 in candidates/), runs W2, keeps the full JSON report in
# out/candidates/, and appends one line (UTC time, sha256, verdict, exit) to logs/candidates.log.
# Exit status is W2's verdict: 0 ACCEPT, 1 REJECT, 2 no verdict.
[ -n "$1" ] && [ -f "$1" ] || { echo "usage: ./check.sh CANDIDATE.json"; exit 2; }
HERE="$(cd "$(dirname "$0")" && pwd)"
SHA=$(shasum -a 256 "$1" | cut -d' ' -f1)
mkdir -p "$HERE/candidates" "$HERE/out/candidates" "$HERE/logs"
cp "$1" "$HERE/candidates/$SHA.json"
STAMP=$(date -u +%Y%m%dT%H%M%SZ)
REPORT="$HERE/out/candidates/$SHA-$STAMP.json"
node "$HERE/w2.js" "$HERE/candidates/$SHA.json" --json "$REPORT" > "$HERE/out/candidates/$SHA-$STAMP.txt"; rc=$?
sed "s#$HOME#~#g" "$HERE/out/candidates/$SHA-$STAMP.txt"
case $rc in 0) V=ACCEPT;; 1) V=REJECT;; *) V="NO VERDICT";; esac
echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) sha256 $SHA $V exit $rc output out/candidates/$SHA-$STAMP.txt (and .json on a verdict)" >> "$HERE/logs/candidates.log"
exit $rc
