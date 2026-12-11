#!/usr/bin/env python3
# read_circ_a.py -- method A of corpus/neuron-network-r2/circ.plan.json, the record certs/neuron-network-circ.json:
# corpus/neuron-network-r2/PREREG-CIRC.md (can training find the proved robust circuits?), sealed 2026-12-11T04:41:14Z
# in commit 225a9dfc (on origin 7b3be111), with its amendments 1 and 2 in the same file.
#
# It decides nothing. It reads SIDE A's files and reports one JSON object on stdout:
#   - the primary cell, XOR-2 at r = 3/8 (code/circ/matrix/XOR-2_r3-8.attempt-1/XOR-2_r3_8): the 100 seeds re-derived
#     from the rule of seeds-circ.json; for each fit, side A's robustness bundle (attempt-2: robust.cases.jsonl,
#     robust.certs.jsonl, and frozen checker B's verdict on each certificate, b-robust.jsonl) read ball by ball; the
#     standing at every ladder radius and at 1/2 RECOMPUTED here from those lines by PREREG-CIRC's rule, and held to
#     side A's own standing.json and summary.json; every REFUTED certificate's witness re-checked here in exact
#     rational arithmetic (inside the closed, unclipped ball; the circuit's output there differs from the parity of the
#     vertex); R, the counts S+ and S- read, and S+ (R >= 50) and S- (R <= 10) applied here, refusals counted against
#     the statement tested; side A's count file held to the recomputation;
#   - side A's controls: its controls file (count-with-controls-2/controls.json), each evidence file re-hashed; and
#     each of PREREG-CIRC's checks 1 to 8 read again from side A's own evidence, apart from that file;
#   - the 13 secondary cells (no verdict): R, M and the classes recomputed from side A's committed per-fit files, the
#     Clopper-Pearson interval as side A's count gives it, check 2 over all 1,400 fits, the training outcome of every
#     fit (fit.json), side A's one-gate class at XOR-2 r = 1/8, r* (verifier A only, one implementation, no verdict);
#   - every file it reads, re-hashed against the manifest that lists it (the 14 INVENTORY files, SHA256SUMS-SIDE-A,
#     circ/SHA256SUMS, rv/SHA256SUMS, checkb/SHA256SUMS-CIRC); a file no manifest lists is named, and the plan pins it;
#   - its own red controls, run live: a copy of one file with one planted failure, read in place of the original; and
#     its own rule at the edges of S+ and S-.
# No trainer, verifier or checker is run here. Method B (read_circ_b.mjs, Node.js) reads side B's files apart; the two
# share no code. Written 2026-12-11 by Claude (the AI model). MIT.
import hashlib, json, math, os, random, re, shutil, sys, tempfile
from fractions import Fraction

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CODE = "corpus/neuron-network-r2/code"
CIRC = CODE + "/circ"
MATRIX = CIRC + "/matrix"
PRIM = MATRIX + "/XOR-2_r3-8.attempt-1/XOR-2_r3_8"
SIDEA = PRIM + "/side-a"
SEAL = "2026-12-11T04:41:14Z"          # PREREG-CIRC's seal, commit 225a9dfc
LADDER = ["1/8", "1/4", "3/8", "7/16", "15/32"]
HALF = "1/2"
PRIMARY_CELL = "XOR-2/r=3/8"
CELL_ORDER_EXPECTED = ["XOR-2/r=3/8", "XOR-2/r=1/8", "XOR-2/r=1/4", "XOR-2/r=7/16", "PAR-3/r=3/8", "PAR-4/r=3/8",
                       "PAR-5/r=3/8", "PAR-6/r=3/8", "PAR-8/r=3/8", "CHAIN-3/r=3/8", "CHAIN-4/r=3/8", "CHAIN-5/r=3/8",
                       "CHAIN-6/r=3/8", "CHAIN-8/r=3/8"]
TEN = ["check1_calibration_K1_K5", "check2_every_circuit_REFUTED_at_half", "check3_match_A", "check3_match_B",
       "check4_moved_weight", "check5_fidelity_red", "check6_rule_edges_A", "check6_rule_edges_B", "check7_data",
       "check8_checker"]

OVR = {}     # original repository path -> the planted copy read in its place
READ = {}    # repository path -> sha256 of the bytes read


def raw(rel):
    with open(OVR.get(rel, os.path.join(ROOT, rel)), "rb") as f:
        b = f.read()
    READ[rel] = hashlib.sha256(b).hexdigest()
    return b


def txt(rel):
    return raw(rel).decode("utf-8")


def js(rel):
    return json.loads(txt(rel))


def jl(rel):
    return [json.loads(l) for l in txt(rel).splitlines() if l.strip()]


def exists(rel):
    return os.path.exists(os.path.join(ROOT, rel))


def listdir(rel):
    return sorted(os.listdir(os.path.join(ROOT, rel)))


def cell_dir(cell):
    """'XOR-2/r=3/8' -> ('XOR-2_r3-8', 'XOR-2_r3_8'): the attempt folder's stem and the cell folder inside it"""
    arm, r = cell.split("/r=")
    p, q = r.split("/")
    return arm + "_r" + p + "-" + q, arm + "_r" + p + "_" + q


def parity(bits):
    return sum(bits) % 2


def gate(t):
    return 1 if 0 < t <= 1 else 0


def forward(net, y):
    """the exact forward of a gate-network/1 circuit at the point y (Fractions); None when it is not a G circuit"""
    if net.get("format") != "gate-network/1" or (net.get("output") or {}).get("kind") != "circuit":
        return None
    h = []
    for u in net["units"]:
        if u.get("act") != "G":
            return None
        t = Fraction(u["c"])
        for i, w in u.get("a", []):
            t += Fraction(w) * y[i]
        for j, w in u.get("v", []):
            t += Fraction(w) * h[j]
        h.append(gate(t))
    return h[-1]


