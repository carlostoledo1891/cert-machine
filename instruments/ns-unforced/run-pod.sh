#!/usr/bin/env bash
# run-pod.sh — the kernel rows of the ns-unforced lane: tristanbuckmaster/navier-stokes at ad53419d (Alpöge–Buckmaster,
# unforced Navier–Stokes blow-up), under corpus/ns-unforced-check/PREREG.md and AMENDMENTS.md.
# Adapted from tools/runpod-grh-lean.sh (the grh-lean lane, run 2026-11-25/26). NOT RUN. Written 2026-11-29 ~03:15 UTC.
#
# THE POD (one CPU pod; created by the control room, never by an agent; price stated and the operator's go first):
#   shape    cpu3m 16 vCPU / 128 GB RAM (cgroup ~119 GiB); container disk 200 GB; no volume
#            (fallbacks only by amendment: cpu5m 16 vCPU / 128 GB, or cpu3m 32 vCPU / 256 GB)
#   image    runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404 (the earlier Lean pods' image; GNU time is installed below)
#   access   startSsh: true, ports ["22/tcp"], env PUBLIC_KEY = the account's registered key (~/.ssh/id_ed25519_runpod);
#            use the DIRECT ssh address from get-pod (root@<ip> -p <port>); the ssh.runpod.io proxy refuses non-PTY
#   RAM      estimate, not measured: the grh-lean pod (300k lines) peaked at 10.6 GB (lake build), 12.9 GB (export),
#            15.9 GB (Comparator), 11.1 GB (leanchecker); OpenAI's 616k-line NS package built on a 16 GB Mac in 140 min.
#            For ~616k lines here expect lake build 10–25 GB, export 15–30 GB, Comparator 20–40 GB per run, leanchecker
#            15–25 GB; 128 GB holds one Comparator run beside KR with margin. 64 GB would likely do the build alone.
#   disk     Mathlib cache ~6 GB, the release's .lake/build an estimated 20–50 GB, exports ~5–15 GB each (three or more)
#   time     estimate: setup+DERISK 0.6 h, CHB 0.3 h (2–3 h more if Mathlib's cache lacks tag v4.33.1), B1 1.5–4 h,
#            AX/EXP/K2/CTL 1–1.5 h, seven Comparator runs ~1 h each (KR beside them): about 10–16 h, US$9–14 at US$0.88/h
#
# START (as root on the pod, after copying this file to /root/run-pod.sh by scp; AUDIT_SHA = the PUSHED cert-machine
# commit that holds this file, corpus/ns-unforced-check/PREREG.md and AMENDMENTS.md (setup fetches all three and fails
# if one is missing); DEADLINE = unix time from the PREREG's ceiling rule):
#   AUDIT_SHA=<sha> DEADLINE=<unix> setsid nohup bash /root/run-pod.sh all > /root/ns-unforced.out 2>&1 < /dev/null &
#   one step or group:  bash /root/run-pod.sh K1C      (resumable; a second invocation may run beside `all`)
#   watch:  tail /results/_phase.log ;  pgrep -af '[r]un-pod.sh'
#   stop new starts:  touch /root/ns-unforced.stop
#   `all` starts KR (leanchecker --fresh Solution) by itself in a second invocation after AX, beside the judge chain.
#
# THE STEPS (each writes /results/<step>.{start,end,exit,timeout,out,err,mem,memmax}; a step that cannot start writes
# /results/<step>.not-run with the reason):
#   setup    apt; users tester/spec; the official Lean v4.33.1 and v4.36.0 archives by GitHub's digests (/opt/toolchain,
#            /opt/toolchain-436); Comparator tag v4.33.0 (3927ad38) with the lean4export its manifest pins (v4.33.0,
#            15f6055e), both REBUILT ON v4.33.1 (their lean-toolchain rewritten: the one change, recorded in judges.txt);
#            nanoda 0da9f98f; landrun 573aa723; con-leche 5ea446d5 (grh-lean's pins); Landlock ABI; LL1–LL3
#   DERISK   the judges on a three-file project at v4.33.1 (a tool check, not a row): can con-leche read a v4.33 export?
#   I1       the clone at ad53419d: HEAD, tree, 2,285 files, the list sha256, the registered pins, the lakefile guard
#   CHB      the controls' sources generated from pinned files (C1–C4, each ONE replacement, asserted); Mathlib's official
#            cache; the release's six self-contained statement modules and the two control challenges compiled BEFORE
#            any Breakdown module, then made root-owned and hashed
#   B1       `lake build` of every default target from source; sources reconciled with .olean files; sorry census
#   B1-diag  only if B1 fails: the failing modules rebuilt alone, once (resource stop vs elaboration error)
#   AX       #print axioms: cert-machine's six-line file and the release's scripts/PrintAxioms.lean verbatim
#   BR       cert-machine's bridge (instruments/ns-unforced/bridge/NsBridge.lean, NsBridgeTop.lean: Fefferman's (A)
#            written from his text with Mathlib's definitions, and its failure from BreakdownOnSpace, from a profile and
#            from CellSystemCondition) compiled against the built release; #print axioms of its three theorems
#   EXP K2   lean4export of the closure of the six from Solution; K2a nanoda; K2b con-leche --verified; K2c con-leche
#            --compare against the exports of Challenge and CellLayerChallenge; C3 and C4 through --compare
#   CTL      C1, C2 built after B1; their exports through con-leche; Comparator on each (the planted theorem only)
#   K1N-cl K1C C4 K1N-main C3 K1-cl K1-main K1N-cert K1-cert   the Comparator runs (see cfgs below)
#   KR       lake env leanchecker --fresh Solution
#   seal     sha256 list of /results (and a 400-line tail of every file over 5 MB); run at the end of `all`
#
# RESULTS that the Mac-side recorder reads (pulled into corpus/ns-unforced-check/runs/<pod>/): every <step>.* file;
# setup.out, judges.txt, I1-files.sha256, controls.sha256, controls.diff, challenge.sha256, B1-reconcile.txt,
# B1-facts.txt, B1-sorry.txt, AX-*.out, export*.sha256, export-facts.txt, nanoda.json, k2-exports.sha256, cfg-*.json,
# <judge>-gate.txt, <judge>-unix-sockets.txt, LL2-probe.txt, RESULTS.sha256, LARGE.txt.
#
# Resuming, RETRY, locks, DEADLINE and the stop file work exactly as in tools/runpod-grh-lean.sh. _phase.log is written by
# log() and by nothing else; this script never reads it. Never write into /results by hand.
set -uo pipefail
unset RUNPOD_API_KEY RUNPOD_SECRET_KEY 2>/dev/null || true
export R=/results D=/data U=tester H=/home/tester CM=/opt/cm T=/opt/judges TC=/opt/toolchain TC36=/opt/toolchain-436
export W0=/home/tester/navier-stokes
export W=$W0/lean
export COMMIT=ad53419de079eb8f95f60313473374624a348546 TREE=96db4860a29e55ea2dc3fb8929e76f128fcc1712 NFILES=2285
export LIST=dba396337c3a9dea0aa0d8b5157c19b386136eeae70fca6986727d88b350bcff
export MATHLIB=0df444a360eaa60ab8c11dca51a86af692955474
export THM3="Breakdown.breakdown_on_space Breakdown.breakdown_on_torus Breakdown.breakdown_on_space_of_weak"
export CL3="Breakdown.CellLayerSystem.breakdownOnSpace_of_cell_system_condition Breakdown.CellLayerSystem.breakdownOnTorus_of_cell_system_condition Breakdown.CellLayerSystem.breakdownOnSpaceAndTorus_of_cell_system_condition"
export HEAD6="$THM3 $CL3"
export STMTS="Challenge CertificateChallenge CoerciveChallenge ExtendedCertificateChallenge ExtendedCoerciveChallenge CellLayerChallenge"
export LEAN_URL=https://github.com/leanprover/lean4/releases/download/v4.33.1/lean-4.33.1-linux.tar.zst
export LEAN_SHA=890afd185370f85666025b883914ab4f4b339136f8c96167b69cfb62aecaf235
export LEAN36_URL=https://github.com/leanprover/lean4/releases/download/v4.36.0/lean-4.36.0-linux.tar.zst
export LEAN36_SHA=2b7ab1ed8b92d2e6abfaf41344823b510064dbc9c0260cac73eb496ab2dea6eb
export CMP_SHA=3927ad383f208ae977c340a91c48ac9b497d2097 L4E_SHA=15f6055e299ad5b89345e533cc2192f4cc00f659
export NANODA_SHA=0da9f98feadd3a0a2ef4b3dbcf52a298a6fef929 LANDRUN_SHA=573aa723afb16bb1da2dbe24fc00df46cd0ad13b
export CL_SHA=5ea446d5c79d23ef1f954215d094db2162f1ab6f
export CMP=$T/comparator/.lake/build/bin/comparator L4E=$T/comparator/.lake/packages/lean4export/.lake/build/bin/lean4export
export NANODA=$T/nanoda_lib/target/release/nanoda_bin LANDRUN=$T/landrun/landrun CL=$T/con-leche/.lake/build/bin/con-leche
export NT=$(nproc)
export CLJ=${CLJ:-$(( NT / 2 ))}   # con-leche workers: half the threads (its memory grows with workers; unmeasured here)
export SELF=$(readlink -f "$0")
export STOP=/root/ns-unforced.stop
mkdir -p $R/attempts && chmod 755 $R

