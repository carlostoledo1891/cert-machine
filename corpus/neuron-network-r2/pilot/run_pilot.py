"""The pilot of network round 2, P1 and P2 (DEV-PROTOCOL-R2 sections 6 and 7). Mac only.

  run_pilot.py p1 <attempt_dir>      72 fits: 4 models x 6 configurations x 3 dev seeds at w = 64; then the pick
  run_pilot.py p2 <attempt_dir>      60 fits: 4 models at their P1 configuration x W x 3 dev seeds; then the widths

Each fit: train.py (round 1's torch venv) writes the export and the fit record; evalx.py (the flint venv, A's frozen
forward) writes the exact validation accuracy. Every fit is kept (D8): a fit that fails, or is non-finite, has its
line in fits.jsonl and scores accuracy 0. Times are read from date -u (D9). JOBS fits run at once, each one thread.

Configurations, in the protocol's order (a tie goes to the earlier one): learning rate in (1e-3, 3e-4), outer, times
the knob, inner, in the order the protocol lists it: tau in (1/2, 1/4, 1/10) for H-BAND and H-STEP, the initial
weight scale in (1/2, 1, 2) for RELU and HAT.
"""

import json
import os
import statistics
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
SCR = "/private/tmp/claude-501/s/750449882107/scratchpad"
PY_T = SCR + "/venv-torch/bin/python"
PY_R = SCR + "/venv-r2/bin/python"
MODELS = ["H-BAND", "H-STEP", "RELU", "HAT"]
PRIMARY = ["H-BAND", "RELU"]
LRS = ["1e-3", "3e-4"]
KNOBS = {"H-BAND": ["1/2", "1/4", "1/10"], "H-STEP": ["1/2", "1/4", "1/10"],
         "RELU": ["1/2", "1", "2"], "HAT": ["1/2", "1", "2"]}
W = [16, 32, 64, 128, 256]
JOBS = 6
HOME = os.path.expanduser("~")


def utc():
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip()


def configs(model):
    return [{"index": i, "lr": lr, "knob": k} for i, (lr, k) in enumerate((lr, k) for lr in LRS for k in KNOBS[model])]


def seeds():
    return json.load(open(os.path.join(HERE, "seeds-dev.json")))["seeds"]


def name(model, w, lr, knob, seed):
    return "%s-w%d-lr%s-k%s-s%d" % (model, w, lr, knob.replace("/", "_"), seed)


def run_fit(d, phase, model, w, cfg, seed):
    n = name(model, w, cfg["lr"], cfg["knob"], seed)
    row = {"phase": phase, "name": n, "model": model, "width": w, "config": cfg["index"], "lr": cfg["lr"],
           "knob": cfg["knob"], "seed": seed, "start": utc()}
    p = subprocess.run([PY_T, os.path.join(HERE, "train.py"), d, model, str(w), cfg["lr"], cfg["knob"], str(seed)],
                       capture_output=True, text=True)
    row["train_exit"] = p.returncode
    row["train_out"] = (p.stdout + p.stderr).replace(HOME, "~")[-2000:]
    fitp = os.path.join(d, n + ".fit.json")
    acc = 0
    if p.returncode == 0 and os.path.exists(fitp):
        fit = json.load(open(fitp))
        row["status"] = fit["status"]
        row["export_sha256"] = fit.get("export_sha256")
        row["train_wall_s"] = fit["train_wall_s"]
        row["float_val_correct"] = fit.get("float_val_correct")
        if fit["status"] == "done":
            q = subprocess.run([PY_R, os.path.join(HERE, "evalx.py"), os.path.join(d, n + ".export.json"), fitp,
                                os.path.join(d, n + ".exact.json")], capture_output=True, text=True)
            row["eval_exit"] = q.returncode
            row["eval_out"] = (q.stdout + q.stderr).replace(HOME, "~")[-2000:]
            if q.returncode == 0:
                ex = json.load(open(os.path.join(d, n + ".exact.json")))
                acc = ex["exact_val_correct"]
                row["float_exact_class_mismatches"] = ex["float_exact_class_mismatches"]
                row["exact_ties"] = ex["exact_ties"]
                row["eval_cpu_s"] = ex["cpu_s"]
            else:
                row["status"] = "error (REFUSED resources)"
    else:
        row["status"] = "error (REFUSED resources)"
    row["exact_val_correct"] = acc
    row["end"] = utc()
    return row


