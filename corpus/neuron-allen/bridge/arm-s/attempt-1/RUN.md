# Arm S run record (PREREG-4, "Arm S", observed only)

Written by a Claude agent (model opus) as it ran; times are date -u read in the command that wrote each line.
Nothing here is a verdict; no output was compared with anything, no spike detected, no voltage summarised.

## Before launch

- 2026-12-10T23:40:34Z list-pods: {"pods":[]} (none existed)
- Catalog read (get-cpu-type cpu3g, POD, 4 vCPU): General Purpose, securePerVcpu US$0.04, availability HIGH; 4 vCPU = US$0.16/hour. Ceiling US$2 (operator).
- Image digest read anonymously from Docker Hub at 2026-12-10T23:38:58Z: python:3.12-slim index = sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016; the pod is launched with python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016.
- Job script (the only thing sent from the Mac), hashed before upload:
  - job.py sha256 ba91505bd201d69d0925a7aaa1ae7d5bc91d517a1ed92ce4aba429f5207637d9
  - job.sh sha256 d9866222cdb669e4fcc3424bf629ae8dcb5ca75880597f498ff4fe08b0d745f4
  - uploaded as gzip -9n | base64 in one exec-pod argv each, decoded on the pod, re-hashed there.
- SDK pins (NWB-PINS.json allensdk.files) and data pins (NWB-PINS.json selected[].nwb/config, equal to DATA-PINS.json models[0] and models[177] config) are embedded in job.py.
- Transfer off the pod: exec-pod caps output at 1 MiB and every byte of it enters the agent's context, so the large
  .npy files (stimulus and voltage, ~88 MB raw) cannot move through exec-pod. The pod is created with one exposed
  port, 8000/http (RunPod proxy); after the job, a python http.server is started on it serving only a copy of the
  outputs under a directory named by 32 random hex characters, the files are fetched with curl on the Mac, the server
  is killed, and every sha256 is checked against the manifest. No credential is involved in either direction.
- out/ is git-ignored by arm-s/.gitignore: the arrays derive from Allen Institute files (non-commercial terms: linked, not republished).

## Commands (exec-pod, one argv per call) and exit codes

- 2026-12-10T23:40:45Z create-pod returned (clock read 2026-12-10T23:40:35Z just before the call): id **3c0aq4gesc3l91**, name arm-s-prereg4, SECURE, cpu3g 4 vCPU 16 GB, EU-RO-1, cost 0.16 US$/h, disk 20 GB, env {}, mounts {}, registry null, ports [8000/http], startSsh false, startJupyter false, entrypoint sleep infinity, image python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016; platform createdAt 2026-12-10T23:40:41.822Z.
- 2026-12-10T23:47:23Z exec-pod (env/uname probe) answered 409 'Pod container is starting, retry shortly' on every try from 23:40:45Z to now (9 tries); get-pod says RUNNING, restarts.count 0; stream-pod-logs timed out upstream (4 tries).
- 2026-12-10T23:49:13Z still 409 at 23:49:05Z; pod-action restart (the one retry) returned RUNNING, startedAt 2026-12-10T23:49:10.179Z.
- 2026-12-10T23:52:11Z still 409 at 23:52Z (11 min after create, 3 min after restart). update-pod on the SAME pod: image reference changed from 'python:3.12-slim@sha256:5b5f…' (tag plus digest) to 'python@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016' (the same digest, digest-only form), on the guess that the host could not pull the tag-plus-digest form. No other field changed.
- 2026-12-10T23:55:29Z get-pod at 23:54Z: status RUNNING, runtime null, startedAt unchanged (23:49:10.179Z) after the image update; a second restart to apply the update was refused by the session's permission layer (a second retry), and the brief allows one. exec-pod still 409 'container is starting' at 23:55:2xZ. Decision: stop here, delete the pod. The job never started: no step ran, no file was uploaded, nothing was fetched or computed.
- 2026-12-10T23:55:40Z delete-pod 3c0aq4gesc3l91 answered 204 (called just after 23:55:29Z); list-pods then returned {"pods":[]}.

## Spend

Pod 3c0aq4gesc3l91, cpu3g 4 vCPU at US$0.16/hour, from createdAt 2026-12-10T23:40:41.822Z to deletion about 23:55:35Z: 0.2496 h x 0.16 = US$ 0.0399 (upper bound; billing may round). Ceiling US$2.

## Outcome

Arm S did not run. The pod never brought its container up for exec (409 'Pod container is starting' for ~15 minutes,
through one restart and one change of the image reference to the digest-only form); get-pod reported RUNNING with
runtime null throughout, and the log stream timed out upstream on every call. Per PREREG-4, a failure of S is an
observation, not a REFUSED item: no verdict depends on arm S.

Steps: 1 not run; 2 not run; 3 not run; 4 not run; 5 not run. No manifest exists. No pin was checked on the pod
(the SDK and data pins are embedded in job.py, unexercised). job.py and job.sh were never uploaded.

What a rerun needs (not done here; the brief allows one pod): the operator's word for a second pod. Likely causes, not
established: the host could not pull or start the image in that form, or the 'sleep infinity' entrypoint override,
on EU-RO-1. A rerun could leave dataCenterIds open or set another, and keep the digest-only image form from the start.
