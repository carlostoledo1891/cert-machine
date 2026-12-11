#!/usr/bin/env python3
# read_a.py -- method A of corpus/neuron-network/lane.plan.json (certs/neuron-network.json): the primary claim of
# corpus/neuron-network/PREREG-NET.md as the confirmation runner decided it.
#
# It decides nothing new. It reads what corpus/neuron-network/confirm/run_confirm.py wrote in attempt 1 (copied from
# the run's folder into corpus/neuron-network/confirm-out/attempt-1) and reports, as one JSON object on stdout:
#   - the sealed confirmation inputs re-hashed against confirm/inputs.sha256;
#   - the freeze: fits.jsonl re-hashed against frozen.json, and every fit's export sha256 against frozen.json;
#   - the matrix in counts (fits, certificates decided, fits where evaluators A and B disagree on a row, fidelity);
#   - the primary (mixed8, width 16, H-BAND against H-STEP): c_s for both arms at every seed, taken from the
#     certificates' test-row counts only when evaluator A and evaluator B give the same count, the fit is in the
#     frozen log with a reproduced export (fidelity) and its certificate is decided; d_s; E+ and E- by COUNTING the
#     seeds (method B uses the 9th order statistic); the PREREG's reading (favourable, unfavourable, inconclusive);
#     whether the runner's decision.json says the same;
#   - the runner's eleven red controls (controls.json) and the second count's controls (second-count/out.json);
#   - its own red controls, run live: a copy of the runner's files with one planted failing value, read again.
# Method B (read_b.mjs, Node.js) reads the second count, the independent recount of the primary; the two share no code.
# Written 2026-12-11 by Claude (the AI model). MIT.
import hashlib, json, os, shutil, sys, tempfile

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
LANE = os.path.join(ROOT, "corpus", "neuron-network")
CONFIRM = os.path.join(LANE, "confirm")
OUT = os.path.join(LANE, "confirm-out", "attempt-1")
SECOND = os.path.join(LANE, "second-count", "out.json")
# the primary as PREREG-NET fixes it (section "Primary effect and decision rule"); read against decision.json's claim
TASK, WIDTH, ARM, COMP, DELTA, K = "mixed8", 16, "H-BAND", "H-STEP", 4, 9
RUNNER_CONTROLS = ["1_lower_end", "2_upper_end", "3_boundary_move", "4_swapped_inputs", "5_tie_and_constant",
                   "6_stale_certificate", "7_planted_miscount", "8_rule_edge", "9_partition_byte",
                   "10_test_row_in_train", "11_A_B_disagreement"]