def run_matrix(d, phase, jobs):
    os.makedirs(d, exist_ok=True)
    log = open(os.path.join(d, "fits.jsonl"), "a")
    with open(os.path.join(HERE, "log.txt"), "a") as L:
        L.write("%s %s start: %d fits into %s\n" % (utc(), phase, len(jobs), os.path.relpath(d, HERE)))
    rows = []
    with ThreadPoolExecutor(JOBS) as ex:
        for row in ex.map(lambda j: run_fit(d, phase, *j), jobs):
            log.write(json.dumps(row, sort_keys=True) + "\n")
            log.flush()
            print(row["name"], row["status"], row["exact_val_correct"], flush=True)
            rows.append(row)
    with open(os.path.join(HERE, "log.txt"), "a") as L:
        L.write("%s %s end: %d fits, %d done\n" % (utc(), phase, len(rows), sum(r["status"] == "done" for r in rows)))
    return rows


def p1(d):
    fd = os.path.join(d, "p1")
    jobs = [(m, 64, c, s) for m in MODELS for c in configs(m) for s in seeds()]
    rows = run_matrix(fd, "P1", jobs)
    out = {"what": "P1's pick (DEV-PROTOCOL-R2 section 7): per model, the configuration with the highest summed exact "
                   "validation accuracy over the 3 development seeds at w = 64; a tie goes to the earlier "
                   "configuration; a non-finite or failed fit scores 0",
           "seeds": seeds(), "models": {}}
    for m in MODELS:
        table = []
        for c in configs(m):
            per = {r["seed"]: r["exact_val_correct"] for r in rows if r["model"] == m and r["config"] == c["index"]}
            table.append(dict(c, per_seed=[per[s] for s in seeds()], sum=sum(per.values())))
        best = max(table, key=lambda t: (t["sum"], -t["index"]))
        out["models"][m] = {"table": table, "pick": {"index": best["index"], "lr": best["lr"], "knob": best["knob"],
                                                     "knob_kind": "tau" if m in ("H-BAND", "H-STEP") else "init_scale",
                                                     "sum": best["sum"]}}
    out["written"] = utc()
    with open(os.path.join(d, "configs.json"), "w") as f:
        json.dump(out, f, indent=1)
        f.write("\n")
    print(json.dumps({m: v["pick"] for m, v in out["models"].items()}))


def floor200(x):
    return Fraction((x * 200).numerator // (x * 200).denominator, 200)


def p2(d):
    fd = os.path.join(d, "p2")
    cj = json.load(open(os.path.join(d, "configs.json")))
    jobs = []
    for m in MODELS:
        pk = cj["models"][m]["pick"]
        c = {"index": pk["index"], "lr": pk["lr"], "knob": pk["knob"]}
        jobs += [(m, w, c, s) for w in W for s in seeds()]
    rows = run_matrix(fd, "P2", jobs)
    v = {}
    for m in MODELS:
        v[m] = {}
        for w in W:
            accs = [Fraction(r["exact_val_correct"], 5000) for r in rows if r["model"] == m and r["width"] == w]
            assert len(accs) == 3
            v[m][w] = statistics.median(accs)
    a_star = floor200(min(max(v[m].values()) for m in PRIMARY))
    widths = {}
    for m in MODELS:
        ok = [w for w in W if v[m][w] >= a_star]
        widths[m] = {"width": min(ok), "below_a_star": False} if ok else {"width": max(W), "below_a_star": True}
    for m in PRIMARY:
        assert not widths[m]["below_a_star"]
    out = {"what": "P2 and section 6's rule (DEV-PROTOCOL-R2): v(M, w) is the median over the 3 development seeds of exact "
                   "validation accuracy at P1's configuration; a* is the smaller over H-BAND and RELU of max_w v(M, w), "
                   "rounded down to a multiple of 1/200; each model's width is the smallest w in W with v(M, w) >= a*; "
                   "a secondary model that never reaches a* takes w = 256 and is marked below a*",
           "W": W, "seeds": seeds(),
           "per_seed": {m: {str(w): [r["exact_val_correct"] for r in rows if r["model"] == m and r["width"] == w]
                            for w in W} for m in MODELS},
           "v": {m: {str(w): str(v[m][w]) for w in W} for m in MODELS},
           "max_v": {m: str(max(v[m].values())) for m in MODELS},
           "a_star": str(a_star), "widths": widths,
           "parameters": {m: widths[m]["width"] ** 2 + 796 * widths[m]["width"] + 10 for m in MODELS},
           "written": utc()}
    with open(os.path.join(d, "widths.json"), "w") as f:
        json.dump(out, f, indent=1)
        f.write("\n")
    print(json.dumps({"a_star": out["a_star"], "widths": widths}))


if __name__ == "__main__":
    {"p1": p1, "p2": p2}[sys.argv[1]](os.path.abspath(sys.argv[2]))
