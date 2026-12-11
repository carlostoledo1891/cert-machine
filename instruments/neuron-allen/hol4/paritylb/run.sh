#!/bin/sh
# Re-derive the HOL4 part of corpus/neuron-allen/PREREG-6.md (items P0-P4; P5 is decided only if P4+ is
# CERTIFIED): a clean build of paritylb (on net, PREREG-2's theory, and twogate, PREREG-5's, both imported and
# not edited), the tag check of every theorem in net, twogate and paritylb (../tagcheck.sml through
# TAGCHECK_THEORIES, oracle DISK_THM only, no axiom, no hypothesis), the statement check (stmtcheck.sml: every
# item, red witness, red negation and definition written a second time before any proof, held by term
# identity) with its red control (R7, HOL4 half), and the PREREG's red controls that fall to HOL4:
#   R5  P2- at r = 1/5 and at r = 0 is false: negations proved with P1's and C2's circuits (red/neg); the P2-
#       proof, engine and all, copied word for word with 1/5 for 1/4, fails at a tactic failure on its own
#       theorem (red/rc5; the engine text is checked identical to paritylbScript.sml's);
#   R6  the witness theorem at R2's circuit and r = 1/4 fails at a tactic failure (red/rc6), and its negation is
#       proved at R2's point (red/neg);
#   R7  a cheat builds and is caught by the tag check (red/cheat); a changed statement reads DIFFERS
#       (stmtcheck with STMTCHECK_RED).
# The P2- proof is steered by paritylbTree.sml (written outside the kernel by explore/tree3.py and
# explore/mktree.py with the z3 solver); it is data, every step is checked by the kernel.
# HOL4 trindemossen-2-v10 (commit in check/hol4-version.txt), Poly/ML 5.9.2, on the Mac. Writes the logs into
# check/ and the expected and observed statuses into check/summary.txt; the build products (here, in red/, in
# ../net and ../twogate, where netTheory and twogateTheory are built) are removed at the end. Exit 0 when every
# status is as expected, 1 otherwise.
# Run from anywhere: sh instruments/neuron-allen/hol4/paritylb/run.sh
# Written 2026-12-11 by Claude (the AI model). MIT.
set -u
H=${HOLDIR:-$HOME/Projects/hol4-toolchain/HOL-v10}
D=$(cd "$(dirname "$0")" && pwd); C="$D/check"; P=$(cd "$D/.." && pwd); N="$P/net"; W="$P/twogate"
T="$P/tagcheck.sml"
REDS="neg cheat rc5 rc6"
mkdir -p "$C"
{ echo "hol4 commit $(cd "$H" && git rev-parse HEAD) $(cd "$H" && git describe --tags 2>/dev/null)"; poly -v 2>&1 | head -1; } > "$C/hol4-version.txt"
clean() { (cd "$1" && "$H/bin/Holmake" cleanAll > /dev/null 2>&1; rm -rf .hol; find . -maxdepth 1 -name '*.dumpedheap' -delete); }
cleanall() { clean "$D"; clean "$N"; clean "$W"; for r in $REDS; do clean "$D/red/$r"; done; }
cleanall
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
cd "$D"
s=$(date +%s)
"$H/bin/Holmake" paritylbTheory > "$C/build.out" 2>&1; e_build=$?
echo "holmake exit=$e_build seconds=$(( $(date +%s) - s ))" >> "$C/build.out"
cp .hol/logs/paritylbTheory "$C/paritylb.log"; cp "$N/.hol/logs/netTheory" "$C/net.log"
cp "$W/.hol/logs/twogateTheory" "$C/twogate.log"
TAGCHECK_THEORIES="net twogate paritylb" "$H/bin/hol" run "$T" > "$C/tagcheck.out" 2>&1; e_tag=$?
echo "tagcheck process exit=$e_tag" >> "$C/tagcheck.out"
for r in $REDS; do
  (cd "$D/red/$r" && "$H/bin/Holmake" > "$C/red-$r-build.out" 2>&1; e=$?
   for l in .hol/logs/*; do [ -f "$l" ] && { echo "--- log $(basename "$l")"; cat "$l"; } >> "$C/red-$r-build.out"; done
   echo "red $r holmake exit=$e" >> "$C/red-$r-build.out")
done
ex() { sed -n "s/^red $1 holmake exit=//p" "$C/red-$1-build.out"; }
# the reason a variant fails: the tactic failure on the variant's own theorem (not a parse or load error)
why() { grep -q "^Tactic failure proving \"$2\"" "$C/red-$1-build.out" && echo 0 || echo 1; }
# R5's copy of the engine is the engine of paritylbScript.sml, character for character
eng() { sed -n '/^(\* the engine: from the assumption hth/,/^Theorem P2minus/p' "$1" | sed '$d'; }
eng "$D/paritylbScript.sml" > "$C/engine-main.txt"; eng "$D/red/rc5/paritylbredrc5Script.sml" > "$C/engine-rc5.txt"
if [ -s "$C/engine-main.txt" ] && cmp -s "$C/engine-main.txt" "$C/engine-rc5.txt"; then e_eng=0; else e_eng=1; fi
rm -f "$C/engine-main.txt" "$C/engine-rc5.txt"
(cd "$D/red/neg" && TAGCHECK_THEORIES=paritylbredneg "$H/bin/hol" run "$T" > "$C/red-neg-tagcheck.out" 2>&1
 echo "red neg tagcheck process exit=$?" >> "$C/red-neg-tagcheck.out")
e_negtag=$(sed -n 's/^red neg tagcheck process exit=//p' "$C/red-neg-tagcheck.out")
(cd "$D/red/cheat" && TAGCHECK_THEORIES=paritylbredcheat "$H/bin/hol" run "$T" > "$C/red-cheat-tagcheck.out" 2>&1
 echo "red cheat tagcheck process exit=$?" >> "$C/red-cheat-tagcheck.out")
e_cheattag=$(sed -n 's/^red cheat tagcheck process exit=//p' "$C/red-cheat-tagcheck.out")
"$H/bin/hol" run stmtcheck.sml > "$C/stmtcheck.out" 2>&1; e_stmt=$?
echo "stmtcheck process exit=$e_stmt" >> "$C/stmtcheck.out"
STMTCHECK_RED=1 "$H/bin/hol" run stmtcheck.sml > "$C/stmtcheck-red.out" 2>&1; e_stmtred=$?
echo "stmtcheck red process exit=$e_stmtred" >> "$C/stmtcheck-red.out"
# every statement of the red list that is on disk must read DIFFERS (P1 and P2-; P2+ is absent)
n_differ=$(grep -c "	DIFFERS$" "$C/stmtcheck-red.out")
cd "$D"
cleanall
for f in "$C"/*.out "$C"/*.log "$C/hol4-version.txt"; do sed -i '' "s|$HOME|~|g" "$f"; done
ok=0
row() { # name observed expected(0|1|nonzero|number)
  case "$3" in nonzero) if [ "$2" != "0" ] && [ -n "$2" ]; then v=as-expected; else v=NOT-AS-EXPECTED; ok=1; fi ;;
               *) if [ "$2" = "$3" ]; then v=as-expected; else v=NOT-AS-EXPECTED; ok=1; fi ;; esac
  printf '%s\texit=%s\texpected=%s\t%s\n' "$1" "$2" "$3" "$v"
}
{
  echo "started $start"
  row "build paritylb (P0-P4) on net and twogate" "$e_build" 0
  row "tagcheck net twogate paritylb" "$e_tag" 0
  row "stmtcheck (items, witnesses, negations, definitions)" "$e_stmt" 0
  row "R7 stmtcheck red (P1 with r <= 1/4, P2- with 1/5: must read DIFFERS)" "$e_stmtred" 1
  row "R7 stmtcheck red: statements on disk reading DIFFERS" "$n_differ" 2
  row "R5 R6 negations: build red/neg" "$(ex neg)" 0
  row "R5 R6 negations: tagcheck red/neg" "$e_negtag" 0
  row "R5 red/rc5 engine identical to paritylbScript.sml's" "$e_eng" 0
  row "R5 build red/rc5 (the P2- proof with 1/5 for 1/4)" "$(ex rc5)" nonzero
  row "R5 red/rc5 fails at the proof of P2minus_fifth" "$(why rc5 P2minus_fifth)" 0
  row "R6 build red/rc6 (witness theorem at R2's circuit, r = 1/4)" "$(ex rc6)" nonzero
  row "R6 red/rc6 fails at the proof of R6_wit_quarter" "$(why rc6 R6_wit_quarter)" 0
  row "R7 build red/cheat" "$(ex cheat)" 0
  row "R7 tagcheck red/cheat (must catch the cheat)" "$e_cheattag" 1
  echo "finished $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "run exit=$ok"
} > "$C/summary.txt"
cd "$D"
shasum -a 256 paritylbScript.sml paritylbTree.sml Holmakefile stmtcheck.sml run.sh ../tagcheck.sml \
  ../net/netScript.sml ../twogate/twogateScript.sml explore/*.py \
  $(for r in $REDS; do echo "red/$r/paritylbred${r}Script.sml red/$r/Holmakefile"; done) > "$C/SHA256SUMS"
cat "$C/summary.txt"
exit $ok