def witness_wrong(net, vertex, eps, w):
    """is w inside the closed, unclipped L-infinity ball of radius eps around vertex, with the circuit wrong there?"""
    y = [Fraction(s) for s in w]
    if len(y) != len(vertex):
        return False
    inside = all(abs(y[i] - vertex[i]) <= eps for i in range(len(y)))
    out = forward(net, y)
    return inside and out is not None and out != parity(vertex)


def seeds_rederived(spec):
    """the confirmation seeds of every cell, drawn again by the rule seeds-circ.json states"""
    rng = random.Random(spec["master_seed"])
    dev = set(spec["development_seeds"])
    kept, cells = set(), {}
    for cell in spec["cell_order"]:
        got = []
        while len(got) < 100:
            s = rng.randrange(1, 2 ** 31)
            if s in dev or s in kept:
                continue
            kept.add(s)
            got.append(s)
        cells[cell] = got
    return cells


# ---- the standing of one circuit at each radius, by PREREG-CIRC's rule, from side A's ball lines ----------------
def standings_of(lines, fit_id):
    """lines: [(case, cert, b)] for one fit. Returns ({radius: standing}, [witness checks], [problems])."""
    by_r, problems = {}, []
    for case, cert, b in lines:
        q = case["query"]
        m = re.match(r"^" + re.escape(fit_id) + r"\|robust\|r=([0-9/]+)\|b=([01]+)$", case["id"])
        if not m or cert.get("id") != case["id"] or b.get("id") != case["id"]:
            problems.append("ball lines out of step at " + case.get("id", "?"))
            continue
        r, bits = m.group(1), [int(c) for c in m.group(2)]
        if q.get("eps") != r or q.get("x") != [str(c) for c in bits] or q.get("clip") is not False or q.get("label") != parity(bits):
            problems.append("query is not the ball its id names: " + case["id"])
        if cert["cert"].get("query") != q:
            problems.append("certificate answers another query: " + case["id"])
        by_r.setdefault(r, []).append((bits, case, cert["cert"], b))
    out, checks, refuted_below = {}, [], None
    for r in LADDER + [HALF]:
        balls = by_r.get(r, [])
        nested = refuted_below is not None and r != HALF
        if not balls:
            out[r] = "REFUTED" if nested else "REFUSED (control)"
            if not nested:
                problems.append(fit_id + ": no ball queried at " + r)
            continue
        if nested:
            problems.append(fit_id + ": queried at " + r + " after a smaller radius was REFUTED")
        if len({tuple(x[0]) for x in balls}) != len(balls):
            problems.append(fit_id + ": a ball repeats at " + r)
        bad = [x for x in balls if x[3].get("result") != "ACCEPT"]
        ref = [x for x in balls if x[2].get("verdict") == "REFUTED" and x[3].get("result") == "ACCEPT" and x[3].get("verdict") == "REFUTED"]
        cert_ok = [x for x in balls if x[2].get("verdict") == "CERTIFIED" and x[3].get("result") == "ACCEPT" and x[3].get("verdict") == "CERTIFIED"]
        refused = [x for x in balls if x[2].get("verdict") == "REFUSED"]
        if bad:
            out[r] = "REFUSED (control)"
        elif ref:
            out[r] = "REFUTED"
        elif len(cert_ok) == 2 ** len(balls[0][0]) and len(balls) == len(cert_ok):
            out[r] = "CERTIFIED"
        elif refused:
            out[r] = "REFUSED (resources)"
        else:
            out[r] = "REFUSED (control)"
        for bits, case, cert, b in ref:
            net = json.loads(case["export_text"])
            checks.append({"fit": fit_id, "r": r, "vertex": bits, "witness": cert.get("witness"),
                           "wrong": witness_wrong(net, bits, Fraction(r), cert.get("witness") or [])})
        if out[r] == "REFUTED" and r != HALF and refuted_below is None:
            refuted_below = r
    return out, checks, problems


def apply_rule(stand_at_r, statuses):
    """S+ and S- by PREREG-CIRC's own words: R = CERTIFIED at the cell's radius; a circuit REFUSED (resources), or a fit
    that raised an error, counts as not robust for S+ and as robust for S-; a non-finite fit has no circuit and is not
    robust; any REFUSED (control) makes both REFUSED (control). Written here, apart from count_a.py and count_b.js."""
    n = len(stand_at_r)
    R = sum(1 for f in stand_at_r if stand_at_r[f] == "CERTIFIED")
    res = sum(1 for f in stand_at_r if stand_at_r[f] == "REFUSED (resources)" or statuses.get(f) == "error")
    ctrl = sorted(f for f in stand_at_r if stand_at_r[f] == "REFUSED (control)")
    plus_count, minus_count = R, R + res
    return {"n": n, "R": R, "refusedResources": res, "refusedControl": ctrl,
            "RforSplus": plus_count, "RforSminus": minus_count,
            "Splus": None if ctrl else plus_count >= 50, "Sminus": None if ctrl else minus_count <= 10}


def rule_edges():
    """this reader's own rule at the edges PREREG-CIRC check 6 names: each case must give the answer written beside it"""
    def run(cert, refused=0, refuted=None):
        refuted = 100 - cert - refused if refuted is None else refuted
        st = {}
        for i in range(cert):
            st["c%d" % i] = "CERTIFIED"
        for i in range(refused):
            st["q%d" % i] = "REFUSED (resources)"
        for i in range(refuted):
            st["f%d" % i] = "REFUTED"
        a = apply_rule(st, {})
        return [a["Splus"], a["Sminus"]]
    got = {"R50": run(50), "R49": run(49), "R10": run(10), "R11": run(11),
           "R49plus1refused": run(49, 1), "R10plus1refused": run(10, 1), "R0": run(0)}
    ctl = apply_rule({"a": "CERTIFIED", "b": "REFUSED (control)"}, {})
    got["oneRefusedControl"] = [ctl["Splus"], ctl["Sminus"]]
    want = {"R50": [True, False], "R49": [False, False], "R10": [False, True], "R11": [False, False],
            "R49plus1refused": [False, False], "R10plus1refused": [False, False], "R0": [False, True],
            "oneRefusedControl": [None, None]}
    return {"got": got, "asWritten": got == want}


