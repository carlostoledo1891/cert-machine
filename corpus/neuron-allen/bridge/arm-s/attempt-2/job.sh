#!/bin/sh
# Arm S of PREREG-4 (corpus/neuron-allen/bridge/PREREG-4.md, section "Arm S", and its Amendment 1): the pinned job,
# OBSERVED ONLY. Attempt 2: a RunPod CPU base image (its own start command), Python 3.12 installed if missing,
# no server on the pod.
# Run on the pod as: nohup sh /root/arms/job.sh > /root/arms/job.log 2>&1 &
# Each step appends "<date -u> stepN exit=<code>" to /root/arms/status.txt; a failed step stops the job
# (step 4 records per-sweep exceptions as observations and the manifest is still written).
set -u
W=/root/arms
OUT=$W/out
ST=$W/status.txt
mkdir -p "$OUT"
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" >> "$ST"; }
names() { env -0 | sed -z 's/=.*//' | tr '\0' '\n' | sort -u; }

log "job start"

# Step 1: names (not values) of the environment; unset RUNPOD_API_KEY, RUNPOD_SECRET_KEY and any name containing
# KEY, TOKEN, SECRET or PASSWORD (matched case-insensitively); stop if one remains.
log "step1 start"
names > "$OUT/env-names-before.txt"
: > "$OUT/env-names-unset.txt"
for n in RUNPOD_API_KEY RUNPOD_SECRET_KEY $(grep -iE 'KEY|TOKEN|SECRET|PASSWORD' "$OUT/env-names-before.txt"); do
  if grep -qx "$n" "$OUT/env-names-before.txt"; then echo "$n" >> "$OUT/env-names-unset.txt"; fi
  unset "$n"
done
names > "$OUT/env-names-after.txt"
if grep -qiE 'KEY|TOKEN|SECRET|PASSWORD' "$OUT/env-names-after.txt"; then log "step1 exit=1 (a name remains)"; exit 1; fi
log "step1 exit=0"

# Step 2: Python 3.12 and git if missing; the pinned AllenSDK commit and h5py 3.16.0 in a venv; pip freeze saved and
# hashed; the four installed SDK files hashed against the pins.
log "step2a start (python3.12, venv, git)"
need=""
command -v python3.12 > /dev/null 2>&1 || need="$need python3.12"
python3.12 -c 'import venv, ensurepip' > /dev/null 2>&1 || need="$need python3.12-venv"
command -v git > /dev/null 2>&1 || need="$need git"
echo "apt packages needed:${need:- none}" > "$OUT/apt-needed.txt"
rc=0
if [ -n "$need" ]; then
  apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y -q --no-install-recommends $need ca-certificates; rc=$?
fi
log "step2a exit=$rc (needed:${need:- none})"; [ "$rc" = 0 ] || exit 1
git --version > "$OUT/git-version.txt" 2>&1
python3.12 --version > "$OUT/python-version.txt" 2>&1
log "step2b start (venv + pip install)"
python3.12 -m venv "$W/venv" && "$W/venv/bin/pip" install --no-cache-dir \
  "allensdk @ git+https://github.com/AllenInstitute/AllenSDK@a56bd8ea7613a812334602b64746cdd30c325a96" h5py==3.16.0
rc=$?
log "step2b exit=$rc"; [ "$rc" = 0 ] || exit 1
"$W/venv/bin/pip" freeze > "$OUT/pip-freeze.txt"; rc=$?
sha256sum "$OUT/pip-freeze.txt" > "$OUT/pip-freeze.sha256"
log "step2c exit=$rc (pip freeze)"; [ "$rc" = 0 ] || exit 1
"$W/venv/bin/python" "$W/job.py" hashsdk; rc=$?
log "step2d exit=$rc (SDK file pins)"; [ "$rc" = 0 ] || exit 1

# Step 3: the two NWB files and the two neuron_config.json files, fetched on the pod, held to their pins.
log "step3 start"
"$W/venv/bin/python" "$W/job.py" fetch; rc=$?
log "step3 exit=$rc"; [ "$rc" = 0 ] || exit 1

# Step 4: the six sweeps through exactly the SDK path.
log "step4 start"
"$W/venv/bin/python" "$W/job.py" run; rc4=$?
log "step4 exit=$rc4"

# Step 5: the manifest, and the small outputs bundled for the exec channel.
"$W/venv/bin/python" "$W/job.py" manifest > /dev/null; rc=$?
sha256sum "$W/small.tar.gz" > "$W/small.tar.gz.sha256" 2>&1
log "step5 exit=$rc"
log "job end"
exit $rc4
