#!/bin/sh
# PREREG-3 (corpus/neuron-allen/PREREG-3.md, sealed in commit 398881ce), Lean side: re-derive the checks of
# Neuron/Window/*.lean (Part A, G1-G8), Neuron/Branch/*.lean (Part B, B1-B5) and their red controls
# (Neuron/Window/Red/, Neuron/Branch/Red/): build by name, axioms (#print axioms in Axioms3.lean, read by
# axioms_check.py, a copy of check2's), the sorry controls RC7 and RB9, one export of both parts by leanexport,
# nanoda and con-leche on it, and the external red controls RC8 and RB10 (tamper3.py a|b: one item's statement
# changed in a copy of the export; both kernels must refuse each copy).
# Same toolchain, Mathlib pin and tools as check2/run2.sh (Lean 4.35.0, Mathlib 56a00585); the first lanes' files,
# kcheck/ and check2/ are not touched. Writes into check3/; the .ndjson exports are deleted at the end (their sha256
# stays in SHA256SUMS). Exit 0 iff every fact in verdict.txt holds; 1 otherwise.
set -u
K=$(cd "$(dirname "$0")" && pwd); L="$K/.."; B=$HOME/.elan/toolchains/leanprover--lean4---v4.35.0/bin
cd "$L"
date -u +%Y-%m-%dT%H:%M:%SZ > "$K/started.txt"
MODS="Neuron.Window.Threshold Neuron.Window.Schedule Neuron.Window.Bracket Neuron.Window.Instances
  Neuron.Window.Red.Controls Neuron.Branch.Defs Neuron.Branch.Items Neuron.Branch.Red.Controls"
lake build $MODS > "$K/build.out" 2>&1; BUILD=$?; echo "lake build exit=$BUILD" >> "$K/build.out"
lake env lean Axioms3.lean > "$K/axioms.out" 2>&1; echo "axioms exit=$?" >> "$K/axioms.out"
grep '^#print axioms' Axioms3.lean | awk '{print $3}' > "$K/decls.txt"
python3 -I "$K/axioms_check.py" "$K/axioms.out" "$K/decls.txt" > "$K/axioms_check.out" 2>&1; AX=$?
echo "axioms_check exit=$AX" >> "$K/axioms_check.out"
# red controls RC7 (Part A) and RB9 (Part B): a theorem closed by sorry; the same checker must refuse it (exit 1)
lake env lean Neuron/Window/Red/Sorry.lean > "$K/rc7-sorry.out" 2>&1; echo "lean exit=$?" >> "$K/rc7-sorry.out"
echo Neuron.Window.Red.RC7_sorry > "$K/rc7-decls.txt"
python3 -I "$K/axioms_check.py" "$K/rc7-sorry.out" "$K/rc7-decls.txt" > "$K/rc7-check.out" 2>&1; RC7=$?
echo "axioms_check exit=$RC7 (1 = the control fired)" >> "$K/rc7-check.out"
lake env lean Neuron/Branch/Red/Sorry.lean > "$K/rb9-sorry.out" 2>&1; echo "lean exit=$?" >> "$K/rb9-sorry.out"
echo Neuron.Branch.Red.RB9_sorry > "$K/rb9-decls.txt"
python3 -I "$K/axioms_check.py" "$K/rb9-sorry.out" "$K/rb9-decls.txt" > "$K/rb9-check.out" 2>&1; RB9=$?
echo "axioms_check exit=$RB9 (1 = the control fired)" >> "$K/rb9-check.out"
lake env leanexport Neuron.Window.Red.Controls Neuron.Branch.Red.Controls -- $(cat "$K/decls.txt") \
  > "$K/neuron3.ndjson"; EXP=$?
