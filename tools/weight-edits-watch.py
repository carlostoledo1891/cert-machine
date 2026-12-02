#!/usr/bin/env python3
"""weight-edits-watch.py: the desk's pull loop for one pod session of the weight-edits lane
(notes/weight-edits-2026-11-29/PREREG-draft.md, "Stop rules": the desk pulls every 5 minutes and deletes the pod when
the run completes, or at DEADLINE + 900 s). It calls Stage 3's pull.py (pinned in corpus/weight-edits/CODE.sha256,
unchanged) once per round, appends one line per pull to <RUN_DIR>/../watch-<session>.log, and EXITS when the desk has
something to do, so that the control session is woken:

  exit 0   the pod's phase is "complete"                          -> last pull, delete the pod, record the spend
  exit 2   the phase starts with "FAILED"                         -> read _setup.out / _phase.log, pull, delete
  exit 3   DEADLINE + 900 s has passed                            -> last pull, delete the pod
  exit 4   --until matched the phase, or the phase's arm changed  -> a milestone: read the balance, start again
  exit 5   --max-wait seconds passed with no milestone            -> read the balance, start again
  exit 6   the pod did not answer for --dead seconds              -> look at the pod (get-pod, its logs)

It holds no RunPod credential: the balance read and the delete are the control session's (its RunPod tools). The
balance is therefore read at every exit of this loop, not at every pull (amendment A2 of the rules says so).
Python standard library only.

usage: python3 tools/weight-edits-watch.py POD_ID RUN_DIR --deadline EPOCH [--every 300] [--max-wait 1800]
                                           [--until REGEX] [--dead 900]
MIT"""
import argparse
import os
import re
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "instruments", "qwen-self-rewriting", "stage3"))
import pull  # noqa: E402  (Stage 3's desk pull, unchanged)


def arm_of(phase):
    m = re.match(r"arm ([^:]+):", phase or "")
    return m.group(1) if m else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pod")
    ap.add_argument("run_dir")
    ap.add_argument("--deadline", type=float, required=True)
    ap.add_argument("--every", type=int, default=300)
    ap.add_argument("--max-wait", type=int, default=1800)
    ap.add_argument("--until")
    ap.add_argument("--dead", type=int, default=900)
    a = ap.parse_args()
    if not a.pod.isalnum():
        sys.exit("a pod id is alphanumeric")
    os.makedirs(a.run_dir, exist_ok=True)
    log = os.path.join(os.path.dirname(os.path.abspath(a.run_dir)), "watch-%s.log" % os.path.basename(os.path.abspath(a.run_dir)))
    t0, last_ok, first_arm, seen_phase = time.time(), time.time(), None, False

    def say(msg):
        line = "%s %s" % (time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), msg)
        print(line, flush=True)
        with open(log, "a") as f:
            f.write(line + "\n")

    while True:
        phase = None
        try:
            phase, stale = pull.once(a.pod, a.run_dir)
            last_ok = time.time()
            say("pod %s phase: %s (stale files %d)" % (a.pod, phase, stale))
        except Exception as e:  # noqa: BLE001  the proxy answers 404/502 until the pod serves /results
            say("pod %s no answer: %s" % (a.pod, str(e)[:160]))
        now = time.time()
        if phase == "complete":
            sys.exit(0)
        if phase and phase.startswith("FAILED"):
            sys.exit(2)
        if now >= a.deadline + 900:
            say("DEADLINE + 900 s has passed")
            sys.exit(3)
        if phase:
            if a.until and re.search(a.until, phase):
                sys.exit(4)
            arm = arm_of(phase)
            if seen_phase and arm != first_arm:
                sys.exit(4)
            if not seen_phase:
                seen_phase, first_arm = True, arm
        if now - t0 >= a.max_wait:
            sys.exit(5)
        if now - last_ok >= a.dead:
            say("no answer for %d s" % a.dead)
            sys.exit(6)
        time.sleep(a.every)


if __name__ == "__main__":
    main()
