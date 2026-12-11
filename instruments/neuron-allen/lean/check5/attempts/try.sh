#!/bin/sh
# Development helper (not part of run5.sh): compile one file with `lake env lean` and keep the log of every
# attempt (rule D8) as attempts/NNN-<name>.out, with the file's sha256 and the time.
A=$(cd "$(dirname "$0")" && pwd); L="$A/../.."; f="$1"; cd "$L"
n=$(ls "$A" | grep -c '^[0-9][0-9][0-9]-'); n=$(printf %03d $((n+1)))
out="$A/$n-$(basename "$f" .lean).out"
{ date -u +%Y-%m-%dT%H:%M:%SZ; shasum -a 256 "$f"; lake env lean "$f" 2>&1; echo "lean exit=$?"; } > "$out"
cat "$out"
