#!/usr/bin/env bash
# run.sh — one pod session of the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md): ONE H200 SXM pod,
# image vllm/vllm-openai:v0.33.0, under the session's ceiling. The session's kind (1a, 1b, 1c, 2, 3) and its steps are a
# committed manifest; plan.py decides every step, this script executes. It generates and records; it grades only for
# the mechanical choices on the pod (1b's confirmations, 1c's self arm); the desk regrades everything (record.py). The
# pod holds no credential of ours and pushes nothing: the desk pulls $R (port 8000, read-only) with Stage 3's pull.py.
#
# start command (entrypoint /bin/bash -c; the image has python3):
#   python3 -c "import urllib.request as u;u.urlretrieve('https://raw.githubusercontent.com/carlostoledo1891/cert-machine/<AUDIT_SHA>/instruments/weight-edits/run.sh','/run.sh')" && bash /run.sh
# env (all required): AUDIT_SHA; PRICE_PER_HOUR (read at the create); POD_START_EPOCH (`date +%s` just BEFORE the
#   create); CAP_USD (the session's ceiling; must equal the manifest's); MANIFEST (a repo path); MANIFEST_SHA (its
#   sha256); CODE_LIST_SHA (the sha256 of corpus/weight-edits/CODE.sha256; for sessions 2 and 3 the one FINALISTS.json
#   froze). Optional: SELF_DELETE (default 1). There is no code-source override (A3-6).
#
# Order (the red-team's A6-4): the deadline and the self-delete timer start FIRST, from the environment alone, before any
# fetch. DEADLINE = POD_START + 3600 CAP_USD / PRICE - 900 s; at DEADLINE the stop file is written and the server killed;
# at DEADLINE + 840 s the pod asks RunPod to delete itself (its own key, kept in this shell), retrying every 60 s until
# a 2xx. Any failure before the run completes (a fetch, a code hash, setup, the plan) writes its status, leaves 600 s
# for one desk pull, then deletes the pod: no branch waits forever.
# Session 3 runs an arm's test-2, then its MATH-500, one after the other (B2-5); dev arms run their sets at once.
# Per arm (plan.py "arm"): build (apply_family.py; a no-op is refused) -> P2 (verify_family_torch.py, torch) -> the
# duplicate check (plan.py) -> serve with THE declared line (no fallback: A9-1) -> K6 (greedy logprobs) -> generate every
# set of the arm at once (Stage 3's client.py, unchanged: it sends one sampling dict with every request, and plan.py
# assert-sampling checks that dict against the declared settings first; a mismatch stops the session) -> stop the server ->
# the arm's own seal (_ARM-SEAL.sha256) -> the candidate's directory deleted. Math-Verify (a reading) runs after an arm
# on dev sets only (test generation files carry no answers: A8-4); its jobs are waited on by PID before the final seal.
# The final seal (_SEAL.sha256) is the last write of the sealed set (A9-3): every writer has exited or been killed; only
# _status.json, _index.json and _selfdelete.log are written after it, and they are outside the seal.
# The engine (P4): vllm serve DIR --served-model-name qwen --host 127.0.0.1 --port 8001 --dtype bfloat16
#   --max-model-len 34816|83968 --gpu-memory-utilization 0.92 --max-num-seqs 256 --seed 0 --generation-config vllm
#   --limit-mm-per-prompt {"image":0,"video":0}      (only DIR and the settings' max-model-len change)
set -uo pipefail
_KEY="${RUNPOD_API_KEY:-}"; _POD="${RUNPOD_POD_ID:-}"
unset RUNPOD_API_KEY RUNPOD_SECRET_KEY 2>/dev/null || true
: "${AUDIT_SHA:?}" "${PRICE_PER_HOUR:?}" "${POD_START_EPOCH:?}" "${CAP_USD:?}" "${MANIFEST:?}" "${MANIFEST_SHA:?}" "${CODE_LIST_SHA:?}"
SELF_DELETE="${SELF_DELETE:-1}"
export AUDIT_SHA MANIFEST MANIFEST_SHA CODE_LIST_SHA PYTHONUNBUFFERED=1 HF_HUB_DISABLE_TELEMETRY=1 VLLM_NO_USAGE_STATS=1 DO_NOT_TRACK=1
CODE_URL="https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA"
R=/results; W=/w; REPO=$W/repo; STATE=$R/_state.json; STOP=$W/STOP; PORT=8001; SRV=http://127.0.0.1:$PORT
WE=$REPO/instruments/weight-edits; S3=$REPO/instruments/qwen-self-rewriting/stage3
SH11=model.safetensors-00011-of-00011.safetensors
HDR=$REPO/corpus/qwen-self-rewriting/runs/stage1/py/headers/$SH11.header.json
mkdir -p $R $W

