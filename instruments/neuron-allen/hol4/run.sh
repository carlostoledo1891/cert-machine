#!/bin/sh
# Re-derive the HOL4 part of the neuron-allen record: a clean build of glif1, glif1rat and glif1calib, the tag
# check of every theorem in them, and the three red controls (two false variants that must fail to build, one
# cheat that must build and be caught by the tag check). HOL4 trindemossen-2-v10 (commit in check/hol4-version.txt),
# Poly/ML 5.9.2, on the Mac. Writes the logs into check/; the build products are removed at the end.
# Run from anywhere: sh instruments/neuron-allen/hol4/run.sh
set -u
H=${HOLDIR:-$HOME/Projects/hol4-toolchain/HOL-v10}
D=$(cd "$(dirname "$0")" && pwd); C="$D/check"
mkdir -p "$C"
{ echo "hol4 commit $(cd "$H" && git rev-parse HEAD) $(cd "$H" && git describe --tags 2>/dev/null)"; poly -v 2>&1 | head -1; } > "$C/hol4-version.txt"
clean() { (cd "$1" && "$H/bin/Holmake" cleanAll > /dev/null 2>&1; rm -rf .hol *.dumpedheap); }
clean "$D"; for r in ge gap2 cheat; do clean "$D/red/$r"; done
cd "$D"
s=$(date +%s)
"$H/bin/Holmake" glif1Theory glif1ratTheory glif1calibTheory > "$C/build.out" 2>&1; e=$?
echo "holmake exit=$e seconds=$(( $(date +%s) - s ))" >> "$C/build.out"
cp .hol/logs/glif1Theory "$C/glif1.log"; cp .hol/logs/glif1ratTheory "$C/glif1rat.log"; cp .hol/logs/glif1calibTheory "$C/glif1calib.log"
"$H/bin/hol" run tagcheck.sml > "$C/tagcheck.out" 2>&1; echo "tagcheck process exit=$?" >> "$C/tagcheck.out"
for r in ge gap2 cheat; do
  (cd "$D/red/$r" && "$H/bin/Holmake" > "$C/red-$r-build.out" 2>&1; echo "red $r holmake exit=$?" >> "$C/red-$r-build.out")
done
(cd "$D/red/cheat" && TAGCHECK_THEORIES=glif1redcheat "$H/bin/hol" run ../../tagcheck.sml > "$C/red-cheat-tagcheck.out" 2>&1
 echo "red cheat tagcheck process exit=$?" >> "$C/red-cheat-tagcheck.out")
clean "$D"; for r in ge gap2 cheat; do clean "$D/red/$r"; done
for f in "$C"/*.out "$C"/*.log "$C/hol4-version.txt"; do sed -i '' "s|$HOME|~|g" "$f"; done
cd "$D"
shasum -a 256 glif1Script.sml glif1ratScript.sml glif1calibScript.sml tagcheck.sml run.sh \
  red/ge/glif1redgeScript.sml red/ge/Holmakefile red/gap2/glif1redgap2Script.sml red/gap2/Holmakefile \
  red/cheat/glif1redcheatScript.sml red/cheat/Holmakefile > "$C/SHA256SUMS"