log() { { flock 9; echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" >> $R/_phase.log; } 9> $R/.phase.lock; echo "$*"; }
export -f log

# run NAME TIMEOUT WHO DIR CMD...  (unchanged from tools/runpod-grh-lean.sh but for the stop file's name)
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
  : "${AUDIT_SHA:?AUDIT_SHA is the pushed cert-machine commit holding instruments/ns-unforced and the PREREG}"
  echo "audit commit $AUDIT_SHA"
  echo "host $(hostname); $NT vCPU; memory.max $(cat /sys/fs/cgroup/memory.max 2>/dev/null); disk $(df -h / | awk 'NR==2{print $4" free"}'); kernel $(uname -r)"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq && apt-get install -y -qq git python3 curl ca-certificates time tar zstd xz-utils build-essential procps \
    golang-go pkg-config libssl-dev iproute2 util-linux < /dev/null > /dev/null || { echo "FAILED apt"; return 1; }
  for u in tester spec; do id $u > /dev/null 2>&1 || useradd -m -s /bin/bash $u; done
  mkdir -p $D $CM/cfg $CM/src && chmod 755 $D $CM && mkdir -p $D/tmp $D/k2 && chown tester:tester $D/tmp && chmod 700 $D/tmp
  chown root:root $D/k2 && chmod 755 $D/k2
  for v in 33 36; do
    if [ $v = 33 ]; then url=$LEAN_URL sha=$LEAN_SHA dst=$TC; else url=$LEAN36_URL sha=$LEAN36_SHA dst=$TC36; fi
    curl -fsSL --retry 5 -o /opt/lean-4.$v.tar.zst "$url" || { echo "FAILED download $url"; return 1; }
    got=$(sha256sum /opt/lean-4.$v.tar.zst | cut -d' ' -f1); echo "toolchain 4.$v archive $got (expected $sha)"
    [ "$got" = "$sha" ] || { echo "FAILED: the v4.$v archive is not the published one"; return 1; }
    rm -rf $dst && mkdir -p $dst && tar --zstd -xf /opt/lean-4.$v.tar.zst -C $dst --strip-components=1 && chmod -R a+rX,go-w $dst
  done
  $TC/bin/lean --version; $TC36/bin/lean --version; ls $TC/bin
  [ -x $TC/bin/leanchecker ] && echo "leanchecker present" || echo "NOTE: no leanchecker in the v4.33.1 archive: KR will fail and be REFUSED on tooling"
  RAW=https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA
  for f in corpus/ns-unforced-check/PREREG.md corpus/ns-unforced-check/AMENDMENTS.md instruments/ns-unforced/run-pod.sh \
      instruments/ns-unforced/bridge/NsBridge.lean instruments/ns-unforced/bridge/NsBridgeTop.lean; do
    mkdir -p $CM/src/$(dirname $f) && curl -fsSL --retry 5 "$RAW/$f" -o $CM/src/$f || { echo "FAILED fetch $f"; return 1; }
  done
  (cd $CM/src && find . -type f -exec sha256sum {} \; | sort -k2) | tee $R/audit-files.sha256
  echo "this script: $(sha256sum "$SELF")"
  cmp -s "$SELF" $CM/src/instruments/ns-unforced/run-pod.sh && echo "this script equals instruments/ns-unforced/run-pod.sh at $AUDIT_SHA" || echo "NOTE: this script differs from instruments/ns-unforced/run-pod.sh at $AUDIT_SHA"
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
# THE ONE CHANGE to a judge: Comparator v4.33.0 and its lean4export are built on the release's toolchain v4.33.1, because
# lean4export reads the release's .olean files, which only a v4.33.1 Lean can load
echo 'leanprover/lean4:v4.33.1' > comparator/lean-toolchain
echo "comparator diff after the change:"; git -C comparator diff
(cd comparator && elan toolchain install leanprover/lean4:v4.33.1 && lake build lean4export comparator 2>&1 | tail -3)
rec lean4export comparator/.lake/packages/lean4export
curl -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal > /dev/null 2>&1; export PATH=/root/.cargo/bin:$PATH; rustc --version
clone https://github.com/ammkrn/nanoda_lib.git nanoda_lib && git -C nanoda_lib checkout -q $NANODA_SHA && rec nanoda nanoda_lib
(cd nanoda_lib && cargo build --release 2>&1 | tail -2)
clone https://github.com/Zouuup/landrun.git landrun && git -C landrun checkout -q $LANDRUN_SHA && rec landrun landrun
go version; (cd landrun && go build -o landrun ./cmd/landrun 2>&1 | tail -2)
clone https://github.com/leanprover/con-leche.git con-leche && git -C con-leche checkout -q $CL_SHA && rec con-leche con-leche
echo "con-leche lean-toolchain $(cat con-leche/lean-toolchain)"
(cd con-leche && elan toolchain install "$(cat lean-toolchain)" && lake build 2>&1 | tail -3)
sha256sum $CMP $L4E $NANODA $LANDRUN $CL
J
  bash /tmp/judges.sh 2>&1 | tee $R/judges.txt | grep -E '^JUDGE|^[0-9a-f]{64} '
  chmod -R a+rX,go-w $T
  local ok=1
  grep -q "^JUDGE comparator $CMP_SHA" $R/judges.txt || { echo "FAILED: comparator not at $CMP_SHA"; ok=0; }
  grep -q "^JUDGE lean4export $L4E_SHA" $R/judges.txt || { echo "FAILED: lean4export not at $L4E_SHA"; ok=0; }
  grep -q "^JUDGE nanoda $NANODA_SHA" $R/judges.txt || { echo "FAILED: nanoda not at $NANODA_SHA"; ok=0; }
  grep -q "^JUDGE landrun $LANDRUN_SHA" $R/judges.txt || { echo "FAILED: landrun not at $LANDRUN_SHA"; ok=0; }
  grep -q "^JUDGE con-leche $CL_SHA" $R/judges.txt || { echo "FAILED: con-leche not at $CL_SHA"; ok=0; }
  for b in $CMP $L4E $NANODA $LANDRUN $CL; do [ -x $b ] || { echo "FAILED: $b not built"; ok=0; }; done
  for p in "$TC leanprover--lean4---v4.33.1" "$TC36 leanprover--lean4---v4.36.0"; do
    set -- $p
    a=$( (cd $1 && find bin lib -type f -exec sha256sum {} \; | sort -k2) | sha256sum | cut -c1-64)
    b=$( (cd /root/.elan/toolchains/$2 2>/dev/null && find bin lib -type f -exec sha256sum {} \; | sort -k2) | sha256sum | cut -c1-64)
    [ "$a" = "$b" ] && echo "elan's $2 equals the published archive ($a)" || echo "NOTE: elan's $2 differs from the published archive ($a vs $b)"
  done
  python3 -I -c 'import ctypes; l = ctypes.CDLL(None, use_errno=True); v = l.syscall(444, None, ctypes.c_size_t(0), ctypes.c_uint32(1)); print("landlock ABI", v if v >= 0 else "unavailable (errno %d)" % ctypes.get_errno())'
  echo "systemd-run: $(command -v systemd-run || echo absent); /run/systemd/system: $([ -d /run/systemd/system ] && echo present || echo absent)"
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

# ---------------------------------------------------------------- DERISK (as tester; v4.33.1)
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
conleche_reads_v433() {  # DERISK: con-leche accepted the good v4.33.1 export and refused the flipped one
  grep -qx 'DERISK conleche-e exit 0' $R/DERISK.out 2>/dev/null && grep -q '^DERISK conleche-bad exit [1-9]' $R/DERISK.out 2>/dev/null
}

# ---------------------------------------------------------------- I1 (root)
step_I1() {
  set -uo pipefail
  rm -rf $W0
  for t in 1 2 3 4 5; do git clone -q https://github.com/tristanbuckmaster/navier-stokes.git $W0 && break; rm -rf $W0; sleep $((t*20)); done
  git -C $W0 checkout -q --detach $COMMIT || { echo "FAILED checkout"; return 1; }
  local ok=1 head tree n list
  head=$(git -C $W0 rev-parse HEAD); tree=$(git -C $W0 rev-parse 'HEAD^{tree}'); n=$(git -C $W0 ls-files | wc -l)
  [ "$head" = $COMMIT ] && echo "HEAD $head MATCH" || { ok=0; echo "HEAD $head MISMATCH"; }
  [ "$tree" = $TREE ] && echo "TREE $tree MATCH" || { ok=0; echo "TREE $tree MISMATCH"; }
  [ "$n" = $NFILES ] && echo "FILES $n MATCH" || { ok=0; echo "FILES $n MISMATCH"; }
  [ -z "$(git -C $W0 status --porcelain)" ] && echo "WORKTREE clean" || { ok=0; echo "WORKTREE not clean"; }
  echo "origin main now: $(git -C $W0 rev-parse origin/main) (the run stays at the pin; S-9)"
  (cd $W0 && git ls-files -z | xargs -0 sha256sum | LC_ALL=C sort -k2) > $R/I1-files.sha256
  list=$(sha256sum < $R/I1-files.sha256 | cut -c1-64)
  [ "$list" = $LIST ] && echo "LIST $list MATCH $(wc -l < $R/I1-files.sha256) files" || { ok=0; echo "LIST $list MISMATCH"; }
  pin() { local h; h=$(sha256sum "$W0/$1" | cut -d' ' -f1); [ "$h" = "$2" ] && echo "PIN $1 $h MATCH" || { echo "PIN $1 $h MISMATCH (registered $2)"; return 1; }; }
  pin paper/finite-time-blow-up-navier-stokes.pdf 4a01929b2f8a595637bbbe1dfef9724e5de768d31283d62415ce045e2ed69901 || ok=0
  pin lean/lean-toolchain 3aac669c7a910ec2389f4e4f921b605adf6ebf2d1e0c9b9cd0be4d33f3f5db71 || ok=0
  pin lean/lakefile.toml df1acbdb3818599181775656fb860f5a482690fd1159c9dc999dc3e42b6e748e || ok=0
  pin lean/lake-manifest.json 8903c205598dcd02657e1f7418a48a406d85528a435b576851c085b7a6e94c68 || ok=0
  pin lean/Challenge.lean d5e5ce62a8fdd35a9cd27d6fe1eec9e840dcb25811c117696f19243220fb6407 || ok=0
  pin lean/CellLayerChallenge.lean 1f62bd1c177a662a96f1a9c642d839c743f0082d58ab51ab0e13439b64244943 || ok=0
  pin lean/CellLayerTheorems.lean 5d652d8277d7b147f6537e097d3c5103c4b5e8f178da3ac244c4ebd77e3f6010 || ok=0
  pin lean/ExtendedCoerciveChallenge.lean bcb47c1a70291abd6de0af1558c4b320aa9899c3bb782e94ebd203c64ae91c42 || ok=0
  pin lean/Solution.lean 7088a16317c4e95e6f38002527bfe1d5e7282fdecedda87135464ddbf29c6dae || ok=0
  pin lean/Breakdown/Defs.lean 9765dbbdeb08d76077b087264d3d31c24432fad36a6a8c7f9d0160e60402e8fd || ok=0
  pin lean/Breakdown/CertCell/StatementDefs.lean 0781974a596129f1e36b34fb095afe954306db1bd1ac462df21c7f90309bc35d || ok=0
  pin lean/scripts/PrintAxioms.lean 9a29af3321c7c1b503f2cb7ad5768539d763a6085fe2b3ff2ff11af04b5473ca || ok=0
  pin lean/comparator.json ca64b892bf93a7ed1151ccbd979878a83b6e8acf95d2ab6822c7bd0403ea945f || ok=0
  pin lean/comparator-cell-layer.json fcb9f116d964dd7ece94e5236482900585505b75e351b15395c344d5f3ab1002 || ok=0
  pin lean/comparator-certificate.json eabe670927cb054475d09ca65d76d3236f9b4c49c81d103c8047163481507d00 || ok=0
  grep -q "rev = \"$MATHLIB\"" $W/lakefile.toml && echo "MATHLIB $MATHLIB in lakefile" || { ok=0; echo "MATHLIB pin missing"; }
  if grep -nE '^\s*\[\[?(cache|lean_exe)|artifactEndpoint|revisionEndpoint|defaultService|platformIndependent' $W/lakefile.toml; then
    echo "LAKEFILE GUARD failed"; ok=0; else echo "LAKEFILE GUARD clean"; fi
  if git -C $W0 ls-files | grep -E '(^|/)lakefile\.lean$'; then echo "LAKEFILE.LEAN present"; ok=0; fi
  chown -R $U:$U $W0
  git config --global --add safe.directory $W0
  [ $ok = 1 ]
}
export -f step_I1

# ---------------------------------------------------------------- CHB: controls generated, challenges compiled first
step_chb_install() {  # root
  set -uo pipefail
  git -C $W0 show HEAD:lean/lakefile.toml > $W/lakefile.toml || return 1   # pristine, so a re-run appends once
  cp $W/lakefile.toml $R/lakefile.release.toml
  mkdir -p $W/CertMachine $W/CertMachineCtl
  # Each control is ONE textual replacement in a pinned release file, asserted to occur exactly once.
  python3 -I - $W $R <<'PY' || return 1
import hashlib, sys, difflib
W, R = sys.argv[1], sys.argv[2]
PIN = {'Challenge.lean': 'd5e5ce62a8fdd35a9cd27d6fe1eec9e840dcb25811c117696f19243220fb6407',
       'CellLayerChallenge.lean': '1f62bd1c177a662a96f1a9c642d839c743f0082d58ab51ab0e13439b64244943',
       'Solution.lean': '7088a16317c4e95e6f38002527bfe1d5e7282fdecedda87135464ddbf29c6dae'}
def src(name):
    b = open('%s/%s' % (W, name), 'rb').read()
    assert hashlib.sha256(b).hexdigest() == PIN[name], name + ' differs from its pin'
    return b.decode('utf-8')
def one(text, old, new, what):
    assert text.count(old) == 1, '%s: the text to replace occurs %d times' % (what, text.count(old))
    return text.replace(old, new)
HDR = '-- cert-machine control %s (corpus/ns-unforced-check/PREREG.md, row CTRL): %s. Not part of the release.\n'
ch, cl, so = src('Challenge.lean'), src('CellLayerChallenge.lean'), src('Solution.lean')
out = {}
# C3: the challenge with HasCompactSupport dropped from BreakdownOnSpace (Challenge.lean:36)
out['CertMachine/ChallengeC3.lean'] = (ch, one(ch, 'ContDiff ℝ ∞ u₀ ∧ HasCompactSupport u₀ ∧\n', 'ContDiff ℝ ∞ u₀ ∧\n', 'C3'),
    'a copy of Challenge.lean with HasCompactSupport u0 removed from BreakdownOnSpace')
# C4: the self-contained cell-layer challenge with the field coercivePin_ge removed from CellSystemCondition (:7039)
out['CertMachine/CellLayerChallengeC4.lean'] = (cl, one(cl, '  coercivePin_ge : Real.sqrt (D.pinWeight / D.coercivity) ≤ D.cert.coercivePin\n', '', 'C4'),
    'a copy of CellLayerChallenge.lean with the field coercivePin_ge removed from CellSystemCondition')
# C1: Solution with breakdown_on_space proved by an added axiom
c1 = one(so, 'theorem breakdown_on_space (h : PeriodicSimilarityProfileExists) : BreakdownOnSpace :=\n  breakdownOnSpace_of_profile h\n',
         'theorem breakdown_on_space (h : PeriodicSimilarityProfileExists) : BreakdownOnSpace :=\n  CertMachine.plantedAxiomC1 h\n', 'C1')
c1 = one(c1, '\nnamespace Breakdown\n', '\naxiom CertMachine.plantedAxiomC1 : Breakdown.PeriodicSimilarityProfileExists → Breakdown.BreakdownOnSpace\n\nnamespace Breakdown\n', 'C1 axiom')
out['CertMachineCtl/NsC1.lean'] = (so, c1, 'a copy of Solution.lean with breakdown_on_space proved by an added axiom')
# C2: Solution with breakdown_on_torus proved by sorry
out['CertMachineCtl/NsC2.lean'] = (so, one(so, 'theorem breakdown_on_torus (h : PeriodicSimilarityProfileExists) : BreakdownOnTorus :=\n  Periodic.breakdownOnTorus_of_profile h\n',
    'theorem breakdown_on_torus (h : PeriodicSimilarityProfileExists) : BreakdownOnTorus := by\n  sorry\n', 'C2'),
    'a copy of Solution.lean with breakdown_on_torus proved by sorry')
shas, diffs = [], []
for path, (old, new, what) in sorted(out.items()):
    # Lean requires the imports first, so the provenance line is appended at the end of the file
    text = new + '\n' + HDR % (path, what)
    open('%s/%s' % (W, path), 'w', encoding='utf-8').write(text)
    shas.append('%s  %s' % (hashlib.sha256(text.encode('utf-8')).hexdigest(), path))
    diffs.extend(difflib.unified_diff(old.splitlines(True), text.splitlines(True), 'release', path, n=1))
open(R + '/controls.sha256', 'w').write('\n'.join(shas) + '\n')
open(R + '/controls.diff', 'w').write(''.join(diffs))
print('\n'.join(shas))
PY
  printf '\n# written by cert-machine (instruments/ns-unforced/run-pod.sh, step CHB): the controls, not part of the release\n[[lean_lib]]\nname = "CertMachine"\nglobs = ["CertMachine.+"]\n\n[[lean_lib]]\nname = "CertMachineCtl"\nglobs = ["CertMachineCtl.+"]\n\n[[lean_lib]]\nname = "CertMachineBr"\nglobs = ["CertMachineBr.+"]\n' >> $W/lakefile.toml
  cp $W/lakefile.toml $R/lakefile.with-controls.toml
  chown -R root:root $W/CertMachine $W/CertMachineCtl && chmod 755 $W/CertMachine $W/CertMachineCtl && chmod 644 $W/CertMachine/*.lean $W/CertMachineCtl/*.lean
  local n; n=$(find $W/.lake/build -name '*.olean' 2>/dev/null | wc -l)
  echo "release .olean files before any build: $n"; [ "$n" = 0 ]
}
export -f step_chb_install
step_chb_seal() {  # root: the compiled statement modules and control challenges made root-owned, then hashed
  set -uo pipefail
  local L=$W/.lake/build/lib/lean
  local nb; nb=$(find $L/Breakdown -name '*.olean' 2>/dev/null | wc -l)
  echo "Breakdown .olean files after CHB (must be 0: the statement modules import only Mathlib and each other): $nb"
  [ "$nb" = 0 ] || return 1
  if [ "${KEEP_TESTER_OWNED:-0}" != 1 ]; then
    for m in $STMTS; do for f in $L/$m.*; do [ -e "$f" ] && chown root:root "$f" && chmod a+r,go-w "$f"; done; done
    [ -d $L/CertMachine ] && chown -R root:root $L/CertMachine && chmod -R go-w,a+rX $L/CertMachine
  fi
  # what the judges read: .olean and .ilean (Lake may rewrite its .trace/.hash bookkeeping; those are not hashed)
  (cd $L && { for m in $STMTS; do ls $m.olean $m.ilean 2>/dev/null; done; find CertMachine -type f \( -name '*.olean' -o -name '*.ilean' \); } | sort | xargs sha256sum) > $R/challenge.sha256
  cat $R/challenge.sha256
  for m in $STMTS CertMachine/ChallengeC3 CertMachine/CellLayerChallengeC4; do grep -q " $m\.olean\$" $R/challenge.sha256 || { echo "missing $m.olean"; return 1; }; done
}
export -f step_chb_seal
chb_steps() {
  need CHB-install I1 && run CHB-install 600 root / bash -c step_chb_install
  need CACHE CHB-install && run CACHE 3600 $U $W lake exe cache get
  # 4 h: if Mathlib's cache lacks the tag v4.33.1, Mathlib is built from source here (recorded in CHB.out)
  need CHB CACHE && run CHB 14400 $U $W lake build $STMTS CertMachine.ChallengeC3 CertMachine.CellLayerChallengeC4
  need CHB-seal CHB && run CHB-seal 600 root / bash -c step_chb_seal
  return 0
}

gate_challenge() {  # before every judge run: the sealed hashes, the control sources, no .lake/build/bin
  local L=$W/.lake/build/lib/lean now
  now=$(cd $L && { for m in $STMTS; do ls $m.olean $m.ilean 2>/dev/null; done; find CertMachine -type f \( -name '*.olean' -o -name '*.ilean' \); } | sort | xargs sha256sum)
  [ -s $R/challenge.sha256 ] && [ "$now" = "$(cat $R/challenge.sha256)" ] || { echo "the compiled challenges differ from challenge.sha256"; return 1; }
  (cd $W && sha256sum CertMachine/*.lean CertMachineCtl/*.lean | sort -k2) > /tmp/ctl-now.sha256
  [ "$(sort -k2 $R/controls.sha256)" = "$(cat /tmp/ctl-now.sha256)" ] || { echo "a control source changed"; return 1; }
  for m in $STMTS; do git -C $W0 diff --quiet HEAD -- lean/$m.lean || { echo "release file lean/$m.lean changed"; return 1; }; done
  [ ! -e $W/.lake/build/bin ] || { ls -laR $W/.lake/build/bin; echo ".lake/build/bin present"; return 1; }
  echo "challenges unchanged since CHB-seal; no .lake/build/bin"
}
export -f gate_challenge

# ---------------------------------------------------------------- B1 (and B1-diag)
build_facts() {
  python3 -I - $W > $R/B1-reconcile.txt 2>&1 <<'PY'
import os, sys
W = sys.argv[1]; lib = os.path.join(W, '.lake', 'build', 'lib', 'lean')
skip = ('.lake', 'scripts', 'CertMachine', 'CertMachineCtl', 'CertMachineBr')
mods, built = set(), set()
for d, ds, fs in os.walk(W):
    rel0 = os.path.relpath(d, W)
    if rel0.split(os.sep)[0] in skip: continue
    for f in fs:
        if f.endswith('.lean'): mods.add(os.path.relpath(os.path.join(d, f), W)[:-5])
for d, ds, fs in os.walk(lib):
    for f in fs:
        if f.endswith('.olean'):
            rel = os.path.relpath(os.path.join(d, f), lib)[:-6]
            if rel.split(os.sep)[0] not in ('CertMachine', 'CertMachineCtl', 'CertMachineBr'): built.add(rel)
print('sources', len(mods), 'oleans', len(built), 'missing', len(mods - built), 'extra', len(built - mods))
for m in sorted(mods - built)[:80]: print('MISSING', m)
for m in sorted(built - mods)[:80]: print('EXTRA', m)
PY
  # the sorry census: which files warn "declaration uses 'sorry'" (only the ten statement files may)
  grep -E "declaration uses .sorry." $R/B1.out | sed -E 's/^(warning: )?\.?\/?([^:]+):.*/\2/' | sort | uniq -c > $R/B1-sorry.txt
  {
    echo "sorry_warnings $(grep -cE "declaration uses .sorry." $R/B1.out)"
    echo "sorry_outside_statement_files $(grep -E "declaration uses .sorry." $R/B1.out | grep -cE '(Breakdown/|Solution\.lean)')"
    echo "error_lines $(grep -cE '(^|: )error' $R/B1.out)"
    echo "built_release_modules $(grep -cE '\[[0-9]+/[0-9]+\] Built (Breakdown\.|Solution|Challenge|CertificateChallenge|CoerciveChallenge|ExtendedCertificateChallenge|ExtendedCoerciveChallenge|CellLayerChallenge|CellLayerTheorems|Fractional)' $R/B1.out)"
    echo "fetch_lines $(grep -ciE 'fetch|download|unpack|ltar' $R/B1.out)"
    echo "build_bin $([ -e $W/.lake/build/bin ] && echo present || echo absent)"
    echo "build_size $(du -sh $W/.lake/build 2>/dev/null | cut -f1)"
  } > $R/B1-facts.txt
  cat $R/B1-reconcile.txt $R/B1-facts.txt $R/B1-sorry.txt
}
export -f build_facts
b1_steps() {
  need B1 CHB-seal || return 0
  if [ ! -f $R/B1.exit ]; then
    find $W/.lake/build/lib/lean -name '*.olean' | sed "s|$W/.lake/build/lib/lean/||" | sort > $R/B1-pre-oleans.txt
    echo "release .olean files before B1: $(wc -l < $R/B1-pre-oleans.txt) (the six statement modules and the two control challenges)" > $R/B1-pre.txt
  fi
  run B1 28800 $U $W lake build
  [ -f $R/B1.exit ] && [ ! -f $R/B1-facts.txt ] && build_facts > /dev/null
  if [ "$(cat $R/B1.exit 2>/dev/null)" != 0 ] && [ "$(cat $R/B1.exit 2>/dev/null)" != 124 ] && [ ! -f $R/B1-diag.exit ]; then
    # S-4: the modules Lake reports as failed, rebuilt alone, once
    local mods; mods=$(grep -oE '✖ \[[0-9]+/[0-9]+\] Building [A-Za-z0-9_.]+' $R/B1.out | awk '{print $4}' | sort -u | head -20 | tr '\n' ' ')
    echo "failed modules: $mods" > $R/B1-diag-modules.txt
    [ -n "$mods" ] && run B1-diag 14400 $U $W lake build $mods
    touch $STOP; log "B1 failed: stop file written (S-4); seal next"
  fi
  return 0
}

# ---------------------------------------------------------------- AX
ax_steps() {
  { echo 'import Solution'; echo; for t in $HEAD6; do echo "#print axioms $t"; done; } > $CM/Axioms.lean; chmod 644 $CM/Axioms.lean
  need AX-own B1 && run AX-own 3600 $U $W lake env lean $CM/Axioms.lean
  need AX-release B1 && run AX-release 3600 $U $W lake env lean scripts/PrintAxioms.lean
  return 0
}

# ---------------------------------------------------------------- BR: cert-machine's bridge, after B1
step_br_install() {  # root: the two files exactly as fetched at AUDIT_SHA, root-owned
  set -uo pipefail
  mkdir -p $W/CertMachineBr
  cp $CM/src/instruments/ns-unforced/bridge/NsBridge.lean $CM/src/instruments/ns-unforced/bridge/NsBridgeTop.lean $W/CertMachineBr/
  chown -R root:root $W/CertMachineBr && chmod 755 $W/CertMachineBr && chmod 644 $W/CertMachineBr/*.lean
  (cd $W && sha256sum CertMachineBr/*.lean) | tee $R/bridge.sha256
}
export -f step_br_install
br_steps() {
  need BR-install B1 && run BR-install 600 root / bash -c step_br_install
  need BR-build BR-install && run BR-build 7200 $U $W lake build CertMachineBr.NsBridge CertMachineBr.NsBridgeTop
  printf 'import CertMachineBr.NsBridgeTop\n\n#print axioms CertMachine.NsBridge.not_clayA_of_breakdownOnSpace\n#print axioms CertMachine.NsBridge.not_clayA_of_profile\n#print axioms CertMachine.NsBridge.not_clayA_of_cell_system_condition\n' > $CM/BrAxioms.lean
  chmod 644 $CM/BrAxioms.lean
  need BR-ax BR-build && run BR-ax 3600 $U $W lake env lean $CM/BrAxioms.lean
  return 0
}

# ---------------------------------------------------------------- EXP, K2 (+ C3, C4 through con-leche --compare)
export_facts() {  # root
  sha256sum $D/export.ndjson > $R/export.sha256; stat -c '%s bytes' $D/export.ndjson >> $R/export.sha256
  head -c 400 $D/export.ndjson > $R/export.head
  python3 -I - $D/export.ndjson "$HEAD6" > $R/export-facts.txt 2>&1 <<'PY'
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
  need EXP B1 || return 0
  [ -f $R/EXP.exit ] || gate_challenge > $R/EXP-gate.txt 2>&1
  STDOUT_TO=$D/export.ndjson run EXP 14400 $U $W lake env $L4E Solution -- $HEAD6
  [ "$(cat $R/EXP.exit 2>/dev/null)" = 0 ] && chown root:root $D/export.ndjson && chmod 444 $D/export.ndjson
  need EXPF EXP && run EXPF 7200 root / bash -c export_facts
  printf '{"export_file_path": "%s", "use_stdin": false, "num_threads": %s, "stack_size_bytes": 1073741824,\n "permitted_axioms": ["propext", "Classical.choice", "Quot.sound"], "unpermitted_axiom_hard_error": false,\n "nat_extension": true, "string_extension": true, "print_success_message": true}\n' $D/export.ndjson $NT > $CM/cfg/nanoda.json
  cp $CM/cfg/nanoda.json $R/nanoda.json
  need K2a EXP && run K2a 14400 $U $D $NANODA $CM/cfg/nanoda.json
  # the challenges' exports (each rooted at the theorems it states), then con-leche
  need K2X-ch CHB-seal && STDOUT_TO=$D/k2/challenge.ndjson run K2X-ch 3600 $U $W lake env $L4E Challenge -- $THM3
  need K2X-cl CHB-seal && STDOUT_TO=$D/k2/celllayer.ndjson run K2X-cl 3600 $U $W lake env $L4E CellLayerChallenge -- $CL3
  need C3X CHB-seal && STDOUT_TO=$D/k2/challenge-c3.ndjson run C3X 3600 $U $W lake env $L4E CertMachine.ChallengeC3 -- $THM3
  need C4X CHB-seal && STDOUT_TO=$D/k2/celllayer-c4.ndjson run C4X 3600 $U $W lake env $L4E CertMachine.CellLayerChallengeC4 -- $CL3
  if [ -f $R/K2b.exit ] || conleche_reads_v433; then
    need K2b EXP && run K2b 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --progress=5% $D/export.ndjson
    need K2c-ch EXP K2X-ch && run K2c-ch 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/challenge.ndjson $D/export.ndjson
    need K2c-cl EXP K2X-cl && run K2c-cl 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/celllayer.ndjson $D/export.ndjson
    need C3K EXP C3X && run C3K 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/challenge-c3.ndjson $D/export.ndjson
    need C4K EXP C4X && run C4K 7200 $U $D env LEAN_ABORT_ON_PANIC=1 $CL --verified --jobs=$CLJ --compare -- $D/k2/celllayer-c4.ndjson $D/export.ndjson
  else
    for s in K2b K2c-ch K2c-cl C3K C4K; do [ -e $R/$s.not-run ] || { echo "not run: format (DERISK: con-leche did not read a v4.33.1 export)" > $R/$s.not-run; log "$s not run: format"; }; done
  fi
  sha256sum $D/k2/*.ndjson > $R/k2-exports.sha256 2>/dev/null
  return 0
}

# ---------------------------------------------------------------- Comparator configurations (root-owned)
step_cfg_install() {  # root: theirs verbatim (re-hashed), K1N with ONE key changed, K1C and the controls written here
  set -uo pipefail
  python3 -I - $W $CM/cfg <<'PY' || return 1
import hashlib, json, sys
W, d = sys.argv[1], sys.argv[2]
PIN = {'comparator.json': 'ca64b892bf93a7ed1151ccbd979878a83b6e8acf95d2ab6822c7bd0403ea945f',
       'comparator-cell-layer.json': 'fcb9f116d964dd7ece94e5236482900585505b75e351b15395c344d5f3ab1002',
       'comparator-certificate.json': 'eabe670927cb054475d09ca65d76d3236f9b4c49c81d103c8047163481507d00'}
AX = ['propext', 'Quot.sound', 'Classical.choice']
CL3 = ['Breakdown.CellLayerSystem.breakdownOnSpace_of_cell_system_condition', 'Breakdown.CellLayerSystem.breakdownOnTorus_of_cell_system_condition',
       'Breakdown.CellLayerSystem.breakdownOnSpaceAndTorus_of_cell_system_condition']
THM3 = ['Breakdown.breakdown_on_space', 'Breakdown.breakdown_on_torus', 'Breakdown.breakdown_on_space_of_weak']
for tag, f in (('main', 'comparator.json'), ('cl', 'comparator-cell-layer.json'), ('cert', 'comparator-certificate.json')):
    b = open('%s/%s' % (W, f), 'rb').read()
    assert hashlib.sha256(b).hexdigest() == PIN[f], f + ' differs from its pin'
    open('%s/k1-%s.json' % (d, tag), 'wb').write(b)                      # K1: byte for byte
    o = json.loads(b); assert o['enable_nanoda'] is False; o['enable_nanoda'] = True
    json.dump(o, open('%s/k1n-%s.json' % (d, tag), 'w'), indent=2)       # K1N: the one key changed
def w(name, ch, so, th):
    json.dump({'challenge_module': ch, 'solution_module': so, 'theorem_names': th, 'permitted_axioms': AX, 'enable_nanoda': True},
              open('%s/%s.json' % (d, name), 'w'), indent=2)
w('k1c', 'CellLayerChallenge', 'Solution', CL3)
w('c1', 'Challenge', 'CertMachineCtl.NsC1', ['Breakdown.breakdown_on_space'])
w('c2', 'Challenge', 'CertMachineCtl.NsC2', ['Breakdown.breakdown_on_torus'])
w('c3', 'CertMachine.ChallengeC3', 'Solution', THM3)
w('c4', 'CertMachine.CellLayerChallengeC4', 'Solution', CL3)
PY
  chmod 644 $CM/cfg/*.json
  for f in $CM/cfg/k1*.json $CM/cfg/c[1-4].json; do cp $f $R/cfg-$(basename $f); done
  for t in main cl cert; do echo "== k1n-$t vs k1-$t"; diff <(python3 -I -m json.tool --sort-keys $CM/cfg/k1-$t.json) <(python3 -I -m json.tool --sort-keys $CM/cfg/k1n-$t.json); done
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

# ---------------------------------------------------------------- CTL: C1, C2 (after B1)
ctl_steps() {
  need CTLB B1 && run CTLB 3600 $U $W lake build CertMachineCtl.NsC1 CertMachineCtl.NsC2
  local c th lc
  for c in C1 C2; do
    [ $c = C1 ] && th=Breakdown.breakdown_on_space || th=Breakdown.breakdown_on_torus
    lc=$(echo $c | tr C c)
    need ${c}X CTLB && STDOUT_TO=$D/k2/$lc.ndjson run ${c}X 3600 $U $W lake env $L4E CertMachineCtl.Ns$c -- $th
    if conleche_reads_v433; then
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
    BR)      br_steps ;;
    EXP|K2)  k_steps ;;
    CFG)     need CFG I1 && run CFG 600 root / bash -c step_cfg_install ;;
    CTL)     group CFG; ctl_steps ;;
    KR)      need KR B1 && { [ -f $R/KR.exit ] || gate_challenge > $R/KR-gate.txt 2>&1; run KR 36000 $U $W lake env leanchecker --fresh Solution; } ;;
    KR-bg)   if [ ! -f $R/KR.exit ] && [ "$(cat $R/B1.exit 2>/dev/null)" = 0 ]; then
               (setsid nohup bash $SELF KR > /root/ns-unforced-kr.out 2>&1 < /dev/null &)   # run()'s lock keeps it single
               log "KR started beside the judge chain (a second invocation)"; fi ;;
    K1N-cl)  group CFG; judge K1N-cl   $CM/cfg/k1n-cl.json   36000 B1 LL1 ;;
    K1C)     group CFG; judge K1C      $CM/cfg/k1c.json      36000 B1 LL1 ;;
    C4)      group CFG; judge C4S      $CM/cfg/c4.json       21600 B1 LL1 ;;
    K1N-main) group CFG; judge K1N-main $CM/cfg/k1n-main.json 36000 B1 LL1 ;;
    C3)      group CFG; judge C3S      $CM/cfg/c3.json       21600 B1 LL1 ;;
    K1-cl)   group CFG; judge K1-cl    $CM/cfg/k1-cl.json    36000 B1 LL1 ;;
    K1-main) group CFG; judge K1-main  $CM/cfg/k1-main.json  36000 B1 LL1 ;;
    K1N-cert) group CFG; judge K1N-cert $CM/cfg/k1n-cert.json 36000 B1 LL1 ;;
    K1-cert) group CFG; judge K1-cert  $CM/cfg/k1-cert.json  36000 B1 LL1 ;;
    seal)    seal ;;
    *)       echo "unknown step or group: $1"; return 2 ;;
  esac
  return 0
}
# the PREREG's order under the ceiling; KR-bg starts KR in a second invocation once B1 has passed
ALL="setup DERISK I1 CHB B1 AX BR KR-bg EXP CTL K1N-cl K1C C4 K1N-main C3 K1-cl K1-main K1N-cert K1-cert"
[ $# -ge 1 ] || { sed -n '2,52p' "$SELF"; exit 2; }
[ -x /usr/bin/time ] || { apt-get update -qq >/dev/null 2>&1; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq time >/dev/null 2>&1; }
[ -x /usr/bin/time ] || { echo "no /usr/bin/time and it could not be installed"; exit 2; }
log "invoked: $* (pid $$; audit ${AUDIT_SHA:-unset}; deadline ${DEADLINE:-none}; script $(sha256sum "$SELF" | cut -c1-16))"
for g in "$@"; do
  if [ "$g" = all ]; then
    for a in $ALL; do
      # S-4: after a failed B1 only the seal runs; S-1/S-8: the stop file and the deadline are honoured inside run()
      if [ -e $STOP ] && [ -f $R/B1.exit ] && [ "$(cat $R/B1.exit)" != 0 ]; then break; fi
      group $a
    done
    seal
  else group "$g"; fi
done
log "invocation done: $*"
