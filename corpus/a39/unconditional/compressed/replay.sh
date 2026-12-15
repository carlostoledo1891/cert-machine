#!/bin/bash
# Build all local imports into a new directory, including the original specification.
set -euo pipefail
cd "$(dirname "$0")"
here=$PWD
spec=$(cd ../../review/lean/a39 && pwd)
export ELAN_TOOLCHAIN=$(cat "$spec/lean-toolchain")
mkdir -p work
out=$(mktemp -d "$here/work/check.XXXXXXXX")
echo "Replay in $out"
mkdir "$out/A39"
unset LEAN_PATH
export LEAN_PATH="$out:$(cd "$spec" && lake env printenv LEAN_PATH)"
check() {
  echo "Checking $1"
  lean -j1 -DautoImplicit=false -o "$out/$1.olean" "$1.lean" | tee "$out/$1.log"
}
geometry() {
(
  cd "$spec"
  for n in Base Witness Counting Local Profiles Geometry Board Reduce Converse Moments Branches; do check A39/$n; done
  check A39
)
(
  cd ../../review/frontier
  for n in Fibres Kill Projection Degrees Core Catalog Frontier; do check "$n"; done
)
(
  cd ..
  for n in GridBase Stars Arrange Roots Norm Domain Close Leaves Tables Cases Grid \
     Prism Extract Dual Stages Exchange Relabel SlotTable Advance Atlas Level0 Level8 Level10 Level11 Slots \
     Label Pairs Bonds Batch Engine Input0 Input8 Input16 Input24 Input32 Input40 Inputs \
     List0 List8 List16 List24 List32 List40 Jobs Arcs Triples Fill Rows; do check "$n"; done
)
}
for n in Packed Reject Literal Database; do check "$n"; done
batches() {
  local lane=$1 stride=$2 index=0 src
  for src in BatchX*Y*.lean; do
    if (( index % stride == lane )); then check "${src%.lean}"; fi
    index=$((index+1))
  done
}
if [[ ${A39_PARALLEL:-0} == 1 ]]; then
  batches 0 2 & first=$!
  batches 1 2 & second=$!
  geometry
else
  geometry
  batches 0 1
fi
for n in Columns Memo Tiles Represent Fast Coat Mapping FastShelf Transport; do
  check "$n"
done
for i in 0 1 2 3 4 5 6; do
  check "Pattern$i"
done
for src in Routes[0-9]*.lean; do check "${src%.lean}"; done
check AllRoutes
if [[ ${A39_PARALLEL:-0} == 1 ]]; then
  wait "$first"
  wait "$second"
fi
for i in 0 1 2 3 4 5 6; do check "Covered$i"; done
check Controls
cmp "$out/Controls.log" records/controls.txt
check Optimum
cmp "$out/Optimum.log" records/axioms.txt
echo 'Lean verified the closed theorem and the axiom report matches.'
