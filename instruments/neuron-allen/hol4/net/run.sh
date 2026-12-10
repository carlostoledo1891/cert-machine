#!/bin/sh
# Re-derive the HOL4 part of corpus/neuron-allen/PREREG-2.md (items N1-N11): a clean build of net and netexp, the
# tag check of every theorem in them (../tagcheck.sml through TAGCHECK_THEORIES, oracle DISK_THM only), the
# statement check (stmtcheck.sml: every item and definition written a second time, by term identity) with its red
# control, and the PREREG's red controls: (1) the N1(a) proof replayed on the strict variant must fail to build
# (red/strict) and the strict variant's negation must build at a witness (red/neg); (2)-(4) the negations of N5 at
# r = 1/4, N7 at r = 1/2 and N3 with <= must build (red/neg) and pass the tag check; (5) a cheat must build and be
# caught by the tag check (red/cheat). HOL4 trindemossen-2-v10 (commit in check/hol4-version.txt), Poly/ML 5.9.2, on
# the Mac. Writes the logs into check/ and the expected and observed exit statuses into check/summary.txt; the build
# products are removed at the end. Exit 0 when every status is as expected, 1 otherwise.
# Run from anywhere: sh instruments/neuron-allen/hol4/net/run.sh
# Written 2026-12-10 by Claude (the AI model). MIT.
set -u
H=${HOLDIR:-$HOME/Projects/hol4-toolchain/HOL-v10}
D=$(cd "$(dirname "$0")" && pwd); C="$D/check"; T=$(cd "$D/.." && pwd)/tagcheck.sml
mkdir -p "$C"
{ echo "hol4 commit $(cd "$H" && git rev-parse HEAD) $(cd "$H" && git describe --tags 2>/dev/null)"; poly -v 2>&1 | head -1; } > "$C/hol4-version.txt"
clean() { (cd "$1" && "$H/bin/Holmake" cleanAll > /dev/null 2>&1; rm -rf .hol *.dumpedheap); }
clean "$D"; for r in neg strict cheat; do clean "$D/red/$r"; done
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
cd "$D"
s=$(date +%s)
"$H/bin/Holmake" netTheory netexpTheory > "$C/build.out" 2>&1; e_build=$?
echo "holmake exit=$e_build seconds=$(( $(date +%s) - s ))" >> "$C/build.out"
cp .hol/logs/netTheory "$C/net.log"; cp .hol/logs/netexpTheory "$C/netexp.log"
TAGCHECK_THEORIES="net netexp" "$H/bin/hol" run "$T" > "$C/tagcheck.out" 2>&1; e_tag=$?
echo "tagcheck process exit=$e_tag" >> "$C/tagcheck.out"
for r in neg strict cheat; do
  (cd "$D/red/$r" && "$H/bin/Holmake" > "$C/red-$r-build.out" 2>&1; echo "red $r holmake exit=$?" >> "$C/red-$r-build.out")
done
e_neg=$(sed -n 's/^red neg holmake exit=//p' "$C/red-neg-build.out")
e_strict=$(sed -n 's/^red strict holmake exit=//p' "$C/red-strict-build.out")
e_cheat=$(sed -n 's/^red cheat holmake exit=//p' "$C/red-cheat-build.out")
(cd "$D/red/neg" && TAGCHECK_THEORIES=netredneg "$H/bin/hol" run "$T" > "$C/red-neg-tagcheck.out" 2>&1
 echo "red neg tagcheck process exit=$?" >> "$C/red-neg-tagcheck.out")
e_negtag=$(sed -n 's/^red neg tagcheck process exit=//p' "$C/red-neg-tagcheck.out")
(cd "$D/red/cheat" && TAGCHECK_THEORIES=netredcheat "$H/bin/hol" run "$T" > "$C/red-cheat-tagcheck.out" 2>&1
 echo "red cheat tagcheck process exit=$?" >> "$C/red-cheat-tagcheck.out")
e_cheattag=$(sed -n 's/^red cheat tagcheck process exit=//p' "$C/red-cheat-tagcheck.out")
"$H/bin/hol" run stmtcheck.sml > "$C/stmtcheck.out" 2>&1; e_stmt=$?
echo "stmtcheck process exit=$e_stmt" >> "$C/stmtcheck.out"
STMTCHECK_RED=1 "$H/bin/hol" run stmtcheck.sml > "$C/stmtcheck-red.out" 2>&1; e_stmtred=$?
echo "stmtcheck red process exit=$e_stmtred" >> "$C/stmtcheck-red.out"
clean "$D"; for r in neg strict cheat; do clean "$D/red/$r"; done
for f in "$C"/*.out "$C"/*.log "$C/hol4-version.txt"; do sed -i '' "s|$HOME|~|g" "$f"; done
# expected: build 0, tag check 0, red neg build 0 and its tag check 0 (controls 1-4 fire: the negations are
# theorems), red strict build non-zero (control 1: the N1 proof does not prove the strict variant), red cheat
# build 0 and its tag check 1 (control 5), statement check 0 and its red control 1
ok=0
row() { # name observed expected(0|1|nonzero)
  case "$3" in nonzero) if [ "$2" != "0" ] && [ -n "$2" ]; then v=as-expected; else v=NOT-AS-EXPECTED; ok=1; fi ;;
               *) if [ "$2" = "$3" ]; then v=as-expected; else v=NOT-AS-EXPECTED; ok=1; fi ;; esac
  printf '%s\texit=%s\texpected=%s\t%s\n' "$1" "$2" "$3" "$v"
}
{
  echo "started $start"
  row "build net netexp" "$e_build" 0
  row "tagcheck net netexp" "$e_tag" 0
  row "stmtcheck" "$e_stmt" 0
  row "stmtcheck red (N5 with r <= 1/4 must read DIFFERS)" "$e_stmtred" 1
  row "red (1)-(4) build red/neg (negations proved)" "$e_neg" 0
  row "red (1)-(4) tagcheck red/neg" "$e_negtag" 0
  row "red (1) build red/strict (N1 proof on the strict variant must fail)" "$e_strict" nonzero
  row "red (5) build red/cheat" "$e_cheat" 0
  row "red (5) tagcheck red/cheat (must catch the cheat)" "$e_cheattag" 1
  echo "finished $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "run exit=$ok"
} > "$C/summary.txt"
cd "$D"
shasum -a 256 netScript.sml netexpScript.sml stmtcheck.sml run.sh ../tagcheck.sml \
  red/neg/netrednegScript.sml red/neg/Holmakefile red/strict/netredstrictScript.sml red/strict/Holmakefile \
  red/cheat/netredcheatScript.sml red/cheat/Holmakefile > "$C/SHA256SUMS"
cat "$C/summary.txt"
exit $ok
