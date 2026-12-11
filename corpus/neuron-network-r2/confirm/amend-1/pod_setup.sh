#!/bin/bash
# PREREG-R2 Amendment 1: the software of one pod, every download pinned by sha256 (I4). Runs ON the pod as
#   bash pod_setup.sh /work
# Builds /work/env: a venv from the image's own python3.12 holding python-flint 0.9.0 only (verifier A's environment,
# code/rv/PINS.json, as the manylinux x86_64 wheel of the same release), and Node v24.14.1 (checker B's runtime, as on
# the Mac). Writes /work/env/env.json: versions, CPU model, vCPU count, kernel. No torch: nothing is trained on a pod.
set -euo pipefail
W="${1:?work dir}"
E="$W/env"
mkdir -p "$E"
FLINT_WHL=python_flint-0.9.0-cp310-abi3-manylinux2014_x86_64.manylinux_2_17_x86_64.whl
FLINT_SHA=376b88cacd30612479e839ffdba887599d3f9c8c0e214852bf80bb2b194e4d76
NODE_TXZ=node-v24.14.1-linux-x64.tar.xz
NODE_SHA=84d38715d449447117d05c3e71acd78daa49d5b1bfa8aacf610303920c3322be
cd "$E"
curl -fsSL -o "$NODE_TXZ" "https://nodejs.org/dist/v24.14.1/$NODE_TXZ"
echo "$NODE_SHA  $NODE_TXZ" | sha256sum -c -
tar -xJf "$NODE_TXZ"
curl -fsSL -o "$FLINT_WHL" "https://files.pythonhosted.org/packages/db/3f/5f57004f9f43ac6508f874cc97123f11b27b6811b5bb0d320c43f600f0cb/$FLINT_WHL"
echo "$FLINT_SHA  $FLINT_WHL" | sha256sum -c -
python3.12 -m venv "$E/venv-r2"
"$E/venv-r2/bin/pip" install --no-index --no-deps "$E/$FLINT_WHL" >/dev/null
PY="$E/venv-r2/bin/python"
NODE="$E/node-v24.14.1-linux-x64/bin/node"
"$PY" - "$E/env.json" "$NODE" <<'EOF'
import json, os, platform, subprocess, sys, flint
cpu = [l.split(":", 1)[1].strip() for l in open("/proc/cpuinfo") if l.startswith("model name")]
out = {"python": platform.python_version(), "flint": flint.__version__,
       "node": subprocess.run([sys.argv[2], "--version"], capture_output=True, text=True).stdout.strip(),
       "cpu_model": sorted(set(cpu)), "nproc": os.cpu_count(),
       "sched_affinity": len(os.sched_getaffinity(0)), "kernel": platform.release(),
       "py": os.path.realpath(sys.executable)}
json.dump(out, open(sys.argv[1] + ".tmp", "w"), indent=1, sort_keys=True)
print(json.dumps(out, sort_keys=True))
EOF
"$PY" -c "import importlib.util as u, sys; sys.exit(1 if u.find_spec('torch') else 0)" || { echo "torch found in venv-r2"; exit 1; }
mv "$E/env.json.tmp" "$E/env.json"   # written last: a non-empty env.json means every step above passed
echo "pod_setup: ok"
