#!/usr/bin/env python3
# read_a.py -- method A of corpus/neuron-allen/lane.plan.json: decider A's side of the neuron-allen record.
#
# It decides nothing new. It reports, as one JSON object on stdout:
#   - decider A's red controls, run live: python3 -I decider_a.py on the hand-written inputs in
#     corpus/neuron-allen/controls (MIT, no Allen bytes); the plan reads each control's raw values;
#   - decider A's results on the 1,218 Allen GLIF1 models (corpus/neuron-allen/RESULTS-A.jsonl, committed), as
#     per-species counts and as per-model and per-sweep lists the plan asks the two methods to agree on;
#   - the Lean part (instruments/neuron-allen/kcheck): the build, the axiom census, and the line of the nanoda
#     kernel, with the Lean sources re-hashed against kcheck/SHA256SUMS.
# Method B (read_b.mjs, Node.js) reports the same fields from decider B and the con-leche kernel. The two readers are
# written apart by the same author; the decisions are the deciders' and the kernels' (rule D3), the readers only
# report them. Written 2026-12-10 by Claude (the AI model) for the record certs/neuron-allen.json. MIT.
import hashlib, json, os, subprocess, sys
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
P = lambda *a: os.path.join(ROOT, *a)
DECIDER = P("instruments", "neuron-allen", "decider_a.py")
CTRL = P("corpus", "neuron-allen", "controls")
RESULTS = P("corpus", "neuron-allen", "RESULTS-A.jsonl")
KCHECK = P("instruments", "neuron-allen", "kcheck")
AMENDED = "null_as_zero+all_amps"


def run_decider(cfg, sweeps=None):
    args = ["python3", "-I", DECIDER, os.path.join(CTRL, cfg)] + ([os.path.join(CTRL, sweeps)] if sweeps else [])
    return json.loads(subprocess.run(args, check=True, stdout=subprocess.PIPE).stdout)


def controls():
    unstable1, unstable2, base = run_decider("cfg-unstable-a-eq-1.json"), run_decider("cfg-unstable-a-gt-1.json"), run_decider("cfg-base.json")
    at_b, at_l = run_decider("cfg-base.json", "sw-at-rheobase-base.json"), run_decider("cfg-long.json", "sw-at-rheobase-long.json")
    up_b, up_l = run_decider("cfg-base.json", "sw-above-rheobase-base.json"), run_decider("cfg-long.json", "sw-above-rheobase-long.json")
    match, planted = run_decider("cfg-base.json", "sw-counts-match.json"), run_decider("cfg-base.json", "sw-counts-planted.json")
    long_, last = run_decider("cfg-long.json"), run_decider("cfg-long-lastdigit.json")
    brk = [run_decider("cfg-base.json", f)["bracket"]["verdict"] for f in ("sw-bracket-inside-edge.json", "sw-bracket-below-edge.json", "sw-bracket-above.json")]
    tam_n, tam_t = open(os.path.join(KCHECK, "nanoda-neuron-tampered.out")).read(), open(os.path.join(KCHECK, "tamper.txt")).read().strip()
    kt = open(os.path.join(KCHECK, "nanoda-ktest.out")).read()
    return {
        "unstable": {"aEq1Stable": unstable1["a_stable"], "aEq1": unstable1["model"]["a"], "aGt1Stable": unstable2["a_stable"], "aGt1": unstable2["model"]["a"], "baseStable": base["a_stable"]},
        "atRheobase": {"base": [s["exact_count"] for s in at_b["sweeps"]], "long": [s["exact_count"] for s in at_l["sweeps"]]},
        "oneUnitAbove": {"base": up_b["sweeps"][0]["exact_count"], "long": up_l["sweeps"][0]["exact_count"]},
        "countsMatch": [s["compare"] for s in match["sweeps"]],
        "planted": [s["compare"] for s in planted["sweeps"]],
        "lastDigit": {"rheobaseChanged": Fraction(long_["rheobase"]["exact_A"]) != Fraction(last["rheobase"]["exact_A"])},
        "bracket": brk,
        "kernelTamper": {"kernel": "nanoda", "exit": exit_of(tam_n, "nanoda neuron-tampered"), "tamper": tam_t},
        "kernelCalibration": {"kernel": "nanoda", "exit": exit_of(kt, "nanoda ktest"), "line": first_line(kt)},
    }


def exit_of(text, tag):
    for line in text.splitlines():
        if line.startswith(tag + " exit="):
            return int(line.split("=", 1)[1])
    return None


def first_line(text):
    return text.strip().splitlines()[0] if text.strip() else ""


def positive(pq):
    return Fraction(pq) > 0