# ---- the primary cell ----------------------------------------------------------------------------------------------
def read_primary():
    spec = js(CIRC + "/seeds-circ.json")
    derived = seeds_rederived(spec)
    seeds = spec["confirmation_seeds"][PRIMARY_CELL]
    frozen_cell = js(PRIM + "/frozen-cell.json")
    manifest = js(PRIM + "/manifest.json")
    problems, ladder, statuses, checks, fid, acc = [], {}, {}, [], {"PASS": 0, "mismatches": 0}, []
    att2 = SIDEA + "/attempt-2/fits"
    dirs = listdir(att2)
    if dirs != sorted("XOR-2_s%d" % s for s in seeds):
        problems.append("the fit folders of attempt-2 are not the 100 seeds of the cell")
    summary_rstar, classes_of = {}, {}
    for d in dirs:
        seed = int(d.split("_s")[1])
        fit_id = "XOR-2_r3-8_s%d" % seed
        run = PRIM + "/runs/" + d
        export_bytes = raw(run + "/export.json")
        esha = hashlib.sha256(export_bytes).hexdigest()
        frozen = js(run + "/frozen.json")
        if READ[run + "/frozen.json"] != frozen_cell["frozen_json_sha256"].get(str(seed)) or frozen.get("export_sha256") != esha:
            problems.append(fit_id + ": export or frozen.json not as frozen-cell.json froze it")
        fit = js(run + "/fit.json")
        statuses[fit_id] = fit.get("status")
        acc.append(Fraction(fit["train_correct"], fit["train_samples"]))
        fj = js(run + "/fidelity.json")
        if fj.get("verdict") == "PASS" and fj.get("mismatches") == 0 and fj.get("export_sha256") == esha:
            fid["PASS"] += 1
        fid["mismatches"] += fj.get("mismatches") or 0
        v = att2 + "/" + d + "/verify"
        cases, certs, bs = jl(v + "/robust.cases.jsonl"), jl(v + "/robust.certs.jsonl"), jl(v + "/b-robust.jsonl")
        if not (len(cases) == len(certs) == len(bs)):
            problems.append(fit_id + ": the three ball files differ in length")
        for c in cases:
            if c["export_text"].encode("utf-8") != export_bytes or c["query"].get("network_sha256") != esha:
                problems.append(fit_id + ": a ball's export is not the frozen export")
                break
        st, ch, pr = standings_of(list(zip(cases, certs, bs)), fit_id)
        problems += pr
        checks += ch
        ladder[fit_id] = st
        own = {k: v2["standing"] for k, v2 in js(v + "/standing.json")["standings"].items()}
        summ = js(att2 + "/" + d + "/summary.json")
        if own != st or summ.get("standings") != st:
            problems.append(fit_id + ": side A's standing.json or summary.json differs from the standings recomputed here")
        summary_rstar[fit_id] = summ.get("rstar") or {}
        classes_of[fit_id] = js(att2 + "/" + d + "/match/match.json").get("class")
    at_r = {f: ladder[f]["3/8"] for f in ladder}
    robust = sorted(f for f in at_r if at_r[f] == "CERTIFIED")
    cls = {}
    for f in robust:
        cls[classes_of.get(f)] = cls.get(classes_of.get(f), 0) + 1
    rule = apply_rule(at_r, statuses)
    refuted38 = sorted(f for f in at_r if at_r[f] == "REFUTED")
    rechecked = {c["fit"] for c in checks if c["wrong"] and Fraction(c["r"]) <= Fraction(3, 8)}
    wrong_witness = sorted(c["fit"] + " at " + c["r"] for c in checks if not c["wrong"])
    if wrong_witness:
        problems.append("witnesses that do not re-check: " + ", ".join(wrong_witness))
    half = {}
    for f in ladder:
        half[ladder[f][HALF]] = half.get(ladder[f][HALF], 0) + 1
    by_r = {}
    for r in LADDER + [HALF]:
        c = {}
        for f in ladder:
            c[ladder[f][r]] = c.get(ladder[f][r], 0) + 1
        by_r[r] = c
    cnt = js(SIDEA + "/count-with-controls-2/count-a.json")
    p = cnt.get("primary") or {}
    copy = {"R": cnt.get("R"), "M": cnt.get("M"), "byStatus": cnt.get("by_status"),
            "SplusSideA": (p.get("S_plus") or {}).get("verdict_side_A"), "SminusSideA": (p.get("S_minus") or {}).get("verdict_side_A"),
            "controlProblems": p.get("control_problems"),
            "agrees": cnt.get("R") == rule["R"] and cnt.get("by_status") == {k: v for k, v in by_r["3/8"].items()}
                      and p.get("R_for_S_plus") == rule["RforSplus"] and p.get("R_for_S_minus") == rule["RforSminus"]}
    rs = {}
    for f, x in summary_rstar.items():
        rs[x.get("status")] = rs.get(x.get("status"), 0) + 1
    attained = sum(1 for x in summary_rstar.values() if x.get("status") == "computed" and x.get("attained") is True)
    accs = sorted(acc)
    return {
        "cell": "XOR-2", "radius": "3/8", "fits": len(ladder), "seeds": sorted(seeds),
        "seedsRederived": derived.get(PRIMARY_CELL) == seeds and spec["cell_order"] == CELL_ORDER_EXPECTED,
        "seedFileSha256": READ[CIRC + "/seeds-circ.json"],
        "ladder": ladder, "byRadius": by_r, "R": rule["R"], "RforSplus": rule["RforSplus"], "RforSminus": rule["RforSminus"],
        "refusedResources": rule["refusedResources"], "refusedControl": rule["refusedControl"],
        "check2": half, "refutedAt38": len(refuted38), "refutationsRechecked": len(rechecked & set(refuted38)),
        "witnessesRechecked": len(checks), "witnessesWrongAsClaimed": sum(1 for c in checks if c["wrong"]),
        "Splus": {"rule": "R >= 50, a REFUSED (resources) seed counted as not robust", "threshold": 50, "holds": rule["Splus"]},
        "Sminus": {"rule": "R <= 10, a REFUSED (resources) seed counted as robust", "threshold": 10, "holds": rule["Sminus"]},
        "M": sum(1 for f in robust if classes_of.get(f) == "MATCH"), "classesAmongCertified": cls,
        "fidelityPass": fid["PASS"], "fidelityMismatches": fid["mismatches"],
        "manifestCounts": manifest.get("counts"),
        "fitStatus": {s: list(statuses.values()).count(s) for s in sorted(set(statuses.values()))},
        "trainAccuracy": {"min": str(accs[0]), "median": str((accs[49] + accs[50]) / 2), "max": str(accs[-1])},
        "countFileSideA": copy,
        "intervalSideA": (cnt.get("R_interval") or {}).get("interval"),
        "rstarVerifierAOnly": {"label": "verifier A only, one implementation, no verdict", "status": rs, "attained": attained},
        "problems": problems,
    }


