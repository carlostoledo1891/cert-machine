#!/bin/sh
# Re-derive the kernel checks of instruments/neuron-allen/lean: build, axioms, export, nanoda, con-leche,
# and the red control (tampered export, both kernels must refuse). Lean 4.35.0, Mathlib 56a00585.
# Writes into kcheck/; the .ndjson exports are deleted at the end (their sha256 stays in SHA256SUMS).
set -u
K=$(cd "$(dirname "$0")" && pwd); L="$K/../lean"; B=$HOME/.elan/toolchains/leanprover--lean4---v4.35.0/bin
cd "$L"
lake build Neuron KTest > "$K/build.out" 2>&1; echo "lake build exit=$?" >> "$K/build.out"
lake env lean Axioms.lean > "$K/axioms.out" 2>&1; echo "axioms exit=$?" >> "$K/axioms.out"
grep '^#print axioms' Axioms.lean | awk '{print $3}' > "$K/decls.txt"
lake env leanexport Neuron -- $(cat "$K/decls.txt") > "$K/neuron.ndjson"; echo "export exit=$?" >> "$K/build.out"
lake env leanexport KTest -- KTest.dyadic_poly KTest.dyadic_abs KTest.decide_kernel KTest.decide_prime > "$K/ktest.ndjson"
echo "ktest export exit=$?" >> "$K/build.out"
cd "$K"
python3 -I tamper.py neuron.ndjson neuron-tampered.ndjson > tamper.txt
for f in ktest neuron neuron-tampered; do
  (ulimit -s 65520; "$B/nanoda_bin" "nanoda-$f.json" > "nanoda-$f.out" 2>&1; echo "nanoda $f exit=$?" >> "nanoda-$f.out")
  "$B/con-leche" --verified "$f.ndjson" > "leche-$f.out" 2>&1; echo "con-leche $f exit=$?" >> "leche-$f.out"
done
shasum -a 256 neuron.ndjson neuron-tampered.ndjson ktest.ndjson ../lean/Neuron/*.lean ../lean/Neuron.lean \
  ../lean/KTest.lean ../lean/Axioms.lean ../lean/lakefile.toml ../lean/lake-manifest.json ../lean/lean-toolchain \
  "$B/nanoda_bin" "$B/con-leche" "$B/leanexport" "$B/lean" tamper.py | sed "s|$HOME|~|" > SHA256SUMS
rm -f neuron.ndjson neuron-tampered.ndjson ktest.ndjson