def species_block(rows):
    rows = sorted(rows, key=lambda r: r["model_id"])
    out_scope, not_stable, not_hyp, differ_read, per_model = [], [], [], [], []
    br_sealed, br_amended = {}, {}
    sweeps, missing, nulls, zeros, steps = 0, [], 0, 0, {}
    sealed = {"equal": 0, "differ": 0, "NEEDS DATA": 0}
    amended = {"equal": 0, "differ": 0, "NEEDS DATA": 0}
    per_sweep, per_sweep_amended, per_bracket, float_differ = [], [], [], []
    decided = 0
    for r in rows:
        mid, d = r["model_id"], r["decider"]
        if r["status"] != "ok" or d is None or d.get("config_status") != "ok":
            out_scope.append(mid)
            continue
        decided += 1
        if not d["statement"]["glif1"] or d["statement"]["issues"]:
            out_scope.append(mid)
        m = d["model"]
        if not d["a_stable"]:
            not_stable.append(mid)
        if not (positive(m["Cp"]) and positive(m["G"]) and positive(m["dt"]) and positive(m["theta"]) and d["a_stable"]):
            not_hyp.append(mid)
        b64 = d["binary64_reading"]
        if b64["a_stable"] != d["a_stable"] or b64["bracket_verdict"] != d["bracket"]["verdict"]:
            differ_read.append(mid)
        per_model.append([mid, d["a_stable"], m["theta"], m["G"], m["Cp"], m["dt"], m["spike_cut_length"], d["rheobase"]["exact_A"], d["refractory_s"]["exact"]])
        v = d["bracket"]["verdict"]
        br_sealed[v] = br_sealed.get(v, 0) + 1
        va = d["bracket_readings"][AMENDED]["verdict"]
        br_amended[va] = br_amended.get(va, 0) + 1
        per_bracket.append([mid, v])
        for s in sorted(d["sweeps"], key=lambda s: s["sweep_number"]):
            sweeps += 1
            sn = s["sweep_number"]
            if s["exact_count"] is None:
                missing.append([mid, sn])
            rec = s["recorded_num_spikes"]
            nulls += rec is None
            zeros += rec == 0
            steps[str(s["N_steps"])] = steps.get(str(s["N_steps"]), 0) + 1
            sealed[s["compare"]] += 1
            amended[s["compare_null_as_zero"]] += 1
            per_sweep.append([mid, sn, s["N_steps"], s["exact_count"], s["float_count"], s["compare"]])
            per_sweep_amended.append([mid, sn, s["compare_null_as_zero"]])
            if s["float_count"] != s["exact_count"]:
                float_differ.append([mid, sn, s["exact_count"], s["float_count"]])
    full = lambda c: {k: c.get(k, 0) for k in ("inside", "below", "above", "NEEDS DATA")}
    return {
        "models": len(rows), "modelIds": [r["model_id"] for r in rows],
        "step1": {"decided": decided, "outOfScope": out_scope, "stable": decided - len(not_stable), "notStable": not_stable,
                  "hyp": decided - len(not_hyp), "notHyp": not_hyp, "readingsDiffer": differ_read, "perModel": per_model},
        "step2": {
            "sweeps": sweeps, "replayed": sweeps - len(missing), "replayMissing": missing,
            "recordedNull": nulls, "recordedZero": zeros, "windowSteps": steps,
            "sealed": {"bracket": full(br_sealed), "equal": sealed["equal"], "differ": sealed["differ"], "needsData": sealed["NEEDS DATA"],
                       "perModelBracket": per_bracket, "perSweep": per_sweep, "complete": not missing},
            "amended": {"bracket": full(br_amended), "equal": amended["equal"], "differ": amended["differ"], "needsData": amended["NEEDS DATA"],
                        "perSweep": per_sweep_amended, "complete": not missing},
            "float": {"complete": not missing, "differ": float_differ, "differCount": len(float_differ)},
        },
    }


def lean():
    sums = {}
    for line in open(os.path.join(KCHECK, "SHA256SUMS")):
        h, f = line.rstrip("\n").split("  ", 1)
        sums[f] = h
    local = sorted(f for f in sums if f.startswith("../lean/") or f == "tamper.py")
    match = all(hashlib.sha256(open(os.path.normpath(os.path.join(KCHECK, f)), "rb").read()).hexdigest() == sums[f] for f in local)
    build = open(os.path.join(KCHECK, "build.out")).read()
    ax = open(os.path.join(KCHECK, "axioms.out")).read()
    decls = [l.strip() for l in open(os.path.join(KCHECK, "decls.txt")) if l.strip()]
    axioms = {}
    for line in ax.splitlines():
        if " depends on axioms: [" in line:
            name = line.split("'")[1]
            axioms[name] = sorted(x.strip() for x in line.split("[", 1)[1].rstrip("]").split(","))
        elif "does not depend on any axioms" in line:
            axioms[line.split("'")[1]] = []
    k = open(os.path.join(KCHECK, "nanoda-neuron.out")).read()
    kexit = exit_of(k, "nanoda neuron")
    accepts = kexit == 0 and "with no typechecker errors" in first_line(k)
    theorems = {n: {"exported": True, "axioms": axioms.get(n), "kernelAccepts": accepts} for n in decls}
    return {
        "sourcesChecked": local, "sourcesMatch": match,
        "buildExit": exit_of(build, "lake build"), "exportExit": exit_of(build, "export"), "axiomsExit": exit_of(ax, "axioms"),
        "exported": decls, "kernel": {"name": "nanoda", "exit": kexit, "line": first_line(k), "accepts": accepts},
        "theorems": theorems,
    }


def main():
    rows = [json.loads(l) for l in open(RESULTS)]
    by = {}
    for r in rows:
        by.setdefault(r["species"], []).append(r)
    out = {
        "reader": "A: decider A (instruments/neuron-allen/decider_a.py) and the nanoda kernel",
        "controls": controls(),
        "species": {sp: species_block(by.get(sp, [])) for sp in ("human", "mouse")},
        "lean": lean(),
        "xor": {"model": "the two-compartment abstraction declared in the PREREG, Step 3 (Neuron/Xor.lean)"},
    }
    out["species"]["human"]["step2"]["amended"]["bracketBy"] = "decider A alone"
    out["species"]["mouse"]["step2"]["amended"]["bracketBy"] = "decider A alone"
    sys.stdout.write(json.dumps(out, sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
