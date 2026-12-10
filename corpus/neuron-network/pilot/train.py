"""The S3a pilot runner (DEV-PROTOCOL.md section 4, sealed at corpus/neuron-network/DEV-PROTOCOL.md).

Runs every fit of block S3a and the three 12-bit parity timing probes, one at a time, in one process with one torch
thread, and appends each fit (failures included) to out/<attempt>/fits.jsonl, its export to out/<attempt>/nets/.
Test rows are never read: the trainer loads only the train and validation row lists of partitioned tasks.
Usage: train.py <attempt directory name>
"""
import json
import math
import os
import sys
import time
from fractions import Fraction

import torch

import exact_net_a
import exact_net_b
import models
import tasks

HERE = os.path.dirname(os.path.abspath(__file__))
WIDTH = 16
MAX_STEPS = 2000
STREAK = 100
CLIP = 1.0
TAUS = [0.5, 0.25, 0.1]
LRS = [1e-2, 3e-3]
SCALES = [0.5, 1.0, 2.0]


def configs(model):
    out = []
    if model in ("H-BAND", "H-STEP"):
        for lr in LRS:
            for tau in TAUS:
                for init in ("default", "calibrated"):
                    out.append({"lr": lr, "tau": tau, "init": init})
    else:
        for lr in LRS:
            for s in SCALES:
                out.append({"lr": lr, "scale": s, "init": "default"})
    for i, c in enumerate(out):
        c["index"] = i
    return out


def cfg_id(model, c):
    if model == "RELU":
        return "lr=%g,scale=%g" % (c["lr"], c["scale"])
    return "lr=%g,tau=%g,init=%s" % (c["lr"], c["tau"], c["init"])


def correct_float(logit, y):
    return ((logit > 0) & (y == 1)) | ((logit < 0) & (y == 0))


def flat(net):
    return torch.cat([p.detach().reshape(-1) for p in net.parameters()])


def export(net):
    layers = []
    for L, kind in ((net.l1, net.export_kind()), (net.l2, net.export_kind()), (net.l3, "LINEAR")):
        W = [[str(Fraction(float(v))) for v in row] for row in L.weight.detach().tolist()]
        b = [str(Fraction(float(v))) for v in L.bias.detach().tolist()]
        layers.append({"W": W, "b": b, "act": kind})
    return {"model": net.kind, "tau": net.tau, "layers": layers,
            "note": "weights are the exact rationals of the float32 values"}


def diagnostics(net, X, model):
    with torch.no_grad():
        _, (t1, h1, t2, h2) = net(X, keep=True)
    d = {}
    for name, t, h in (("layer1", t1, h1), ("layer2", t2, h2)):
        on = (h > 0).float()
        frac = on.mean(dim=0)
        e = {"active_fraction": [round(v, 4) for v in frac.tolist()],
             "always_on": int((frac == 1).sum()), "always_off": int((frac == 0).sum())}
        if model == "H-BAND":
            e["median_dist_lower_end"] = [round(v, 4) for v in (t - 0).abs().median(dim=0).values.tolist()]
            e["median_dist_upper_end"] = [round(v, 4) for v in (t - 1).abs().median(dim=0).values.tolist()]
            e["min_dist_either_end"] = round(float(torch.minimum((t - 0).abs(), (t - 1).abs()).min()), 6)
        elif model == "H-STEP":
            e["median_dist_zero"] = [round(v, 4) for v in t.abs().median(dim=0).values.tolist()]
            e["min_dist_zero"] = round(float(t.abs().min()), 6)
        d[name] = e
    pat = torch.cat([(h1 > 0), (h2 > 0)], dim=1).to(torch.int8)
    d["distinct_hidden_patterns"] = len(set(tuple(r) for r in pat.tolist()))
    return d


