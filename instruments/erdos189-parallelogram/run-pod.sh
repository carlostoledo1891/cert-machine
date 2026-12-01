#!/usr/bin/env bash
# run-pod.sh — the Comparator rows of the erdos189-parallelogram lane (K1N; CTRL C1, C4, C5 through Comparator), under
# corpus/erdos189-parallelogram/PREREG.md. Adapted from instruments/ns-unforced/run-pod.sh (itself from
# tools/runpod-grh-lean.sh): the same run/need/lock/deadline/stop machinery and sandbox gates, the same judge pins.
# NOT RUN. Written 2026-12-01 ~02:50 UTC.
#
# THE POD (one CPU pod; created by the control room, never by an agent; price stated first):
#   shape    RunPod CPU, 16 vCPU / 64–128 GB RAM, at most US$1.04/h (the catalog price at creation goes in POD.txt);
#            container disk 60 GB; no volume
#   image    runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404 (the earlier Lean pods' image; GNU time installed below)
#   access   startSsh: true, ports ["22/tcp"], env PUBLIC_KEY = the account's registered key; the DIRECT ssh address
#   CEILING  US$5 for the lane. DEADLINE (unix time, given below) = the pod's creation + floor((5 - 0.5) / price) hours
#            (4 h at US$1.04/h, 5 h at US$0.88/h), and no later than the balance (read with get-balance just before the
#            creation) would fall below US$2 at the summed burn of every running pod
#   time     estimate: setup 0.4 h (Comparator, lean4export, nanoda, landrun built), I1+CACHE+CHB 0.3 h (formal-conjectures'
#            libraries from source over Mathlib's cache), CLAIM+B1P 0.1 h, four Comparator runs 0.2–0.5 h each:
#            about 1.5–2.5 h, US$1.5–2.6
#
# START (as root, after scp of this file to /root/run-pod.sh; AUDIT_SHA = the PUSHED cert-machine commit holding this
# file, PREREG.md and instruments/erdos189-parallelogram/comparator/*; setup fetches them and fails if one is missing):
#   AUDIT_SHA=<sha> DEADLINE=<unix> setsid nohup bash /root/run-pod.sh all > /root/e189.out 2>&1 < /dev/null &
#   one step or group:  bash /root/run-pod.sh K1N      (resumable)
#   watch:  tail /results/_phase.log ;  pgrep -af '[r]un-pod.sh'
#   stop new starts:  touch /root/e189.stop
#
# THE STEPS (each writes /results/<step>.{start,end,exit,timeout,out,err,mem,memmax}; a step that cannot start writes
# /results/<step>.not-run with the reason):
#   setup    apt; user tester; the official Lean v4.33.1 archive by GitHub's digest (/opt/toolchain); Comparator tag
#            v4.33.0 (3927ad38) with the lean4export its manifest pins (15f6055e), both REBUILT ON v4.33.1 (their
#            lean-toolchain rewritten: the one change, recorded in judges.txt); nanoda 0da9f98f; landrun 573aa723;
#            Landlock ABI; then LL1–LL3 (the sandbox probes, grh-lean P1)
#   DERISK   Comparator with nanoda on, on a three-file project at v4.33.1 (a tool check, not a row)
#   I1       formal-conjectures at 9097e2f9: HEAD, tree, 2,287 files, the registered pins, the lakefile guard
#   CHB      the three challenges (K1N's, C4's, C5's) installed from the audit commit; Mathlib's official cache;
#            formal-conjectures' 189 module and the three challenges compiled BEFORE the claimant's file is on the
#            machine; then made root-owned and hashed (challenge.sha256), re-checked before every judge run
#   CLAIM    the claimant's file fetched at the PR's merge commit 90c71bb7 alone (depth 1, no blob but the file),
#            its blob and sha256 checked, copied byte for byte as CertMachineClaim/Parallelogram.lean; the C1 copy made
#            by ONE asserted replacement (the spec's R1); the two solution files installed
#   B1P      lake build of the claimant's module, the solution, the C1 copy and its solution; sorry census
#   CFG      the four Comparator configurations installed root-owned from the audit commit
#   K1N C1 C4 C5   the Comparator runs (comparator-k1n.json, -c1, -c4, -c5)
#   seal     sha256 list of /results; run at the end of `all`
#
# RESULTS pulled into corpus/erdos189-parallelogram/runs/pod-<day>/: every <step>.* file; judges.txt, audit-files.sha256,
# I1-files.txt, challenge.sha256, claim.txt, controls.diff, B1P-sorry.txt, cfg-*.json, <judge>-gate.txt, LL2-probe.txt,
# RESULTS.sha256. _phase.log is written by log() and by nothing else. Never write into /results by hand.
set -uo pipefail
unset RUNPOD_API_KEY RUNPOD_SECRET_KEY 2>/dev/null || true
export R=/results D=/data U=tester H=/home/tester CM=/opt/cm T=/opt/judges TC=/opt/toolchain
export W=/home/tester/fc
export FC_URL=https://github.com/google-deepmind/formal-conjectures.git
export FC_COMMIT=9097e2f90e66d2f6244209cb1c07f7120d17ec53 FC_TREE=7ce95e75574f1378c528bf23e0282ab84383cc57 FC_NFILES=2287
export MATHLIB=0df444a360eaa60ab8c11dca51a86af692955474
export CLAIM_URL=https://github.com/lefttosolve2/open-math-agents.git
export CLAIM_COMMIT=90c71bb780e112fd3bc46363d899866479cfd646
export CLAIM_FILE=proofs/Erdos189.erdos_189.variants.parallelogram.lean
export CLAIM_BLOB=62adf113d967e6884df661af2c582fc43e9db6f0
export CLAIM_SHA=b0046828bb0ab8f05a35fb9e3e52f9caa18fc4a73f8c48ceefa32e2f5abfc232
export LEAN_URL=https://github.com/leanprover/lean4/releases/download/v4.33.1/lean-4.33.1-linux.tar.zst
export LEAN_SHA=890afd185370f85666025b883914ab4f4b339136f8c96167b69cfb62aecaf235
export CMP_SHA=3927ad383f208ae977c340a91c48ac9b497d2097 L4E_SHA=15f6055e299ad5b89345e533cc2192f4cc00f659
export NANODA_SHA=0da9f98feadd3a0a2ef4b3dbcf52a298a6fef929 LANDRUN_SHA=573aa723afb16bb1da2dbe24fc00df46cd0ad13b
export CMP=$T/comparator/.lake/build/bin/comparator L4E=$T/comparator/.lake/packages/lean4export/.lake/build/bin/lean4export
export NANODA=$T/nanoda_lib/target/release/nanoda_bin LANDRUN=$T/landrun/landrun
export CHALLENGES="CertMachine.E189Challenge CertMachine.E189ChallengeC4 CertMachine.E189ChallengeC5"
export INSTR="corpus/erdos189-parallelogram/PREREG.md instruments/erdos189-parallelogram/run-pod.sh
  instruments/erdos189-parallelogram/comparator/E189Challenge.lean instruments/erdos189-parallelogram/comparator/E189ChallengeC4.lean
  instruments/erdos189-parallelogram/comparator/E189ChallengeC5.lean instruments/erdos189-parallelogram/comparator/E189Solution.lean
  instruments/erdos189-parallelogram/comparator/E189SolutionC1.lean instruments/erdos189-parallelogram/comparator/comparator-k1n.json
  instruments/erdos189-parallelogram/comparator/comparator-c1.json instruments/erdos189-parallelogram/comparator/comparator-c4.json
  instruments/erdos189-parallelogram/comparator/comparator-c5.json"
