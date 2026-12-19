#!/usr/bin/env python3
"""Run solver/complete.py on every finish task and write results/ladder.csv.

Usage: python3 solver/ladder.py [max_steps_per_task] [tasks_in_parallel]

The solver sees only what the task shows (n, w, target, given.json). Each answer it finds is
checked with grade.py. The limit is a number of search steps, so the outcome column does not
depend on the machine; the processor seconds do.
"""
import csv, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
limit = sys.argv[1] if len(sys.argv) > 1 else "300000000"
jobs = int(sys.argv[2]) if len(sys.argv) > 2 else 1
tasks = [t for t in json.load(open(os.path.join(ROOT, "registry.json")))["tasks"] if t["kind"] == "finish"]
tasks.sort(key=lambda t: (t["n"], -t["given"]))
out = os.path.join(ROOT, "results", "ladder.csv")
fields = ["task", "points", "sets_shown", "sets_wanted", "candidate_sets", "solver_outcome",
          "search_steps", "attempts", "search_cpu_seconds", "step_limit", "answer_passes_grader"]
tmp = tempfile.mkdtemp()

def one(t):
    given = os.path.join(ROOT, "tasks", t["name"], "environment", "given.json")
    ans = os.path.join(tmp, t["name"] + ".json")
    p = subprocess.run([sys.executable, os.path.join(ROOT, "solver", "complete.py"), str(t["n"]), str(t["w"]),
                        str(t["target"]), given, ans, limit], capture_output=True, text=True)
    r = json.loads(p.stdout.strip().splitlines()[-1])
    graded = ""
    if p.returncode == 0:
        g = subprocess.run([sys.executable, os.path.join(ROOT, "grade.py"), str(t["n"]), str(t["w"]),
                            str(t["target"]), ans, given], capture_output=True, text=True)
        graded = "yes" if json.loads(g.stdout)["pass"] else "no"
    row = dict(task=t["name"], points=t["n"], sets_shown=t["given"], sets_wanted=t["target"],
               candidate_sets=r["candidates"] if r.get("reason") != "candidate limit reached" else "1000000 or more",
               solver_outcome=r.get("outcome", r.get("reason", "")), search_steps=r.get("search_steps", ""),
               attempts=r.get("attempts", ""),
               search_cpu_seconds=r.get("search_cpu_seconds", ""), step_limit=limit,
               answer_passes_grader=graded)
    print(row, flush=True)
    return row

subprocess.check_call([os.environ.get("CXX", "c++"), "-O2", "-std=c++17", "-o",
                       os.path.join(ROOT, "solver", "pick"), os.path.join(ROOT, "solver", "pick.cpp")])
with ThreadPoolExecutor(jobs) as ex:
    rows = list(ex.map(one, tasks))
with open(out, "w", newline="") as f:
    w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(rows)