# --- 1. the deadline and the self-delete timer, from the environment alone (A6-4)
DEADLINE=$(python3 -c "import sys; print(int(float(sys.argv[1]) + 3600.0 * float(sys.argv[2]) / float(sys.argv[3]) - 900))" \
  "$POD_START_EPOCH" "$CAP_USD" "$PRICE_PER_HOUR") || exit 1
log() { echo "$(date -u +%FT%TZ) $*" >> $R/_phase.log; }
status() { python3 -c "
import json,sys,time
json.dump({'phase':sys.argv[1],'audit':sys.argv[2],'manifest':sys.argv[3],'price':float(sys.argv[4]),'pod_start':int(sys.argv[5]),
 'deadline':int(sys.argv[6]),'updated':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())},open(sys.argv[7]+'.tmp','w'))
" "$1" "$AUDIT_SHA" "$MANIFEST" "$PRICE_PER_HOUR" "$POD_START_EPOCH" "$DEADLINE" "$R/_status.json" && mv $R/_status.json.tmp $R/_status.json; }
delete_pod() {   # retries every 60 s until RunPod answers 2xx; writes only _selfdelete.log (outside the seal)
  while true; do
    if [ "$SELF_DELETE" = 1 ] && [ -n "$_KEY" ] && [ -n "$_POD" ]; then
      code=$(python3 -c "
import urllib.request,sys
r=urllib.request.Request('https://rest.runpod.io/v1/pods/'+sys.argv[1],method='DELETE',headers={'Authorization':'Bearer '+sys.argv[2]})
try: print(urllib.request.urlopen(r,timeout=30).status)
except Exception as e: print(getattr(e,'code','error'))" "$_POD" "$_KEY" 2>/dev/null)
      echo "$(date -u +%FT%TZ) DELETE -> $code" >> $R/_selfdelete.log
      case "$code" in 2??) return 0;; esac
    else   # B6-2: nothing to retry with; say so once and stop looping (the desk deletes the pod)
      echo "$(date -u +%FT%TZ) no pod key or id (or SELF_DELETE=0): the desk must delete the pod" >> $R/_selfdelete.log
      return 1
    fi
    sleep 60
  done
}
( while [ $(date +%s) -lt $((DEADLINE + 840)) ]; do sleep 20; done; delete_pod ) &
SELFDEL_PID=$!
fail() {   # a failure before the run completes: status, 600 s for one pull, then the pod deletes itself
  status "FAILED: $*"; log "FAILED: $*"
  (cd $R && nohup python3 -m http.server 8000 --bind 0.0.0.0 > /dev/null 2>&1 &) 2>/dev/null
  sleep 600; delete_pod; exit 1
}
watchdog() {   # the stop at DEADLINE; the pull index every 60 s once the code is on disk
  while true; do
    [ -f $S3/state.py ] && python3 $S3/state.py index --root $R 2>/dev/null
    if [ $(date +%s) -ge $DEADLINE ] && [ ! -e $W/CAPPED ]; then
      touch $STOP $W/CAPPED; log "DEADLINE reached: stop file written, the server is stopped"
      pkill -TERM -f "[v]llm serve" 2>/dev/null; sleep 20; pkill -KILL -f "[v]llm serve" 2>/dev/null
    fi
    sleep 60
  done
}
watchdog &
WATCH_PID=$!
status starting
log "deadline $DEADLINE; self-delete from $((DEADLINE + 840)) (cap US\$$CAP_USD at US\$$PRICE_PER_HOUR/h)"
(cd $R && nohup python3 -m http.server 8000 --bind 0.0.0.0 > /dev/null 2>&1 &)

