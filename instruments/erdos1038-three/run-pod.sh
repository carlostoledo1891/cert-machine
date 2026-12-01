#!/usr/bin/env bash
# run-pod.sh — the kernel rows of the erdos1038-three-proofs lane: Shouqiao Wang's Lean proof of Erdős #1038
# (ShouqiaoW/erdos at b43def81, folder 1038/lean, Lean v4.27.0, Mathlib a3a10db0), under
# corpus/erdos1038-three-proofs/PREREG.md and AMENDMENTS.md.
# Adapted from instruments/ns-unforced/run-pod.sh (itself from tools/runpod-grh-lean.sh), with the v4.27 judge pins of
# .github/workflows/apn-kernel.yml (Comparator v4.28.0 + its one-line "--" patch, lean4export 048394e1, landrun 811cfff5,
# nanoda 3a240721 with the 1 GiB stack). NOT RUN. Written 2026-12-01 ~02:30 UTC; sealed with PREREG.md and AMENDMENTS.md A1.
#
# THE POD (one CPU pod; created by the control room, never by an agent; price stated and the operator's go first):
#   shape    cpu3m 16 vCPU / 128 GB RAM; container disk 120 GB; no volume (a smaller RAM shape only by amendment)
#   image    runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404 (the earlier Lean pods' image; GNU time is installed below)
#   access   startSsh: true, ports ["22/tcp"], env PUBLIC_KEY = the account's registered key; DIRECT ssh address only
#   RAM      estimate, not measured: grh-lean (300k lines, v4.35) peaked at 10.6 GB (build), 12.9 GB (export),
#            15.9 GB (Comparator), 11.1 GB (leanchecker). This release is 229,534 lines in 3,193 modules, of which 2,892
#            are certificate chunks closed by `kernel_decide` (20,144 uses: proof-producing KERNEL reduction of exact
#            rational arithmetic). Kernel time, not RAM, is the unknown: expect 8–30 GB per step.
#   disk     Mathlib cache ~5–6 GB; the release's .lake/build unknown (estimate 5–20 GB); exports ~2–10 GB each
#   time     estimate: setup+DERISK 0.6 h, CHB 0.3 h, B1 0.5–4 h, AX/BRB/EXP/K2/CTL 1–3 h, Comparator K1N, K1W, C3S, C4S,
#            C1S, C2S 0.5–3 h each (K1N and K1W replay the whole closure; the controls stop early), KR 0.7–4 h beside them
#
# START (as root on the pod, after copying this file to /root/run-pod.sh by scp; AUDIT_SHA = the PUSHED cert-machine
# commit that holds this file, the two challenge files, corpus/erdos1038-three-proofs/PREREG.md and AMENDMENTS.md;
# DEADLINE = unix time from the PREREG's ceiling rule):
#   AUDIT_SHA=<sha> DEADLINE=<unix> setsid nohup bash /root/run-pod.sh all > /root/e1038.out 2>&1 < /dev/null &
#   one step or group:  bash /root/run-pod.sh K1W      (resumable; a second invocation may run beside `all`)
#   watch:  tail /results/_phase.log ;  pgrep -af '[r]un-pod.sh'
#   stop new starts:  touch /root/e1038.stop
#
# THE STEPS (each writes /results/<step>.{start,end,exit,timeout,out,err,mem,memmax}; a step that cannot start writes
# /results/<step>.not-run with the reason):
#   setup    apt; users tester/spec; the official Lean v4.27.0 archive by GitHub's digest (/opt/toolchain); Comparator
#            v4.28.0 (7a0cae3d) with its one-line "--" patch and the lean4export its manifest pins (048394e1), both
#            built on v4.27.0; nanoda 3a240721 with the 1 GiB stack patch; landrun 811cfff5; con-leche 5ea446d5;
#            Landlock ABI; LL1–LL3
#   DERISK   the judges on a three-file project at v4.27.0 (a tool check, not a row): does con-leche read a v4.27
#            export? does a lean_lib-level `warningAsError = false` let a `sorry` challenge build inside a package whose
#            leanOptions set `warningAsError = true` (as the release's lakefile does)?
#   I1       the clone at b43def81: HEAD, tree, 5,545 files and the list sha256; the 1038/ sub-list (3,202 files);
#            the 1038/lean subtree id; the registered pins; Mathlib a3a10db0 in the manifest; the lakefile guard
#   CHB      cert-machine's challenge (E1038Challenge.lean, fetched at AUDIT_SHA), its controls C3, C4 and the K1W
#            statement copy (Definitions.lean + Statement.lean of the release, byte-pinned, + one sorry theorem)
#            installed root-owned; Mathlib's official cache; all four compiled BEFORE any Erdos1038 module, then hashed
#   B1       `lake build` (default target Erdos1038) from source; sources reconciled with .olean files; sorry census
#   B1b      only if B1 is OOM-killed: the author's batched procedure (16 certificate modules a batch), then lake build
#   B1-diag  only if B1 fails otherwise: the failing modules rebuilt alone, once (resource stop vs elaboration error)
#   AX       #print axioms Erdos1038.mainTheorem (cert-machine's file) and the release's Erdos1038/FinalAxiomAudit.lean
#            run verbatim (it is outside the default target, so B1 does not run it)
#   BRB      cert-machine's bridge E1038Solution.lean (fetched at AUDIT_SHA) built against the release; its axioms
#   EXP K2   lean4export of the closure of the three bridge theorems; K2a nanoda; K2b con-leche --verified; K2c
#            con-leche --compare against the challenge's export; C3, C4 through --compare
#   CTL      C1 (an added axiom) and C2 (sorry) as copies of the bridge, built after BRB; their exports through
#            con-leche; Comparator on each (the planted theorem only)
#   K1N K1W C3 C4   the Comparator runs, nanoda on (cfgs below)
#   KR       lake env leanchecker --fresh Erdos1038.CompleteProof
#   seal     sha256 list of /results (and a 400-line tail of every file over 5 MB); run at the end of `all`
#
# Resuming, RETRY, locks, DEADLINE and the stop file work exactly as in tools/runpod-grh-lean.sh. _phase.log is written
# by log() and by nothing else; this script never reads it. Never write into /results by hand.
set -uo pipefail
unset RUNPOD_API_KEY RUNPOD_SECRET_KEY 2>/dev/null || true
export R=/results D=/data U=tester H=/home/tester CM=/opt/cm T=/opt/judges TC=/opt/toolchain
export W0=/home/tester/erdos
export W=$W0/1038/lean
export COMMIT=b43def81f902a087cc0f27cd8a270986a84aa0f5 TREE=b635f69734070468a4edb0442d1f8a9d67d40554 NFILES=5545
export LIST=fbf675ce52c37ca27d731abf5f6e91148de9755630719f8277ce10257376e5f4
export SUBLIST=d57ced7c680394515acdf3d66b16624582423b3528b1ea96308d3a79b2c54bc0 NSUB=3202
export LEANTREE=12c8543ec0d9b63bcaf0c3be3fa5dd0a21420e14
export MATHLIB=a3a10db0e9d66acbebf76c5e6a135066525ac900
export MAIN=Erdos1038.mainTheorem
export BR3="CertMachine.Erdos1038Challenge.inf_window CertMachine.Erdos1038Challenge.sup_eq CertMachine.Erdos1038Challenge.sup_equality_case"
export CHMODS="CertMachine.E1038Challenge CertMachine.E1038ChallengeC3 CertMachine.E1038ChallengeC4 CertMachine.E1038StatementCopy"
export LEAN_URL=https://github.com/leanprover/lean4/releases/download/v4.27.0/lean-4.27.0-linux.tar.zst
export LEAN_SHA=056e2dc8564fc064a801e69f3eb18c044b9b546bc8b0e5a2c00247f8a1cb8ce6
export CMP_SHA=7a0cae3df7a0200ff330c82420b8d88a51c9cac7 L4E_SHA=048394e1afeeb52b0fa27bcf3f1ade2ff0f0ab6d
export NANODA_SHA=3a2407216ee84a75f9e1aead6803d0578be06ae7 LANDRUN_SHA=811cfff51ceaf3d9843708aa6d22e9b84ccac8b4
export CL_SHA=5ea446d5c79d23ef1f954215d094db2162f1ab6f
export CMP=$T/comparator/.lake/build/bin/comparator L4E=$T/comparator/.lake/packages/lean4export/.lake/build/bin/lean4export
export NANODA=$T/nanoda_lib/target/release/nanoda_bin LANDRUN=$T/landrun/landrun CL=$T/con-leche/.lake/build/bin/con-leche
export NT=$(nproc)
export CLJ=${CLJ:-$(( NT / 2 ))}
export SELF=$(readlink -f "$0")
export STOP=/root/e1038.stop
mkdir -p $R/attempts && chmod 755 $R

