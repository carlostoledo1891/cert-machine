"""Write the confirmation's input files (PREREG-NET, Boolean suite): tasks.json, seeds-confirm.json,
partitions-confirm.json, configs.json, budgets.json. No training. Refuses to overwrite.
Usage: make_files.py <utc time read by date -u in the same command>"""
import hashlib
import json
import os
import random
import sys

import tasks

HERE = os.path.dirname(os.path.abspath(__file__))
now = sys.argv[1]
MASTER_SEED = 2026121102          # the sealed seed the confirmation seeds and partitions are drawn from
DEV_SEEDS = {101, 202, 303}
CONF_TASKS = ["parity4", "parity8", "parity12", "majority5", "mux6", "mixed8"]
WIDTHS = [8, 16, 32]
MODELS = ["H-BAND", "H-STEP", "RELU"]


def sha(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True).encode()).hexdigest()


rng = random.Random(MASTER_SEED)
seeds = []
while len(seeds) < 10:
    s = rng.randrange(1, 2 ** 31)
    if s not in DEV_SEEDS and s not in seeds:
        seeds.append(s)

task_rows = {}
for t in CONF_TASKS:
    n, f, _ = tasks.TASKS[t]
    X, y = tasks.table(t)
    task_rows[t] = {"n": n, "rows": 2 ** n, "generator": f.__name__ + " in tasks.py",
                    "row_rule": "row i: x_k = (i >> (k-1)) & 1, x1 the lowest bit",
                    "truth_table_sha256": sha({"X": X, "y": y})}


def part(seed, t):
    rows = list(range(2 ** tasks.TASKS[t][0]))
    h = hashlib.sha256(("%d:%s" % (seed, t)).encode()).hexdigest()
    random.Random(int(h, 16)).shuffle(rows)
    a, b = len(rows) // 2, len(rows) * 3 // 4
    return {"train": sorted(rows[:a]), "validation": sorted(rows[a:b]), "test": sorted(rows[b:])}


partitions = {str(s): {t: part(s, t) for t in CONF_TASKS} for s in seeds}

with open(os.path.join(HERE, "..", "pilot", "out", "attempt-1", "selection.json"), "rb") as f:
    selbytes = f.read()
sel = json.loads(selbytes)["selection"]
configs = {}
for m in MODELS:
    c = sel[m]["chosen"]["config"]
    kv = dict(p.split("=") for p in c.split(","))
    configs[m] = {"config": c, "lr": float(kv["lr"]), "tau": float(kv["tau"]) if "tau" in kv else None,
                  "scale": float(kv["scale"]) if "scale" in kv else 1.0, "init": kv.get("init", "default"),
                  "step_budget": sel[m]["confirmation_step_budget"]}

budgets = {"widths": WIDTHS, "parameter_count_rule": "n*w + w*w + 3*w + 1",
           "counts": {t: {str(w): task_rows[t]["n"] * w + w * w + 3 * w + 1 for w in WIDTHS} for t in CONF_TASKS}}

files = {
    "tasks.json": {"written": now, "tasks": task_rows},
    "seeds-confirm.json": {"written": now, "master_seed": MASTER_SEED,
                           "rule": "random.Random(master_seed).randrange(1, 2**31), skipping development seeds and repeats",
                           "seeds": seeds},
    "partitions-confirm.json": {"written": now,
                                "rule": "per seed and task: rows shuffled by random.Random(int(sha256('<seed>:<task>'))), then 50/25/25",
                                "partitions": partitions},
    "configs.json": {"written": now, "source": "pilot/out/attempt-1/selection.json",
                     "source_sha256": hashlib.sha256(selbytes).hexdigest(), "configs": configs},
    "budgets.json": dict(budgets, written=now),
}
for fn, obj in files.items():
    p = os.path.join(HERE, fn)
    if os.path.exists(p):
        sys.exit("refusing to overwrite " + fn)
for fn, obj in files.items():
    with open(os.path.join(HERE, fn), "w") as f:
        json.dump(obj, f, indent=1)
        f.write("\n")
    print("wrote", fn)
print("seeds", seeds)
print("configs", json.dumps(configs))
