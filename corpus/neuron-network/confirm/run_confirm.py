"""The confirmation runner of PREREG-NET (the Boolean suite). NOT RUN until PREREG-NET is sealed.

Usage:
  run_confirm.py --check-inputs        verify every pin and every partition; trains nothing (exit 0 / 1)
  run_confirm.py <attempt>             the confirmation: phases 1 to 5 below, into out/<attempt>/

Phase 1, train: every fit of the matrix (3 models x 6 tasks x 3 widths x 10 seeds = 540), each on its partition's
  TRAINING rows only (validation rows are read for the record; TEST ROWS ARE NOT READ). Every fit is kept, failures
  included (D8); each network is exported (float32 values as exact rationals) and its sha256 recorded. A fidelity
  check reloads every export and must reproduce the trained network's classes on the training and validation rows.
  The phase ends by writing frozen.json: the sha256 of fits.jsonl and of every export.
Phase 2, certify: only after frozen.json exists, every export is re-hashed and its complete truth table (training,
  validation and test rows) decided by evaluator A and evaluator B (exact_net_a.py / exact_net_b.py, which import
  eval_a.py and eval_b.py as sealed at corpus/neuron-network/code, unchanged). A disagreement on any row makes that
  fit REFUSED (control).
Phase 3, decide: the primary claim, exactly as fixed (mixed8, width 16, H-BAND against H-STEP, c_s test rows right of
  64, d_s = c_s(H-BAND) - c_s(H-STEP), E+ iff d_s >= 4 on at least 9 of 10 seeds, E- iff d_s <= -4 on at least 9 of
  10), computed twice by two rule implementations, from A's counts and from B's counts.
Phase 4, describe: every cell of the matrix, every seed, and the paired differences of every model pair, with no
  verdict word.
Phase 5, red controls (PREREG-NET's list); a control that does not fire makes E+ and E- REFUSED (control).
Exit status: 0 when every phase completed and every control fired (whatever the verdicts), 1 otherwise.
"""
import copy
import hashlib
import json
import multiprocessing as mp
import os
import statistics
import sys
import time
from fractions import Fraction

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
sys.path.insert(0, HERE)

import exact_net_a  # noqa: E402
import exact_net_b  # noqa: E402
import tasks  # noqa: E402

def find_repo(start):
    """The nearest folder above `start` that holds corpus/neuron-network/code/eval_a.py (works from notes/ or corpus/)."""
    d = start
    while True:
        if os.path.exists(os.path.join(d, "corpus", "neuron-network", "code", "eval_a.py")):
            return d
        up = os.path.dirname(d)
        if up == d:
            raise SystemExit("the sealed evaluators were not found above " + start)
        d = up


REPO = find_repo(HERE)
PINNED = {
    # sealed evaluators, path relative to the repository (the runner itself is pinned by the seal)
    "corpus/neuron-network/code/eval_a.py": "fa64ce4513fb7c46201ca03aeea33a1e7d4519b980087e658cb728979158499b",
    "corpus/neuron-network/code/eval_b.py": "d143a0961da1b5c436da8764eaaee9f8679d565eb072a458fc4817711ead14e0",
}
PIN_FILE = os.path.join(HERE, "inputs.sha256")  # the confirm/ inputs, paths relative to this folder
CONF_TASKS = ["parity4", "parity8", "parity12", "majority5", "mux6", "mixed8"]
WIDTHS = [8, 16, 32]
MODELS = ["H-BAND", "H-STEP", "RELU"]
PRIMARY = {"task": "mixed8", "width": 16, "arm": "H-BAND", "comparator": "H-STEP", "delta": 4, "n": 10, "k": 9}
STREAK = 100
CLIP = 1.0


class Refused(Exception):
    def __init__(self, kind, why):
        super().__init__("%s: %s" % (kind, why))
        self.kind, self.why = kind, why


