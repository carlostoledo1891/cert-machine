#!/bin/bash
# Optional dependency inventory. The argument is the output directory of replay.sh.
set -euo pipefail
out=$(cd "${1:?Supply the replay output directory}" && pwd)
cd "$(dirname "$0")"
spec=$(cd ../../review/lean/a39 && pwd)
export ELAN_TOOLCHAIN=$(cat "$spec/lean-toolchain")
unset LEAN_PATH
export LEAN_PATH="$out:$(cd "$spec" && lake env printenv LEAN_PATH)"
bins=$(lean --print-prefix)/bin
mkdir -p work
dir=$(mktemp -d "$PWD/work/export.XXXXXXXX")
mkdir "$dir/work"
"$bins/leanexport" Optimum -- A39.optimum_21 >"$dir/work/terms.ndjson"
python3 audit.py <"$dir/work/terms.ndjson" | tee "$dir/inventory"
cmp "$dir/inventory" records/export.txt
digest=$PWD/records/export.sha256
(cd "$dir" && shasum -a 256 -c "$digest")
echo "Term export in $dir/work/terms.ndjson"