# ---- side A's controls, each check read again from its own evidence ----------------------------------------------
def read_controls(primary):
    out = {}
    cf_rel = SIDEA + "/count-with-controls-2/controls.json"
    cf = js(cf_rel)
    ev_bad = []
    for k, e in sorted(cf.get("evidence", {}).items()):
        for f in e.get("files", []):
            got = hashlib.sha256(raw(f["file"])).hexdigest() if exists(f["file"]) else None
            if got != f["sha256"]:
                ev_bad.append(f["file"])
    cnt = js(SIDEA + "/count-with-controls-2/count-a.json")
    out["sideAControlsFile"] = {"allTenTrue": all(cf.get(k) is True and (cf.get("evidence", {}).get(k) or {}).get("fired") is True for k in TEN),
                                "evidenceChangedSince": sorted(set(ev_bad)),
                                "countNamesThisFile": cnt.get("controls_file_sha256") == READ[cf_rel]}
    # the two evidence files that changed: is the bytes the controls file hashed a prefix of the file now?
    runs = raw(CIRC + "/controls-a/runs.log")
    want = [f["sha256"] for f in cf["evidence"]["check3_match_A"]["files"] if f["file"].endswith("controls-a/runs.log")][0]
    cut = [i for i in range(len(runs) + 1) if (i == 0 or runs[i - 1:i] == b"\n") and hashlib.sha256(runs[:i]).hexdigest() == want]
    out["sideAControlsFile"]["runsLogGrewByAppend"] = cut[:1]

    # check 1: verifier A's calibration, attempt 7, and verifier A's frozen files
    cal = js(CODE + "/rv/calib/out/attempt-7/summary.json")
    fz = js(CODE + "/rv/FROZEN.json")
    differ = []
    for grp in ("decision_code", "other"):
        for f, h in sorted(fz["verifier_A"][grp].items()):
            if hashlib.sha256(raw(CODE + "/rv/" + f)).hexdigest() != h:
                differ.append(f)
    out["c1"] = {"pass": cal.get("pass"), "misses": cal.get("misses"), "selfcheckNotAccept": cal.get("selfcheck_not_accept"),
                 "queries": {k: cal["items"][k]["queries"] for k in ["K1", "K2", "K3", "K4", "K5"]},
                 "misses15": sum(cal["items"][k]["miss"] for k in ["K1", "K2", "K3", "K4", "K5"]),
                 "frozenA": {"files": sum(len(fz["verifier_A"][g]) for g in ("decision_code", "other")), "differ": differ},
                 "frozenSha256": READ[CODE + "/rv/FROZEN.json"]}

    # check 2: every circuit of all 14 cells REFUTED at 1/2, from side A's per-fit standing.json, and the run-wide file
    latest = [l.strip() for l in txt(MATRIX + "/side-a-latest-attempts.txt").splitlines() if l.strip()]
    not_ref, total = [], 0
    for att in latest:
        att_rel = CIRC + "/" + att
        for d in listdir(att_rel + "/fits"):
            total += 1
            st = js(att_rel + "/fits/" + d + "/verify/standing.json")["standings"].get(HALF, {}).get("standing")
            if st != "REFUTED":
                not_ref.append(att + "/" + d)
    rw = js(MATRIX + "/check2-run-wide-1.json")
    rw_ok = all(exists(CIRC + "/" + k) and hashlib.sha256(raw(CIRC + "/" + k)).hexdigest() == h for k, h in rw.get("counts_sha256", {}).items())
    out["c2"] = {"fits": total, "notRefutedAtHalf": not_ref, "primaryRecomputed": primary["check2"],
                 "runWide": {"holds": rw.get("check2_every_circuit_REFUTED_at_half"), "certifiedAtHalf": rw.get("certified_at_half"),
                             "notShown": rw.get("not_shown"), "countsRehashed": rw_ok, "cells": len(rw.get("counts_sha256", {}))}}

    # check 3: side A's match classifier on CALIB-MATCH's circuits, controls-a attempt 3
    ca = js(CIRC + "/controls-a/attempt-3/controls.json")
    res = {x["check"]: x for x in ca.get("results", [])}
    pick = {"item1-E1 class at 3/8": None, "item2-E1prime class at 3/8": None, "item3-AND-pair class at 1/8": None,
            "item4-E4-perm-L4 class at 3/8": None, "item5-planted-3gate class at 1/8": None}
    for k in pick:
        pick[k] = (res.get(k) or {}).get("got") if (res.get(k) or {}).get("ok") is True else None
    calib_text = txt(CIRC + "/CALIB-MATCH.md")
    out["c3"] = {"ok": ca.get("ok"), "results": len(res), "allOk": all(x.get("ok") is True for x in res.values()),
                 "classes": pick, "calibMatchNamesFive": all(s in calib_text for s in ["E1", "E1′", "AND", "E4", "3-gate"])}

    # check 4 (the lane lead's reading at r = 1/8): the circuit, the move, the witness, B's acceptance
    c4 = js(SIDEA + "/check4-eighth-1/check4.json")
    spec = js(CIRC + "/seeds-circ.json")
    first = None
    for s in spec["confirmation_seeds"][PRIMARY_CELL]:
        if primary["ladder"].get("XOR-2_r3-8_s%d" % s, {}).get("1/8") == "CERTIFIED":
            first = s
            break
    src = txt(CIRC + "/check4_eighth.py")
    mv = re.search(r"^MOVES = (\[.*\])$", src, re.M)
    moves_in_code = json.loads(mv.group(1)) if mv else None
    chosen = None
    for t in c4.get("tried", []):
        if any(b.get("verdict") == "REFUTED" for b in t.get("balls", [])):
            chosen = t
            break
    k = c4.get("tried", []).index(chosen) if chosen else None
    rec4 = {"fired": c4.get("fired"), "radius": c4.get("radius"), "seed": c4.get("seed"), "firstCertifiedAtEighth": first,
            "movesAsInCode": moves_in_code == c4.get("moves_list"), "chosenMove": chosen and chosen.get("move"),
            "firstRefutingMoveIsChosen": chosen is not None and chosen.get("move") == c4.get("chosen_move"),
            "bRejectedAny": any(r.get("result") != "ACCEPT" for t in c4.get("tried", []) for r in t.get("b_results", []))}
    if chosen is not None:
        d = SIDEA + "/check4-eighth-1/move-%d" % k
        moved = json.loads(txt(d + "/moved-export.json"))
        parent = json.loads(txt(PRIM + "/runs/XOR-2_s%d/export.json" % c4.get("seed")))
        same_but_bias = (moved["units"][1:] == parent["units"][1:] and moved["n"] == parent["n"]
                         and {k2: v2 for k2, v2 in moved["units"][0].items() if k2 != "c"} == {k2: v2 for k2, v2 in parent["units"][0].items() if k2 != "c"}
                         and Fraction(moved["units"][0]["c"]) - Fraction(parent["units"][0]["c"]) == Fraction(chosen["move"]))
        certs = jl(d + "/check4.certs.jsonl")
        bl = {x["id"]: x for x in jl(d + "/b-check4.jsonl")}
        wits = []
        for c in certs:
            if c["cert"].get("verdict") == "REFUTED":
                q = c["cert"]["query"]
                bits = [int(x) for x in q["x"]]
                wits.append({"vertex": bits, "witness": c["cert"]["witness"],
                             "wrongHere": witness_wrong(moved, bits, Fraction(q["eps"]), c["cert"]["witness"]) and q["label"] == parity(bits),
                             "bAccepts": (bl.get(c["id"]) or {}).get("result") == "ACCEPT" and (bl.get(c["id"]) or {}).get("verdict") == "REFUTED"})
        rec4.update({"movedDiffersOnlyInGate1Bias": same_but_bias, "movedShaAsStated": READ[d + "/moved-export.json"] == chosen.get("moved_export_sha256"),
                     "witnesses": wits})
    out["c4"] = rec4

    # check 5: fidelity of every primary export, the manifest's count, and the planted mutations (smoke only)
    sm = {}
    for a in ("attempt-1", "attempt-2"):
        log = txt(CIRC + "/smoke/" + a + "/smoke.log")
        sm[a] = sorted(set(m for m in re.findall(r"^(M[123]) \(.*-> fired$", log, re.M)))
    s2 = js(CIRC + "/smoke/attempt-2/summary.json")
    out["c5"] = {"matrixPass": primary["fidelityPass"], "matrixMismatches": primary["fidelityMismatches"],
                 "manifestPass": (primary["manifestCounts"] or {}).get("fidelity_PASS"), "manifestRefused": (primary["manifestCounts"] or {}).get("fidelity_REFUSED"),
                 "plantedMutationsFired": sm, "smokeFitsPass": sum(1 for f in s2.get("fits", []) if f.get("fidelity") == "PASS"),
                 "plantedInMatrixRun": False}

    # check 6: side A's count rule at its edges (count_a.py, controls-a attempt 3)
    six = {k2: v2.get("ok") for k2, v2 in res.items() if k2.startswith("check 6") or k2.startswith("Clopper")}
    out["c6"] = {"cases": len(six), "allOk": bool(six) and all(v2 is True for v2 in six.values()),
                 "names": sorted(six)}

    # check 7: data. The training-set half (smoke), and the seed-file half (the changed copy against the pinned file)
    dr = {}
    for a in ("attempt-1", "attempt-2"):
        log = txt(CIRC + "/smoke/" + a + "/smoke.log")
        dr[a] = len(re.findall(r"^red control fired: one byte changed in \S+\.(?:f32|json) -> refused", log, re.M))
    pinned = raw(CIRC + "/seeds-circ.json")
    copy = raw(CIRC + "/controls-check7-seedfile/seeds-circ.one-byte-changed.json")
    diff = [i for i in range(min(len(pinned), len(copy))) if pinned[i] != copy[i]] + list(range(min(len(pinned), len(copy)), max(len(pinned), len(copy))))
    l7 = txt(CIRC + "/controls-check7-seedfile/check7-seedfile.log")
    out["c7"] = {"trainingSetRefusals": dr,
                 "seedFile": {"bytesDiffer": len(diff), "pinnedSha256": READ[CIRC + "/seeds-circ.json"],
                              "copySha256": READ[CIRC + "/controls-check7-seedfile/seeds-circ.one-byte-changed.json"],
                              "logNamesBoth": READ[CIRC + "/seeds-circ.json"] in l7 and READ[CIRC + "/controls-check7-seedfile/seeds-circ.one-byte-changed.json"] in l7,
                              "refusedForData": "refused (data): seeds-circ.json sha256 differs from the pinned one" in l7,
                              "exit": int(re.search(r"exit=(\d+)", l7).group(1)) if re.search(r"exit=(\d+)", l7) else None,
                              "fired": l7.rstrip().endswith("FIRED.")}}

    # check 8: frozen checker B rejects every tampered certificate of calibration attempt 7 (its own stdout files)
    rc = {}
    for n in ("RC4", "RC6", "RC7", "RC8", "RC9"):
        t = txt(CODE + "/checkb/out-attempt-7/red-" + n + ".stdout")
        m = re.search(r"\{([^}]*)\}; exit (\d+)", t)
        counts = json.loads("{" + m.group(1) + "}") if m else {}
        rc[n] = {"reject": counts.get("REJECT", 0), "accept": counts.get("ACCEPT", 0), "exit": int(m.group(2)) if m else None}
    out["c8"] = rc

    # the decision files: side A's (amendment 2 named their sha256), the training code as sealed
    sa = sums(CIRC + "/SHA256SUMS-SIDE-A", CIRC)
    sc = sums(CIRC + "/SHA256SUMS", CIRC)
    out["d1"] = {"sideASums": {"files": sa["files"], "differ": sa["differ"]}, "trainingSums": {"files": sc["files"], "differ": sc["differ"]},
                 "trainingSumsSha256": READ[CIRC + "/SHA256SUMS"],
                 "decision": {f: (sa["listed"].get(f) or "")[:8] for f in ["verify_circ.py", "count_a.py", "match_a.py", "side_a_lib.py",
                                                                           "controls-a/superseded-amendment2/verify_circ.py", "controls-a/superseded-amendment2/count_a.py"]}}

    # the order: sealed before the matrix trained, frozen before any query, smoke before the seal
    manifests = {}
    for cell in CELL_ORDER_EXPECTED:
        a, b = cell_dir(cell)
        manifests[cell] = js(MATRIX + "/" + a + ".attempt-1/" + b + "/manifest.json")
    out["c5"]["allCells"] = {"fidelityPass": sum(m["counts"]["fidelity_PASS"] for m in manifests.values()),
                             "fidelityRefused": sum(m["counts"]["fidelity_REFUSED"] for m in manifests.values()),
                             "fits": sum(m["counts"]["fits"] for m in manifests.values())}
    smoke_runs = txt(CIRC + "/smoke/runs.log")
    smoke_ends = re.findall(r"^attempt-\d run_smoke\.sh \S+ to (\S+):", smoke_runs, re.M)
    first_query = min(re.search(r"^(\S+) start verify", txt(SIDEA + "/attempt-1/fits/" + d + "/steps.log"), re.M).group(1)
                      for d in listdir(SIDEA + "/attempt-1/fits"))
    frozen_at = max(js(PRIM + "/runs/" + d + "/frozen.json")["frozen_at"] for d in listdir(PRIM + "/runs"))
    out["s1"] = {"seal": SEAL, "smokeEndedBeforeSeal": bool(smoke_ends) and all(t < SEAL for t in smoke_ends),
                 "cellsTrainedAfterSeal": all(m["phases"]["data"][0] > SEAL for m in manifests.values()),
                 "firstTraining": min(m["phases"]["data"][0] for m in manifests.values()),
                 "sealCommitInEveryManifest": all(m.get("seal_commit") == "225a9dfc" for m in manifests.values()),
                 "primaryFrozenBeforeFirstQuery": frozen_at < first_query, "primaryFrozenLast": frozen_at, "firstQuery": first_query}

    # amendment 2: attempt 1 stopped on 63 fits; its robustness lines are attempt 2's, outside CPU statistics
    a1, a2 = SIDEA + "/attempt-1/fits", SIDEA + "/attempt-2/fits"
    b_same = certs_same = summaries1 = st_same = 0
    for d in listdir(a2):
        if raw(a1 + "/" + d + "/verify/b-robust.jsonl") == raw(a2 + "/" + d + "/verify/b-robust.jsonl"):
            b_same += 1
        strip = lambda rel: [dict(x, cert={k2: v2 for k2, v2 in x["cert"].items() if k2 != "stats"}) for x in jl(rel)]
        if strip(a1 + "/" + d + "/verify/robust.certs.jsonl") == strip(a2 + "/" + d + "/verify/robust.certs.jsonl"):
            certs_same += 1
        if exists(a1 + "/" + d + "/summary.json"):
            summaries1 += 1
            if js(a1 + "/" + d + "/summary.json").get("standings") == primary["ladder"].get("XOR-2_r3-8_s" + d.split("_s")[1]):
                st_same += 1
    out["a2"] = {"bLinesIdentical": b_same, "certsIdenticalOutsideStats": certs_same, "attempt1Summaries": summaries1,
                 "attempt1StandingsAsAttempt2": st_same}
    return out


