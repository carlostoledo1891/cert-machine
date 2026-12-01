#!/usr/bin/env bash
# setup.sh — the weight-edits lane's pod inputs, before any token is generated (notes/weight-edits-2026-11-29/
# PREREG-draft.md, rows P1, P3, G0). Called by run.sh; writes $R/setup/ and prints SETUP-OK as its last line only when
# every check passed. Stage 3's setup.sh, generalised.
#
#   code     corpus/weight-edits/CODE.sha256 at AUDIT_SHA (its own sha256 must be CODE_LIST_SHA: for sessions 2 and 3
#            the one FINALISTS.json froze, A3-6), then every file it lists into $W/repo/<path>, each checked against its
#            sha256 there; any difference stops the session (no code-source override exists); then the manifest (its sha256 must be MANIFEST_SHA), and every set file and input
#            the manifest names, each checked against the sha256 the manifest gives (P3)
#   build    GPU, driver, vLLM, torch, transformers, huggingface_hub, safetensors versions; CPU, RAM, disk
#   P1       Qwen/Qwen3.5-27B at commit 81a287ca into $W/base; the 11 shards hashed whole against Stage 3's PINS.json, and
#            config.json, the index, README.md, generation_config.json and tokenizer.json; shard 11's header equal to
#            Stage 1's copy and its 305 F0 tensors equal to corpus/weight-edits/F0-TENSORS.json
#   G0       grade3.py --selftest (and grade3.js --selftest when node exists; recorded)
#   F0       family.py selftest (Stage 1's spec and header); selftest.py p2 --backend torch: the applier and the second
#            reader on synthetic shards, through torch, every planted tamper refused
#   MV       math-verify 0.9.0 into $W/mvlib by hash (a reading; a failure is recorded and stops nothing)
set -uo pipefail
: "${AUDIT_SHA:?}" "${MANIFEST:?}" "${MANIFEST_SHA:?}" "${CODE_LIST_SHA:?}"
CODE_URL="https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA"
R=/results; S=$R/setup; W=/w; REPO=$W/repo
mkdir -p $S $REPO
export HF_HUB_DISABLE_TELEMETRY=1 PYTHONUNBUFFERED=1
say() { echo "$(date -u +%FT%TZ) $*" | tee -a $S/_setup.log; }
die() { say "SETUP-FAILED: $*"; exit 1; }
fetch() {  # repo path -> $REPO/path
  local p=$1; mkdir -p "$(dirname "$REPO/$p")"
  for i in 1 2 3 4 5; do
    python3 -c "import urllib.request as u,sys; u.urlretrieve(sys.argv[1], sys.argv[2])" "$CODE_URL/$p" "$REPO/$p" && return 0
    sleep $((i * 10))
  done
  return 1
}

say "code from $CODE_URL"
fetch corpus/weight-edits/CODE.sha256 || die "fetch CODE.sha256"
[ "$(sha256sum $REPO/corpus/weight-edits/CODE.sha256 | cut -c1-64)" = "$CODE_LIST_SHA" ] || die "CODE.sha256 is not the frozen code list"
while read -r h p; do
  [ -n "$p" ] || continue
  fetch "$p" || die "fetch $p"
  [ "$(sha256sum "$REPO/$p" | cut -c1-64)" = "$h" ] || die "$p differs from CODE.sha256"
done < $REPO/corpus/weight-edits/CODE.sha256
cp $REPO/corpus/weight-edits/CODE.sha256 $S/code.sha256
fetch "$MANIFEST" || die "fetch the manifest"
[ "$(sha256sum "$REPO/$MANIFEST" | cut -c1-64)" = "$MANIFEST_SHA" ] || die "the manifest differs from MANIFEST_SHA"
cp "$REPO/$MANIFEST" $S/manifest.json
# B3-2: the kind's inventory BEFORE any set or input is fetched (a test session gets gold-free generation files only)
python3 $REPO/instruments/weight-edits/plan.py check-manifest --manifest "$REPO/$MANIFEST" > $S/manifest-check.json 2>&1 \
  || die "the manifest names a set or input its kind may not fetch (setup/manifest-check.json)"
python3 - "$REPO/$MANIFEST" > $W/inputs.txt <<'EOF' || die "the manifest names no sets"
import json, sys
m = json.load(open(sys.argv[1]))
for s in m["sets"].values(): print(s["sha256"], s["file"])
for x in m.get("inputs", []): print(x["sha256"], x["path"])
EOF
while read -r h p; do
  [ -f "$REPO/$p" ] || fetch "$p" || die "fetch $p"
  [ "$(sha256sum "$REPO/$p" | cut -c1-64)" = "$h" ] || die "P3: $p differs from the manifest's sha256"
done < $W/inputs.txt
say "code and inputs: $(wc -l < $S/code.sha256) code files, $(wc -l < $W/inputs.txt) inputs, every sha256 as pinned"

{ echo "audit $AUDIT_SHA"; date -u +%FT%TZ
  nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader
  python3 -c "import sys, vllm, torch, transformers, huggingface_hub, safetensors; print('python', sys.version.split()[0], 'vllm', vllm.__version__, 'torch', torch.__version__, 'cuda', torch.version.cuda, torch.cuda.is_available(), 'transformers', transformers.__version__, 'huggingface_hub', huggingface_hub.__version__, 'safetensors', safetensors.__version__)"
  python3 -m pip --version; nproc; free -g | head -2; df -h / $W 2>/dev/null | tail -n +2; } > $S/build.txt 2>&1
