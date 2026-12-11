#!/bin/sh
# PREREG-5 (corpus/neuron-allen/PREREG-5.md, sealed in commit 4b97f16c), Lean side: re-derive the checks of
# Neuron/TwoGate/Items.lean (E1-E5) and Neuron/TwoGate/Red/Controls.lean (red controls 1-4): build by name; axioms
# (#print axioms in Axioms5.lean, read by axioms_check.py, a copy of check3's); red control 5 (Neuron/TwoGate/Red/
# Sorry.lean, a theorem closed by sorry, must be refused by the same checker); one export by leanexport; nanoda and
# con-leche on it; red control 6 (tamper5.py: E1's statement changed in a copy of the export; both kernels must refuse).
# Same toolchain, Mathlib pin and tools as check3/run3.sh (Lean 4.35.0, Mathlib 56a00585); PREREG-2's files
# (Neuron/Gate/), the lakefile and check2/, check3/ are not touched. Writes into check5/; the .ndjson exports are
# deleted at the end (their sha256 stays in SHA256SUMS); $HOME is written ~ in every log. Exit 0 iff every fact in
# verdict.txt holds; 1 otherwise.
set -u
K=$(cd "$(dirname "$0")" && pwd); L="$K/.."; B=$HOME/.elan/toolchains/leanprover--lean4---v4.35.0/bin
cd "$L"
date -u +%Y-%m-%dT%H:%M:%SZ > "$K/started.txt"
MODS="Neuron.TwoGate.Items Neuron.TwoGate.Red.Controls"
lake build $MODS > "$K/build.out" 2>&1; BUILD=$?; echo "lake build exit=$BUILD" >> "$K/build.out"
lake env lean Axioms5.lean > "$K/axioms.out" 2>&1; echo "axioms exit=$?" >> "$K/axioms.out"
grep '^#print axioms' Axioms5.lean | awk '{print $3}' > "$K/decls.txt"
python3 -I "$K/axioms_check.py" "$K/axioms.out" "$K/decls.txt" > "$K/axioms_check.out" 2>&1; AX=$?
echo "axioms_check exit=$AX" >> "$K/axioms_check.out"
# red control 5: a theorem closed by sorry; the same checker must refuse it (exit 1)
lake env lean Neuron/TwoGate/Red/Sorry.lean > "$K/red5-sorry.out" 2>&1; echo "lean exit=$?" >> "$K/red5-sorry.out"
echo Neuron.TwoGate.Red.red5_sorry > "$K/red5-decls.txt"
python3 -I "$K/axioms_check.py" "$K/red5-sorry.out" "$K/red5-decls.txt" > "$K/red5-check.out" 2>&1; RED5=$?
echo "axioms_check exit=$RED5 (1 = the control fired)" >> "$K/red5-check.out"
lake env leanexport Neuron.TwoGate.Red.Controls -- $(cat "$K/decls.txt") > "$K/neuron5.ndjson"; EXP=$?
echo "export exit=$EXP" >> "$K/build.out"
cd "$K"
python3 -I tamper5.py neuron5.ndjson neuron5-red6.ndjson > tamper5.txt 2>&1; echo "tamper exit=$?" >> tamper5.txt
for f in neuron5 neuron5-red6; do
  printf '{"export_file_path": "%s.ndjson", "use_stdin": false, "permitted_axioms": ["propext","Classical.choice","Quot.sound"],\n "unpermitted_axiom_hard_error": false, "nat_extension": true, "string_extension": true, "print_success_message": true}\n' "$f" > "nanoda-$f.json"
  (ulimit -s 65520; "$B/nanoda_bin" "nanoda-$f.json" > "nanoda-$f.out" 2>&1; echo "nanoda $f exit=$?" >> "nanoda-$f.out")
  "$B/con-leche" --verified "$f.ndjson" > "leche-$f.out" 2>&1; echo "con-leche $f exit=$?" >> "leche-$f.out"