def sums(rel, base):
    """a sha256sum file re-hashed: {listed: {path: sha}, differ: [paths]}"""
    listed, differ = {}, []
    for line in txt(rel).splitlines():
        if not line.strip():
            continue
        h, p = line.split("  ", 1)
        p = p[2:] if p.startswith("./") else p
        listed[p] = h
        if not exists(base + "/" + p) or hashlib.sha256(raw(base + "/" + p)).hexdigest() != h:
            differ.append(p)
    return {"listed": listed, "files": len(listed), "differ": differ}


# ---- the 14 cells, with no verdict -------------------------------------------------------------------------------
def read_cells():
    latest = [l.strip() for l in txt(MATRIX + "/side-a-latest-attempts.txt").splitlines() if l.strip()]
    cells, onegate = {}, []
    for cell in CELL_ORDER_EXPECTED:
        a, b = cell_dir(cell)
        r = cell.split("/r=")[1]
        att = [x for x in latest if x.startswith("matrix/" + a + ".attempt-1/" + b + "/side-a/")]
        att_rel = CIRC + "/" + att[0]
        cnt = js(att_rel + "/count-a.json")
        R = M = 0
        classes, ch2 = {}, 0
        for d in listdir(att_rel + "/fits"):
            s = js(att_rel + "/fits/" + d + "/summary.json")
            stand = js(att_rel + "/fits/" + d + "/verify/standing.json")["standings"]
            if stand.get(r, {}).get("standing") == "CERTIFIED":
                R += 1
                cl = (s.get("match") or {}).get("class")
                classes[cl] = classes.get(cl, 0) + 1
                M += cl == "MATCH"
                if cell == "XOR-2/r=1/8" and cl == "ONE-GATE":
                    onegate.append(s.get("fit_id"))
            ch2 += stand.get(HALF, {}).get("standing") == "REFUTED"
        fits = []
        for d in listdir(MATRIX + "/" + a + ".attempt-1/" + b + "/runs"):
            fits.append(js(MATRIX + "/" + a + ".attempt-1/" + b + "/runs/" + d + "/fit.json"))
        half = [f for f in fits if 2 * f["train_correct"] == f["train_samples"]]
        accs = sorted(Fraction(f["train_correct"], f["train_samples"]) for f in fits)
        st = {}
        for f in fits:
            st[f["status"]] = st.get(f["status"], 0) + 1
        cells[a] = {"R": R, "M": M, "classesAmongCertifiedA": classes, "check2RefutedAtHalf": ch2,
                    "intervalSideA": cnt["R_interval"]["interval"],
                    "countFileAgrees": cnt.get("R") == R and cnt.get("M") == M and cnt.get("match_classes_among_CERTIFIED") == classes,
                    "training": {"fits": len(fits), "status": st, "exactlyHalfCorrect": len(half),
                                 "exactlyHalfAndLossWithin1e3OfLn2": sum(1 for f in half if abs(f["final_loss"] - math.log(2)) < 1e-3),
                                 "allCorrect": sum(1 for f in fits if f["train_correct"] == f["train_samples"]),
                                 "accuracyMedian": str((accs[49] + accs[50]) / 2), "accuracyMax": str(accs[-1])}}
    tab = js(MATRIX + "/side-a-cells-1.json")
    rst = {}
    for row in tab.get("rows", []):
        rst[cell_dir(row["cell"])[0]] = {"status": row.get("rstar_status"), "median4dpDown": row.get("rstar_median_4dp_down")}
    return {"cells": cells, "oneGateA": sorted(onegate), "rstarVerifierAOnly": rst}