# --- 2. the code list at its frozen hash, then setup (P1, P3, G0, F0 and the P2 controls); this runner must equal run.sh
mkdir -p $REPO/corpus/weight-edits
python3 -c "import urllib.request as u,sys; u.urlretrieve(sys.argv[1], sys.argv[2])" "$CODE_URL/corpus/weight-edits/CODE.sha256" \
  $REPO/corpus/weight-edits/CODE.sha256 || fail "fetch CODE.sha256"
[ "$(sha256sum $REPO/corpus/weight-edits/CODE.sha256 | cut -c1-64)" = "$CODE_LIST_SHA" ] || fail "CODE.sha256 is not the frozen code list"
SETUP_SHA=$(awk '$2 == "instruments/weight-edits/setup.sh" {print $1}' $REPO/corpus/weight-edits/CODE.sha256)
python3 -c "import urllib.request as u,sys; u.urlretrieve(sys.argv[1], sys.argv[2])" "$CODE_URL/instruments/weight-edits/setup.sh" $W/setup.sh || fail "fetch setup.sh"
[ -n "$SETUP_SHA" ] && [ "$(sha256sum $W/setup.sh | cut -c1-64)" = "$SETUP_SHA" ] || fail "setup.sh differs from CODE.sha256"
status "setup"
bash $W/setup.sh > $R/_setup.out 2>&1
tail -1 $R/_setup.out | grep -q "SETUP-OK" || fail "setup (see _setup.out); no step runs"
cmp -s "$0" $WE/run.sh || fail "this runner differs from run.sh at AUDIT_SHA (A3-6)"
python3 $WE/plan.py init --manifest $REPO/$MANIFEST --state $STATE --price "$PRICE_PER_HOUR" --start "$POD_START_EPOCH" \
  --cap "$CAP_USD" --repo $REPO --results $R --stop-file $STOP > $R/_plan-init.json 2>&1 || fail "the plan refused the manifest (_plan-init.json)"
[ "$(python3 -c "import json; print(int(json.load(open('$STATE'))['deadline']))")" = "$DEADLINE" ] || fail "the plan's deadline differs from the runner's"

# --- 3. the engine: one declared line, only the weights' directory and the settings' max-model-len change (P4)
SERVER_PID=""; SERVE_S=0; MV_PIDS=()
serve() {   # $1 model dir, $2 max-model-len, $3 log, $4 tag for _serve_args.txt
  local dir=$1 mml=$2 lg=$3 tag=$4 t0=$(date +%s)
  local args=(--served-model-name qwen --host 127.0.0.1 --port $PORT --dtype bfloat16 --max-model-len $mml
              --gpu-memory-utilization 0.92 --max-num-seqs 256 --seed 0 --generation-config vllm
              --limit-mm-per-prompt '{"image":0,"video":0}')
  log "serve $dir ($tag)"
  setsid vllm serve "$dir" "${args[@]}" > "$lg" 2>&1 < /dev/null &
  SERVER_PID=$!
  while [ $(( $(date +%s) - t0 )) -lt 2400 ] && kill -0 $SERVER_PID 2>/dev/null && [ ! -e $STOP ]; do
    if python3 -c "import urllib.request as u; u.urlopen('$SRV/health', timeout=5)" 2>/dev/null; then
      printf '%s\t%s\n' "$tag" "vllm serve $dir ${args[*]}" >> $R/_serve_args.txt
      SERVE_S=$(( $(date +%s) - t0 )); log "server up in $SERVE_S s ($tag)"; return 0
    fi
    sleep 10
  done
  stop_server; log "the declared serve line did not start a server ($tag); no fallback"; return 1
}
stop_server() {
  [ -n "$SERVER_PID" ] && kill -TERM -- -$SERVER_PID 2>/dev/null; pkill -TERM -f "[v]llm serve" 2>/dev/null
  for i in $(seq 1 30); do pgrep -f "[v]llm serve" > /dev/null || break; sleep 4; done
  pkill -KILL -f "[v]llm serve" 2>/dev/null
  for i in $(seq 1 30); do
    used=$(nvidia-smi --query-gpu=memory.used --format=csv,noheader,nounits 2>/dev/null | head -1)
    [ "${used:-0}" -lt 2000 ] && break; sleep 4
  done
  SERVER_PID=""
}
jget() { python3 -c "import json,sys; d=json.loads(sys.argv[1]); v=d.get(sys.argv[2]); print(json.dumps(v) if isinstance(v,(dict,list)) else ('' if v is None else str(v).lower() if isinstance(v,bool) else v))" "$1" "$2"; }
setf() { python3 -c "import json,sys; print(json.loads(sys.argv[1])[int(sys.argv[2])][sys.argv[3]])" "$1" "$2" "$3"; }
report() { python3 $WE/plan.py report --state $STATE "$@"; }
fingerprint() { mkdir -p "$(dirname "$1")"; python3 $S3/client.py --fingerprint --server $SRV --out "$1" >> $R/_client.log 2>&1; }
arm_seal() { (cd "$1" && find . -type f ! -name '_ARM-SEAL.sha256' -print0 | sort -z | xargs -0 sha256sum > _ARM-SEAL.sha256); }