say "$(tr '\n' ' ' < $S/build.txt | cut -c1-400)"

PINS=$REPO/corpus/qwen-self-rewriting/stage3/PINS.json
say "P1: downloading Qwen/Qwen3.5-27B at the pinned commit"
python3 - $PINS $W/base $S/download.json > $S/download.log 2>&1 <<'EOF' || die "download (see setup/download.log)"
import json, sys, time, os
from huggingface_hub import snapshot_download
P = json.load(open(sys.argv[1]))["model"]; d = sys.argv[2]
t0 = time.time()
snapshot_download(P["repo"], revision=P["commit"], local_dir=d, max_workers=16)
by = sum(os.path.getsize(os.path.join(x, f)) for x, _, fs in os.walk(d) for f in fs if ".cache" not in x)
json.dump({"seconds": round(time.time() - t0, 1), "bytes": by}, open(sys.argv[3], "w"))
print("DOWNLOAD-OK", round(time.time() - t0, 1), by)
EOF
say "$(tail -1 $S/download.log)"
(cd $W/base && ls model.safetensors-*-of-00011.safetensors | xargs -P 11 -n 1 sha256sum > $S/shards.sha256) || die "hash"
python3 - $PINS $S/shards.sha256 $W/base > $S/p1.json <<'EOF' || die "P1: a file differs from its pin (setup/p1.json)"
import hashlib, json, os, sys
P = json.load(open(sys.argv[1]))["model"]; base = sys.argv[3]
got = dict(reversed(l.split()) for l in open(sys.argv[2]) if l.strip())
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 22), b""): h.update(b)
    return h.hexdigest()
rows, bad = [], []
for s in P["shards"]:
    p = os.path.join(base, s["file"])
    ok = got.get(s["file"]) == s["sha256"] and os.path.getsize(p) == s["bytes"]
    rows.append({"file": s["file"], "sha256": got.get(s["file"]), "equals_pin": ok}); bad += [] if ok else [s["file"]]
whole = {}
for f, want in P["whole_files"].items():
    g = sha(os.path.join(base, f)) if os.path.exists(os.path.join(base, f)) else None
    whole[f] = {"sha256": g, "equals_pin": g == want}; bad += [] if g == want else [f]
other = {f: sha(os.path.join(base, f)) for f in sorted(os.listdir(base)) if os.path.isfile(os.path.join(base, f))
         and f not in P["whole_files"] and not f.startswith("model.safetensors-")}
print(json.dumps({"commit": P["commit"], "shards": rows, "whole_files": whole, "other_files": other, "passed": not bad, "failed": bad}, indent=1))
sys.exit(1 if bad else 0)
EOF
WE=$REPO/instruments/weight-edits
SH11=$W/base/model.safetensors-00011-of-00011.safetensors
HDR=$REPO/corpus/qwen-self-rewriting/runs/stage1/py/headers/model.safetensors-00011-of-00011.safetensors.header.json
python3 $WE/apply_family.py check-base --shard $SH11 --pins $REPO/corpus/weight-edits/F0-TENSORS.json --header $HDR > $S/p1-f0-tensors.json 2>&1 \
  || die "P1: shard 11's header or an F0 tensor differs from F0-TENSORS.json"
say "P1 passed (11 shards, the pinned files, shard 11's header and its 305 F0 tensors)"

python3 $REPO/instruments/qwen-self-rewriting/stage3/grade3.py --selftest > $S/g0-py.json 2>&1 || die "G0: grade3.py's self-test"
if command -v node > /dev/null; then
  node $REPO/instruments/qwen-self-rewriting/stage3/grade3.js --selftest > $S/g0-js.json 2>&1 || die "G0: grade3.js's self-test"
else echo '{"skipped": "no node on the pod; the desk runs it"}' > $S/g0-js.json; fi
say "G0 passed"
python3 $WE/answer_rule.py --selftest > $S/g0-answer-rule-py.json 2>&1 || die "G0: answer_rule.py's controls"
if command -v node > /dev/null; then
  node $WE/answer_rule.js --selftest > $S/g0-answer-rule-js.json 2>&1 || die "G0: answer_rule.js's controls"
fi
python3 $WE/family.py selftest --stage1 $REPO/corpus/qwen-self-rewriting/runs/stage1/py > $S/family-selftest.json 2>&1 || die "family.py selftest"
python3 $WE/selftest.py p2 --backend torch > $S/p2-controls.json 2>&1 || die "P2 controls: a planted tamper was not refused through torch (setup/p2-controls.json)"
say "F0 and P2 controls passed"

say "MV: math-verify 0.9.0 into $W/mvlib"
python3 - $PINS > $W/mv-req.txt <<'EOF'
import json, sys
M = json.load(open(sys.argv[1]))["math_verify"]
for req, w in zip(M["requirements"], M["wheels"]): print(req, "--hash=sha256:" + w["sha256"])
EOF
if python3 -m pip install --no-deps --require-hashes --only-binary=:all: --target $W/mvlib -r $W/mv-req.txt > $S/mv-install.log 2>&1; then
  say "MV: installed"
else
  say "MV: NOT AVAILABLE (setup/mv-install.log); the reading will be missing, nothing else changes"
fi
say "SETUP-OK"