export NT=$(nproc)
export SELF=$(readlink -f "$0")
export STOP=/root/e189.stop
export SRC=$CM/src/instruments/erdos189-parallelogram/comparator
mkdir -p $R/attempts && chmod 755 $R

log() { { flock 9; echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" >> $R/_phase.log; } 9> $R/.phase.lock; echo "$*"; }
export -f log

# run NAME TIMEOUT WHO DIR CMD...  (unchanged from instruments/ns-unforced/run-pod.sh but for the stop file's name)
run() {
  local n=$1 to=$2 who=$3 dir=$4; shift 4
  local lk; exec {lk}> $R/.lock.$n
  flock -n $lk || { log "$n is running in another invocation; skipped here"; exec {lk}>&-; return 3; }
  local retry=0; case " ${RETRY:-} " in *" $n "*) retry=1 ;; esac
  if [ -f $R/$n.exit ] && [ $retry = 0 ]; then local e; e=$(cat $R/$n.exit); exec {lk}>&-; return $e; fi
  [ -f $R/$n.exit ] && log "$n: RETRY requested"
  if [ -e $R/$n.start ] || [ -e $R/$n.not-run ] || [ -e $R/$n.exit ]; then
    local k=1; while [ -e $R/attempts/$n.$k ]; do k=$((k+1)); done
    mkdir -p $R/attempts/$n.$k && mv $R/$n.* $R/attempts/$n.$k/ 2>/dev/null
    log "$n: the previous attempt is kept in attempts/$n.$k"
  fi
  if [ -e $STOP ]; then echo "not started: $STOP present" > $R/$n.not-run; log "$n not started (stop file)"; exec {lk}>&-; return 125; fi
  local now; now=$(date +%s)
  if [ -n "${DEADLINE:-}" ]; then
    local left=$((DEADLINE - now))
    if [ $left -lt 600 ]; then echo "not started: $left s left before the lane's deadline $DEADLINE" > $R/$n.not-run; log "$n not started (deadline)"; exec {lk}>&-; return 125; fi
    [ $left -lt $to ] && to=$left
  fi
  local out=${STDOUT_TO:-$R/$n.out}
  local oom0; oom0=$(awk '$1=="oom_kill"{print $2}' /sys/fs/cgroup/memory.events 2>/dev/null)
  ( exec {lk}>&-; m=0; while kill -0 $$ 2>/dev/null; do c=$(cat /sys/fs/cgroup/memory.current 2>/dev/null || echo 0); [ "$c" -gt "$m" ] && { m=$c; echo $m > $R/$n.memmax; }; sleep 15; done ) &
  local sp=$!
  echo $now > $R/$n.start; echo "$to" > $R/$n.timeout; log "$n running (timeout $to s)"
  if [ "$who" = root ]; then
    ( cd "$dir" && ulimit -s unlimited 2>/dev/null; exec /usr/bin/time -v timeout -k 60 "$to" "$@" ) > "$out" 2> $R/$n.err
  else
    runuser -u $who -- env -i HOME=/home/$who PATH="$TC/bin:/usr/local/bin:/usr/bin:/bin" TMPDIR=$D/tmp LANG=C.UTF-8 \
      COMPARATOR_LEAN4EXPORT=$L4E COMPARATOR_LANDRUN=$LANDRUN COMPARATOR_NANODA=$NANODA \
      bash -c 'cd "$1" && shift && ulimit -s unlimited 2>/dev/null; exec /usr/bin/time -v timeout -k 60 "$0" "$@"' "$to" "$dir" "$@" > "$out" 2> $R/$n.err
  fi
  local e=$?
  echo $e > $R/$n.exit; date +%s > $R/$n.end
  kill $sp 2>/dev/null; wait $sp 2>/dev/null
  local oom1; oom1=$(awk '$1=="oom_kill"{print $2}' /sys/fs/cgroup/memory.events 2>/dev/null)
  echo "oom_kill_before ${oom0:-none} oom_kill_after ${oom1:-none} memory_max $(cat /sys/fs/cgroup/memory.max 2>/dev/null) memory_events $(tr '\n' ' ' < /sys/fs/cgroup/memory.events 2>/dev/null)" > $R/$n.mem
  if [ $e = 124 ] && [ -n "${DEADLINE:-}" ] && [ "$(date +%s)" -ge $((DEADLINE - 5)) ]; then
    echo "stopped at the lane's deadline $DEADLINE after $(( $(cat $R/$n.end) - now )) s (the PREREG's ceiling)" > $R/$n.deadline
  fi
  log "$n exit $e after $(( $(cat $R/$n.end) - now )) s"
  exec {lk}>&-
  return $e
}

need() {
  local n=$1; shift
  [ -f $R/$n.exit ] && return 0
  for d in "$@"; do
    if [ "$(cat $R/$d.exit 2>/dev/null)" != 0 ]; then
      echo "not started: needs $d (exit $(cat $R/$d.exit 2>/dev/null || echo none))" > $R/$n.not-run
      log "$n not started: needs $d"; return 1
    fi
  done
}

# ---------------------------------------------------------------- setup (root)
step_setup() {
  set -uo pipefail
  : "${AUDIT_SHA:?AUDIT_SHA is the pushed cert-machine commit holding instruments/erdos189-parallelogram and the PREREG}"
  echo "audit commit $AUDIT_SHA"
  echo "host $(hostname); $NT vCPU; memory.max $(cat /sys/fs/cgroup/memory.max 2>/dev/null); disk $(df -h / | awk 'NR==2{print $4" free"}'); kernel $(uname -r)"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq && apt-get install -y -qq git python3 curl ca-certificates time tar zstd xz-utils build-essential procps \
    golang-go pkg-config libssl-dev iproute2 util-linux < /dev/null > /dev/null || { echo "FAILED apt"; return 1; }
  id $U > /dev/null 2>&1 || useradd -m -s /bin/bash $U
  mkdir -p $D $CM/cfg $CM/src && chmod 755 $D $CM && mkdir -p $D/tmp && chown $U:$U $D/tmp && chmod 700 $D/tmp
  curl -fsSL --retry 5 -o /opt/lean-4.33.1.tar.zst "$LEAN_URL" || { echo "FAILED download $LEAN_URL"; return 1; }
  got=$(sha256sum /opt/lean-4.33.1.tar.zst | cut -d' ' -f1); echo "toolchain archive $got (expected $LEAN_SHA)"
  [ "$got" = "$LEAN_SHA" ] || { echo "FAILED: the v4.33.1 archive is not the published one"; return 1; }
  rm -rf $TC && mkdir -p $TC && tar --zstd -xf /opt/lean-4.33.1.tar.zst -C $TC --strip-components=1 && chmod -R a+rX,go-w $TC
  $TC/bin/lean --version
  RAW=https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA
  for f in $INSTR; do
    mkdir -p $CM/src/$(dirname $f) && curl -fsSL --retry 5 "$RAW/$f" -o $CM/src/$f || { echo "FAILED fetch $f"; return 1; }
  done
  (cd $CM/src && find . -type f -exec sha256sum {} \; | sort -k2) | tee $R/audit-files.sha256
  echo "this script: $(sha256sum "$SELF")"
  cmp -s "$SELF" $CM/src/instruments/erdos189-parallelogram/run-pod.sh && echo "this script equals instruments/erdos189-parallelogram/run-pod.sh at $AUDIT_SHA" || echo "NOTE: this script differs from instruments/erdos189-parallelogram/run-pod.sh at $AUDIT_SHA"
  chmod -R a+rX,go-w $CM
  cat > /tmp/judges.sh <<'J'
set -uo pipefail
export GIT_TERMINAL_PROMPT=0 HOME=/root
curl -sSfL https://raw.githubusercontent.com/leanprover/elan/master/elan-init.sh | sh -s -- -y --default-toolchain none > /dev/null
export PATH=/root/.elan/bin:/root/.cargo/bin:/usr/lib/go/bin:$PATH
mkdir -p $T && cd $T
rec() { echo "JUDGE $1 $(git -C $2 rev-parse HEAD) $(git -C $2 describe --tags --always 2>/dev/null)"; }
clone() { for t in 1 2 3 4 5; do [ -d $2/.git ] && return 0; rm -rf $2; git clone -q $1 $2 && return 0; sleep $((t*20)); done; return 1; }
clone https://github.com/leanprover/comparator.git comparator && git -C comparator checkout -q $CMP_SHA && rec comparator comparator
echo "comparator lean-toolchain at the tag: $(cat comparator/lean-toolchain)"
# THE ONE CHANGE to a judge (as in ns-unforced): Comparator v4.33.0 and its lean4export are built on v4.33.1, the
# toolchain formal-conjectures pins, because lean4export reads .olean files that only a v4.33.1 Lean can load
echo 'leanprover/lean4:v4.33.1' > comparator/lean-toolchain
echo "comparator diff after the change:"; git -C comparator diff
(cd comparator && elan toolchain install leanprover/lean4:v4.33.1 && lake build lean4export comparator 2>&1 | tail -3)
rec lean4export comparator/.lake/packages/lean4export
curl -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal > /dev/null 2>&1; export PATH=/root/.cargo/bin:$PATH; rustc --version
clone https://github.com/ammkrn/nanoda_lib.git nanoda_lib && git -C nanoda_lib checkout -q $NANODA_SHA && rec nanoda nanoda_lib
(cd nanoda_lib && cargo build --release 2>&1 | tail -2)
clone https://github.com/Zouuup/landrun.git landrun && git -C landrun checkout -q $LANDRUN_SHA && rec landrun landrun
go version; (cd landrun && go build -o landrun ./cmd/landrun 2>&1 | tail -2)
sha256sum $CMP $L4E $NANODA $LANDRUN
J
  bash /tmp/judges.sh 2>&1 | tee $R/judges.txt | grep -E '^JUDGE|^[0-9a-f]{64} '
  chmod -R a+rX,go-w $T
  local ok=1
  grep -q "^JUDGE comparator $CMP_SHA" $R/judges.txt || { echo "FAILED: comparator not at $CMP_SHA"; ok=0; }
  grep -q "^JUDGE lean4export $L4E_SHA" $R/judges.txt || { echo "FAILED: lean4export not at $L4E_SHA"; ok=0; }
  grep -q "^JUDGE nanoda $NANODA_SHA" $R/judges.txt || { echo "FAILED: nanoda not at $NANODA_SHA"; ok=0; }
  grep -q "^JUDGE landrun $LANDRUN_SHA" $R/judges.txt || { echo "FAILED: landrun not at $LANDRUN_SHA"; ok=0; }
  for b in $CMP $L4E $NANODA $LANDRUN; do [ -x $b ] || { echo "FAILED: $b not built"; ok=0; }; done
  a=$( (cd $TC && find bin lib -type f -exec sha256sum {} \; | sort -k2) | sha256sum | cut -c1-64)
  b=$( (cd /root/.elan/toolchains/leanprover--lean4---v4.33.1 2>/dev/null && find bin lib -type f -exec sha256sum {} \; | sort -k2) | sha256sum | cut -c1-64)
  [ "$a" = "$b" ] && echo "elan's v4.33.1 equals the published archive ($a)" || echo "NOTE: elan's v4.33.1 differs from the published archive ($a vs $b)"
  python3 -I -c 'import ctypes; l = ctypes.CDLL(None, use_errno=True); v = l.syscall(444, None, ctypes.c_size_t(0), ctypes.c_uint32(1)); print("landlock ABI", v if v >= 0 else "unavailable (errno %d)" % ctypes.get_errno())'
  [ $ok = 1 ] || return 1
  echo "setup complete"
}
export -f step_setup

sandbox_steps() {  # grh-lean P1, unchanged
  need LL1 setup && run LL1 300 $U $H $LANDRUN --best-effort --ro / --rw /dev -ldd -add-exec -- /bin/true
  if [ ! -f $R/LL2.exit ] && need LL2 setup; then
    rm -f $D/tmp/landrun-probe
    run LL2 300 $U $H $LANDRUN --best-effort --ro / --rw /dev -ldd -add-exec -- /bin/sh -c 'echo probe > /data/tmp/landrun-probe'
    [ -e $D/tmp/landrun-probe ] && echo "probe file WRITTEN" > $R/LL2-probe.txt || echo "probe file absent" > $R/LL2-probe.txt
  fi
  need LL3 setup && run LL3 300 $U $H $LANDRUN --ro / --rw /dev -ldd -add-exec -- /bin/true
  return 0
}
gate_sandbox() {
  [ "$(cat $R/LL1.exit 2>/dev/null)" = 0 ] && [ -f $R/LL2.exit ] && [ "$(cat $R/LL2.exit)" != 0 ] && grep -qx 'probe file absent' $R/LL2-probe.txt 2>/dev/null
}
export -f gate_sandbox

# ---------------------------------------------------------------- DERISK (as tester; v4.33.1; a tool check, not a row)
derisk_steps() {
  cat > $CM/derisk.sh <<'X'
set -uo pipefail
cd $HOME && rm -rf derisk && mkdir derisk && cd derisk
printf 'name = "derisk"\n[[lean_lib]]\nname = "Ch"\n[[lean_lib]]\nname = "So"\n[[lean_lib]]\nname = "Bad"\n' > lakefile.toml
echo 'leanprover/lean4:v4.33.1' > lean-toolchain
echo 'theorem t : 2 + 2 = 4 := sorry' > Ch.lean
echo 'theorem t : 2 + 2 = 4 := by decide' > So.lean
printf 'axiom a : 2 + 2 = 4\ntheorem t : 2 + 2 = 4 := a\n' > Bad.lean
lake build Ch So Bad 2>&1 | tail -2
mk() { printf '{"challenge_module": "Ch", "solution_module": "%s", "theorem_names": ["t"], "permitted_axioms": ["propext", "Quot.sound", "Classical.choice"], "enable_nanoda": true}\n' "$1" > cfg-$1.json; }
mk So; mk Bad
for s in So Bad; do lake env /opt/judges/comparator/.lake/build/bin/comparator cfg-$s.json 2>&1 | tail -4; echo "DERISK comparator-$s exit ${PIPESTATUS[0]}"; done
X
  chmod 644 $CM/derisk.sh
  need DERISK setup && run DERISK 1800 $U $H bash $CM/derisk.sh
  return 0
}

# ---------------------------------------------------------------- I1 (root): formal-conjectures only
step_I1() {
  set -uo pipefail
  rm -rf $W && mkdir -p $W && git -C $W init -q && git -C $W remote add origin $FC_URL
  for t in 1 2 3 4 5; do git -C $W fetch -q --depth 1 origin $FC_COMMIT && break; sleep $((t*20)); done
  git -C $W checkout -q --detach FETCH_HEAD || { echo "FAILED checkout"; return 1; }
  local ok=1 head tree n
  head=$(git -C $W rev-parse HEAD); tree=$(git -C $W rev-parse 'HEAD^{tree}'); n=$(git -C $W ls-files | wc -l)
  [ "$head" = $FC_COMMIT ] && echo "HEAD $head MATCH" || { ok=0; echo "HEAD $head MISMATCH"; }
  [ "$tree" = $FC_TREE ] && echo "TREE $tree MATCH" || { ok=0; echo "TREE $tree MISMATCH"; }
  [ "$n" = $FC_NFILES ] && echo "FILES $n MATCH" || { ok=0; echo "FILES $n MISMATCH"; }
  git -C $W ls-files > $R/I1-files.txt
  pin() { local h; h=$(sha256sum "$W/$1" | cut -d' ' -f1); [ "$h" = "$2" ] && echo "PIN $1 $h MATCH" || { echo "PIN $1 $h MISMATCH (registered $2)"; return 1; }; }
  pin FormalConjectures/ErdosProblems/189.lean 25a7da743adf6f417849718b12ae44d130670a4132d03495a9d20bfbf3791247 || ok=0
  pin FormalConjecturesForMathlib/Geometry/2d.lean 16ed84f52b7486c493d268730d593fef7fc4a328a7b613b3eef3c34601804677 || ok=0
  pin lean-toolchain 3aac669c7a910ec2389f4e4f921b605adf6ebf2d1e0c9b9cd0be4d33f3f5db71 || ok=0
  pin lake-manifest.json c8ffc0d59f492007162fe54c68396e4b9f2f305fcf69210a7fbaf0b18fcd8cd9 || ok=0
  pin lakefile.toml 738c804c3de5a7e7146e87ae08e0274dd117d52f477e08cd3dd9f3260cdc579c || ok=0
  grep -q "\"rev\": \"$MATHLIB\"" $W/lake-manifest.json && echo "MATHLIB $MATHLIB in the manifest" || { ok=0; echo "MATHLIB pin missing"; }
  # formal-conjectures' lakefile has one [[lean_exe]] (extract_names), which no step here builds; the guard refuses a
  # cache service or a lakefile.lean
  if grep -nE '^\s*\[\[?cache|artifactEndpoint|revisionEndpoint|defaultService|platformIndependent' $W/lakefile.toml; then
    echo "LAKEFILE GUARD failed"; ok=0; else echo "LAKEFILE GUARD clean"; fi
  if git -C $W ls-files | grep -E '(^|/)lakefile\.lean$'; then echo "LAKEFILE.LEAN present"; ok=0; fi
  [ -e $W/CertMachineClaim ] && { echo "CertMachineClaim present before CHB"; ok=0; }
  chown -R $U:$U $W
  git config --global --add safe.directory $W
  [ $ok = 1 ]
}
export -f step_I1

# ---------------------------------------------------------------- CHB: the challenges compiled before the claim exists
step_chb_install() {  # root
  set -uo pipefail
  git -C $W show HEAD:lakefile.toml > $W/lakefile.toml || return 1   # pristine, so a re-run appends once
  mkdir -p $W/CertMachine
  for f in E189Challenge E189ChallengeC4 E189ChallengeC5; do cp $SRC/$f.lean $W/CertMachine/$f.lean || return 1; done
  printf '\n# written by cert-machine (instruments/erdos189-parallelogram/run-pod.sh, step CHB): not part of formal-conjectures\n[[lean_lib]]\nname = "CertMachine"\nglobs = ["CertMachine.+"]\n\n[[lean_lib]]\nname = "CertMachineClaim"\nglobs = ["CertMachineClaim.+"]\n\n[[lean_lib]]\nname = "CertMachineCtl"\nglobs = ["CertMachineCtl.+"]\n\n[[lean_lib]]\nname = "CertMachineSol"\nglobs = ["CertMachineSol.+"]\n' >> $W/lakefile.toml
  cp $W/lakefile.toml $R/lakefile.with-certmachine.toml
  chown -R root:root $W/CertMachine && chmod 755 $W/CertMachine && chmod 644 $W/CertMachine/*.lean
  (cd $W && sha256sum CertMachine/*.lean) | tee $R/challenge-sources.sha256
  [ ! -e $W/CertMachineClaim ] && echo "no claimant file on the machine" || { echo "CertMachineClaim present before CHB"; return 1; }
}
export -f step_chb_install
step_chb_seal() {  # root
  set -uo pipefail
  local L=$W/.lake/build/lib/lean
  [ ! -e $W/CertMachineClaim ] || { echo "CertMachineClaim present at CHB-seal"; return 1; }
  chown -R root:root $L/CertMachine && chmod -R go-w,a+rX $L/CertMachine
  for f in $L/FormalConjectures/ErdosProblems/189.*; do [ -e "$f" ] && chown root:root "$f" && chmod a+r,go-w "$f"; done
  (cd $L && { ls FormalConjectures/ErdosProblems/189.olean FormalConjectures/ErdosProblems/189.ilean 2>/dev/null; find CertMachine -type f \( -name '*.olean' -o -name '*.ilean' \); } | sort | xargs sha256sum) > $R/challenge.sha256
  cat $R/challenge.sha256
  for m in FormalConjectures/ErdosProblems/189 CertMachine/E189Challenge CertMachine/E189ChallengeC4 CertMachine/E189ChallengeC5; do
    grep -q " $m\.olean\$" $R/challenge.sha256 || { echo "missing $m.olean"; return 1; }; done
}
export -f step_chb_seal
chb_steps() {
  need CHB-install I1 && run CHB-install 600 root / bash -c step_chb_install
  need CACHE CHB-install && run CACHE 3600 $U $W bash -c 'for t in 1 2 3 4; do lake exe cache get && exit 0; sleep 60; done; exit 1'
  need CHB CACHE && run CHB 7200 $U $W lake build 'FormalConjectures.ErdosProblems.«189»' $CHALLENGES
  need CHB-seal CHB && run CHB-seal 600 root / bash -c step_chb_seal
  return 0
}
gate_challenge() {  # before every judge run
  local L=$W/.lake/build/lib/lean now
  now=$(cd $L && { ls FormalConjectures/ErdosProblems/189.olean FormalConjectures/ErdosProblems/189.ilean 2>/dev/null; find CertMachine -type f \( -name '*.olean' -o -name '*.ilean' \); } | sort | xargs sha256sum)
  [ -s $R/challenge.sha256 ] && [ "$now" = "$(cat $R/challenge.sha256)" ] || { echo "the compiled challenges differ from challenge.sha256"; return 1; }
  [ "$(cd $W && sha256sum CertMachine/*.lean)" = "$(cat $R/challenge-sources.sha256)" ] || { echo "a challenge source changed"; return 1; }
  git -C $W diff --quiet HEAD -- FormalConjectures FormalConjecturesForMathlib FormalConjecturesUtil || { echo "a formal-conjectures file changed"; return 1; }
  [ ! -e $W/.lake/build/bin ] || { ls -laR $W/.lake/build/bin; echo ".lake/build/bin present"; return 1; }
  echo "challenges unchanged since CHB-seal; formal-conjectures unchanged; no .lake/build/bin"
}
export -f gate_challenge

# ---------------------------------------------------------------- CLAIM (root): the claimant's file at the merge commit
step_claim() {
  set -uo pipefail
  local C=$D/claim ok=1
  rm -rf $C && git init -q $C && git -C $C remote add origin $CLAIM_URL
  for t in 1 2 3 4 5; do git -C $C fetch -q --depth 1 --filter=blob:none origin $CLAIM_COMMIT && break; sleep $((t*20)); done
  git -C $C sparse-checkout set --no-cone "/$CLAIM_FILE" && git -C $C checkout -q --detach FETCH_HEAD || { echo "FAILED checkout"; return 1; }
  local head blob sha
  head=$(git -C $C rev-parse HEAD); blob=$(git -C $C rev-parse "HEAD:$CLAIM_FILE"); sha=$(sha256sum "$C/$CLAIM_FILE" | cut -d' ' -f1)
  { echo "HEAD $head"; echo "BLOB $blob"; echo "SHA256 $sha"; } | tee $R/claim.txt
  [ "$head" = $CLAIM_COMMIT ] || { echo "HEAD MISMATCH"; ok=0; }
  [ "$blob" = $CLAIM_BLOB ] || { echo "BLOB MISMATCH"; ok=0; }
  [ "$sha" = $CLAIM_SHA ] || { echo "SHA256 MISMATCH"; ok=0; }
  [ $ok = 1 ] || return 1
  mkdir -p $W/CertMachineClaim $W/CertMachineCtl $W/CertMachineSol
  cp "$C/$CLAIM_FILE" $W/CertMachineClaim/Parallelogram.lean
  [ "$(sha256sum $W/CertMachineClaim/Parallelogram.lean | cut -d' ' -f1)" = $CLAIM_SHA ] || { echo "the copy is not the pinned bytes"; return 1; }
  # C1: ONE replacement, asserted to occur exactly once (the spec's planted defect R1, the same text)
  python3 -I - $W $R <<'PY' || return 1
import difflib, hashlib, sys
W, R = sys.argv[1], sys.argv[2]
src = open(W + '/CertMachineClaim/Parallelogram.lean', encoding='utf-8').read()
old = "theorem OMA.disproof : ¬ (type_of% @Erdos189.erdos_189.variants.parallelogram) :=\n  fun h => h E189.positive"
new = ("axiom CertMachine.plantedAxiomC1 : Erdos189.Erdos189For\n    (fun a b c d ↦ line[ℝ,a,b] ∥ line[ℝ,c,d] ∧ line[ℝ,a,d] ∥ line[ℝ,b,c])\n"
       "    (fun a b c _ ↦ dist a b * dist b c * (∡ a b c).sin)\n\n"
       "theorem OMA.disproof : ¬ (type_of% @Erdos189.erdos_189.variants.parallelogram) :=\n  fun h => h CertMachine.plantedAxiomC1")
assert src.count(old) == 1, 'C1: the text to replace occurs %d times' % src.count(old)
text = src.replace(old, new) + '\n-- cert-machine control C1 (corpus/erdos189-parallelogram/PREREG.md, row CTRL): OMA.disproof rests on an added axiom. Not the claimant\'s file.\n'
open(W + '/CertMachineCtl/ClaimC1.lean', 'w', encoding='utf-8').write(text)
open(R + '/controls.diff', 'w').write(''.join(difflib.unified_diff(src.splitlines(True), text.splitlines(True), 'claim', 'CertMachineCtl/ClaimC1.lean', n=1)))
print('C1', hashlib.sha256(text.encode('utf-8')).hexdigest())
PY
  cp $SRC/E189Solution.lean $SRC/E189SolutionC1.lean $W/CertMachineSol/ || return 1
  chown -R root:root $W/CertMachineClaim $W/CertMachineCtl $W/CertMachineSol
  chmod 755 $W/CertMachineClaim $W/CertMachineCtl $W/CertMachineSol && chmod 644 $W/CertMachineClaim/*.lean $W/CertMachineCtl/*.lean $W/CertMachineSol/*.lean
  (cd $W && sha256sum CertMachineClaim/*.lean CertMachineCtl/*.lean CertMachineSol/*.lean) | tee -a $R/claim.txt
}
export -f step_claim

b1p_steps() {
  need CLAIM CHB-seal && run CLAIM 900 root / bash -c step_claim
  need B1P CLAIM && run B1P 7200 $U $W lake build CertMachineClaim.Parallelogram CertMachineSol.E189Solution CertMachineCtl.ClaimC1 CertMachineSol.E189SolutionC1
  [ -f $R/B1P.out ] && { grep -n "declaration uses 'sorry'" $R/B1P.out $R/B1P.err > $R/B1P-sorry.txt 2>/dev/null; echo "sorry warnings: $(wc -l < $R/B1P-sorry.txt)" >> $R/B1P-sorry.txt; }
  return 0
}

# ---------------------------------------------------------------- Comparator
step_cfg_install() {  # root
  set -uo pipefail
  for c in k1n c1 c4 c5; do cp $SRC/comparator-$c.json $CM/cfg/$c.json || return 1; cp $SRC/comparator-$c.json $R/cfg-$c.json; done
  chown -R root:root $CM/cfg && chmod 644 $CM/cfg/*.json
  sha256sum $CM/cfg/*.json
  python3 -I -c 'import json,sys; [print(f, json.load(open(f))["enable_nanoda"]) for f in sys.argv[1:]]' $CM/cfg/*.json
}
export -f step_cfg_install
judge() {  # NAME CONFIG TIMEOUT
  local n=$1 c=$2 to=$3
  need $n CFG B1P LL1 || return 0
  if [ ! -f $R/$n.exit ]; then
    gate_sandbox || { echo "not started: the Landlock sandbox did not hold (LL1, LL2)" > $R/$n.not-run; log "$n not started: no sandbox"; return 0; }
    gate_challenge > $R/$n-gate.txt 2>&1 || { echo "not started: the challenge gate failed ($n-gate.txt)" > $R/$n.not-run; log "$n not started: challenge gate"; return 0; }
  fi
  run $n $to $U $W lake env $CMP $c
  return 0
}

# ---------------------------------------------------------------- seal
seal() {
  { flock 7
    (cd $R && find . -type f ! -name 'RESULTS.sha256*' ! -name '.*' -exec sha256sum {} \; | sort -k2) > $R/RESULTS.sha256.new && mv $R/RESULTS.sha256.new $R/RESULTS.sha256
  } 7> $R/.seal.lock
  log "seal: $(wc -l < $R/RESULTS.sha256) files listed"
}

group() {
  case $1 in
    setup)  run setup 5400 root / bash -c step_setup; sandbox_steps ;;
    DERISK) derisk_steps ;;
    I1)     need I1 setup && run I1 1800 root / bash -c step_I1 ;;
    CHB)    chb_steps ;;
    CLAIM|B1P) b1p_steps ;;
    CFG)    need CFG I1 && run CFG 600 root / bash -c step_cfg_install ;;
    K1N)    group CFG; judge K1N $CM/cfg/k1n.json 14400 ;;
    C1)     group CFG; judge C1S $CM/cfg/c1.json  14400 ;;
    C4)     group CFG; judge C4S $CM/cfg/c4.json  14400 ;;
    C5)     group CFG; judge C5S $CM/cfg/c5.json  14400 ;;
    seal)   seal ;;
    *)      echo "unknown step or group: $1"; return 2 ;;
  esac
  return 0
}
ALL="setup DERISK I1 CHB B1P CFG K1N C1 C4 C5"
[ $# -ge 1 ] || { sed -n '2,48p' "$SELF"; exit 2; }
[ -x /usr/bin/time ] || { apt-get update -qq >/dev/null 2>&1; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq time >/dev/null 2>&1; }
[ -x /usr/bin/time ] || { echo "no /usr/bin/time and it could not be installed"; exit 2; }
log "invoked: $* (pid $$; audit ${AUDIT_SHA:-unset}; deadline ${DEADLINE:-none}; script $(sha256sum "$SELF" | cut -c1-16))"
for g in "$@"; do
  if [ "$g" = all ]; then
    for a in $ALL; do
      if [ -e $STOP ] && [ -f $R/B1P.exit ] && [ "$(cat $R/B1P.exit)" != 0 ]; then break; fi
      group $a
    done
    seal
  else group "$g"; fi
done
log "invocation done: $*"
