#!/usr/bin/env bash
# runpod-nielsen-pnp.sh — lanes B, K, A and R of corpus/nielsen-semita-pnp/preregistration.json on ONE RunPod CPU pod:
# the claimant's NielsenSemita_P_eq_NP.lean (fetched at its pinned commit, sha256 checked) built at the CHOSEN pins
# (Lean 4.34.1, Mathlib d13f23b7), then this audit's theorem Audit.hypotheses_iff_sat3_in_P through Comparator with
# both kernels (Lean's and nanoda), the axiom census, and two red controls.
#
# The tools are built exactly as tools/runpod-smooth-poincare.sh builds them, at the same pins. The pod runs a plain
# ubuntu:24.04 image whose start command downloads this script from this repository at a fixed commit (AUDIT_SHA); it
# holds NO credential. It serves its facts (no verdict) read-only on port 8000.
#
# usage (start command):  AUDIT_SHA=<commit> bash runpod-nielsen-pnp.sh
#        (a proof fix, preregistration "fixes"; run inside the pod):  AUDIT_SHA=<commit> bash /audit/run.sh attempt <n>
# env: AUDIT_SHA (this repository's commit), NANODA_BUILD (default issue44-stack1g)
set -uo pipefail
unset RUNPOD_API_KEY RUNPOD_SECRET_KEY 2>/dev/null || true
: "${AUDIT_SHA:?}"
MODE="${1:-full}"; ATTEMPT="${2:-1}"
NANODA_BUILD="${NANODA_BUILD:-issue44-stack1g}"
CLAIM_RAW=https://raw.githubusercontent.com/startigerjln/P-vs-NP-where-P-NP---Nielsen-with-work-from-Semita/feec95d52cd42f1dee20d79fd010d13c5e72eb05/NielsenSemita_P_eq_NP.lean
CLAIM_SHA256=005bfa878e5364ffea5496eb4e6983635414cfc2a343c2e4d1472f5c8b1f0aea
LEAN_TOOLCHAIN=leanprover/lean4:v4.34.1
MATHLIB_PIN=d13f23b723b8a846827a245b89c10fc7d3f11612
COMPARATOR_PIN=d03acab154d269c06e60e4de7e4cc85deebff94b
LEAN4EXPORT_PIN=076e8e57707e813375e8f9da8bf989799ace9680
LANDRUN_PIN=811cfff51ceaf3d9843708aa6d22e9b84ccac8b4
NANODA_PIN=3a2407216ee84a75f9e1aead6803d0578be06ae7
ISSUE44_SHA256=3939d228619a28d7437bad82c1d41fe1fd4597a7ea55b849840c0f7caa7d0ee5
GO_TGZ=go1.24.13.linux-amd64.tar.gz
GO_SHA256=1fc94b57134d51669c72173ad5d49fd62afb0f1db9bf3f798fd98ee423f8d730
RAW=https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA
R=/results
W=/work/pnp
AUD=corpus/nielsen-semita-pnp/audit
mkdir -p $R /audit/tools /audit/corpus/openai-math/nanoda $W/ComparatorChallenges /src /tools/bin
status() { flock /tmp/status.lock python3 - "$@" <<'EOF'
import json, sys, os, time
p = '/results/_status.json'
s = json.load(open(p)) if os.path.exists(p) else {}
s[sys.argv[1]] = sys.argv[2]; s['_updated'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(s, open(p + '.tmp', 'w'), indent=1); os.replace(p + '.tmp', p)
EOF
}
export PATH="$HOME/.elan/bin:/tools/bin:/usr/local/go/bin:$HOME/.cargo/bin:$PATH"
export GIT_TERMINAL_PROMPT=0

fetch_audit_files() {  # this audit's files at AUDIT_SHA, with their sha256 listed for the record
  local f
  for f in lakefile.lean lean-toolchain AuditHypothesesIff.lean AuditAxioms.lean \
           ComparatorChallenges/HypothesesIff.lean ComparatorChallenges/PlantedNP.lean \
           ComparatorChallenges/HypothesesIff.json ComparatorChallenges/PlantedNP.json ComparatorChallenges/NoAxioms.json; do
    curl -fsSL "$RAW/$AUD/$f" -o "$W/$f" || return 1
  done
  (cd $W && sha256sum lakefile.lean lean-toolchain AuditHypothesesIff.lean AuditAxioms.lean ComparatorChallenges/*) > "$R/_audit-files-attempt$ATTEMPT.sha256"
  echo "$AUDIT_SHA" > "$R/_audit-sha-attempt$ATTEMPT.txt"
}

run_one() {  # $1 config name: Comparator, then the facts
  local CH=$1 out=$R/$1
  mkdir -p "$out"; status "$CH" "running"
  cd $W || return
  {
    echo "kernel: $(uname -r)"; echo "landlock: $(cat /sys/kernel/security/lsm 2>/dev/null)"
    lean --version; echo "lean4export rev: $(cat /tools/lean4export.rev)"; echo "nanoda build: $(cat /tools/nanoda.build)"
    echo "config: $(cat ComparatorChallenges/$CH.json | tr -d '\n ')"
    echo "runner: runpod $(hostname | cut -c1-12) ($(nproc) vCPU, $(free -g | awk '/Mem:/{print $2}') GB RAM)"
  } > "$out/env.txt" 2>&1
  (
    ulimit -s unlimited || true
    export RUST_MIN_STACK=1073741824
    start=$(date +%s)
    /usr/bin/time -v lake env comparator "ComparatorChallenges/$CH.json" > "$out/comparator.log" 2> "$out/comparator.err"
    echo $? > "$out/exit.txt"; echo $(( $(date +%s) - start )) > "$out/seconds.txt"
  )
  python3 /audit/tools/openai-math-kernel-result.py "$out" "$CH" > "$out/result.json"
  status "$CH" "done (exit $(cat "$out/exit.txt" 2>/dev/null))"
}

attempt() {  # one attempt of this audit's proof: fetch, build, then lane K, lane A and the controls
  status _phase "attempt $ATTEMPT: fetching this audit's files at $AUDIT_SHA"
  fetch_audit_files || { status _phase "FAILED: could not fetch this audit's files (attempt $ATTEMPT)"; return 1; }
  if [ "$ATTEMPT" != 1 ]; then   # preregistration "fixes": only the proof script may differ from attempt 1
    if ! diff <(grep -v ' AuditHypothesesIff.lean$' "$R/_audit-files-attempt1.sha256") \
              <(grep -v ' AuditHypothesesIff.lean$' "$R/_audit-files-attempt$ATTEMPT.sha256") > "$R/_attempt$ATTEMPT-other-files.diff"; then
      status _phase "REFUSED: attempt $ATTEMPT changes a file other than the proof script"; return 1
    fi
    if [ "$ATTEMPT" -gt 5 ]; then status _phase "REFUSED: more than 5 attempts"; return 1; fi
  fi
  status _phase "attempt $ATTEMPT: building the solution"
  ( cd $W && start=$(date +%s) && lake build AuditHypothesesIff ComparatorChallenges \
      > "$R/_solution-attempt$ATTEMPT.log" 2>&1; echo $? > "$R/_solution-attempt$ATTEMPT.exit"
    echo $(( $(date +%s) - start )) > "$R/_solution-attempt$ATTEMPT.seconds" )
  if [ "$(cat "$R/_solution-attempt$ATTEMPT.exit")" != 0 ]; then
    status "_solution" "attempt $ATTEMPT failed (see _solution-attempt$ATTEMPT.log)"
    status _phase "waiting: attempt $ATTEMPT of the solution did not build"
    return 0
  fi
  status "_solution" "attempt $ATTEMPT built"
  for c in HypothesesIff PlantedNP NoAxioms; do status "$c" queued; done
  status _phase "lane K"
  run_one HypothesesIff
  status _phase "lane A, the axiom census"
  mkdir -p $R/_axioms
  ( cd $W && start=$(date +%s) && timeout 1800 lake env lean AuditAxioms.lean > $R/_axioms/axioms.log 2> $R/_axioms/axioms.err
    echo $? > $R/_axioms/exit.txt; echo $(( $(date +%s) - start )) > $R/_axioms/seconds.txt )
  status _axioms "done (exit $(cat $R/_axioms/exit.txt 2>/dev/null))"
  status _phase "the red controls"
  run_one PlantedNP
  run_one NoAxioms
  status _phase "complete"
  date -u +%Y-%m-%dT%H:%M:%SZ > $R/_done
}

if [ "$MODE" = attempt ]; then attempt; exit 0; fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq && apt-get install -y -qq git python3 curl ca-certificates time tar xz-utils zstd build-essential procps util-linux < /dev/null > /dev/null
(cd $R && nohup python3 -m http.server 8000 --bind 0.0.0.0 > /dev/null 2>&1 &)
status _audit "$AUDIT_SHA"; status _nanodaBuild "$NANODA_BUILD"; status _started "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
status _machine "$(nproc) vCPU, $(free -g | awk '/Mem:/{print $2}') GB RAM, $(df -h / | awk 'NR==2{print $4}') free; landlock: $(cat /sys/kernel/security/lsm 2>/dev/null || echo unreadable)"
status _phase "fetching the helpers at $AUDIT_SHA"
curl -fsSL "$RAW/tools/runpod-nielsen-pnp.sh" -o /audit/run.sh || { status _phase "FAILED: could not fetch the script"; sleep infinity; }
for f in tools/openai-math-kernel-result.py corpus/openai-math/nanoda/issue44.patch; do
  curl -fsSL "$RAW/$f" -o "/audit/$f" || { status _phase "FAILED: could not fetch $f"; sleep infinity; }
done

status _phase "lane B: the claimant's file at its pinned commit"
curl -fsSL "$CLAIM_RAW" -o $W/NielsenSemita_P_eq_NP.lean || { status _phase "FAILED: could not fetch the claimant's file"; sleep infinity; }
got=$(sha256sum $W/NielsenSemita_P_eq_NP.lean | cut -d' ' -f1); echo "$got" > $R/_claim.sha256
if [ "$got" != "$CLAIM_SHA256" ]; then status _phase "REFUSED: the claimant's file is not the pinned bytes ($got)"; sleep infinity; fi
status _claim "sha256 matches the pin"

status _phase "building the tools at their pins (nanoda: $NANODA_BUILD)"
curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain none > /dev/null
export LEAN_TOOLCHAIN COMPARATOR_PIN LEAN4EXPORT_PIN LANDRUN_PIN NANODA_PIN ISSUE44_SHA256 GO_TGZ GO_SHA256 NANODA_BUILD
cat > /tmp/tools.sh <<'BLOCK'
  cd /src && git clone -q https://github.com/leanprover/comparator.git && cd comparator && git checkout -q "$COMPARATOR_PIN"
  echo "$LEAN_TOOLCHAIN" > lean-toolchain
  sed -i 's/"rev": "[0-9a-f]\{40\}"/"rev": "'"$LEAN4EXPORT_PIN"'"/' lake-manifest.json
  lake build lean4export comparator > /results/_tools-comparator.log 2>&1
  cp .lake/build/bin/comparator /tools/bin/ && cp .lake/packages/lean4export/.lake/build/bin/lean4export /tools/bin/
  (cd .lake/packages/lean4export && git rev-parse HEAD) > /tools/lean4export.rev
  cd /src && curl -fsSL -o go.tgz "https://go.dev/dl/$GO_TGZ" && echo "$GO_SHA256  go.tgz" | sha256sum -c - && tar -C /usr/local -xzf go.tgz
  git clone -q https://github.com/Zouuup/landrun.git && cd landrun && git checkout -q "$LANDRUN_PIN" && go build -o /tools/bin/landrun ./cmd/landrun
  cd /src && curl -sSf https://sh.rustup.rs | sh -s -- -y -q --profile minimal > /dev/null
  git clone -q https://github.com/ammkrn/nanoda_lib.git && cd nanoda_lib && git checkout -q "$NANODA_PIN"
  case "$NANODA_BUILD" in stack1g|issue44-stack1g)
    sed -i 's/pub(crate) const STACK_SIZE: usize = 16_777_216;/pub(crate) const STACK_SIZE: usize = 1_073_741_824;/' src/lib.rs
    test "$(git diff --numstat src/lib.rs | awk '{print $1+$2}')" = "2" ;; esac
  case "$NANODA_BUILD" in issue44|issue44-stack1g)
    P=/audit/corpus/openai-math/nanoda/issue44.patch
    test "$(sha256sum "$P" | cut -d' ' -f1)" = "$ISSUE44_SHA256"
    git apply "$P" ;; esac
  test -z "$(git diff --name-only | grep -v -x -e src/lib.rs -e src/tc.rs)"
  git diff > /results/_nanoda.patch
  cargo build --release -q && cp target/release/nanoda_bin /tools/bin/
  echo "$NANODA_BUILD" > /tools/nanoda.build
BLOCK
bash -euo pipefail /tmp/tools.sh < /dev/null || { status _phase "FAILED: building the tools (see _tools-comparator.log)"; sleep infinity; }

status _phase "the audit project: this audit's files, lake update, the Mathlib cache"
fetch_audit_files || { status _phase "FAILED: could not fetch this audit's files"; sleep infinity; }
export MATHLIB_PIN
cat > /tmp/project.sh <<'BLOCK'
  cd /work/pnp && test "$(cat lean-toolchain)" = "$LEAN_TOOLCHAIN"
  ok=0
  for t in 1 2 3 4 5; do
    if lake update > /results/_lake-update.log 2>&1; then ok=1; break; fi
    echo "attempt $t failed; retrying in $((t * 30)) s" >> /results/_lake-update-retries.log; sleep $((t * 30))
  done
  test "$ok" = 1
  python3 -c "import json,sys; m={p['name']:p['rev'] for p in json.load(open('lake-manifest.json'))['packages']}; sys.exit(0 if m.get('mathlib')=='$MATHLIB_PIN' else 'mathlib is not at the pin: '+str(m.get('mathlib')))"
  cp lake-manifest.json /results/_lake-manifest.json
  ok=0
  for t in 1 2 3 4 5; do
    if lake exe cache get > /results/_cache.log 2>&1; then ok=1; break; fi
    sleep $((t * 30))
  done
  test "$ok" = 1
BLOCK
bash -euo pipefail /tmp/project.sh < /dev/null || { status _phase "FAILED: the audit project (see _lake-update.log, _cache.log)"; sleep infinity; }

status _phase "lane B: building the claimant's file"
( cd $W && start=$(date +%s) && lake build NielsenSemita_P_eq_NP > $R/_claim-build.log 2>&1; echo $? > $R/_claim-build.exit
  echo $(( $(date +%s) - start )) > $R/_claim-build.seconds )
if [ "$(cat $R/_claim-build.exit)" != 0 ]; then
  status _claimBuild "failed (exit $(cat $R/_claim-build.exit))"
  status _phase "complete: lane B failed, nothing else runs (REFUSED, data)"
  date -u +%Y-%m-%dT%H:%M:%SZ > $R/_done
  sleep infinity
fi
status _claimBuild "built"
attempt
sleep infinity