# ---- every file read, against the manifest that lists it ----------------------------------------------------------
def manifests():
    m = {}
    for f in listdir(MATRIX):
        if f.startswith("INVENTORY-") and f.endswith(".sha256"):
            for line in txt(MATRIX + "/" + f).splitlines():
                if line.strip():
                    h, p = line.split("  ", 1)
                    m[MATRIX + "/" + p] = (h, f)
    for rel, base in [(CIRC + "/SHA256SUMS-SIDE-A", CIRC), (CIRC + "/SHA256SUMS", CIRC), (CODE + "/rv/SHA256SUMS", CODE + "/rv"),
                      (CODE + "/checkb/SHA256SUMS-CIRC", CODE + "/checkb")]:
        for line in txt(rel).splitlines():
            if line.strip():
                h, p = line.split("  ", 1)
                p = p[2:] if p.startswith("./") else p
                m.setdefault(base + "/" + p, (h, rel.rsplit("/", 1)[1]))
    return m


def rehash(read):
    man = manifests()
    mism, unlisted, by = [], [], {}
    for rel, h in sorted(read.items()):
        if rel in man:
            by[man[rel][1]] = by.get(man[rel][1], 0) + 1
            if man[rel][0] != h:
                mism.append(rel)
        else:
            unlisted.append(rel)
    return {"files": len(read), "mismatched": mism, "byManifest": by, "unlisted": unlisted}