echo "export exit=$EXP" >> "$K/build.out"
cd "$K"
python3 -I tamper3.py a neuron3.ndjson neuron3-rc8.ndjson > tamper3.txt; echo "tamper a exit=$?" >> tamper3.txt
python3 -I tamper3.py b neuron3.ndjson neuron3-rb10.ndjson >> tamper3.txt; echo "tamper b exit=$?" >> tamper3.txt
for f in neuron3 neuron3-rc8 neuron3-rb10; do
  printf '{"export_file_path": "%s.ndjson", "use_stdin": false, "permitted_axioms": ["propext","Classical.choice","Quot.sound"],\n "unpermitted_axiom_hard_error": false, "nat_extension": true, "string_extension": true, "print_success_message": true}\n' "$f" > "nanoda-$f.json"
  (ulimit -s 65520; "$B/nanoda_bin" "nanoda-$f.json" > "nanoda-$f.out" 2>&1; echo "nanoda $f exit=$?" >> "nanoda-$f.out")
  "$B/con-leche" --verified "$f.ndjson" > "leche-$f.out" 2>&1; echo "con-leche $f exit=$?" >> "leche-$f.out"
done
shasum -a 256 neuron3.ndjson neuron3-rc8.ndjson neuron3-rb10.ndjson \
  ../Neuron/Window/*.lean ../Neuron/Window/Red/*.lean ../Neuron/Branch/*.lean ../Neuron/Branch/Red/*.lean \
  ../Neuron/Discrete.lean ../Neuron/Gate/Interval.lean ../Axioms3.lean \
  ../lakefile.toml ../lake-manifest.json ../lean-toolchain \
  "$B/nanoda_bin" "$B/con-leche" "$B/leanexport" "$B/lean" tamper3.py axioms_check.py run3.sh \
  nanoda-neuron3.json nanoda-neuron3-rc8.json nanoda-neuron3-rb10.json | sed "s|$HOME|~|" > SHA256SUMS
rm -f neuron3.ndjson neuron3-rc8.ndjson neuron3-rb10.ndjson
# the verdict: each fact read from an exit line written above
ex() { grep -o "$2 exit=[0-9]*" "$1" | tail -1 | sed 's/.*exit=//'; }
fact() { if [ "$2" = "$3" ]; then echo "HOLDS  $1 ($4 exit=$2)"; else echo "FAILS  $1 ($4 exit=$2, want $3)"; fi; }
{
  fact "build of the new modules" "$BUILD" 0 "lake build"
  fact "axioms: every item and control within propext, Classical.choice, Quot.sound" "$AX" 0 "axioms_check"
  fact "RC7 fired: a sorry is refused by the axiom check (Part A)" "$RC7" 1 "axioms_check"
  fact "RB9 fired: a sorry is refused by the axiom check (Part B)" "$RB9" 1 "axioms_check"
  fact "export by leanexport" "$EXP" 0 "leanexport"
  fact "nanoda accepts the export" "$(ex nanoda-neuron3.out 'nanoda neuron3')" 0 "nanoda"
  fact "con-leche accepts the export" "$(ex leche-neuron3.out 'con-leche neuron3')" 0 "con-leche"
  n8=$(ex nanoda-neuron3-rc8.out 'nanoda neuron3-rc8'); l8=$(ex leche-neuron3-rc8.out 'con-leche neuron3-rc8')
  n10=$(ex nanoda-neuron3-rb10.out 'nanoda neuron3-rb10'); l10=$(ex leche-neuron3-rb10.out 'con-leche neuron3-rb10')
  fact "RC8 fired: nanoda refuses the tampered export (G3b)" "$([ -n "$n8" ] && [ "$n8" != 0 ] && echo refused || echo accepted)" refused "nanoda $n8"
  fact "RC8 fired: con-leche refuses the tampered export (G3b)" "$([ -n "$l8" ] && [ "$l8" != 0 ] && echo refused || echo accepted)" refused "con-leche $l8"
  fact "RB10 fired: nanoda refuses the tampered export (B3)" "$([ -n "$n10" ] && [ "$n10" != 0 ] && echo refused || echo accepted)" refused "nanoda $n10"
  fact "RB10 fired: con-leche refuses the tampered export (B3)" "$([ -n "$l10" ] && [ "$l10" != 0 ] && echo refused || echo accepted)" refused "con-leche $l10"
} > verdict.txt
date -u +%Y-%m-%dT%H:%M:%SZ > finished.txt
if grep -q '^FAILS' verdict.txt; then echo "run3 exit=1" >> verdict.txt; exit 1; fi
echo "run3 exit=0" >> verdict.txt; exit 0