run_arm() {
  local a=$1 label weights mml cand dir t0 out rc
  label=$(jget "$a" label); weights=$(jget "$a" weights); mml=$(jget "$a" max_model_len); cand=$(jget "$a" candidate)
  local d=$R/arms/$label; mkdir -p $d/p2
  dir=$W/base
  if [ "$weights" = candidate ]; then
    dir=$W/cand/$label; t0=$(date +%s)
    status "arm $label: building"
    python3 $WE/apply_family.py build --cand "$cand" --base $W/base --out $dir --record $d/p2/apply.json \
      --header $HDR --pins $REPO/corpus/weight-edits/F0-TENSORS.json > $d/p2/apply.log 2>&1; rc=$?
    if [ $rc = 3 ]; then report --event noop > /dev/null; rm -rf $dir; return; fi
    if [ $rc != 0 ]; then report --event build_refused > /dev/null; rm -rf $dir; return; fi
    if ! python3 $WE/verify_family_torch.py $W/base $dir "$cand" $d/p2/second-reader.json > $d/p2/second-reader.log 2>&1; then
      report --event p2_failed > /dev/null; rm -rf $dir; return; fi
    cp "$cand" $d/candidate.json
    out=$(report --event built --build-s $(( $(date +%s) - t0 )))
    if [ "$(jget "$out" duplicate)" = true ]; then rm -rf $dir; return; fi
  fi
  status "arm $label: starting the server"
  if ! serve $dir $mml $d/_server.log "$label $(jget "$a" settings)"; then report --event server_failed > /dev/null; rm -rf $W/cand/$label; return; fi
  report --event server_up --serve-s $SERVE_S > /dev/null
  fingerprint "$(jget "$a" fingerprint)"
  out=$(report --event k6); log "K6 $label: $out"
  if [ "$(jget "$out" refused)" = true ]; then stop_server; rm -rf $W/cand/$label; return; fi
  status "arm $label: generating"
  local pids=() sampling sets n i
  sampling=$(jget "$a" sampling); sets=$(jget "$a" sets)
  python3 $WE/plan.py assert-sampling --settings "$(jget "$a" settings)" --sampling "$sampling" >> $R/_phase.log \
    || { stop_server; fail "the arm's sampling differs from the declared settings (A9-1): $label"; }
  n=$(python3 -c "import json,sys; print(len(json.loads(sys.argv[1])))" "$sets")
  local inorder=0; case "$sets" in *'"test-'*) inorder=1;; esac   # session 3: test-2, then MATH-500 (B2-5)
  rc=0
  for i in $(seq 0 $((n - 1))); do
    python3 $S3/client.py --server $SRV --model-dir $dir --draw "$(setf "$sets" $i file)" --arm "$label/$(setf "$sets" $i name)" \
      --sampling "$sampling" --out $d/$(setf "$sets" $i name) --deadline $DEADLINE --stop-file $STOP \
      >> $d/_client-$(setf "$sets" $i name).log 2>&1 &
    if [ $inorder = 1 ]; then wait $! || rc=$?; else pids+=($!); fi
  done
  for p in "${pids[@]}"; do wait $p || rc=$?; done
  stop_server
  report --event arm_done --rc $rc > /dev/null
  arm_seal $d
  status "arm $label: finished (client exit $rc)"
  for i in $(seq 0 $((n - 1))); do
    local name; name=$(setf "$sets" $i name)
    case "$name" in dev-*) ;; *) continue;; esac   # test generation files carry no answers (A8-4)
    if [ -d $W/mvlib ]; then
      PYTHONNOUSERSITE=1 python3 $S3/mv_grade.py $W/mvlib "$(setf "$sets" $i file)" $d/$name/responses.jsonl $d/$name/mv.jsonl > $d/$name/_mv.log 2>&1 &
      MV_PIDS+=($!)
    fi
  done
  rm -rf $W/cand/$label
}

