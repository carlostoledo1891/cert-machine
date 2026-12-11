"""PREREG-R2 Amendment 1: the job runner on a pod. Standard library only; runs in the pod's venv-r2 Python.

  podjob.py <root> <workers>

Watches <root>/q/ for job files (<id>.json: {"id", "prio", "argv", "out", "cwd"}), runs each job once, at most
<workers> at a time, lowest (prio, id) first, and writes <root>/done/<id>.json when it ends: exit status, the child's
user + system CPU nanoseconds and wall nanoseconds read exactly as run_confirm.run_rusage reads them (os.wait4), start
and end in UTC, and the host's CPU model. The job's stdout and stderr go to the file "out", as in run_rusage.
The environment is the pod's, with the one-thread variables run_confirm.ENV sets. A job never runs twice: its file is
moved to <root>/run/ before it starts. A timing pod runs with <workers> = 1, so one process at a time (PREREG-R2).
One daemon per pod: it holds an exclusive lock on <root>/podjob.lock (a second one exits 3), and every 10 s it writes
<root>/alive.json (its pid, its worker count, the time and the jobs running), the Mac's handshake.
"""
import fcntl
import json
import os
import socket
import subprocess
import sys
import threading
import time

ROOT, WORKERS = sys.argv[1], int(sys.argv[2])
Q, RUN, DONE = (os.path.join(ROOT, d) for d in ("q", "run", "done"))
for d in (Q, RUN, DONE):
    os.makedirs(d, exist_ok=True)
ENV = dict(os.environ, PYTHONDONTWRITEBYTECODE="1", OMP_NUM_THREADS="1", MKL_NUM_THREADS="1",
           OPENBLAS_NUM_THREADS="1", VECLIB_MAXIMUM_THREADS="1", NUMEXPR_NUM_THREADS="1")
CPU = sorted({l.split(":", 1)[1].strip() for l in open("/proc/cpuinfo") if l.startswith("model name")})
lock = threading.Lock()
LOCKF = open(os.path.join(ROOT, "podjob.lock"), "w")
try:
    fcntl.flock(LOCKF, fcntl.LOCK_EX | fcntl.LOCK_NB)
except OSError:
    sys.exit(3)
running = set()


def utc():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


def take():
    with lock:
        jobs = []
        for f in os.listdir(Q):
            if f.endswith(".json"):
                try:
                    j = json.load(open(os.path.join(Q, f)))
                except ValueError:
                    continue   # still being written (the Mac writes .tmp and renames, so this is rare)
                jobs.append((j.get("prio", 0), j["id"], f, j))
        if not jobs:
            return None
        jobs.sort(key=lambda t: (t[0], t[1]))
        _, _, f, j = jobs[0]
        os.rename(os.path.join(Q, f), os.path.join(RUN, f))
        return j


def run(j):
    running.add(j["id"])
    os.makedirs(os.path.dirname(j["out"]), exist_ok=True)
    start = utc()
    w0 = time.perf_counter_ns()
    with open(j["out"], "w") as fo:
        p = subprocess.Popen(j["argv"], stdout=fo, stderr=subprocess.STDOUT, env=ENV, cwd=j.get("cwd") or None)
        _, status, ru = os.wait4(p.pid, 0)
    wall = time.perf_counter_ns() - w0
    rec = {"id": j["id"], "exit": os.waitstatus_to_exitcode(status),
           "cpu_ns": int((ru.ru_utime + ru.ru_stime) * 1e9), "wall_ns": wall, "start": start, "end": utc(),
           "cpu_model": CPU, "host": socket.gethostname(), "loadavg_end": os.getloadavg(), "argv": j["argv"]}
    tmp = os.path.join(DONE, j["id"] + ".json.tmp")
    with open(tmp, "w") as f:
        json.dump(rec, f, sort_keys=True)
    os.rename(tmp, os.path.join(DONE, j["id"] + ".json"))
    running.discard(j["id"])


def alive():
    while True:
        tmp = os.path.join(ROOT, "alive.json.tmp")
        with open(tmp, "w") as f:
            json.dump({"pid": os.getpid(), "workers": WORKERS, "time": utc(), "running": sorted(running)}, f)
        os.rename(tmp, os.path.join(ROOT, "alive.json"))
        time.sleep(10)


def worker():
    while True:
        j = take()
        if j is None:
            if os.path.exists(os.path.join(ROOT, "STOP")):
                return
            time.sleep(3)
            continue
        try:
            run(j)
        except Exception as e:   # recorded as a failed job; the Mac decides what it means
            with open(os.path.join(DONE, j["id"] + ".json"), "w") as f:
                json.dump({"id": j["id"], "exit": -1, "error": repr(e), "end": utc()}, f)


threading.Thread(target=alive, daemon=True).start()
ts = [threading.Thread(target=worker) for _ in range(WORKERS)]
for t in ts:
    t.start()
for t in ts:
    t.join()
