#!/bin/sh
# Re-derive the HOL4 part of corpus/neuron-allen/PREREG-3.md Part A (items G1-G8; G9 dropped, G10 not a kernel item):
# a clean build of windowreal and window (on glif1 and glif1rat, imported and not edited), the tag check of every
# theorem in them (../tagcheck.sml through TAGCHECK_THEORIES, oracle DISK_THM only, no axiom, no hypothesis), the
# statement check (stmtcheck.sml: every item, red witness, red negation and definition written a second time, held by
# term identity) with its red control (RC8), and the PREREG's red controls: RC1, RC3, RC4, RC5(i), RC5(ii), RC6 and
# RC10 fire when the variant, with the true item's proof unchanged, fails to build at that proof (red/rc*) and the
# variant's negation is proved at the stated witness (red/neg, which must build and pass the tag check); RC7: a cheat
# must build and be caught by the tag check (red/cheat). RC2 is Lean only; RC9 was dropped with G9.
# HOL4 trindemossen-2-v10 (commit in check/hol4-version.txt), Poly/ML 5.9.2, on the Mac. Writes the logs into check/
# and the expected and observed statuses into check/summary.txt; the build products (here, in red/ and in the parent
# folder, where glif1 and glif1rat are built) are removed at the end. Exit 0 when every status is as expected, 1
# otherwise. Run from anywhere: sh instruments/neuron-allen/hol4/window/run.sh
# Written 2026-12-11 by Claude (the AI model). MIT.
set -u
H=${HOLDIR:-$HOME/Projects/hol4-toolchain/HOL-v10}
D=$(cd "$(dirname "$0")" && pwd); C="$D/check"; P=$(cd "$D/.." && pwd); T="$P/tagcheck.sml"
REDS="rc1 rc3 rc4 rc5i rc5ii rc6 rc10"
mkdir -p "$C"
{ echo "hol4 commit $(cd "$H" && git rev-parse HEAD) $(cd "$H" && git describe --tags 2>/dev/null)"; poly -v 2>&1 | head -1; } > "$C/hol4-version.txt"
clean() { (cd "$1" && "$H/bin/Holmake" cleanAll > /dev/null 2>&1; rm -rf .hol; find . -maxdepth 1 -name '*.dumpedheap' -delete); }
cleanall() { clean "$D"; clean "$P"; for r in neg cheat $REDS; do clean "$D/red/$r"; done; }
cleanall
start=$(date -u +%Y-%m-%dT%H:%M:%SZ)
cd "$D"
s=$(date +%s)
"$H/bin/Holmake" windowrealTheory windowTheory > "$C/build.out" 2>&1; e_build=$?
echo "holmake exit=$e_build seconds=$(( $(date +%s) - s ))" >> "$C/build.out"
cp .hol/logs/windowrealTheory "$C/windowreal.log"; cp .hol/logs/windowTheory "$C/window.log"
TAGCHECK_THEORIES="windowreal window" "$H/bin/hol" run "$T" > "$C/tagcheck.out" 2>&1; e_tag=$?
echo "tagcheck process exit=$e_tag" >> "$C/tagcheck.out"
for r in neg cheat $REDS; do
  (cd "$D/red/$r" && "$H/bin/Holmake" > "$C/red-$r-build.out" 2>&1; e=$?
   for l in .hol/logs/*; do [ -f "$l" ] && { echo "--- log $(basename "$l")"; cat "$l"; } >> "$C/red-$r-build.out"; done
   echo "red $r holmake exit=$e" >> "$C/red-$r-build.out")
done
ex() { sed -n "s/^red $1 holmake exit=//p" "$C/red-$1-build.out"; }
# the reason a variant fails: the tactic failure on the variant's own theorem (not a parse or load error)
why() { grep -q "^Tactic failure proving \"$2\"" "$C/red-$1-build.out" && echo 0 || echo 1; }
(cd "$D/red/neg" && TAGCHECK_THEORIES=windowredneg "$H/bin/hol" run "$T" > "$C/red-neg-tagcheck.out" 2>&1
 echo "red neg tagcheck process exit=$?" >> "$C/red-neg-tagcheck.out")
e_negtag=$(sed -n 's/^red neg tagcheck process exit=//p' "$C/red-neg-tagcheck.out")
(cd "$D/red/cheat" && TAGCHECK_THEORIES=windowredcheat "$H/bin/hol" run "$T" > "$C/red-cheat-tagcheck.out" 2>&1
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
  row "build windowreal window (G1-G8)" "$e_build" 0
  row "tagcheck windowreal window" "$e_tag" 0
  row "stmtcheck (items, witnesses, negations, definitions)" "$e_stmt" 0
  row "RC8 stmtcheck red (G2a with <= must read DIFFERS)" "$e_stmtred" 1
  row "RC1 RC3-RC6 RC10 negations: build red/neg" "$(ex neg)" 0
  row "RC1 RC3-RC6 RC10 negations: tagcheck red/neg" "$e_negtag" 0
  row "RC1 build red/rc1 (G2a proof on <=)" "$(ex rc1)" nonzero
  row "RC1 red/rc1 fails at the proof of G2a_le" "$(why rc1 G2a_le)" 0
  row "RC3 build red/rc3 (G4b proof on n + K + 1)" "$(ex rc3)" nonzero
  row "RC3 red/rc3 fails at the proof of G4b_plus1" "$(why rc3 G4b_plus1)" 0
  row "RC4 build red/rc4 (G4b proof on n + K - 1)" "$(ex rc4)" nonzero
  row "RC4 red/rc4 fails at the proof of G4b_minus1" "$(why rc4 G4b_minus1)" 0
  row "RC5(i) build red/rc5i (G5a proof on n + K + 1)" "$(ex rc5i)" nonzero
  row "RC5(i) red/rc5i fails at the proof of G5a_plus1" "$(why rc5i G5a_plus1)" 0
  row "RC5(ii) build red/rc5ii (G5a proof on N - 1)" "$(ex rc5ii)" nonzero
  row "RC5(ii) red/rc5ii fails at the proof of G5a_shift" "$(why rc5ii G5a_shift)" 0
  row "RC6 build red/rc6 (sdk_inv and G6a proofs on t + n)" "$(ex rc6)" nonzero
  row "RC6 red/rc6 fails at the proof of sdk_inv_bad" "$(why rc6 sdk_inv_bad)" 0
  row "RC10 build red/rc10 (G7a proof on L < R <= U)" "$(ex rc10)" nonzero
  row "RC10 red/rc10 fails at the proof of G7a_old" "$(why rc10 G7a_old)" 0
  row "RC7 build red/cheat" "$(ex cheat)" 0
  row "RC7 tagcheck red/cheat (must catch the cheat)" "$e_cheattag" 1
  echo "finished $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  echo "run exit=$ok"
} > "$C/summary.txt"
cd "$D"
shasum -a 256 windowrealScript.sml windowScript.sml Holmakefile stmtcheck.sml run.sh ../tagcheck.sml \
  ../glif1Script.sml ../glif1ratScript.sml \
  red/neg/windowrednegScript.sml red/neg/Holmakefile red/cheat/windowredcheatScript.sml red/cheat/Holmakefile \
  $(for r in $REDS; do echo "red/$r/windowred${r}Script.sml red/$r/Holmakefile"; done) > "$C/SHA256SUMS"
cat "$C/summary.txt"
exit $ok
