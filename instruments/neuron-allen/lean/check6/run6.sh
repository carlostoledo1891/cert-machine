#!/bin/sh
# PREREG-6 (corpus/neuron-allen/PREREG-6.md, sealed in commit 60fd74d8), Lean side: re-derive the checks of
# Neuron/ParityLB/{Defs,Points,Core,Items}.lean (P0, P1, P2-, P3-, P4-, and R2 = [0, 1/4)) and
# Neuron/ParityLB/Red/Controls.lean (red controls R5, R6): build by name; axioms (#print axioms in Axioms6.lean, read by
# axioms_check.py, a copy of check5's); red control R7a (Neuron/ParityLB/Red/Sorry.lean, a theorem closed by sorry,
# must be refused by the same checker); one export by leanexport; nanoda and con-leche on it; red control R7b
# (tamper6.py: P2-'s statement replaced by P2+ in a copy of the export; both kernels must refuse).
# Same toolchain, Mathlib pin and tools as check5/run5.sh (Lean 4.35.0, Mathlib 56a00585); PREREG-2's and PREREG-5's
# files (Neuron/Gate/, Neuron/TwoGate/), the lakefile and check2/, check3/, check5/ are not touched. Writes into
# check6/; the .ndjson exports are deleted at the end (their sha256 stays in SHA256SUMS); $HOME is written ~ in every
# log. Exit 0 iff every fact in verdict.txt holds; 1 otherwise.
set -u
K=$(cd "$(dirname "$0")" && pwd); L="$K/.."; B=$HOME/.elan/toolchains/leanprover--lean4---v4.35.0/bin
cd "$L"
date -u +%Y-%m-%dT%H:%M:%SZ > "$K/started.txt"
MODS="Neuron.ParityLB.Items Neuron.ParityLB.Red.Controls"
lake build $MODS > "$K/build.out" 2>&1; BUILD=$?; echo "lake build exit=$BUILD" >> "$K/build.out"
lake env lean Axioms6.lean > "$K/axioms.out" 2>&1; echo "axioms exit=$?" >> "$K/axioms.out"
grep '^#print axioms' Axioms6.lean | awk '{print $3}' > "$K/decls.txt"
python3 -I "$K/axioms_check.py" "$K/axioms.out" "$K/decls.txt" > "$K/axioms_check.out" 2>&1; AX=$?
echo "axioms_check exit=$AX" >> "$K/axioms_check.out"
# red control R7a: a theorem closed by sorry; the same checker must refuse it (exit 1)
lake env lean Neuron/ParityLB/Red/Sorry.lean > "$K/red7-sorry.out" 2>&1; echo "lean exit=$?" >> "$K/red7-sorry.out"
echo Neuron.ParityLB.Red.red7_sorry > "$K/red7-decls.txt"
python3 -I "$K/axioms_check.py" "$K/red7-sorry.out" "$K/red7-decls.txt" > "$K/red7-check.out" 2>&1; RED7=$?
echo "axioms_check exit=$RED7 (1 = the control fired)" >> "$K/red7-check.out"
lake env leanexport Neuron.ParityLB.Red.Controls -- $(cat "$K/decls.txt") > "$K/neuron6.ndjson"; EXP=$?
echo "export exit=$EXP" >> "$K/build.out"
cd "$K"
python3 -I tamper6.py neuron6.ndjson neuron6-red7.ndjson > tamper6.txt 2>&1; echo "tamper exit=$?" >> tamper6.txt
for f in neuron6 neuron6-red7; do
  printf '{"export_file_path": "%s.ndjson", "use_stdin": false, "permitted_axioms": ["propext","Classical.choice","Quot.sound"],\n "unpermitted_axiom_hard_error": false, "nat_extension": true, "string_extension": true, "print_success_message": true}\n' "$f" > "nanoda-$f.json"
  (ulimit -s 65520; "$B/nanoda_bin" "nanoda-$f.json" > "nanoda-$f.out" 2>&1; echo "nanoda $f exit=$?" >> "nanoda-$f.out")
  "$B/con-leche" --verified "$f.ndjson" > "leche-$f.out" 2>&1; echo "con-leche $f exit=$?" >> "leche-$f.out"
