#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
shasum -a 256 -c SHA256SUMS
python3 verify.py
cd lean
unset LEAN_PATH
export ELAN_TOOLCHAIN=$(cat lean-toolchain)
out=$(mktemp -d "$PWD/result.XXXXXXXX")
deps=$(lake env printenv LEAN_PATH)
export LEAN_PATH="$out:$deps"
lean --version
for f in Packing W9 W10 W11 Checks Designs; do
  echo "Checking $f"
  lean -j1 -DwarningAsError=true -DautoImplicit=false -o "$out/$f.olean" "$f.lean" | tee "$out/$f.txt"
done
cat "$out"/{Packing,W9,W10,W11,Checks,Designs}.txt | diff -u ../results.txt -
echo "PASS   23 exact values, theorem groups, negative controls and design checks"