def sha_file(p):
    with open(p, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def sha_obj(o):
    return hashlib.sha256(json.dumps(o, sort_keys=True).encode()).hexdigest()


# ------------------------------------------------------------------ inputs

def load_pins():
    """Absolute path -> sha256."""
    pins = {os.path.join(REPO, rel): h for rel, h in PINNED.items()}
    with open(PIN_FILE) as f:
        for line in f:
            if line.strip():
                h, rel = line.split()
                pins[os.path.normpath(os.path.join(HERE, rel))] = h
    return pins


def check_pins(pins):
    bad = []
    for p, h in sorted(pins.items()):
        rel = os.path.relpath(p, REPO)
        if not os.path.exists(p) or sha_file(p) != h:
            bad.append(rel)
    return bad


def check_partition(part, nrows):
    """50/25/25, disjoint, covering every row."""
    tr, va, te = set(part["train"]), set(part["validation"]), set(part["test"])
    if tr & va or tr & te or va & te:
        return "train, validation and test overlap"
    if tr | va | te != set(range(nrows)):
        return "the partition does not cover the table"
    if (len(tr), len(va), len(te)) != (nrows // 2, nrows * 3 // 4 - nrows // 2, nrows - nrows * 3 // 4):
        return "not 50/25/25"
    return None


def load_inputs():
    pins = load_pins()
    bad = check_pins(pins)
    if bad:
        raise Refused("data", "sha256 mismatch: " + ", ".join(bad))
    J = lambda fn: json.load(open(os.path.join(HERE, fn)))
    tj, sj, pj, cj = J("tasks.json"), J("seeds-confirm.json"), J("partitions-confirm.json"), J("configs.json")
    for t in CONF_TASKS:
        X, y = tasks.table(t)
        if sha_obj({"X": X, "y": y}) != tj["tasks"][t]["truth_table_sha256"]:
            raise Refused("data", "truth table of %s does not match tasks.json" % t)
    seeds = sj["seeds"]
    if len(seeds) != PRIMARY["n"] or len(set(seeds)) != len(seeds) or set(seeds) & {101, 202, 303}:
        raise Refused("data", "the seed list is not 10 distinct non-development seeds")
    for s in seeds:
        for t in CONF_TASKS:
            why = check_partition(pj["partitions"][str(s)][t], 2 ** tasks.TASKS[t][0])
            if why:
                raise Refused("data", "partition %s/%s: %s" % (s, t, why))
    return seeds, pj["partitions"], cj["configs"]


# ------------------------------------------------------------------ phase 1: train

def correct_float(logit, y):
    return ((logit > 0) & (y == 1)) | ((logit < 0) & (y == 0))


def export(net):
    layers = []
    for L, kind in ((net.l1, net.export_kind()), (net.l2, net.export_kind()), (net.l3, "LINEAR")):
        W = [[str(Fraction(float(v))) for v in row] for row in L.weight.detach().tolist()]
        b = [str(Fraction(float(v))) for v in L.bias.detach().tolist()]
        layers.append({"W": W, "b": b, "act": kind})
    return {"model": net.kind, "tau": net.tau, "layers": layers}


def load_export(models, netj, n, w):
    import torch
    net = models.Net(n, w, netj["model"], netj["tau"])
    with torch.no_grad():
        for L, lj in zip((net.l1, net.l2, net.l3), netj["layers"]):
            L.weight.copy_(torch.tensor([[float(Fraction(v)) for v in row] for row in lj["W"]]))
            L.bias.copy_(torch.tensor([float(Fraction(v)) for v in lj["b"]]))
    return net


def train_one(task, seed, width, model, cfg, part):
    import torch
    import models
    X, y = tasks.table(task)
    tr, va = part["train"], part["validation"]          # the test rows are not touched here
    Xtr = torch.tensor([X[r] for r in tr], dtype=torch.float32)
    ytr = torch.tensor([y[r] for r in tr], dtype=torch.float32)
    Xva = torch.tensor([X[r] for r in va], dtype=torch.float32)
    yva = torch.tensor([y[r] for r in va], dtype=torch.float32)
    rec = {"task": task, "seed": seed, "width": width, "model": model, "config": cfg["config"],
           "step_budget": cfg["step_budget"], "n_train": len(tr), "n_validation": len(va)}
    t0 = time.perf_counter()
    torch.manual_seed(seed)
    net = models.Net(len(X[0]), width, model, cfg["tau"])
    rec["trainable"] = sum(p.numel() for p in net.parameters())
    if model == "RELU" and cfg["scale"] != 1.0:
        with torch.no_grad():
            for L in (net.l1, net.l2, net.l3):
                L.weight.mul_(cfg["scale"])
    if cfg["init"] == "calibrated":
        models.calibrate(net, Xtr, 0.5 if model == "H-BAND" else 0.0)
    opt = torch.optim.Adam(net.parameters(), lr=cfg["lr"])
    lossf = torch.nn.BCEWithLogitsLoss()
    streak, steps, status, curve = 0, 0, "budget", []
    for k in range(cfg["step_budget"] + 1):
        logit = net(Xtr)
        loss = lossf(logit, ytr)
        if not torch.isfinite(loss):
            status = "nonfinite_loss"
            break
        ok = bool(correct_float(logit.detach(), ytr).all())
        streak = streak + 1 if ok else 0
        if k % 50 == 0:
            curve.append([k, round(float(loss.detach()), 6), int(correct_float(logit.detach(), ytr).sum())])
        if streak >= STREAK:
            status = "early_stop"
            break
        if k == cfg["step_budget"]:
            break
        opt.zero_grad()
        loss.backward()
        torch.nn.utils.clip_grad_norm_(net.parameters(), CLIP)
        opt.step()
        steps += 1
    rec["fit_seconds"] = time.perf_counter() - t0
    rec.update({"status": status, "steps": steps, "loss_curve": curve})
    finite = all(bool(torch.isfinite(p).all()) for p in net.parameters())
    rec["finite_weights"] = finite
    with torch.no_grad():
        ftr = correct_float(net(Xtr), ytr)
        fva = correct_float(net(Xva), yva)
        rec["float_train_correct"], rec["float_validation_correct"] = int(ftr.sum()), int(fva.sum())
        # inference latency, training rows only: 10 warm-up passes, then the median of 100
        for _ in range(10):
            net(Xtr)
        ts = []
        for _ in range(100):
            a = time.perf_counter()
            net(Xtr)
            ts.append(time.perf_counter() - a)
        rec["latency_median_s"] = statistics.median(ts)
    netj = export(net) if finite else {"model": model, "tau": cfg["tau"], "nonfinite": True, "layers": []}
    if finite:  # fidelity: the export, reloaded, gives the trained network's classes on the rows it was shown
        re = load_export(models, netj, len(X[0]), width)
        with torch.no_grad():
            same = bool((correct_float(re(Xtr), ytr) == ftr).all()) and bool((correct_float(re(Xva), yva) == fva).all())
        rec["fidelity_ok"] = same
    else:
        rec["fidelity_ok"] = None
    return rec, netj


def phase1(out, seeds, parts, configs):
    import torch
    torch.set_num_threads(1)
    torch.use_deterministic_algorithms(True)
    if torch.__version__ != "2.15.0":
        raise Refused("data", "torch %s is not the pinned 2.15.0" % torch.__version__)
    jobs = [(s, t, w, m) for s in seeds for t in CONF_TASKS for w in WIDTHS for m in MODELS]
    fl = open(os.path.join(out, "fits.jsonl"), "a")
    for j, (s, t, w, m) in enumerate(jobs):
        fid = "%s-%s-w%d-%s" % (s, t, w, m)
        try:
            rec, netj = train_one(t, s, w, m, configs[m], parts[str(s)][t])
        except Exception as e:  # kept; the fit is REFUSED (resources) and listed as missing
            rec, netj = {"task": t, "seed": s, "width": w, "model": m, "status": "exception: %r" % e}, None
        rec["fit_id"], rec["job"] = fid, j
        if netj is not None:
            p = os.path.join(out, "nets", fid + ".json")
            with open(p, "w") as f:
                json.dump(netj, f)
            rec["export_sha256"] = sha_file(p)
        fl.write(json.dumps(rec) + "\n")
        fl.flush()
        if j % 30 == 0:
            print("phase 1:", j, "of", len(jobs), fid, rec.get("status"), flush=True)
    fl.close()
    fits = [json.loads(l) for l in open(os.path.join(out, "fits.jsonl"))]
    frozen = {"fits_jsonl_sha256": sha_file(os.path.join(out, "fits.jsonl")),
              "exports": {f["fit_id"]: f.get("export_sha256") for f in fits},
              "frozen_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    with open(os.path.join(out, "frozen.json"), "w") as f:
        json.dump(frozen, f, indent=1)
    return fits


# ------------------------------------------------------------------ phase 2: certify (after the freeze)

def certify_one(args):
    path, fid, task, part, export_sha = args
    if export_sha is None:
        return fid, {"status": "no export"}
    if sha_file(path) != export_sha:
        return fid, {"status": "REFUSED", "kind": "data", "why": "export changed after the freeze"}
    netj = json.load(open(path))
    if netj.get("nonfinite"):
        return fid, {"status": "nonfinite", "A": None, "B": None}
    X, y = tasks.table(task)
    rows = list(range(len(X)))
    t0 = time.perf_counter()
    ra = exact_net_a.evaluate(netj, X, y, rows)
    rb = exact_net_b.evaluate(netj, X, y, rows)
    dis = [r for r in rows if ra[r][0] != rb[r][0] or ra[r][1] != rb[r][1]]
    res = {"exact_seconds": time.perf_counter() - t0, "export_bytes": os.path.getsize(path)}
    for name, rr in (("A", ra), ("B", rb)):
        res[name] = {sub: sum(rr[r][0] for r in part[sub]) for sub in ("train", "validation", "test")}
        res[name]["full_table"] = all(rr[r][0] for r in rows)
        res[name]["table_sha256"] = sha_obj([[int(rr[r][0])] for r in rows])
        res[name]["logit_zero_rows"] = [r for r in rows
                                        if (rr[r][2] == 0 if name == "A" else rr[r][2][0] == 0)]
    res["A_B_disagree_rows"] = dis
    res["status"] = "REFUSED" if dis else "decided"
    if dis:
        res["kind"] = "control"
    return fid, res


def phase2(out, fits, parts, procs=6):
    frozen = json.load(open(os.path.join(out, "frozen.json")))
    if sha_file(os.path.join(out, "fits.jsonl")) != frozen["fits_jsonl_sha256"]:
        raise Refused("data", "fits.jsonl changed after the freeze")
    args = [(os.path.join(out, "nets", f["fit_id"] + ".json"), f["fit_id"], f["task"], parts[str(f["seed"])][f["task"]],
             frozen["exports"].get(f["fit_id"])) for f in fits]
    with mp.Pool(procs) as pool:
        certs = dict(pool.map(certify_one, args, chunksize=4))
    with open(os.path.join(out, "certificates.json"), "w") as f:
        json.dump(certs, f, indent=1)
    return certs


# ------------------------------------------------------------------ phase 3: decide (two rule implementations)

def rule_count(ds, delta, k):
    """E+ by counting."""
    return sum(1 for d in ds if d >= delta) >= k, sum(1 for d in ds if d <= -delta) >= k


def rule_order(ds, delta, k):
    """E+ by order statistics: the k-th largest is >= delta; E-: the k-th smallest is <= -delta."""
    hi = sorted(ds, reverse=True)
    lo = sorted(ds)
    return hi[k - 1] >= delta, lo[k - 1] <= -delta


def primary_fit(fits, certs, seed, model):
    P = PRIMARY
    fid = "%s-%s-w%d-%s" % (seed, P["task"], P["width"], model)
    f = next((x for x in fits if x.get("fit_id") == fid), None)
    c = certs.get(fid, {})
    if f is None or "export_sha256" not in f:
        return None, "resources", fid
    if f.get("fidelity_ok") is False:
        return None, "fidelity", fid
    if c.get("status") == "REFUSED":
        return None, c.get("kind", "control"), fid
    if c.get("status") == "nonfinite" or f.get("finite_weights") is False:
        return (0, 0), None, fid  # a fit whose weights are not finite scores 0
    return (c["A"]["test"], c["B"]["test"]), None, fid


def phase3(fits, certs, seeds):
    P = PRIMARY
    refused = []
    dA, dB = [], []
    per_seed = []
    for s in seeds:
        a, ka, fa = primary_fit(fits, certs, s, P["arm"])
        b, kb, fb = primary_fit(fits, certs, s, P["comparator"])
        if ka or kb:
            refused += [(fa, ka)] if ka else []
            refused += [(fb, kb)] if kb else []
            continue
        dA.append(a[0] - b[0])
        dB.append(a[1] - b[1])
        per_seed.append({"seed": s, "c_arm": a[0], "c_comparator": b[0], "d": a[0] - b[0]})
    res = {"claim": P, "per_seed": per_seed}
    if refused:
        res.update({"E+": "REFUSED", "E-": "REFUSED", "why": refused})
        return res
    if dA != dB:
        res.update({"E+": "REFUSED", "E-": "REFUSED", "why": "evaluators A and B give different counts (control)"})
        return res
    r1 = rule_count(dA, P["delta"], P["k"])
    r2 = rule_order(dB, P["delta"], P["k"])
    if r1 != r2:
        res.update({"E+": "REFUSED", "E-": "REFUSED", "why": "the two rule implementations disagree (control)"})
        return res
    res["E+"] = "CERTIFIED" if r1[0] else "REFUTED"
    res["E-"] = "CERTIFIED" if r1[1] else "REFUTED"
    res["reading"] = ("favourable" if r1[0] else "unfavourable" if r1[1] else "inconclusive")
    return res


# ------------------------------------------------------------------ phase 4: describe (no verdict words)

def phase4(fits, certs, seeds):
    cells = []
    for t in CONF_TASKS:
        for w in WIDTHS:
            for m in MODELS:
                row = {"task": t, "width": w, "model": m, "per_seed": []}
                for s in seeds:
                    fid = "%s-%s-w%d-%s" % (s, t, w, m)
                    f = next((x for x in fits if x.get("fit_id") == fid), {})
                    c = certs.get(fid, {})
                    row["per_seed"].append({"seed": s, "status": f.get("status"), "steps": f.get("steps"),
                                            "fit_seconds": f.get("fit_seconds"),
                                            "test_correct": (c.get("A") or {}).get("test"),
                                            "full_table": (c.get("A") or {}).get("full_table"),
                                            "certificate": c.get("status")})
                cells.append(row)
    pairs = []
    for t in CONF_TASKS:
        for w in WIDTHS:
            for a, b in (("H-BAND", "H-STEP"), ("H-BAND", "RELU"), ("H-STEP", "RELU")):
                ds = []
                for s in seeds:
                    ca = certs.get("%s-%s-w%d-%s" % (s, t, w, a), {}).get("A")
                    cb = certs.get("%s-%s-w%d-%s" % (s, t, w, b), {}).get("A")
                    ds.append(None if not ca or not cb else ca["test"] - cb["test"])
                pairs.append({"task": t, "width": w, "pair": [a, b], "d_per_seed": ds})
    return {"note": "descriptive only: no verdict on any secondary contrast (PREREG-NET, multiplicity)",
            "cells": cells, "paired_differences": pairs}


# ------------------------------------------------------------------ phase 5: red controls

def preact_layer1(netj, x, unit):
    W, b = netj["layers"][0]["W"], netj["layers"][0]["b"]
    return Fraction(b[unit]) + sum(Fraction(wv) * xv for wv, xv in zip(W[unit], x))


def table_sha(netj, task):
    X, y = tasks.table(task)
    ra = exact_net_a.evaluate(netj, X, y, list(range(len(X))))
    return sha_obj([[int(ra[r][0])] for r in range(len(X))]), ra


def phase5(out, fits, certs, seeds, parts):
    import eval_a
    import eval_b
    ctl = {}
    P = PRIMARY
    fid = "%s-%s-w%d-%s" % (seeds[0], P["task"], P["width"], P["arm"])
    netj = json.load(open(os.path.join(out, "nets", fid + ".json")))
    X, y = tasks.table(P["task"])
    r0 = parts[str(seeds[0])][P["task"]]["train"][0]
    # (1), (2): an endpoint made reachable, then the strictness flipped
    for key, target, mut in (("1_lower_end", 0, lambda t: 1 if 0 <= t <= 1 else 0),
                             ("2_upper_end", 1, lambda t: 1 if 0 < t < 1 else 0)):
        n2 = copy.deepcopy(netj)
        t = preact_layer1(n2, X[r0], 0)
        n2["layers"][0]["b"][0] = str(Fraction(n2["layers"][0]["b"][0]) - t + target)
        t2 = preact_layer1(n2, X[r0], 0)
        sealed_a = eval_a.G(t2)
        sealed_b = eval_b.gate((t2.numerator, t2.denominator))
        ctl[key] = {"t": str(t2), "sealed_A": sealed_a, "sealed_B": sealed_b, "mutant": mut(t2),
                    "fired": t2 == target and sealed_a == sealed_b and mut(t2) != sealed_a}
    # (3) a readout bias moved so that one row's logit changes sign: the stored certificate no longer matches
    base_sha, ra = table_sha(netj, P["task"])
    n3 = copy.deepcopy(netj)
    lg = ra[r0][2]
    n3["layers"][2]["b"][0] = str(Fraction(n3["layers"][2]["b"][0]) - 2 * lg)
    ctl["3_boundary_move"] = {"fired": table_sha(n3, P["task"])[0] != base_sha}
    # (4) two input indices swapped while the stale task hash is kept
    Xs = [[x[2], x[1], x[0]] + x[3:] for x in X]
    tj = json.load(open(os.path.join(HERE, "tasks.json")))
    ctl["4_swapped_inputs"] = {"fired": sha_obj({"X": Xs, "y": y}) != tj["tasks"][P["task"]]["truth_table_sha256"]}
    # (5) a tie made exact: the row must count wrong in A and in B; a constant classifier changes the certificate
    n5 = copy.deepcopy(netj)
    n5["layers"][2]["b"][0] = str(Fraction(n5["layers"][2]["b"][0]) - lg)
    a5 = exact_net_a.evaluate(n5, X, y, [r0])[r0]
    b5 = exact_net_b.evaluate(n5, X, y, [r0])[r0]
    n5c = copy.deepcopy(netj)
    n5c["layers"][2]["W"] = [["0"] * len(n5c["layers"][2]["W"][0])]
    n5c["layers"][2]["b"] = ["1"]
    const_sha = table_sha(n5c, P["task"])[0]
    ctl["5_tie_and_constant"] = {"tie_wrong_A": a5[0] is False, "tie_wrong_B": b5[0] is False,
                                 "constant_changes_certificate": const_sha != base_sha,
                                 "fired": a5[0] is False and b5[0] is False and const_sha != base_sha}
    # (6) a changed model presented with the previous model's certificate (bound to the export's sha256)
    n6 = copy.deepcopy(netj)
    n6["layers"][1]["W"][0][0] = str(Fraction(n6["layers"][1]["W"][0][0]) + 1)
    ctl["6_stale_certificate"] = {"fired": sha_obj(n6) != sha_obj(netj)}
    # (7) one planted miscount in a copy of the metric record
    rec = copy.deepcopy(certs[fid])
    rec["A"]["test"] += 1
    recount = sum(ra[r][0] for r in parts[str(seeds[0])][P["task"]]["test"])
    ctl["7_planted_miscount"] = {"fired": rec["A"]["test"] != recount}
    # (8) the decision rule at its 9-of-10 edge, both implementations
    edge = [4] * 9 + [3]
    moved = [4] * 8 + [3, 3]
    ctl["8_rule_edge"] = {"fired": rule_count(edge, 4, 9)[0] and rule_order(edge, 4, 9)[0]
                          and not rule_count(moved, 4, 9)[0] and not rule_order(moved, 4, 9)[0]}
    # (9) a partition file one byte changed: its sha256 no longer matches the pin
    pins = load_pins()
    pp = os.path.normpath(os.path.join(HERE, "partitions-confirm.json"))
    with open(pp, "rb") as f:
        b = bytearray(f.read())
    b[-2] = (b[-2] + 1) % 256
    ctl["9_partition_byte"] = {"fired": hashlib.sha256(bytes(b)).hexdigest() != pins[pp]}
    # (10) a test row placed in the training rows: the partition check refuses
    p10 = copy.deepcopy(parts[str(seeds[0])][P["task"]])
    p10["train"].append(p10["test"][0])
    ctl["10_test_row_in_train"] = {"fired": check_partition(p10, 256) is not None}
    # (11) evaluator B given an off-by-one gate: A and B disagree on the row of control (1)
    n11 = copy.deepcopy(netj)
    t = preact_layer1(n11, X[r0], 0)
    n11["layers"][0]["b"][0] = str(Fraction(n11["layers"][0]["b"][0]) - t)
    saved = eval_b.gate
    eval_b.gate = lambda tt: 1 if (tt[0] >= 0 and tt[0] <= tt[1]) else 0
    try:
        bb = exact_net_b.evaluate(n11, X, y, [r0])[r0]
    finally:
        eval_b.gate = saved
    aa = exact_net_a.evaluate(n11, X, y, [r0])[r0]
    ctl["11_A_B_disagreement"] = {"fired": aa[1] != bb[1]}
    return ctl


# ------------------------------------------------------------------ main

def main():
    if sys.argv[1:] == ["--check-inputs"]:
        try:
            seeds, parts, configs = load_inputs()
        except Refused as e:
            print("REFUSED", e)
            return 1
        print("inputs hold: %d pins, %d seeds, %d partitions, configs %s" % (
            len(load_pins()), len(seeds), len(seeds) * len(CONF_TASKS), sorted(configs)))
        return 0
    att = sys.argv[1]
    out = os.path.join(HERE, "out", att)
    if os.path.exists(out):
        print("refusing to reuse", out, "(a retry is a new attempt, D8)")
        return 1
    os.makedirs(os.path.join(out, "nets"))
    meta = {"started": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
    try:
        seeds, parts, configs = load_inputs()
        t0 = time.perf_counter()
        fits = phase1(out, seeds, parts, configs)
        meta["phase1_seconds"] = time.perf_counter() - t0
        t0 = time.perf_counter()
        certs = phase2(out, fits, parts)
        meta["phase2_seconds"] = time.perf_counter() - t0
        decision = phase3(fits, certs, seeds)
        described = phase4(fits, certs, seeds)
        controls = phase5(out, fits, certs, seeds, parts)
    except Refused as e:
        meta["refused"] = {"kind": e.kind, "why": e.why}
        json.dump(meta, open(os.path.join(out, "meta.json"), "w"), indent=1)
        print("REFUSED", e)
        return 1
    all_fired = all(v["fired"] for v in controls.values())
    if not all_fired:
        decision["E+"] = decision["E-"] = "REFUSED"
        decision["why"] = "a red control did not fire (control)"
    meta["finished"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    for fn, obj in (("decision.json", decision), ("described.json", described), ("controls.json", controls),
                    ("meta.json", meta)):
        with open(os.path.join(out, fn), "w") as f:
            json.dump(obj, f, indent=1)
            f.write("\n")
    print("E+:", decision["E+"], " E-:", decision["E-"], " controls fired:",
          sum(v["fired"] for v in controls.values()), "of", len(controls))
    return 0 if all_fired else 1


if __name__ == "__main__":
    sys.exit(main())