done
shasum -a 256 neuron6.ndjson neuron6-red7.ndjson \
  ../Neuron/ParityLB/*.lean ../Neuron/ParityLB/Red/*.lean ../Neuron/TwoGate/Items.lean ../Neuron/Gate/Interval.lean \
  ../Neuron/Gate/Robust.lean ../Neuron/Gate/Circuits.lean ../Axioms6.lean ../lakefile.toml ../lake-manifest.json \
  ../lean-toolchain "$B/nanoda_bin" "$B/con-leche" "$B/leanexport" "$B/lean" tamper6.py axioms_check.py run6.sh \
  nanoda-neuron6.json nanoda-neuron6-red7.json > SHA256SUMS
rm -f neuron6.ndjson neuron6-red7.ndjson
for f in SHA256SUMS *.out *.txt; do sed "s|$HOME|~|g" "$f" > "$f.tmp" && mv "$f.tmp" "$f"; done
# the verdict: each fact read from an exit line written above, or from axioms_check.out
ex() { grep -o "$2 exit=[0-9]*" "$1" | tail -1 | sed 's/.*exit=//'; }
fact() { if [ "$2" = "$3" ]; then echo "HOLDS  $1 ($4 exit=$2)"; else echo "FAILS  $1 ($4 exit=$2, want $3)"; fi; }
# a red control fired: the controls module built (so every fail_if_success script failed and every negation was
# proved) and each of its theorems is printed by #print axioms within the three axioms
ctl() {
  n=$1; shift; ok=$BUILD
  for d in "$@"; do
    grep -q "^Neuron.ParityLB.Red.$d: \[" axioms_check.out || ok=1
    grep -q "^REFUSED Neuron.ParityLB.Red.$d:" axioms_check.out && ok=1
  done
  fact "red control $n fired: $*" "$ok" 0 "build and axioms_check"
}
item() {
  n=$1; shift; ok=$BUILD
  for d in "$@"; do
    grep -q "^Neuron.ParityLB.$d: \[" axioms_check.out || ok=1
    grep -q "^REFUSED Neuron.ParityLB.$d:" axioms_check.out && ok=1
  done
  fact "$n proved (Lean kernel): $*" "$ok" 0 "build and axioms_check"
}
{
  fact "build of the new modules" "$BUILD" 0 "lake build"
  fact "axioms: every item and control within propext, Classical.choice, Quot.sound" "$AX" 0 "axioms_check"
  item "P0(a)" P0a
  item "P0(b)" P0b
  item P1 P1 P1_circuit
  item "P2-" P2minus P2core
  item "P3-" P3minus
  item "P4-" P4minus
  item "R2 = [0, 1/4)" R2_eq
  ctl R5 red5_fifth_false red5_zero_false red5_script_fails
  ctl R6 red6_script_fails red6_false
  fact "red control R7 fired: a sorry is refused by the axiom check" "$RED7" 1 "axioms_check"
  fact "export by leanexport" "$EXP" 0 "leanexport"
  fact "tamper of P2-'s statement written" "$(ex tamper6.txt 'tamper')" 0 "tamper6.py"
  fact "nanoda accepts the export" "$(ex nanoda-neuron6.out 'nanoda neuron6')" 0 "nanoda"
  fact "con-leche accepts the export" "$(ex leche-neuron6.out 'con-leche neuron6')" 0 "con-leche"
  n7=$(ex nanoda-neuron6-red7.out 'nanoda neuron6-red7'); l7=$(ex leche-neuron6-red7.out 'con-leche neuron6-red7')
  fact "red control R7 fired: nanoda refuses the tampered export (P2-)" "$([ -n "$n7" ] && [ "$n7" != 0 ] && echo refused || echo accepted)" refused "nanoda $n7"
  fact "red control R7 fired: con-leche refuses the tampered export (P2-)" "$([ -n "$l7" ] && [ "$l7" != 0 ] && echo refused || echo accepted)" refused "con-leche $l7"
} > verdict.txt
date -u +%Y-%m-%dT%H:%M:%SZ > finished.txt
if grep -q '^FAILS' verdict.txt; then echo "run6 exit=1" >> verdict.txt; exit 1; fi
echo "run6 exit=0" >> verdict.txt; exit 0