log() { { flock 9; echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" >> $R/_phase.log; } 9> $R/.phase.lock; echo "$*"; }
export -f log

# run NAME TIMEOUT WHO DIR CMD...  (unchanged from instruments/ns-unforced/run-pod.sh)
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
      RUST_MIN_STACK=1073741824 COMPARATOR_LEAN4EXPORT=$L4E COMPARATOR_LANDRUN=$LANDRUN COMPARATOR_NANODA=$NANODA \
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
  : "${AUDIT_SHA:?AUDIT_SHA is the pushed cert-machine commit holding instruments/erdos1038-three and the PREREG}"
  echo "audit commit $AUDIT_SHA"
  echo "host $(hostname); $NT vCPU; memory.max $(cat /sys/fs/cgroup/memory.max 2>/dev/null); disk $(df -h / | awk 'NR==2{print $4" free"}'); kernel $(uname -r)"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq && apt-get install -y -qq git python3 curl ca-certificates time tar zstd xz-utils build-essential procps \
    golang-go pkg-config libssl-dev iproute2 util-linux < /dev/null > /dev/null || { echo "FAILED apt"; return 1; }
  for u in tester spec; do id $u > /dev/null 2>&1 || useradd -m -s /bin/bash $u; done
  mkdir -p $D $CM/cfg $CM/src && chmod 755 $D $CM && mkdir -p $D/tmp $D/k2 && chown tester:tester $D/tmp && chmod 700 $D/tmp
  chown root:root $D/k2 && chmod 755 $D/k2
  curl -fsSL --retry 5 -o /opt/lean-4.27.0.tar.zst "$LEAN_URL" || { echo "FAILED download $LEAN_URL"; return 1; }
  got=$(sha256sum /opt/lean-4.27.0.tar.zst | cut -d' ' -f1); echo "toolchain 4.27.0 archive $got (expected $LEAN_SHA)"
  [ "$got" = "$LEAN_SHA" ] || { echo "FAILED: the v4.27.0 archive is not the published one"; return 1; }
  rm -rf $TC && mkdir -p $TC && tar --zstd -xf /opt/lean-4.27.0.tar.zst -C $TC --strip-components=1 && chmod -R a+rX,go-w $TC
  $TC/bin/lean --version; ls $TC/bin
  [ -x $TC/bin/leanchecker ] && echo "leanchecker present" || echo "NOTE: no leanchecker in the v4.27.0 archive: KR will fail and be REFUSED on tooling"
  RAW=https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA
  for f in corpus/erdos1038-three-proofs/PREREG.md corpus/erdos1038-three-proofs/AMENDMENTS.md instruments/erdos1038-three/run-pod.sh \
      instruments/erdos1038-three/challenge/E1038Challenge.lean instruments/erdos1038-three/challenge/E1038Solution.lean; do
    mkdir -p $CM/src/$(dirname $f) && curl -fsSL --retry 5 "$RAW/$f" -o $CM/src/$f || { echo "FAILED fetch $f"; return 1; }
  done
  # the sealed texts at AUDIT_SHA: the PREREG must be the sealed one and AMENDMENTS must carry A1 (the operator's answers)
  grep -q '^# erdos1038-three-proofs — pre-registration (cert-machine, sealed before any run)' $CM/src/corpus/erdos1038-three-proofs/PREREG.md \
    || { echo "FAILED: PREREG.md at $AUDIT_SHA is not the sealed pre-registration"; return 1; }
  grep -q '^## A1 ' $CM/src/corpus/erdos1038-three-proofs/AMENDMENTS.md || { echo "FAILED: AMENDMENTS.md at $AUDIT_SHA has no A1"; return 1; }
  grep -E '^## A[0-9]+ ' $CM/src/corpus/erdos1038-three-proofs/AMENDMENTS.md | tee $R/amendments-at-audit.txt
  (cd $CM/src && find . -type f -exec sha256sum {} \; | sort -k2) | tee $R/audit-files.sha256
  echo "this script: $(sha256sum "$SELF")"
  cmp -s "$SELF" $CM/src/instruments/erdos1038-three/run-pod.sh && echo "this script equals instruments/erdos1038-three/run-pod.sh at $AUDIT_SHA" || echo "NOTE: this script differs from instruments/erdos1038-three/run-pod.sh at $AUDIT_SHA"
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
# THE CHANGES to Comparator, both as in .github/workflows/apn-kernel.yml (amendments 1 and 2 of that lane, 2026-10-20):
# (a) built on the release's toolchain v4.27.0, because lean4export reads the release's .olean files;
# (b) buildLandrunArgs passes "--" before the sandboxed command (the fix Comparator v4.34.0 carries); argument passing only
echo 'leanprover/lean4:v4.27.0' > comparator/lean-toolchain
grep -q "\"rev\": \"$L4E_SHA\"" comparator/lake-manifest.json && echo "comparator's manifest pins lean4export $L4E_SHA" || echo "NOTE: comparator's manifest does not pin $L4E_SHA"
sed -i 's/  args ++ #\[spawnArgs.cmd\] ++ spawnArgs.args/  args ++ #["--", spawnArgs.cmd] ++ spawnArgs.args/' comparator/Main.lean
echo "comparator Main.lean changed lines: $(git -C comparator diff --numstat Main.lean | awk '{print $1+$2}') (must be 2)"
echo "comparator diff after the changes:"; git -C comparator diff
(cd comparator && elan toolchain install leanprover/lean4:v4.27.0 && lake build lean4export comparator 2>&1 | tail -3)
rec lean4export comparator/.lake/packages/lean4export
curl -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal > /dev/null 2>&1; export PATH=/root/.cargo/bin:$PATH; rustc --version
clone https://github.com/ammkrn/nanoda_lib.git nanoda_lib && git -C nanoda_lib checkout -q $NANODA_SHA && rec nanoda nanoda_lib
# ONE change to nanoda (the openai/math lane's amendment 11, as in apn-kernel.yml): worker stack 1 GiB
sed -i 's/pub(crate) const STACK_SIZE: usize = 16_777_216;/pub(crate) const STACK_SIZE: usize = 1_073_741_824;/' nanoda_lib/src/lib.rs
echo "nanoda lib.rs changed lines: $(git -C nanoda_lib diff --numstat src/lib.rs | awk '{print $1+$2}') (must be 2)"
(cd nanoda_lib && cargo build --release 2>&1 | tail -2)
clone https://github.com/Zouuup/landrun.git landrun && git -C landrun checkout -q $LANDRUN_SHA && rec landrun landrun
go version; (cd landrun && go build -o landrun ./cmd/landrun 2>&1 | tail -2)
clone https://github.com/leanprover/con-leche.git con-leche && git -C con-leche checkout -q $CL_SHA && rec con-leche con-leche
echo "con-leche lean-toolchain $(cat con-leche/lean-toolchain)"
(cd con-leche && elan toolchain install "$(cat lean-toolchain)" && lake build 2>&1 | tail -3)
sha256sum $CMP $L4E $NANODA $LANDRUN $CL
J
  bash /tmp/judges.sh 2>&1 | tee $R/judges.txt | grep -E '^JUDGE|^[0-9a-f]{64} |changed lines'
  chmod -R a+rX,go-w $T
  local ok=1
  grep -q "^JUDGE comparator $CMP_SHA" $R/judges.txt || { echo "FAILED: comparator not at $CMP_SHA"; ok=0; }
  grep -q "^JUDGE lean4export $L4E_SHA" $R/judges.txt || { echo "FAILED: lean4export not at $L4E_SHA"; ok=0; }
  grep -q "^JUDGE nanoda $NANODA_SHA" $R/judges.txt || { echo "FAILED: nanoda not at $NANODA_SHA"; ok=0; }
  grep -q "^JUDGE landrun $LANDRUN_SHA" $R/judges.txt || { echo "FAILED: landrun not at $LANDRUN_SHA"; ok=0; }
  grep -q "^JUDGE con-leche $CL_SHA" $R/judges.txt || { echo "FAILED: con-leche not at $CL_SHA"; ok=0; }
  grep -q "^comparator Main.lean changed lines: 2 " $R/judges.txt || { echo "FAILED: the comparator patch is not the one-line change"; ok=0; }
  grep -q "^nanoda lib.rs changed lines: 2 " $R/judges.txt || { echo "FAILED: the nanoda patch is not the one-line change"; ok=0; }
  for b in $CMP $L4E $NANODA $LANDRUN $CL; do [ -x $b ] || { echo "FAILED: $b not built"; ok=0; }; done
  a=$( (cd $TC && find bin lib -type f -exec sha256sum {} \; | sort -k2) | sha256sum | cut -c1-64)
  b=$( (cd /root/.elan/toolchains/leanprover--lean4---v4.27.0 2>/dev/null && find bin lib -type f -exec sha256sum {} \; | sort -k2) | sha256sum | cut -c1-64)
  [ "$a" = "$b" ] && echo "elan's v4.27.0 equals the published archive ($a)" || echo "NOTE: elan's v4.27.0 differs from the published archive ($a vs $b)"
  python3 -I -c 'import ctypes; l = ctypes.CDLL(None, use_errno=True); v = l.syscall(444, None, ctypes.c_size_t(0), ctypes.c_uint32(1)); print("landlock ABI", v if v >= 0 else "unavailable (errno %d)" % ctypes.get_errno())'
  echo "listening UNIX sockets (pathname and abstract):"; ss -xl 2>/dev/null | sed -n '1,40p'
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

# ---------------------------------------------------------------- DERISK (as tester; v4.27.0)
derisk_steps() {
  cat > $CM/derisk.sh <<'X'
set -uo pipefail
cd $HOME && rm -rf derisk && mkdir derisk && cd derisk
# the package sets warningAsError = true, as the release's lakefile does; the challenge library overrides it
printf 'name = "derisk"\n[leanOptions]\nwarningAsError = true\n[[lean_lib]]\nname = "Ch"\nleanOptions = { warningAsError = false }\n[[lean_lib]]\nname = "So"\n[[lean_lib]]\nname = "Bad"\nleanOptions = { warningAsError = false }\n[[lean_lib]]\nname = "Strict"\n' > lakefile.toml
echo 'leanprover/lean4:v4.27.0' > lean-toolchain
echo 'theorem t : 2 + 2 = 4 := sorry' > Ch.lean
echo 'theorem t : 2 + 2 = 4 := by decide' > So.lean
printf 'axiom a : 2 + 2 = 4\ntheorem t : 2 + 2 = 4 := a\n' > Bad.lean
echo 'theorem s : 2 + 2 = 4 := sorry' > Strict.lean
lake build Ch So Bad 2>&1 | tail -3; echo "DERISK override-build exit ${PIPESTATUS[0]} (0 = a sorry module builds under the lib override)"
lake build Strict 2>&1 | tail -3; echo "DERISK strict-build exit ${PIPESTATUS[0]} (non-zero = warningAsError holds without the override)"
mk() { printf '{"challenge_module": "Ch", "solution_module": "%s", "theorem_names": ["t"], "permitted_axioms": ["propext", "Quot.sound", "Classical.choice"], "enable_nanoda": %s}\n' "$1" "$2" > cfg-$1.json; }
mk So true; mk Bad false
for s in So Bad; do lake env /opt/judges/comparator/.lake/build/bin/comparator cfg-$s.json 2>&1 | tail -4; echo "DERISK comparator-$s exit ${PIPESTATUS[0]}"; done
lake env $COMPARATOR_LEAN4EXPORT So -- t > e.ndjson; echo "DERISK export exit $? bytes $(wc -c < e.ndjson)"; head -c 220 e.ndjson; echo
lake env $COMPARATOR_LEAN4EXPORT Ch -- t > ch.ndjson; echo "DERISK export-ch exit $?"
python3 -I -c 'import sys; t = open("e.ndjson").read(); assert t.count("\"natVal\":\"4\"") >= 1; open("bad.ndjson", "w").write(t.replace("\"natVal\":\"4\"", "\"natVal\":\"5\"", 1))'; echo "DERISK flip exit $?"
for f in e bad; do
  printf '{"export_file_path": "%s", "use_stdin": false, "num_threads": 2, "permitted_axioms": ["propext", "Classical.choice", "Quot.sound"], "unpermitted_axiom_hard_error": false, "nat_extension": true, "string_extension": true, "print_success_message": true}\n' "$PWD/$f.ndjson" > n-$f.json
  $COMPARATOR_NANODA n-$f.json 2>&1 | tail -3; echo "DERISK nanoda-$f exit ${PIPESTATUS[0]}"
  /opt/judges/con-leche/.lake/build/bin/con-leche --verified $f.ndjson 2>&1 | tail -2; echo "DERISK conleche-$f exit ${PIPESTATUS[0]}"
done
/opt/judges/con-leche/.lake/build/bin/con-leche --verified --compare -- ch.ndjson e.ndjson 2>&1 | tail -3; echo "DERISK conleche-compare exit ${PIPESTATUS[0]}"
X
  chmod 644 $CM/derisk.sh
  need DERISK setup && run DERISK 1800 $U $H bash $CM/derisk.sh
  return 0
}
conleche_reads_v427() {  # DERISK: con-leche accepted the good v4.27.0 export and refused the flipped one
  grep -qx 'DERISK conleche-e exit 0' $R/DERISK.out 2>/dev/null && grep -q '^DERISK conleche-bad exit [1-9]' $R/DERISK.out 2>/dev/null
}
override_works() {  # DERISK: the lib-level override builds a sorry module; without it warningAsError holds
  grep -q '^DERISK override-build exit 0 ' $R/DERISK.out 2>/dev/null && grep -q '^DERISK strict-build exit [1-9]' $R/DERISK.out 2>/dev/null
}

# ---------------------------------------------------------------- I1 (root)
step_I1() {
  set -uo pipefail
  rm -rf $W0
  for t in 1 2 3 4 5; do git clone -q https://github.com/ShouqiaoW/erdos.git $W0 && break; rm -rf $W0; sleep $((t*20)); done
  git -C $W0 checkout -q --detach $COMMIT || { echo "FAILED checkout"; return 1; }
  local ok=1 head tree n list sub lt
  head=$(git -C $W0 rev-parse HEAD); tree=$(git -C $W0 rev-parse 'HEAD^{tree}'); n=$(git -C $W0 ls-files | wc -l)
  [ "$head" = $COMMIT ] && echo "HEAD $head MATCH" || { ok=0; echo "HEAD $head MISMATCH"; }
  [ "$tree" = $TREE ] && echo "TREE $tree MATCH" || { ok=0; echo "TREE $tree MISMATCH"; }
  [ "$n" = $NFILES ] && echo "FILES $n MATCH" || { ok=0; echo "FILES $n MISMATCH"; }
  lt=$(git -C $W0 rev-parse HEAD:1038/lean)
  [ "$lt" = $LEANTREE ] && echo "1038/lean TREE $lt MATCH (unchanged since dc207522, 2026-07-19)" || { ok=0; echo "1038/lean TREE $lt MISMATCH"; }
  [ -z "$(git -C $W0 status --porcelain)" ] && echo "WORKTREE clean" || { ok=0; echo "WORKTREE not clean"; }
  echo "origin main now: $(git -C $W0 rev-parse origin/main) (the run stays at the pin; S-9)"
  (cd $W0 && git ls-files -z | xargs -0 sha256sum | LC_ALL=C sort -k2) > $R/I1-files.sha256
  list=$(sha256sum < $R/I1-files.sha256 | cut -c1-64)
  [ "$list" = $LIST ] && echo "LIST $list MATCH $(wc -l < $R/I1-files.sha256) files" || { ok=0; echo "LIST $list MISMATCH"; }
  (cd $W0 && git ls-files -z 1038 | xargs -0 sha256sum | LC_ALL=C sort -k2) > $R/I1-1038.sha256
  sub=$(sha256sum < $R/I1-1038.sha256 | cut -c1-64)
  [ "$sub" = $SUBLIST ] && [ "$(wc -l < $R/I1-1038.sha256)" = $NSUB ] && echo "SUBLIST 1038/ $sub MATCH $NSUB files" || { ok=0; echo "SUBLIST $sub MISMATCH"; }
  pin() { local h; h=$(sha256sum "$W0/$1" | cut -d' ' -f1); [ "$h" = "$2" ] && echo "PIN $1 $h MATCH" || { echo "PIN $1 $h MISMATCH (registered $2)"; return 1; }; }
  pin README.md 5f2d69d642d55394c91db811d66cf18a2c4a1e4eba5aca65bfa9f49531a6d395 || ok=0
  pin 1038/paper.pdf 3a7e857b12e59f24af17f36a30030b0ad6368c2d59955ef58e643400917565ad || ok=0
  pin 1038/paper.tex 59f0c5ce3bd0f1059f5718fb9ef127aba1406ae793bac56452c2b7b2bb4cc945 || ok=0
  pin 1038/lean/lean-toolchain d55ca0039a5479db5b38919d005b2c427b89b3be4f0184a20f2f4eae931f5bdb || ok=0
  pin 1038/lean/lakefile.toml d26df145ed4c203d63c61a8352eb96b0f116bd141474e27a5b03fc4dc6942cf5 || ok=0
  pin 1038/lean/lake-manifest.json 84498d875e2b23bba4935877c42f8a503cd508be94a725cc50a07d0e74fb0cd8 || ok=0
  pin 1038/lean/Erdos1038.lean 4a23a59ee302b1b46d982000add48b8f37be1d569cc7e8f2b5f586bfe7c8df48 || ok=0
  pin 1038/lean/Erdos1038/Definitions.lean 8d305f79d9ff3ec631b470b048ab0f831ebf9fa916bec2abdc39f5d05c2d8e45 || ok=0
  pin 1038/lean/Erdos1038/Statement.lean ce028ab272be66d826c25418bb1aeb2e5bab2073c6a79c8e04f9d33aadd6e365 || ok=0
  pin 1038/lean/Erdos1038/CompleteProof.lean d088e4bc8993080c4deabc79ca66d00de1095ac57d31d577639e4aba88c982b2 || ok=0
  pin 1038/lean/Erdos1038/FinalAxiomAudit.lean d3b79fff24d2d2603f2b123aa577dcc7b8a9477d361bc355c53378e770e3795d || ok=0
  pin 1038/lean/Erdos1038/KernelDecision.lean d48f3257f4764b9366e4cc05388ddc5901f0bfcc06f0a7532da3da3fe22e4219 || ok=0
  pin 1038/lean/Erdos1038/HighKPlatformConstantIntegratedReduction.lean ea15637f30ac2d0c4eb3ad6c6b8ec0c096dc91522f827042a41da1485a14427f || ok=0
  grep -q "\"rev\": \"$MATHLIB\"" $W/lake-manifest.json && echo "MATHLIB $MATHLIB in the manifest" || { ok=0; echo "MATHLIB pin missing from the manifest"; }
  grep -qx 'leanprover/lean4:v4.27.0' $W/lean-toolchain && echo "TOOLCHAIN v4.27.0" || { ok=0; echo "TOOLCHAIN not v4.27.0"; }
  if grep -nE '^\s*\[\[?(cache|lean_exe)|artifactEndpoint|revisionEndpoint|defaultService|platformIndependent|moreLinkArgs|extraDep' $W/lakefile.toml; then
    echo "LAKEFILE GUARD failed"; ok=0; else echo "LAKEFILE GUARD clean"; fi
  if git -C $W0 ls-files | grep -E '(^|/)lakefile\.lean$'; then echo "LAKEFILE.LEAN present"; ok=0; fi
  chown -R $U:$U $W0
  git config --global --add safe.directory $W0
  [ $ok = 1 ]
}
export -f step_I1

# ---------------------------------------------------------------- CHB: challenge, controls, K1W copy; compiled first
step_chb_install() {  # root
  set -uo pipefail
  git -C $W0 show HEAD:1038/lean/lakefile.toml > $W/lakefile.toml || return 1   # pristine, so a re-run appends once
  cp $W/lakefile.toml $R/lakefile.release.toml
  mkdir -p $W/CertMachine $W/CertMachineSol $W/CertMachineCtl
  cp $CM/src/instruments/erdos1038-three/challenge/E1038Challenge.lean $W/CertMachine/E1038Challenge.lean
  cp $CM/src/instruments/erdos1038-three/challenge/E1038Solution.lean $W/CertMachineSol/E1038Solution.lean
  # Each control is ONE textual replacement in a pinned file, asserted to occur exactly once; the K1W copy is the
  # release's two statement files, byte-pinned, joined, with one sorry theorem appended.
  python3 -I - $W $R $CM/src <<'PY' || return 1
import hashlib, sys, difflib
W, R, S = sys.argv[1], sys.argv[2], sys.argv[3]
PIN = {'Erdos1038/Definitions.lean': '8d305f79d9ff3ec631b470b048ab0f831ebf9fa916bec2abdc39f5d05c2d8e45',
       'Erdos1038/Statement.lean': 'ce028ab272be66d826c25418bb1aeb2e5bab2073c6a79c8e04f9d33aadd6e365'}
def rel(name):
    b = open('%s/%s' % (W, name), 'rb').read()
    assert hashlib.sha256(b).hexdigest() == PIN[name], name + ' differs from its pin'
    return b.decode('utf-8')
def one(text, old, new, what):
    assert text.count(old) == 1, '%s: the text to replace occurs %d times' % (what, text.count(old))
    return text.replace(old, new)
ch = open(W + '/CertMachine/E1038Challenge.lean', encoding='utf-8').read()
so = open(W + '/CertMachineSol/E1038Solution.lean', encoding='utf-8').read()
HDR = '-- cert-machine control %s (corpus/erdos1038-three-proofs/PREREG.md, row CTRL): %s. Not part of the release.\n'
out = {}
# C3: the challenge's window moved up by one unit of 10^-15 (a different statement; Comparator must refuse the match)
out['CertMachine/E1038ChallengeC3.lean'] = (ch, one(ch,
    '(1834430475762661 / 10 ^ 15 : ℝ) < L ∧ L < (1834430475762662 / 10 ^ 15 : ℝ) ∧',
    '(1834430475762662 / 10 ^ 15 : ℝ) < L ∧ L < (1834430475762663 / 10 ^ 15 : ℝ) ∧', 'C3'),
    'a copy of E1038Challenge.lean with the window moved to (…662, …663)/10^15')
# C4: f ≠ 1 removed from the infimum's index type (the constant 1 would make the infimum 0)
out['CertMachine/E1038ChallengeC4.lean'] = (ch, one(ch,
    '(⨅ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧\n', '(⨅ f : {f : Polynomial ℝ // f.Monic ∧\n', 'C4'),
    'a copy of E1038Challenge.lean with f ≠ 1 removed from the infimum')
# C1: the bridge with inf_window proved by an added axiom
body = '  exact ⟨Erdos1038.L, hL₁, hL₂, hinf, fun f => hlt f.1 f.2⟩\n'
c1 = one(so, body, '  exact CertMachine.plantedAxiomC1.elim\n', 'C1')
c1 = one(c1, '\nnamespace CertMachine.Erdos1038Challenge\n', '\naxiom CertMachine.plantedAxiomC1 : False\n\nnamespace CertMachine.Erdos1038Challenge\n', 'C1 axiom')
out['CertMachineCtl/E1038C1.lean'] = (so, c1, 'a copy of E1038Solution.lean with inf_window proved by an added axiom')
# C2: the bridge with inf_window proved by sorry
out['CertMachineCtl/E1038C2.lean'] = (so, one(so, body, '  sorry\n', 'C2'), 'a copy of E1038Solution.lean with inf_window proved by sorry')
shas, diffs = [], []
for path, (old, new, what) in sorted(out.items()):
    text = new + '\n' + HDR % (path, what)   # Lean requires the imports first, so the provenance line goes last
    open('%s/%s' % (W, path), 'w', encoding='utf-8').write(text)
    shas.append('%s  %s' % (hashlib.sha256(text.encode('utf-8')).hexdigest(), path))
    diffs.extend(difflib.unified_diff(old.splitlines(True), text.splitlines(True), 'cert-machine', path, n=1))
# K1W: the release's Definitions.lean and Statement.lean (without its import line), then the theorem left open
de, st = rel('Erdos1038/Definitions.lean'), rel('Erdos1038/Statement.lean')
st = one(st, 'import Erdos1038.Definitions\n', '', 'K1W import')
k1w = (de + '\n' + st + '\nnamespace Erdos1038\n\ntheorem mainTheorem : MainTheorem := by\n  sorry\n\nend Erdos1038\n'
       + '\n-- cert-machine K1W challenge: the release\'s Definitions.lean + Statement.lean (pinned), mainTheorem left open.\n')
open(W + '/CertMachine/E1038StatementCopy.lean', 'w', encoding='utf-8').write(k1w)
shas.append('%s  %s' % (hashlib.sha256(k1w.encode('utf-8')).hexdigest(), 'CertMachine/E1038StatementCopy.lean'))
for p in ('CertMachine/E1038Challenge.lean', 'CertMachineSol/E1038Solution.lean'):
    shas.append('%s  %s' % (hashlib.sha256(open('%s/%s' % (W, p), 'rb').read()).hexdigest(), p))
open(R + '/controls.sha256', 'w').write('\n'.join(sorted(shas, key=lambda s: s.split('  ')[1])) + '\n')
open(R + '/controls.diff', 'w').write(''.join(diffs))
print('\n'.join(shas))
PY
  # the challenge/solution/control libraries override the release's warningAsError (DERISK checks that this works);
  # the release's own library keeps its options untouched
  printf '\n# written by cert-machine (instruments/erdos1038-three/run-pod.sh, step CHB): not part of the release\n[[lean_lib]]\nname = "CertMachine"\nglobs = ["CertMachine.+"]\nleanOptions = { warningAsError = false }\n\n[[lean_lib]]\nname = "CertMachineSol"\nglobs = ["CertMachineSol.+"]\nleanOptions = { warningAsError = false }\n\n[[lean_lib]]\nname = "CertMachineCtl"\nglobs = ["CertMachineCtl.+"]\nleanOptions = { warningAsError = false }\n' >> $W/lakefile.toml
  cp $W/lakefile.toml $R/lakefile.with-cm.toml
  chown -R root:root $W/CertMachine $W/CertMachineSol $W/CertMachineCtl
  chmod 755 $W/CertMachine $W/CertMachineSol $W/CertMachineCtl && chmod 644 $W/CertMachine/*.lean $W/CertMachineSol/*.lean $W/CertMachineCtl/*.lean
  local n; n=$(find $W/.lake/build -name '*.olean' 2>/dev/null | wc -l)
  echo "release .olean files before any build: $n"; [ "$n" = 0 ]
}
export -f step_chb_install
step_chb_seal() {  # root: the compiled challenges made root-owned, then hashed
  set -uo pipefail
  local L=$W/.lake/build/lib/lean
  local nb; nb=$(find $L/Erdos1038 -name '*.olean' 2>/dev/null | wc -l)
  echo "Erdos1038 .olean files after CHB (must be 0: the challenges import only Mathlib): $nb"
  [ "$nb" = 0 ] || return 1
  [ -d $L/CertMachine ] && chown -R root:root $L/CertMachine && chmod -R go-w,a+rX $L/CertMachine
  (cd $L && find CertMachine -type f \( -name '*.olean' -o -name '*.ilean' \) | sort | xargs sha256sum) > $R/challenge.sha256
  cat $R/challenge.sha256
  for m in E1038Challenge E1038ChallengeC3 E1038ChallengeC4 E1038StatementCopy; do grep -q " CertMachine/$m\.olean\$" $R/challenge.sha256 || { echo "missing $m.olean"; return 1; }; done
}
export -f step_chb_seal
chb_steps() {
  need CHB-install I1 && run CHB-install 600 root / bash -c step_chb_install
  if [ ! -f $R/CACHE.exit ] && [ -f $R/DERISK.exit ] && ! override_works; then
    echo "not started: DERISK did not show that the lib-level warningAsError override works (S-3b)" > $R/CACHE.not-run; log "CACHE not started: override"; return 0
  fi
  need CACHE CHB-install && run CACHE 3600 $U $W lake exe cache get
  need CHB CACHE && run CHB 14400 $U $W lake build $CHMODS
  need CHB-seal CHB && run CHB-seal 600 root / bash -c step_chb_seal
  return 0
}

gate_challenge() {  # before every judge run: the sealed hashes, the cert-machine sources, no .lake/build/bin
  local L=$W/.lake/build/lib/lean now
  now=$(cd $L && find CertMachine -type f \( -name '*.olean' -o -name '*.ilean' \) | sort | xargs sha256sum)
  [ -s $R/challenge.sha256 ] && [ "$now" = "$(cat $R/challenge.sha256)" ] || { echo "the compiled challenges differ from challenge.sha256"; return 1; }
  (cd $W && sha256sum CertMachine/*.lean CertMachineSol/*.lean CertMachineCtl/*.lean | sort -k2) > /tmp/cm-now.sha256
  [ "$(sort -k2 $R/controls.sha256)" = "$(cat /tmp/cm-now.sha256)" ] || { echo "a cert-machine source changed"; return 1; }
  git -C $W0 diff --quiet HEAD -- 1038/lean/Erdos1038 1038/lean/Erdos1038.lean || { echo "a release file changed"; return 1; }
  [ ! -e $W/.lake/build/bin ] || { ls -laR $W/.lake/build/bin; echo ".lake/build/bin present"; return 1; }
  echo "challenges unchanged since CHB-seal; release unchanged; no .lake/build/bin"
}
export -f gate_challenge

# ---------------------------------------------------------------- B1 (and B1-diag)
build_facts() {
  python3 -I - $W > $R/B1-reconcile.txt 2>&1 <<'PY'
import os, sys
W = sys.argv[1]; lib = os.path.join(W, '.lake', 'build', 'lib', 'lean')
mods, built = set(), set()
for d, ds, fs in os.walk(os.path.join(W, 'Erdos1038')):
    for f in fs:
        if f.endswith('.lean'): mods.add(os.path.relpath(os.path.join(d, f), W)[:-5])
mods.add('Erdos1038')
for d, ds, fs in os.walk(lib):
    for f in fs:
        if f.endswith('.olean'):
            rel = os.path.relpath(os.path.join(d, f), lib)[:-6]
            if rel.split(os.sep)[0] in ('Erdos1038',) or rel == 'Erdos1038': built.add(rel)
print('sources', len(mods), 'oleans', len(built), 'missing', len(mods - built), 'extra', len(built - mods))
# FinalAxiomAudit is outside the default target's import closure (3,192 of the 3,193 modules are reachable)
for m in sorted(mods - built)[:80]: print('MISSING', m)
for m in sorted(built - mods)[:80]: print('EXTRA', m)
PY
  local o=${1:-B1}   # the build step whose output is read (B1, or B1b after an OOM)
  grep -E "declaration uses .sorry." $R/$o.out | sed -E 's/^(warning: |error: )?\.?\/?([^:]+):.*/\2/' | sort | uniq -c > $R/$o-sorry.txt
  {
    echo "sorry_lines $(grep -cE "declaration uses .sorry." $R/$o.out)"
    echo "error_lines $(grep -cE '(^|: )error' $R/$o.out)"
    echo "built_release_modules $(grep -cE '\[[0-9]+/[0-9]+\] Built Erdos1038' $R/$o.out)"
    echo "fetch_lines $(grep -ciE 'fetch|download|unpack|ltar' $R/$o.out)"
    echo "build_bin $([ -e $W/.lake/build/bin ] && echo present || echo absent)"
    echo "build_size $(du -sh $W/.lake/build 2>/dev/null | cut -f1)"
  } > $R/$o-facts.txt
  cp $R/B1-reconcile.txt $R/$o-reconcile.txt 2>/dev/null
  cat $R/$o-reconcile.txt $R/$o-facts.txt $R/$o-sorry.txt
}
export -f build_facts
b1_oom() {  # B1 was killed for memory: exit 137, or the cgroup's oom_kill count rose during it
  [ "$(cat $R/B1.exit 2>/dev/null)" = 137 ] && return 0
  awk '{b=$2; a=$4; if (b != "none" && a != "none" && a+0 > b+0) exit 0; exit 1}' $R/B1.mem 2>/dev/null
}
b1_steps() {
  need B1 CHB-seal || return 0
  if [ ! -f $R/B1.exit ]; then
    find $W/.lake/build/lib/lean -name '*.olean' | sed "s|$W/.lake/build/lib/lean/||" | sort > $R/B1-pre-oleans.txt
    echo "release .olean files before B1: $(grep -c '^Erdos1038' $R/B1-pre-oleans.txt) (must be 0)" > $R/B1-pre.txt
  fi
  run B1 36000 $U $W lake build
  [ -f $R/B1.exit ] && [ ! -f $R/B1-facts.txt ] && build_facts B1 > /dev/null
  # B1b (registered fallback, S-7): only after an OOM, the author's own procedure from .github/workflows/erdos1038-lean.yml
  # (the 2,892 numbered certificate modules in batches of 16, then `lake build`), resuming from what B1 built.
  # B1 is then judged on B1b's exit and output; the `.setup.json` deletion of the author's workflow is NOT copied.
  if [ -f $R/B1.exit ] && b1_oom && [ ! -f $R/B1b.exit ]; then
    cat > $CM/b1b.sh <<'X'
set -euo pipefail
mapfile -t files < <(find Erdos1038 -regextype posix-extended -maxdepth 1 -type f -regex '.*/[^/]*[0-9]+\.lean' -print | sort -V)
echo "B1b: ${#files[@]} numbered modules, batches of 16"
for ((o = 0; o < ${#files[@]}; o += 16)); do
  t=(); for f in "${files[@]:o:16}"; do m=${f%.lean}; t+=("${m//\//.}"); done
  lake build "${t[@]}"
done
lake build
X
    chmod 644 $CM/b1b.sh
    run B1b 36000 $U $W bash $CM/b1b.sh
    [ -f $R/B1b.exit ] && build_facts B1b > /dev/null
    if [ "$(cat $R/B1b.exit 2>/dev/null)" = 0 ]; then
      cp $R/B1.exit $R/B1-own.exit && cp $R/B1b.exit $R/B1.exit
      log "B1 judged on B1b (exit 0 after an OOM in B1; B1's own exit kept in B1-own.exit)"
    else
      touch $STOP; log "B1b failed after B1's OOM: stop file written (S-4, S-7); seal next"
    fi
  fi
  if [ "$(cat $R/B1.exit 2>/dev/null)" != 0 ] && [ "$(cat $R/B1.exit 2>/dev/null)" != 124 ] && ! b1_oom && [ ! -f $R/B1-diag.exit ]; then
    local mods; mods=$(grep -oE '✖ \[[0-9]+/[0-9]+\] Building [A-Za-z0-9_.]+' $R/B1.out | awk '{print $4}' | sort -u | head -20 | tr '\n' ' ')
    echo "failed modules: $mods" > $R/B1-diag-modules.txt
    [ -n "$mods" ] && run B1-diag 14400 $U $W lake build $mods
    touch $STOP; log "B1 failed: stop file written (S-4); seal next"
  fi
  return 0
}

# ---------------------------------------------------------------- AX (release) and BRB (cert-machine's bridge)
ax_steps() {
  printf 'import Erdos1038.CompleteProof\n\n#print axioms Erdos1038.mainTheorem\n' > $CM/Axioms.lean; chmod 644 $CM/Axioms.lean
  need AX-own B1 && run AX-own 3600 $U $W lake env lean $CM/Axioms.lean
  # the release's own gate, verbatim: run from 1038/lean because it walks the relative directory Erdos1038
  need AX-release B1 && run AX-release 14400 $U $W lake env lean Erdos1038/FinalAxiomAudit.lean
  return 0
}
brb_steps() {
  need BRB B1 && run BRB 7200 $U $W lake build CertMachineSol.E1038Solution
  { echo 'import CertMachineSol.E1038Solution'; echo; for t in $BR3; do echo "#print axioms $t"; done; } > $CM/BrAxioms.lean; chmod 644 $CM/BrAxioms.lean
  need BRB-ax BRB && run BRB-ax 3600 $U $W lake env lean $CM/BrAxioms.lean
  return 0
}

# ---------------------------------------------------------------- EXP, K2 (+ C3, C4 through con-leche --compare)
export_facts() {  # root
  sha256sum $D/export.ndjson > $R/export.sha256; stat -c '%s bytes' $D/export.ndjson >> $R/export.sha256
  head -c 400 $D/export.ndjson > $R/export.head
  python3 -I - $D/export.ndjson "$BR3 $MAIN" > $R/export-facts.txt 2>&1 <<'PY'
import json, sys
roots = set(sys.argv[2].split())
names, decls, thms, axioms = {0: None}, 0, [], []
KINDS = ('{"thm"', '{"defn"', '{"axiom"', '{"inductive"', '{"opaque"', '{"quot"')
for line in open(sys.argv[1], encoding='utf-8'):
    if line.startswith('{"in"'):
        o = json.loads(line)
        if 'str' in o: names[o['in']] = (o['str']['pre'], o['str']['str'])
        elif 'num' in o: names[o['in']] = (o['num']['pre'], str(o['num']['i']))
    elif line.startswith(KINDS):
        decls += 1
        o = json.loads(line); k = next(iter(o)); body = o[k]
        if k == 'thm' and body.get('value') is not None: thms.append(body.get('name'))
        if k == 'axiom': axioms.append(body.get('name'))
def full(i):
    parts = []
    while i:
        p = names.get(i)
        if p is None: return '?%s' % i
        parts.append(p[1]); i = p[0]
    return '.'.join(reversed(parts))
found = sorted(roots & {full(t) for t in thms if isinstance(t, int)})
print('roots %d/%d found as theorems with a value: %s' % (len(found), len(roots), found))
print('declaration lines', decls)
print('axiom records', len(axioms), sorted(full(a) for a in axioms))
PY
  cat $R/export.sha256 $R/export-facts.txt
}
export -f export_facts
k_steps() {
  need EXP BRB || return 0
  [ -f $R/EXP.exit ] || gate_challenge > $R/EXP-gate.txt 2>&1
  STDOUT_TO=$D/export.ndjson run EXP 14400 $U $W lake env $L4E CertMachineSol.E1038Solution -- $BR3 $MAIN
  [ "$(cat $R/EXP.exit 2>/dev/null)" = 0 ] && chown root:root $D/export.ndjson && chmod 444 $D/export.ndjson
  need EXPF EXP && run EXPF 7200 root / bash -c export_facts
  printf '{"export_file_path": "%s", "use_stdin": false, "num_threads": %s, "stack_size_bytes": 1073741824,\n "permitted_axioms": ["propext", "Classical.choice", "Quot.sound"], "unpermitted_axiom_hard_error": false,\n "nat_extension": true, "string_extension": true, "print_success_message": true}\n' $D/export.ndjson $NT > $CM/cfg/nanoda.json
  cp $CM/cfg/nanoda.json $R/nanoda.json
  need K2a EXP && run K2a 28800 $U $D $NANODA $CM/cfg/nanoda.json
  need K2X-ch CHB-seal && STDOUT_TO=$D/k2/challenge.ndjson run K2X-ch 3600 $U $W lake env $L4E CertMachine.E1038Challenge -- $BR3
  need C3X CHB-seal && STDOUT_TO=$D/k2/challenge-c3.ndjson run C3X 3600 $U $W lake env $L4E CertMachine.E1038ChallengeC3 -- $BR3
  need C4X CHB-seal && STDOUT_TO=$D/k2/challenge-c4.ndjson run C4X 3600 $U $W lake env $L4E CertMachine.E1038ChallengeC4 -- $BR3
  if [ -f $R/K2b.exit ] || conleche_reads_v427; then
    need K2b EXP && run K2b 28800 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --progress=5% $D/export.ndjson
    need K2c EXP K2X-ch && run K2c 28800 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/challenge.ndjson $D/export.ndjson
    need C3K EXP C3X && run C3K 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/challenge-c3.ndjson $D/export.ndjson
    need C4K EXP C4X && run C4K 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/challenge-c4.ndjson $D/export.ndjson
  else
    for s in K2b K2c C3K C4K; do [ -e $R/$s.not-run ] || { echo "not run: format (DERISK: con-leche did not read a v4.27.0 export)" > $R/$s.not-run; log "$s not run: format"; }; done
  fi
  sha256sum $D/k2/*.ndjson > $R/k2-exports.sha256 2>/dev/null
  return 0
}

# ---------------------------------------------------------------- Comparator configurations (root-owned, written here)
step_cfg_install() {  # root
  set -uo pipefail
  python3 -I - $CM/cfg <<'PY' || return 1
import json, sys
d = sys.argv[1]
AX = ['propext', 'Quot.sound', 'Classical.choice']
BR3 = ['CertMachine.Erdos1038Challenge.inf_window', 'CertMachine.Erdos1038Challenge.sup_eq',
       'CertMachine.Erdos1038Challenge.sup_equality_case']
def w(name, ch, so, th):
    json.dump({'challenge_module': ch, 'solution_module': so, 'theorem_names': th, 'permitted_axioms': AX, 'enable_nanoda': True},
              open('%s/%s.json' % (d, name), 'w'), indent=2)
w('k1n', 'CertMachine.E1038Challenge', 'CertMachineSol.E1038Solution', BR3)
w('k1w', 'CertMachine.E1038StatementCopy', 'Erdos1038.CompleteProof', ['Erdos1038.mainTheorem'])
w('c1', 'CertMachine.E1038Challenge', 'CertMachineCtl.E1038C1', ['CertMachine.Erdos1038Challenge.inf_window'])
w('c2', 'CertMachine.E1038Challenge', 'CertMachineCtl.E1038C2', ['CertMachine.Erdos1038Challenge.inf_window'])
w('c3', 'CertMachine.E1038ChallengeC3', 'CertMachineSol.E1038Solution', BR3)
w('c4', 'CertMachine.E1038ChallengeC4', 'CertMachineSol.E1038Solution', BR3)
PY
  chmod 644 $CM/cfg/*.json
  for f in $CM/cfg/k1n.json $CM/cfg/k1w.json $CM/cfg/c[1-4].json; do cp $f $R/cfg-$(basename $f); done
  sha256sum $CM/cfg/*.json
}
export -f step_cfg_install
judge() {  # NAME CONFIG TIMEOUT DEPS... : the sandbox and challenge gates, then Comparator
  local n=$1 c=$2 to=$3; shift 3
  need $n CFG "$@" || return 0
  if [ ! -f $R/$n.exit ]; then
    gate_sandbox || { echo "not started: the Landlock sandbox did not hold (LL1, LL2)" > $R/$n.not-run; log "$n not started: no sandbox"; return 0; }
    gate_challenge > $R/$n-gate.txt 2>&1 || { echo "not started: the challenge gate failed ($n-gate.txt)" > $R/$n.not-run; log "$n not started: challenge gate"; return 0; }
    cat /proc/net/unix > $R/$n-unix-sockets.txt 2>/dev/null
  fi
  run $n $to $U $W lake env $CMP $c
  return 0
}

# ---------------------------------------------------------------- CTL: C1, C2 (after BRB)
ctl_steps() {
  need CTLB BRB && run CTLB 3600 $U $W lake build CertMachineCtl.E1038C1 CertMachineCtl.E1038C2
  local c lc th=CertMachine.Erdos1038Challenge.inf_window
  for c in C1 C2; do
    lc=$(echo $c | tr C c)
    need ${c}X CTLB && STDOUT_TO=$D/k2/$lc.ndjson run ${c}X 3600 $U $W lake env $L4E CertMachineCtl.E1038$c -- $th
    if conleche_reads_v427; then
      need ${c}K ${c}X && run ${c}K 3600 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ $D/k2/$lc.ndjson
    fi
    judge ${c}S $CM/cfg/$lc.json 21600 CTLB LL1
  done
  return 0
}

# ---------------------------------------------------------------- seal
seal() {
  { flock 7
    : > $R/LARGE.txt
    find $R -maxdepth 1 -type f -size +5M ! -name '*.tail' | sort | while read -r f; do
      tail -n 400 "$f" > "$f.tail"; echo "$(basename "$f") $(stat -c %s "$f") $(sha256sum "$f" | cut -c1-64)" >> $R/LARGE.txt
    done
    (cd $R && find . -type f ! -name 'RESULTS.sha256*' ! -name '.*' -exec sha256sum {} \; | sort -k2) > $R/RESULTS.sha256.new && mv $R/RESULTS.sha256.new $R/RESULTS.sha256
  } 7> $R/.seal.lock
  log "seal: $(wc -l < $R/RESULTS.sha256) files listed, $(wc -l < $R/LARGE.txt) large"
}

# ---------------------------------------------------------------- the groups and the order of `all`
group() {
  case $1 in
    setup)   run setup 5400 root / bash -c step_setup; sandbox_steps ;;
    DERISK)  derisk_steps ;;
    I1)      need I1 setup && run I1 1800 root / bash -c step_I1 ;;
    CHB)     chb_steps ;;
    B1)      b1_steps ;;
    AX)      ax_steps ;;
    BRB)     brb_steps ;;
    EXP|K2)  k_steps ;;
    CFG)     need CFG I1 && run CFG 600 root / bash -c step_cfg_install ;;
    CTL)     group CFG; ctl_steps ;;
    KR)      need KR B1 && { [ -f $R/KR.exit ] || gate_challenge > $R/KR-gate.txt 2>&1; run KR 36000 $U $W lake env leanchecker --fresh Erdos1038.CompleteProof; } ;;
    KR-bg)   if [ ! -f $R/KR.exit ] && [ "$(cat $R/B1.exit 2>/dev/null)" = 0 ]; then
               (setsid nohup bash $SELF KR > /root/e1038-kr.out 2>&1 < /dev/null &)   # run()'s lock keeps it single
               log "KR started beside the judge chain (a second invocation)"; fi ;;
    K1N)     group CFG; judge K1N $CM/cfg/k1n.json 36000 BRB LL1 ;;
    K1W)     group CFG; judge K1W $CM/cfg/k1w.json 36000 B1 LL1 ;;
    C3)      group CFG; judge C3S $CM/cfg/c3.json  21600 BRB LL1 ;;
    C4)      group CFG; judge C4S $CM/cfg/c4.json  21600 BRB LL1 ;;
    seal)    seal ;;
    *)       echo "unknown step or group: $1"; return 2 ;;
  esac
  return 0
}
# the PREREG's order under the ceiling; KR-bg starts KR in a second invocation once B1 has passed
ALL="setup DERISK I1 CHB B1 AX KR-bg BRB EXP CTL K1N C3 C4 K1W"
[ $# -ge 1 ] || { sed -n '2,46p' "$SELF"; exit 2; }
[ -x /usr/bin/time ] || { apt-get update -qq >/dev/null 2>&1; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq time >/dev/null 2>&1; }
[ -x /usr/bin/time ] || { echo "no /usr/bin/time and it could not be installed"; exit 2; }
log "invoked: $* (pid $$; audit ${AUDIT_SHA:-unset}; deadline ${DEADLINE:-none}; script $(sha256sum "$SELF" | cut -c1-16))"
for g in "$@"; do
  if [ "$g" = all ]; then
    for a in $ALL; do
      if [ -e $STOP ] && [ -f $R/B1.exit ] && [ "$(cat $R/B1.exit)" != 0 ]; then break; fi
      group $a
    done
    seal
  else group "$g"; fi
done
log "invocation done: $*"