done
shasum -a 256 neuron5.ndjson neuron5-red6.ndjson \
  ../Neuron/TwoGate/*.lean ../Neuron/TwoGate/Red/*.lean ../Neuron/Gate/Interval.lean ../Neuron/Gate/Robust.lean \
  ../Neuron/Gate/Circuits.lean ../Axioms5.lean ../lakefile.toml ../lake-manifest.json ../lean-toolchain \
  "$B/nanoda_bin" "$B/con-leche" "$B/leanexport" "$B/lean" tamper5.py axioms_check.py run5.sh \
  nanoda-neuron5.json nanoda-neuron5-red6.json > SHA256SUMS
rm -f neuron5.ndjson neuron5-red6.ndjson
for f in SHA256SUMS *.out *.txt; do sed "s|$HOME|~|g" "$f" > "$f.tmp" && mv "$f.tmp" "$f"; done
# the verdict: each fact read from an exit line written above, or from axioms_check.out
ex() { grep -o "$2 exit=[0-9]*" "$1" | tail -1 | sed 's/.*exit=//'; }
fact() { if [ "$2" = "$3" ]; then echo "HOLDS  $1 ($4 exit=$2)"; else echo "FAILS  $1 ($4 exit=$2, want $3)"; fi; }
# a red control (1-4) fired: the controls module built (so every fail_if_success script failed and every
# negation was proved) and each of its theorems is printed by #print axioms within the three axioms
ctl() {
  n=$1; shift; ok=$BUILD
  for d in "$@"; do
    grep -q "^Neuron.TwoGate.Red.$d: \[" axioms_check.out || ok=1
    grep -q "^REFUSED Neuron.TwoGate.Red.$d:" axioms_check.out && ok=1
  done
  fact "red control $n fired: $*" "$ok" 0 "build and axioms_check"
}
item() {
  n=$1; shift; ok=$BUILD
  for d in "$@"; do
    grep -q "^Neuron.TwoGate.$d: \[" axioms_check.out || ok=1
    grep -q "^REFUSED Neuron.TwoGate.$d:" axioms_check.out && ok=1
  done
  fact "$n proved (Lean kernel): $*" "$ok" 0 "build and axioms_check"
}
{
  fact "build of the new modules" "$BUILD" 0 "lake build"
  fact "axioms: every item and control within propext, Classical.choice, Quot.sound" "$AX" 0 "axioms_check"
  item E1 E1
  item E2 E2
  item E3 E3 E3_circuits
  item E4 E4a E4b
  item E5 E5a E5b E5c
  ctl 1 red1_script_fails red1_false red1_le_false red1_script_green
  ctl 2 red2_script_fails red2_false red2_item_false
  ctl 3 red3_false red3b_false red3_r0_no_witness red3_script_fails
  ctl 4 red4_script_fails red4_false red4_from_false red4_script_green
  fact "red control 5 fired: a sorry is refused by the axiom check" "$RED5" 1 "axioms_check"
  fact "export by leanexport" "$EXP" 0 "leanexport"
  fact "tamper of E1's statement written" "$(ex tamper5.txt 'tamper')" 0 "tamper5.py"
  fact "nanoda accepts the export" "$(ex nanoda-neuron5.out 'nanoda neuron5')" 0 "nanoda"
  fact "con-leche accepts the export" "$(ex leche-neuron5.out 'con-leche neuron5')" 0 "con-leche"
  n6=$(ex nanoda-neuron5-red6.out 'nanoda neuron5-red6'); l6=$(ex leche-neuron5-red6.out 'con-leche neuron5-red6')
  fact "red control 6 fired: nanoda refuses the tampered export (E1)" "$([ -n "$n6" ] && [ "$n6" != 0 ] && echo refused || echo accepted)" refused "nanoda $n6"
  fact "red control 6 fired: con-leche refuses the tampered export (E1)" "$([ -n "$l6" ] && [ "$l6" != 0 ] && echo refused || echo accepted)" refused "con-leche $l6"
} > verdict.txt
date -u +%Y-%m-%dT%H:%M:%SZ > finished.txt
if grep -q '^FAILS' verdict.txt; then echo "run5 exit=1" >> verdict.txt; exit 1; fi
echo "run5 exit=0" >> verdict.txt; exit 0
