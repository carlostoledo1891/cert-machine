#!/bin/sh
# Re-derive the HOL4 part of corpus/neuron-allen/PREREG-5.md (items E1-E5): a clean build of twogate (on net, PREREG-2's
# theory, imported and not edited), the tag check of every theorem in net and twogate (../tagcheck.sml through
# TAGCHECK_THEORIES, oracle DISK_THM only, no axiom, no hypothesis), the statement check (stmtcheck.sml: every item,
# red witness, red negation and definition written a second time, held by term identity) with its red control
# (control 6, HOL4 half), and the PREREG's red controls: the negations of controls 1-4 proved at the stated witnesses
# (red/neg, which must build and pass the tag check); controls 1, 2 and 4 also fire when the variant, with the true
# item's proof copied word for word, fails to build at a tactic failure on its own theorem (red/rc1, red/rc2, red/rc4);
# control 5: a cheat must build and be caught by the tag check (red/cheat).
# HOL4 trindemossen-2-v10 (commit in check/hol4-version.txt), Poly/ML 5.9.2, on the Mac. Writes the logs into check/
# and the expected and observed statuses into check/summary.txt; the build products (here, in red/ and in ../net,
# where netTheory is built) are removed at the end. Exit 0 when every status is as expected, 1 otherwise.
# Run from anywhere: sh instruments/neuron-allen/hol4/twogate/run.sh
# Written 2026-12-11 by Claude (the AI model). MIT.
set -u
H=${HOLDIR:-$HOME/Projects/hol4-toolchain/HOL-v10}
D=$(cd "$(dirname "$0")" && pwd); C="$D/check"; P=$(cd "$D/.." && pwd); N="$P/net"; T="$P/tagcheck.sml"
REDS="rc1 rc2 rc4"
mkdir -p "$C"
{ echo "hol4 commit $(cd "$H" && git rev-parse HEAD) $(cd "$H" && git describe --tags 2>/dev/null)"; poly -v 2>&1 | head -1; } > "$C/hol4-version.txt"
clean() { (cd "$1" && "$H/bin/Holmake" cleanAll > /dev/null 2>&1; rm -rf .hol; find . -maxdepth 1 -name '*.dumpedheap' -delete); }
cleanall() { clean "$D"; clean "$N"; for r in neg cheat $REDS; do clean "$D/red/$r"; done; }
cleanall
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
cd "$D"
s=$(date +%s)
"$H/bin/Holmake" twogateTheory > "$C/build.out" 2>&1; e_build=$?
echo "holmake exit=$e_build seconds=$(( $(date +%s) - s ))" >> "$C/build.out"
cp .hol/logs/twogateTheory "$C/twogate.log"; cp "$N/.hol/logs/netTheory" "$C/net.log"
TAGCHECK_THEORIES="net twogate" "$H/bin/hol" run "$T" > "$C/tagcheck.out" 2>&1; e_tag=$?
echo "tagcheck process exit=$e_tag" >> "$C/tagcheck.out"
for r in neg cheat $REDS; do
  (cd "$D/red/$r" && "$H/bin/Holmake" > "$C/red-$r-build.out" 2>&1; e=$?
   for l in .hol/logs/*; do [ -f "$l" ] && { echo "--- log $(basename "$l")"; cat "$l"; } >> "$C/red-$r-build.out"; done
   echo "red $r holmake exit=$e" >> "$C/red-$r-build.out")
done
ex() { sed -n "s/^red $1 holmake exit=//p" "$C/red-$1-build.out"; }
# the reason a variant fails: the tactic failure on the variant's own theorem (not a parse or load error)
why() { grep -q "^Tactic failure proving \"$2\"" "$C/red-$1-build.out" && echo 0 || echo 1; }
(cd "$D/red/neg" && TAGCHECK_THEORIES=twogateredneg "$H/bin/hol" run "$T" > "$C/red-neg-tagcheck.out" 2>&1
 echo "red neg tagcheck process exit=$?" >> "$C/red-neg-tagcheck.out")
e_negtag=$(sed -n 's/^red neg tagcheck process exit=//p' "$C/red-neg-tagcheck.out")
(cd "$D/red/cheat" && TAGCHECK_THEORIES=twogateredcheat "$H/bin/hol" run "$T" > "$C/red-cheat-tagcheck.out" 2>&1
 echo "red cheat tagcheck process exit=$?" >> "$C/red-cheat-tagcheck.out")
e_cheattag=$(sed -n 's/^red cheat tagcheck process exit=//p' "$C/red-cheat-tagcheck.out")
"$H/bin/hol" run stmtcheck.sml > "$C/stmtcheck.out" 2>&1; e_stmt=$?
echo "stmtcheck process exit=$e_stmt" >> "$C/stmtcheck.out"
STMTCHECK_RED=1 "$H/bin/hol" run stmtcheck.sml > "$C/stmtcheck-red.out" 2>&1; e_stmtred=$?
echo "stmtcheck red process exit=$e_stmtred" >> "$C/stmtcheck-red.out"
cd "$D"
cleanall
for f in "$C"/*.out "$C"/*.log "$C/hol4-version.txt"; do sed -i '' "s|$HOME|~|g" "$f"; done
ok=0
row() { # name observed expected(0|1|nonzero)
  case "$3" in nonzero) if [ "$2" != "0" ] && [ -n "$2" ]; then v=as-expected; else v=NOT-AS-EXPECTED; ok=1; fi ;;
               *) if [ "$2" = "$3" ]; then v=as-expected; else v=NOT-AS-EXPECTED; ok=1; fi ;; esac
  printf '%s\texit=%s\texpected=%s\t%s\n' "$1" "$2" "$3" "$v"
}
{
  echo "started $start"
  row "build twogate (E1-E5) on net" "$e_build" 0
  row "tagcheck net twogate" "$e_tag" 0
  row "stmtcheck (items, witnesses, negations, definitions)" "$e_stmt" 0
  row "control 6 stmtcheck red (E1 with r <= 1/2 must read DIFFERS)" "$e_stmtred" 1
  row "controls 1-4 negations: build red/neg" "$(ex neg)" 0
  row "controls 1-4 negations: tagcheck red/neg" "$e_negtag" 0
  row "control 1 build red/rc1 (E1 proof on r <= 1/2)" "$(ex rc1)" nonzero
  row "control 1 red/rc1 fails at the proof of E1_le" "$(why rc1 E1_le)" 0
  row "control 2 build red/rc2 (E1 proof without the restoring gate)" "$(ex rc2)" nonzero
  row "control 2 red/rc2 fails at the proof of E1_noq" "$(why rc2 E1_noq)" 0
  row "control 4 build red/rc4 (E2 proof on r >= 1/5)" "$(ex rc4)" nonzero
  row "control 4 red/rc4 fails at the proof of E2_fifth" "$(why rc4 E2_fifth)" 0
  row "control 5 build red/cheat" "$(ex cheat)" 0
  row "control 5 tagcheck red/cheat (must catch the cheat)" "$e_cheattag" 1
  echo "finished $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "run exit=$ok"
} > "$C/summary.txt"
cd "$D"
shasum -a 256 twogateScript.sml Holmakefile stmtcheck.sml run.sh ../tagcheck.sml ../net/netScript.sml \
  red/neg/twogaterednegScript.sml red/neg/Holmakefile red/cheat/twogateredcheatScript.sml red/cheat/Holmakefile \
  $(for r in $REDS; do echo "red/$r/twogatered${r}Script.sml red/$r/Holmakefile"; done) > "$C/SHA256SUMS"
cat "$C/summary.txt"
exit $ok