def read_all():
    READ.clear()
    primary = read_primary()
    controls = read_controls(primary)
    cells = read_cells()
    got = dict(READ)
    rm = {c: {"R": v["R"], "M": v["M"], "check2RefutedAtHalf": v["check2RefutedAtHalf"]} for c, v in cells["cells"].items()}
    return {"primary": primary, "controls": controls, "cells": cells, "files": rehash(got), "oneGateA": cells["oneGateA"],
            "cellsRM": rm, "cellsAllCountFilesAgree": all(v["countFileAgrees"] for v in cells["cells"].values())}


# ---- red controls of this reader, run live -----------------------------------------------------------------------
def planted(rel, edit, part):
    """copy the file rel, plant one failure with edit(path of the copy), read part() with the copy in its place"""
    tmp = tempfile.mkdtemp(prefix="read-circ-a-")
    try:
        dst = os.path.join(tmp, os.path.basename(rel))
        shutil.copyfile(os.path.join(ROOT, rel), dst)
        edit(dst)
        OVR[rel] = dst
        READ.clear()
        return part()
    finally:
        OVR.pop(rel, None)
        shutil.rmtree(tmp)


def edit_lines(pred, change):
    def ed(path):
        with open(path, encoding="utf-8") as f:
            lines = f.read().split("\n")
        hit = [i for i, l in enumerate(lines) if pred(l)]
        for i in hit[:1]:
            lines[i] = change(lines[i])
        with open(path, "w", encoding="utf-8") as f:
            f.write("\n".join(lines))
    return ed