def sha(p):
    with open(p, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def rule_count(ds):
    """E+ and E- by counting: d >= DELTA on at least K seeds; d <= -DELTA on at least K seeds"""
    plus = sum(1 for d in ds if d >= DELTA)
    minus = sum(1 for d in ds if d <= -DELTA)
    return {"count": plus, "holds": plus >= K}, {"count": minus, "holds": minus >= K}


def read(confirm, out, second):
    # the sealed inputs: every line of inputs.sha256, its path relative to confirm/
    lines = [l for l in open(os.path.join(confirm, "inputs.sha256"), encoding="utf-8").read().splitlines() if l.strip()]
    files = {}
    for l in lines:
        h, name = l.split(" ", 1)
        p = os.path.normpath(os.path.join(confirm, name.strip()))
        try:
            files[name.strip()] = sha(p) == h
        except OSError:
            files[name.strip()] = False
    inputs = {"listed": len(files), "match": len(files) > 0 and all(files.values()),
              "mismatched": sorted(k for k, v in files.items() if not v)}

    frozen = load(os.path.join(out, "frozen.json"))
    fit_lines = [l for l in open(os.path.join(out, "fits.jsonl"), encoding="utf-8").read().splitlines() if l.strip()]
    fits = [json.loads(l) for l in fit_lines]
    by_id = {}
    for f in fits:
        by_id[f["fit_id"]] = None if f["fit_id"] in by_id else f  # a fit logged twice is not read
    rows_match = all(f is not None and frozen["exports"].get(fid) == f.get("export_sha256") for fid, f in by_id.items()) \
        and sorted(by_id) == sorted(frozen["exports"])
    freeze = {"fitsLogMatches": sha(os.path.join(out, "fits.jsonl")) == frozen["fits_jsonl_sha256"],
              "fitRowsMatchFrozen": rows_match, "exportsListed": len(frozen["exports"]), "frozenAt": frozen.get("frozen_at")}

    certs = load(os.path.join(out, "certificates.json"))
    status = {}
    for f in fits:
        status[f["status"]] = status.get(f["status"], 0) + 1
    matrix = {
        "fits": len(fits), "certificates": len(certs),
        "decided": sum(1 for c in certs.values() if c.get("status") == "decided"),
        "fitsWithRowDisagreement": sum(1 for c in certs.values() if c.get("A_B_disagree_rows")),
        "fitsWhereCountsDiffer": sum(1 for c in certs.values() if "A" in c and "B" in c and
                                     any(c["A"][k] != c["B"][k] for k in ("train", "validation", "test"))),
        "fidelityFailures": sum(1 for f in fits if f.get("fidelity_ok") is not True),
        "nonFinite": sum(1 for f in fits if f.get("finite_weights") is not True),
        "statuses": status,
    }
    described = load(os.path.join(out, "described.json"))
    matrix["described"] = {"cells": len(described.get("cells", [])), "pairedContrasts": len(described.get("paired_differences", [])),
                           "note": described.get("note")}

    seeds = load(os.path.join(confirm, "seeds-confirm.json"))["seeds"]
    decision = load(os.path.join(out, "decision.json"))
    claim = decision.get("claim", {})
    c, ready, agree, missing = {}, True, True, []
    for s in seeds:
        c[str(s)] = {}
        for m in (ARM, COMP):
            fid = "%s-%s-w%d-%s" % (s, TASK, WIDTH, m)
            f, cert = by_id.get(fid), certs.get(fid)
            if f is None or cert is None or f.get("fidelity_ok") is not True or cert.get("status") not in ("decided", "nonfinite"):
                ready = False
                missing.append(fid)
                c[str(s)][m] = None
                continue
            if f.get("finite_weights") is False or cert.get("status") == "nonfinite":
                c[str(s)][m] = 0  # PREREG-NET: a fit whose exported weights are not finite scores 0
                continue
            a, b = cert["A"]["test"], cert["B"]["test"]
            if a != b or cert.get("A_B_disagree_rows"):
                agree = False
                c[str(s)][m] = None
            else:
                c[str(s)][m] = a
    ready = ready and inputs["match"] and freeze["fitsLogMatches"] and freeze["fitRowsMatchFrozen"]
    have = all(c[str(s)][m] is not None for s in seeds for m in (ARM, COMP))
    d = [c[str(s)][ARM] - c[str(s)][COMP] for s in seeds] if have else None
    if ready and agree and have:
        plus, minus = rule_count(d)
        reading = "favourable" if plus["holds"] else "unfavourable" if minus["holds"] else "inconclusive"
    else:
        plus, minus, reading = {"count": None, "holds": None}, {"count": None, "holds": None}, None
    word = lambda h: None if h is None else ("CERTIFIED" if h else "REFUTED")
    runner_seeds = [{"seed": s, "c_arm": c[str(s)][ARM], "c_comparator": c[str(s)][COMP], "d": d[i]}
                    for i, s in enumerate(seeds)] if d is not None else None
    primary = {
        "claim": {k: claim.get(k) for k in ("task", "width", "arm", "comparator", "delta", "n", "k")},
        "seeds": [str(s) for s in seeds], "c": c, "d": d, "ready": ready, "evaluatorsAgree": agree, "notReady": missing,
        "plus": plus, "minus": minus, "reading": reading,
        "runnerDecisionMatches": decision.get("per_seed") == runner_seeds and decision.get("E+") == word(plus["holds"])
        and decision.get("E-") == word(minus["holds"]) and decision.get("reading") == reading,
        "runnerWords": {"E+": decision.get("E+"), "E-": decision.get("E-"), "reading": decision.get("reading")},
    }

    ctl = load(os.path.join(out, "controls.json"))
    fired = {k: ctl.get(k, {}).get("fired") is True for k in RUNNER_CONTROLS}
    runner = {
        "ids": sorted(ctl), "fired": fired, "firedCount": sum(fired.values()), "total": len(ctl),
        "lowerEnd": [ctl.get("1_lower_end", {}).get(k) for k in ("t", "sealed_A", "sealed_B", "mutant")],
        "upperEnd": [ctl.get("2_upper_end", {}).get(k) for k in ("t", "sealed_A", "sealed_B", "mutant")],
        "tieWrong": [ctl.get("5_tie_and_constant", {}).get(k) for k in ("tie_wrong_A", "tie_wrong_B", "constant_changes_certificate")],
    }
    sc = load(second)
    second_controls = {"firedCount": sum(1 for x in sc.get("controls", []) if x.get("fired") is True),
                       "total": len(sc.get("controls", [])), "failures": sc.get("failures")}
    return {"inputs": inputs, "freeze": freeze, "matrix": matrix, "primary": primary,
            "controls": {"runner": runner, "secondCount": second_controls}}


def rule_edge():
    """this reader's own rule at the 9-of-10 edge, both directions"""
    nine, eight = [4] * 9 + [3], [4] * 8 + [3, 3]
    return {"plusNineOfTen": rule_count(nine)[0]["holds"], "plusEightOfTen": rule_count(eight)[0]["holds"],
            "minusNineOfTen": rule_count([-x for x in nine])[1]["holds"],
            "minusEightOfTen": rule_count([-x for x in eight])[1]["holds"]}


def planted(edit, pick):
    """copy the runner's outputs and the sealed inputs, plant one failing value with edit(confirm, out), read the copy"""
    tmp = tempfile.mkdtemp(prefix="read-a-net-")
    try:
        confirm, out = os.path.join(tmp, "confirm"), os.path.join(tmp, "out")
        shutil.copytree(CONFIRM, confirm)
        shutil.copytree(OUT, out)
        # the inputs.sha256 lines that leave confirm/ (../pilot, ../PINS.json) point at the real files
        os.makedirs(os.path.join(tmp, "pilot", "out", "attempt-1"))
        shutil.copy(os.path.join(LANE, "pilot", "out", "attempt-1", "selection.json"), os.path.join(tmp, "pilot", "out", "attempt-1"))
        shutil.copy(os.path.join(LANE, "PINS.json"), tmp)
        edit(confirm, out)
        return pick(read(confirm, out, SECOND))
    finally:
        shutil.rmtree(tmp)


def edit_json(p, change):
    o = load(p)
    change(o)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(o, f, indent=1)


def edit_fit(out, fid, key, value, refreeze):
    p = os.path.join(out, "fits.jsonl")
    rows = [json.loads(l) for l in open(p, encoding="utf-8").read().splitlines() if l.strip()]
    for r in rows:
        if r["fit_id"] == fid:
            r[key] = value
    with open(p, "w", encoding="utf-8") as f:
        f.write("".join(json.dumps(r) + "\n" for r in rows))
    if refreeze:
        edit_json(os.path.join(out, "frozen.json"), lambda o: o.__setitem__("fits_jsonl_sha256", sha(p)))


def flip_byte(p):
    b = bytearray(open(p, "rb").read())
    b[len(b) // 2] ^= 1
    open(p, "wb").write(bytes(b))


def reader_red():
    s3, s1 = "1446732536", "1052816009"
    cert = lambda o, m, ev, v: o["%s-%s-w%d-%s" % (s3, TASK, WIDTH, m)][ev].__setitem__("test", v)
    plus = lambda o: o["primary"]["plus"]["holds"]
    return {
        # evaluator B's test count changed on one primary fit: A and B disagree, the primary is not read
        "evaluatorBDiffers": planted(
            lambda cf, out: edit_json(os.path.join(out, "certificates.json"), lambda o: cert(o, ARM, "B", 47)),
            lambda o: {"evaluatorsAgree": o["primary"]["evaluatorsAgree"], "plusHolds": plus(o), "c": o["primary"]["c"][s3][ARM]}),
        # both evaluators' counts moved by one on one primary fit (d_s 3 -> 4): the count moves, decision.json is stale
        "dMovedToEdge": planted(
            lambda cf, out: edit_json(os.path.join(out, "certificates.json"), lambda o: (cert(o, ARM, "A", 47), cert(o, ARM, "B", 47))),
            lambda o: {"plusCount": o["primary"]["plus"]["count"], "runnerDecisionMatches": o["primary"]["runnerDecisionMatches"]}),
        # one value of the fit log changed after the freeze: the log no longer hashes to frozen.json
        "fitsLogChanged": planted(
            lambda cf, out: edit_fit(out, "%s-%s-w%d-%s" % (s1, TASK, WIDTH, COMP), "steps", 556, False),
            lambda o: {"fitsLogMatches": o["freeze"]["fitsLogMatches"], "plusHolds": plus(o)}),
        # one primary fit's export not reproducing the trained classes (fidelity), the freeze re-hashed to match
        "fidelityFails": planted(
            lambda cf, out: edit_fit(out, "%s-%s-w%d-%s" % (s1, TASK, WIDTH, ARM), "fidelity_ok", False, True),
            lambda o: {"fitsLogMatches": o["freeze"]["fitsLogMatches"], "ready": o["primary"]["ready"], "plusHolds": plus(o)}),
        # one byte of the test partitions changed: the sealed input no longer matches
        "partitionByte": planted(
            lambda cf, out: flip_byte(os.path.join(cf, "partitions-confirm.json")),
            lambda o: {"inputsMatch": o["inputs"]["match"], "plusHolds": plus(o)}),
        # one runner control written as not fired
        "controlNotFired": planted(
            lambda cf, out: edit_json(os.path.join(out, "controls.json"), lambda o: o["8_rule_edge"].__setitem__("fired", False)),
            lambda o: {"firedCount": o["controls"]["runner"]["firedCount"]}),
    }


def main():
    out = read(CONFIRM, OUT, SECOND)
    out["reader"] = "A: the confirmation runner's outputs (corpus/neuron-network/confirm-out/attempt-1), read by read_a.py"
    out["ruleEdge"] = rule_edge()
    out["readerRed"] = reader_red()
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
