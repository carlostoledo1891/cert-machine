#!/bin/sh
# Re-derive the HOL4 part of corpus/neuron-allen/PREREG-3.md Part B (items B1-B5, the branched dendritic unit): a
# clean build of branch (on net and netexp, imported and not edited), the tag check of every theorem in it
# (../tagcheck.sml through TAGCHECK_THEORIES, oracle DISK_THM only, no axiom, no hypothesis), the statement check
# (stmtcheck.sml: every item, red witness, red negation and definition written a second time, held by term identity)
# with its red control (RB10), and the PREREG's red controls: RB1-RB8 fire when the variant, with the true item's
# proof unchanged, fails to build at that proof (red/rb*) and the variant's negation is proved at the stated witness
# (red/neg, which must build and pass the tag check); RB9: a cheat must build and be caught by the tag check
# (red/cheat).
# HOL4 trindemossen-2-v10 (commit in check/hol4-version.txt), Poly/ML 5.9.2, on the Mac. Writes the logs into check/
# and the expected and observed statuses into check/summary.txt; the build products (here, in red/ and in ../net,
# where net and netexp are built) are removed at the end. Exit 0 when every status is as expected, 1 otherwise.
# Run from anywhere: sh instruments/neuron-allen/hol4/branch/run.sh
# Written 2026-12-11 by Claude (the AI model). MIT.
set -u
H=${HOLDIR:-$HOME/Projects/hol4-toolchain/HOL-v10}
D=$(cd "$(dirname "$0")" && pwd); C="$D/check"; P=$(cd "$D/../net" && pwd); T=$(cd "$D/.." && pwd)/tagcheck.sml
REDS="rb1 rb2 rb3 rb4 rb5 rb6 rb7 rb8"
mkdir -p "$C"
{ echo "hol4 commit $(cd "$H" && git rev-parse HEAD) $(cd "$H" && git describe --tags 2>/dev/null)"; poly -v 2>&1 | head -1; } > "$C/hol4-version.txt"
clean() { (cd "$1" && "$H/bin/Holmake" cleanAll > /dev/null 2>&1; rm -rf .hol; find . -maxdepth 1 -name '*.dumpedheap' -delete); }
cleanall() { clean "$D"; clean "$P"; for r in neg cheat $REDS; do clean "$D/red/$r"; done; }
cleanall
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
cd "$D"
s=$(date +%s)
"$H/bin/Holmake" branchTheory > "$C/build.out" 2>&1; e_build=$?
echo "holmake exit=$e_build seconds=$(( $(date +%s) - s ))" >> "$C/build.out"
cp .hol/logs/branchTheory "$C/branch.log"
TAGCHECK_THEORIES="branch" "$H/bin/hol" run "$T" > "$C/tagcheck.out" 2>&1; e_tag=$?
echo "tagcheck process exit=$e_tag" >> "$C/tagcheck.out"
for r in neg cheat $REDS; do
  (cd "$D/red/$r" && "$H/bin/Holmake" > "$C/red-$r-build.out" 2>&1; e=$?
   for l in .hol/logs/*; do [ -f "$l" ] && { echo "--- log $(basename "$l")"; cat "$l"; } >> "$C/red-$r-build.out"; done
   echo "red $r holmake exit=$e" >> "$C/red-$r-build.out")
done
ex() { sed -n "s/^red $1 holmake exit=//p" "$C/red-$1-build.out"; }
# the reason a variant fails: the tactic failure on the variant's own theorem (not a parse or load error)
why() { grep -q "^Tactic failure proving \"$2\"" "$C/red-$1-build.out" && echo 0 || echo 1; }
(cd "$D/red/neg" && TAGCHECK_THEORIES=branchredneg "$H/bin/hol" run "$T" > "$C/red-neg-tagcheck.out" 2>&1
 echo "red neg tagcheck process exit=$?" >> "$C/red-neg-tagcheck.out")
e_negtag=$(sed -n 's/^red neg tagcheck process exit=//p' "$C/red-neg-tagcheck.out")
(cd "$D/red/cheat" && TAGCHECK_THEORIES=branchredcheat "$H/bin/hol" run "$T" > "$C/red-cheat-tagcheck.out" 2>&1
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
  row "build branch (B1-B5)" "$e_build" 0
  row "tagcheck branch" "$e_tag" 0
  row "stmtcheck (items, witnesses, negations, definitions)" "$e_stmt" 0
  row "RB10 stmtcheck red (B4 with n <= 2B + 1 must read DIFFERS)" "$e_stmtred" 1
  row "RB1-RB8 negations: build red/neg" "$(ex neg)" 0
  row "RB1-RB8 negations: tagcheck red/neg" "$e_negtag" 0
  row "RB1 build red/rb1 (B1b proof on 2-bit parity)" "$(ex rb1)" nonzero
  row "RB1 red/rb1 fails at the proof of B1b_2bit" "$(why rb1 B1b_2bit)" 0
  row "RB2 build red/rb2 (B1a proof without convexity)" "$(ex rb2)" nonzero
  row "RB2 red/rb2 fails at the proof of B1a_noconv" "$(why rb2 B1a_noconv)" 0
  row "RB3 build red/rb3 (B2a proof with OR as (3, 3, 44))" "$(ex rb3)" nonzero
  row "RB3 red/rb3 fails at the proof of B2a_or44" "$(why rb3 B2a_or44)" 0
  row "RB4 build red/rb4 (B4 proof on n <= 2B + 1)" "$(ex rb4)" nonzero
  row "RB4 red/rb4 fails at the proof of B4_plus1" "$(why rb4 B4_plus1)" 0
  row "RB5 build red/rb5 (B3 proof with c2 = -43)" "$(ex rb5)" nonzero
  row "RB5 red/rb5 fails at the proof of B3_43" "$(why rb5 B3_43)" 0
  row "RB6 build red/rb6 (B5b proof, D decreasing everywhere)" "$(ex rb6)" nonzero
  row "RB6 red/rb6 fails at the proof of B5b_naive" "$(why rb6 B5b_naive)" 0
  row "RB7 build red/rb7 (B5a proof without the sign split)" "$(ex rb7)" nonzero
  row "RB7 red/rb7 fails at the proof of B5a_nosign" "$(why rb7 B5a_nosign)" 0
  row "RB8 build red/rb8 (B5d proof with SHI <= theta)" "$(ex rb8)" nonzero
  row "RB8 red/rb8 fails at the proof of B5d_le" "$(why rb8 B5d_le)" 0
  row "RB9 build red/cheat" "$(ex cheat)" 0
  row "RB9 tagcheck red/cheat (must catch the cheat)" "$e_cheattag" 1
  echo "finished $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "run exit=$ok"
} > "$C/summary.txt"
cd "$D"
shasum -a 256 branchScript.sml Holmakefile stmtcheck.sml run.sh ../tagcheck.sml \
  ../net/netScript.sml ../net/netexpScript.sml \
  red/neg/branchrednegScript.sml red/neg/Holmakefile red/cheat/branchredcheatScript.sml red/cheat/Holmakefile \
  $(for r in $REDS; do echo "red/$r/branchred${r}Script.sml red/$r/Holmakefile"; done) > "$C/SHA256SUMS"
cat "$C/summary.txt"
exit $ok