def edit_json(change):
    def ed(path):
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
        change(d)
        with open(path, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1) + "\n")
    return ed


def reader_red(base):
    fit = "XOR-2_s101806996"
    fid = "XOR-2_r3-8_s101806996"
    v = SIDEA + "/attempt-2/fits/" + fit + "/verify"
    refuting = lambda l: '"verdict": "REFUTED"' in l and "r=1/4|b=01" in l
    out = {}
    p = planted(v + "/b-robust.jsonl", edit_lines(lambda l: "r=1/4|b=01" in l, lambda l: l.replace('"result":"ACCEPT"', '"result":"REJECT"')), read_primary)
    out["bRejectsOne"] = {"plantedIn": fit + "/verify/b-robust.jsonl", "standingAtQuarter": p["ladder"][fid]["1/4"],
                          "refusedControl": p["refusedControl"], "Splus": p["Splus"]["holds"], "Sminus": p["Sminus"]["holds"]}
    def move_out(l):
        d = json.loads(l)
        d["cert"]["witness"][0] = str(Fraction(d["cert"]["witness"][0]) + 1)
        return json.dumps(d)
    p = planted(v + "/robust.certs.jsonl", edit_lines(refuting, move_out), read_primary)
    out["witnessMovedOutside"] = {"plantedIn": fit + "/verify/robust.certs.jsonl", "witnessesWrongAsClaimed": p["witnessesWrongAsClaimed"],
                                  "witnessesRechecked": p["witnessesRechecked"], "problems": len(p["problems"]) > 0}
    def flip_label(l):
        d = json.loads(l)
        d["query"]["label"] = 1 - d["query"]["label"]
        return json.dumps(d)
    p = planted(v + "/robust.cases.jsonl", edit_lines(lambda l: "r=1/8|b=00" in l, flip_label), read_primary)
    out["labelNotTheTarget"] = {"plantedIn": fit + "/verify/robust.cases.jsonl", "problems": len(p["problems"]) > 0}
    p = planted(SIDEA + "/count-with-controls-2/count-a.json", edit_json(lambda d: d.update({"R": 1})), read_primary)
    out["countFileSaysOne"] = {"plantedIn": "count-with-controls-2/count-a.json", "R": p["R"], "countFileAgrees": p["countFileSideA"]["agrees"]}
    p = planted(PRIM + "/runs/" + fit + "/fidelity.json", edit_json(lambda d: d.update({"verdict": "FAIL", "mismatches": 3})), read_primary)
    out["fidelityFails"] = {"plantedIn": "runs/" + fit + "/fidelity.json", "fidelityPass": p["fidelityPass"]}
    c = planted(SIDEA + "/count-with-controls-2/controls.json", edit_json(lambda d: d.update({"check4_moved_weight": False})), lambda: read_controls(base["primary"]))
    out["controlFlagDown"] = {"plantedIn": "count-with-controls-2/controls.json", "allTenTrue": c["sideAControlsFile"]["allTenTrue"]}
    def same_as_pinned(path):
        shutil.copyfile(os.path.join(ROOT, CIRC + "/seeds-circ.json"), path)
    c = planted(CIRC + "/controls-check7-seedfile/seeds-circ.one-byte-changed.json", same_as_pinned, lambda: read_controls(base["primary"]))
    out["seedCopyUnchanged"] = {"plantedIn": "controls-check7-seedfile/seeds-circ.one-byte-changed.json", "bytesDiffer": c["c7"]["seedFile"]["bytesDiffer"]}
    def move4(l):
        d = json.loads(l)
        d["cert"]["witness"][1] = str(Fraction(d["cert"]["witness"][1]) + 1)
        return json.dumps(d)
    c = planted(SIDEA + "/check4-eighth-1/move-2/check4.certs.jsonl", edit_lines(lambda l: '"verdict": "REFUTED"' in l, move4), lambda: read_controls(base["primary"]))
    out["check4WitnessOutside"] = {"plantedIn": "check4-eighth-1/move-2/check4.certs.jsonl", "wrongHere": [w["wrongHere"] for w in c["c4"].get("witnesses", [])]}
    def reread():
        read_primary()
        return rehash(dict(READ))
    h = planted(SIDEA + "/attempt-2/fits/" + fit + "/summary.json", edit_lines(lambda l: l.startswith(' "steps": 5000'), lambda l: l.replace("5000", "5001")), reread)
    out["summaryByteChanged"] = {"plantedIn": fit + "/summary.json", "mismatched": [x.rsplit("/", 2)[-2] + "/" + x.rsplit("/", 1)[-1] for x in h["mismatched"]]}
    READ.clear()
    return out


def main():
    out = read_all()
    out["ruleEdges"] = rule_edges()
    out["readerRed"] = reader_red(out)
    out["reader"] = "A: side A of PREREG-CIRC (verifier A's files under code/circ, the frozen checker B's verdicts on them), read by read_circ_a.py"
    sys.stdout.write(json.dumps(out, sort_keys=True, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
