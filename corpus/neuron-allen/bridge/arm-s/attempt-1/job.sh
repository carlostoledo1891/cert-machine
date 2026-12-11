#!/bin/sh
# Arm S of PREREG-4 (corpus/neuron-allen/bridge/PREREG-4.md, section "Arm S"): the pinned job, OBSERVED ONLY.
# Run on the pod as: nohup sh /root/arms/job.sh > /root/arms/job.log 2>&1 &
# Each step appends "<date -u> stepN exit=<code>" to /root/arms/status.txt; a failed step stops the job
# (step 4 records per-sweep exceptions as observations and the manifest is still written).
set -u
W=/root/arms
OUT=$W/out
ST=$W/status.txt
mkdir -p "$OUT"
log() { echo "$(date -u +%Y-%m-%dT%H:%M:%SZ) $*" >> "$ST"; }
names() { python3 -c 'import os; print("\n".join(sorted(os.environ)))'; }

log "job start"

# Step 1: names (not values) of the environment; unset any name containing KEY, TOKEN, SECRET or PASSWORD
# (matched case-insensitively); stop if one remains.
log "step1 start"
names > "$OUT/env-names-before.txt"
: > "$OUT/env-names-unset.txt"
for n in $(grep -iE 'KEY|TOKEN|SECRET|PASSWORD' "$OUT/env-names-before.txt"); do
  unset "$n"
  echo "$n" >> "$OUT/env-names-unset.txt"
done
names > "$OUT/env-names-after.txt"
if grep -qiE 'KEY|TOKEN|SECRET|PASSWORD' "$OUT/env-names-after.txt"; then log "step1 exit=1 (a name remains)"; exit 1; fi
log "step1 exit=0"

# Step 2: git if needed; the pinned AllenSDK commit and h5py 3.16.0 in a venv; pip freeze saved and hashed;
# the four installed SDK files hashed against the pins.
log "step2a start (git)"
if command -v git > /dev/null 2>&1; then rc=0; else
  apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y -q --no-install-recommends git ca-certificates; rc=$?
fi
log "step2a exit=$rc"; [ "$rc" = 0 ] || exit 1
git --version > "$OUT/git-version.txt" 2>&1
log "step2b start (venv + pip install)"
python3 -m venv "$W/venv" && "$W/venv/bin/pip" install --no-cache-dir \
  "allensdk @ git+https://github.com/AllenInstitute/AllenSDK@a56bd8ea7613a812334602b64746cdd30c325a96" h5py==3.16.0
rc=$?
log "step2b exit=$rc"; [ "$rc" = 0 ] || exit 1
"$W/venv/bin/pip" freeze > "$OUT/pip-freeze.txt"; rc=$?
sha256sum "$OUT/pip-freeze.txt" > "$OUT/pip-freeze.sha256"
python3 --version > "$OUT/python-version.txt" 2>&1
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

# Step 5: the manifest.
"$W/venv/bin/python" "$W/job.py" manifest > /dev/null; rc=$?
log "step5 exit=$rc"
log "job end"
exit $rc4
