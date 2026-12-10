#!/bin/sh
# PREREG-2 (corpus/neuron-allen/PREREG-2.md), Lean side: re-derive the checks of Neuron/Gate/*.lean and
# Neuron/Gate/Red/*.lean: build, axioms (#print axioms, read by axioms_check.py), the sorry control, export,
# nanoda, con-leche, and the external red control (tampered export, both kernels must refuse).
# Same toolchain, Mathlib pin and tools as the first lane's kcheck/run.sh (Lean 4.35.0, Mathlib 56a00585);
# the first lane's files and kcheck/ are not touched. Writes into check2/; the .ndjson exports are deleted at the
# end (their sha256 stays in SHA256SUMS).
set -u
K=$(cd "$(dirname "$0")" && pwd); L="$K/.."; B=$HOME/.elan/toolchains/leanprover--lean4---v4.35.0/bin
cd "$L"
date -u +%Y-%m-%dT%H:%M:%SZ > "$K/started.txt"
lake build Neuron.Gate.Interval Neuron.Gate.Robust Neuron.Gate.Circuits Neuron.Gate.Red.Controls \
  > "$K/build.out" 2>&1; echo "lake build exit=$?" >> "$K/build.out"
lake env lean Axioms2.lean > "$K/axioms.out" 2>&1; echo "axioms exit=$?" >> "$K/axioms.out"
grep '^#print axioms' Axioms2.lean | awk '{print $3}' > "$K/decls.txt"
python3 -I "$K/axioms_check.py" "$K/axioms.out" "$K/decls.txt" > "$K/axioms_check.out" 2>&1
echo "axioms_check exit=$?" >> "$K/axioms_check.out"
# red control (5): a theorem closed by sorry; the same checker must refuse it (exit 1)
lake env lean Neuron/Gate/Red/Sorry.lean > "$K/red5-sorry.out" 2>&1; echo "lean exit=$?" >> "$K/red5-sorry.out"
echo Neuron.Gate.Red.red5_sorry > "$K/red5-decls.txt"
python3 -I "$K/axioms_check.py" "$K/red5-sorry.out" "$K/red5-decls.txt" > "$K/red5-check.out" 2>&1
echo "axioms_check exit=$? (1 = the control fired)" >> "$K/red5-check.out"
lake env leanexport Neuron.Gate.Red.Controls -- $(cat "$K/decls.txt") > "$K/gate.ndjson"
echo "export exit=$?" >> "$K/build.out"
cd "$K"
python3 -I tamper2.py gate.ndjson gate-tampered.ndjson > tamper2.txt; echo "tamper exit=$?" >> tamper2.txt
for f in gate gate-tampered; do
  (ulimit -s 65520; "$B/nanoda_bin" "nanoda-$f.json" > "nanoda-$f.out" 2>&1; echo "nanoda $f exit=$?" >> "nanoda-$f.out")
  "$B/con-leche" --verified "$f.ndjson" > "leche-$f.out" 2>&1; echo "con-leche $f exit=$?" >> "leche-$f.out"
done
shasum -a 256 gate.ndjson gate-tampered.ndjson ../Neuron/Gate/*.lean ../Neuron/Gate/Red/*.lean ../Axioms2.lean \
  ../lakefile.toml ../lake-manifest.json ../lean-toolchain \
  "$B/nanoda_bin" "$B/con-leche" "$B/leanexport" "$B/lean" tamper2.py axioms_check.py run2.sh \
  nanoda-gate.json nanoda-gate-tampered.json | sed "s|$HOME|~|" > SHA256SUMS
rm -f gate.ndjson gate-tampered.ndjson
date -u +%Y-%m-%dT%H:%M:%SZ > finished.txt