def fit(task, seed, model, c, regime_rows, probe=False):
    X, y = tasks.table(task)
    Xt = torch.tensor(X, dtype=torch.float32)
    yt = torch.tensor(y, dtype=torch.float32)
    tr = regime_rows["train"]
    va = regime_rows.get("validation", [])
    Xtr, ytr = Xt[tr], yt[tr]
    rec = {"task": task, "seed": seed, "model": model, "config": cfg_id(model, c), "config_index": c["index"],
           "probe": probe, "width": WIDTH, "n_train": len(tr), "n_validation": len(va)}
    t0 = time.perf_counter()
    torch.manual_seed(seed)
    net = models.Net(len(X[0]), WIDTH, model, c.get("tau"))
    rec["trainable"] = sum(p.numel() for p in net.parameters())
    if model == "RELU" and c["scale"] != 1.0:
        with torch.no_grad():
            for L in (net.l1, net.l2, net.l3):
                L.weight.mul_(c["scale"])
    if c["init"] == "calibrated":
        models.calibrate(net, Xtr, 0.5 if model == "H-BAND" else 0.0)
    opt = torch.optim.Adam(net.parameters(), lr=c["lr"])
    lossf = torch.nn.BCEWithLogitsLoss()
    streak, steps, status = 0, 0, "budget"
    curve, gnorms, unorms = [], [], []
    for k in range(MAX_STEPS + 1):
        logit = net(Xtr)
        loss = lossf(logit, ytr)
        if not torch.isfinite(loss):
            status = "nonfinite_loss"
            break
        allok = bool(correct_float(logit.detach(), ytr).all())
        streak = streak + 1 if allok else 0
        if k % 50 == 0:
            curve.append([k, round(float(loss), 6), int(correct_float(logit.detach(), ytr).sum())])
        if streak >= STREAK:
            status = "early_stop"
            break
        if k == MAX_STEPS:
            break
        opt.zero_grad()
        loss.backward()
        gn = float(torch.nn.utils.clip_grad_norm_(net.parameters(), CLIP))
        before = flat(net) if k % 50 == 0 else None
        opt.step()
        steps += 1
        if before is not None:
            gnorms.append([k, round(gn, 6)])
            unorms.append([k, round(float((flat(net) - before).norm()), 8)])
    rec["fit_seconds"] = time.perf_counter() - t0
    rec.update({"status": status, "steps": steps, "loss_curve": curve, "grad_norm": gnorms, "update_norm": unorms})
    finite = bool(torch.isfinite(flat(net)).all())
    rec["finite_weights"] = finite
    with torch.no_grad():
        lg = net(Xt[tr + va])
    fc = correct_float(lg, yt[tr + va]).tolist()
    rec["float_train_correct"] = int(sum(fc[:len(tr)]))
    rec["float_validation_correct"] = int(sum(fc[len(tr):]))
    if finite:
        rec["diagnostics"] = diagnostics(net, Xtr, model)
    # exact re-decision of the training and validation rows, from the export
    t1 = time.perf_counter()
    netj = export(net)
    rows = tr + va
    if finite:
        ra = exact_net_a.evaluate(netj, X, y, rows)
        rb = exact_net_b.evaluate(netj, X, y, rows)
        ab_disagree = [r for r in rows if ra[r][0] != rb[r][0] or ra[r][1] != rb[r][1]]
        with torch.no_grad():
            _, (_, h1, _, h2) = net(Xt[rows], keep=True)
        fbits = torch.cat([(h1 > 0), (h2 > 0)], dim=1).to(torch.int8).tolist()
        float_vs_exact_class = [r for i, r in enumerate(rows) if bool(fc[i]) != ra[r][0]]
        float_vs_exact_hidden = [r for i, r in enumerate(rows) if tuple(fbits[i]) != ra[r][1]]
        rec["exact"] = {
            "A_train_correct": sum(ra[r][0] for r in tr), "A_validation_correct": sum(ra[r][0] for r in va),
            "B_train_correct": sum(rb[r][0] for r in tr), "B_validation_correct": sum(rb[r][0] for r in va),
            "A_B_disagree_rows": ab_disagree,
            "float_vs_exact_class_rows": float_vs_exact_class,
            "float_vs_exact_hidden_rows": float_vs_exact_hidden,
            "logit_exactly_zero_rows": [r for r in rows if ra[r][2] == 0],
        }
    else:
        rec["exact"] = {"A_train_correct": 0, "A_validation_correct": 0, "B_train_correct": 0,
                        "B_validation_correct": 0, "A_B_disagree_rows": [], "note": "non-finite weights score 0"}
    rec["exact_seconds"] = time.perf_counter() - t1
    return rec, netj


def main():
    att = sys.argv[1]
    out = os.path.join(HERE, "out", att)
    if os.path.exists(out):
        sys.exit("refusing to reuse " + out + " (a retry is a new attempt, D8)")
    os.makedirs(os.path.join(out, "nets"))
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    with open(os.path.join(HERE, "seeds-dev.json")) as f:
        seeds = json.load(f)["seeds"]
    with open(os.path.join(HERE, "partitions-dev.json")) as f:
        parts = json.load(f)["tasks"]
    meta = {"torch": torch.__version__, "threads": torch.get_num_threads(), "seeds": seeds,
            "started": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    with open(os.path.join(out, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    jobs = []
    for task in tasks.PILOT_TASKS:
        n, _, regime = tasks.TASKS[task]
        if regime == "F":
            rr = {"train": list(range(2 ** n))}
        else:
            rr = {"train": parts[task]["train"], "validation": parts[task]["validation"]}  # test rows not loaded
        for seed in seeds:
            for model in ("H-BAND", "H-STEP", "RELU"):
                for c in configs(model):
                    jobs.append((task, seed, model, c, rr, False))
    for model in ("H-BAND", "H-STEP", "RELU"):
        jobs.append(("parity12", seeds[0], model, configs(model)[0], {"train": list(range(4096))}, True))
    print("jobs:", len(jobs), flush=True)
    t_all = time.perf_counter()
    with open(os.path.join(out, "fits.jsonl"), "a") as fl:
        for j, (task, seed, model, c, rr, probe) in enumerate(jobs):
            try:
                rec, netj = fit(task, seed, model, c, rr, probe)
            except Exception as e:  # kept and counted, never dropped
                rec, netj = {"task": task, "seed": seed, "model": model, "config": cfg_id(model, c),
                             "config_index": c["index"], "probe": probe, "status": "exception: %r" % e}, None
            rec["job"] = j
            fl.write(json.dumps(rec) + "\n")
            fl.flush()
            if netj is not None:
                with open(os.path.join(out, "nets", "%04d.json" % j), "w") as f:
                    json.dump(netj, f)
            if j % 30 == 0:
                print(j, task, seed, model, rec.get("config"), rec.get("status"), round(rec.get("fit_seconds", 0), 2),
                      flush=True)
    meta["finished"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    meta["total_seconds"] = time.perf_counter() - t_all
    with open(os.path.join(out, "meta.json"), "w") as f:
        json.dump(meta, f, indent=1)
    print("done", meta, flush=True)


if __name__ == "__main__":
    main()