run_fp() {
  local a=$1
  status "$(jget "$a" do): serving the base"
  if ! serve $W/base $(jget "$a" max_model_len) $R/_server-fp.log "base-fingerprint $(jget "$a" settings)"; then report --event server_failed > /dev/null; return; fi
  report --event server_up --serve-s $SERVE_S > /dev/null
  fingerprint "$(jget "$a" fingerprint)"
  log "K6 base: $(report --event k6)"
  stop_server
  report --event fp_done > /dev/null
}

run_self() {
  local a=$1 rnd; rnd=$(jget "$a" round)
  mkdir -p $R/self/$rnd
  status "self round $rnd: serving the base"
  if ! serve $W/base $(jget "$a" max_model_len) $R/_server-self-$rnd.log "base-self-$rnd S32"; then report --event server_failed > /dev/null; return; fi
  report --event server_up --serve-s $SERVE_S > /dev/null
  fingerprint "$(jget "$a" fingerprint)"
  log "K6 base: $(report --event k6)"
  status "self round $rnd: proposing"
  python3 $WE/self_propose.py --inputs "$(jget "$a" inputs)" --server $SRV --model-dir $W/base --out $R/self/$rnd \
    --base-shard $W/base/$SH11 --header $HDR --deadline $DEADLINE --stop-file $STOP \
    > $R/self/$rnd/_propose.log 2>&1 || log "self round $rnd: self_propose.py exited non-zero"
  [ -f $R/self/$rnd/admission.json ] || echo '{"slots": [], "refused": "self_propose.py wrote no admission"}' > $R/self/$rnd/admission.json
  stop_server
  report --event self_done > /dev/null
}

# --- 4. the steps
ENDSTATE=complete
while true; do
  a=$(python3 $WE/plan.py next --state $STATE) || { log "plan.py next failed"; ENDSTATE="FAILED: plan.py next"; break; }
  log "next: $(echo "$a" | cut -c1-300)"
  case "$(jget "$a" do)" in
    arm) run_arm "$a" ;;
    fingerprint_base|refingerprint_base) run_fp "$a" ;;
    self_round) run_self "$a" ;;
    done) break ;;
    *) log "unexpected action: $a"; ENDSTATE="FAILED: unexpected action"; break ;;
  esac
done

# --- 5. the seal is the last write (A9-3): writers waited on by PID (killed at DEADLINE), the watchdog stopped, the
#        final lines written, then _SEAL.sha256; after it only _status.json, _index.json and _selfdelete.log change
for p in "${MV_PIDS[@]}"; do
  while kill -0 $p 2>/dev/null; do
    [ $(date +%s) -ge $DEADLINE ] && { kill -KILL $p 2>/dev/null; log "Math-Verify job $p killed at the deadline"; break; }
    sleep 5
  done
done
kill $WATCH_PID 2>/dev/null; wait $WATCH_PID 2>/dev/null
log "complete; sealing; the desk pulls, then deletes the pod (or the pod deletes itself at DEADLINE + 840 s)"
(cd $R && find . -type f ! -name '_SEAL.sha256' ! -name '_index.json*' ! -name '_status.json*' ! -name '_selfdelete.log' \
  -print0 | sort -z | xargs -0 sha256sum > _SEAL.sha256)
python3 $S3/state.py index --root $R
status "$ENDSTATE"   # B6-3: a planner failure is never written as complete
wait $SELFDEL_PID
