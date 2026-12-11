"""Side A's controls on HAND-BUILT circuits only (PREREG-CIRC checks 2, 3 and 6, and side A's own red controls).
No trained circuit is read or queried here.

  controls_a.py --out OUT_DIR

Runs, into a new folder OUT_DIR (nothing overwritten, D8):
  check 3  the classifier on every CALIB-MATCH.md item (1, 2, 3, 4, 4b, 5, and side A's extras 6, 7, 8), through the
           real pipeline steps: verify_circ.py run, checker B (checkb.js, frozen) on the robustness bundle,
           verify_circ.py standing, match_a.py run, B on the match bundle, match_a.py final. Each standing per radius,
           check 2, r* and its attainment, the class, the candidate and the stopping query are compared with
           CALIB-MATCH.md.
  check 2  planted: item 1's record with every ball at 1/2 made CERTIFIED and accepted must make the run REFUSED
           (control), and the count must then be REFUSED (control); item 1 itself must be REFUTED at 1/2.
  check 6  the rule edges, R = 50/49 and 10/11, one REFUSED moving each count, and the Clopper-Pearson values.
  red      B's REJECT, or a missing B result, makes a standing REFUSED (control); a tampered match certificate is
           rejected by the real checker B and makes the class REFUSED (control); a changed export byte is REFUSED
           (data) before any query; a missing control makes S+ and S- REFUSED (control).
Exit status (D10): 0 iff every expectation holds; the report is OUT_DIR/controls.json and OUT_DIR/controls.log.
"""
import argparse
import copy
import json
import os
import sys
import traceback
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import count_a  # noqa: E402
import match_a  # noqa: E402
import side_a_lib as L  # noqa: E402
import verify_circ  # noqa: E402

LOG = []
RESULTS = []


def log(msg):
    line = "%s %s" % (L.utc(), L.tilde(msg))
    LOG.append(line)
    print(line, flush=True)


def expect(name, got, want):
    ok = got == want
    RESULTS.append({"check": name, "ok": ok, "got": got, "want": want})
    log("%s %s: got %s, want %s" % ("PASS" if ok else "FAIL", name, json.dumps(got), json.dumps(want)))
    return ok


def U(a, v, c):
    return {"a": a, "act": "G", "c": c, "v": v}


def export_bytes(n, units, name):
    return L.canonical_json_bytes({"format": "gate-network/1", "meta": "hand-built control %s (CALIB-MATCH.md)" % name,
                                   "n": n, "output": {"kind": "circuit"}, "units": units})


ITEMS = {
    "item1-E1": (2, [U([[0, "1"]], [], "-1/2"), U([[1, "1"]], [[0, "1"]], "-1/2")]),
    "item2-E1prime": (2, [U([[1, "-1"]], [], "1/2"), U([[0, "1"]], [[0, "-1"]], "1/2")]),
    "item3-AND-pair": (2, [U([[0, "1"], [1, "1"]], [], "-3/2"), U([[0, "1"], [1, "1"]], [], "-1/2")]),
    "item4-E4-perm-L4": (4, [U([[2, "1"]], [], "-1/2"), U([[0, "1"]], [[0, "1"]], "-1/2"),
                             U([[3, "1"]], [[1, "1"]], "-1/2"), U([[1, "1"]], [[2, "1"]], "-1/2")]),
    "item4b-E4-perm-neg": (4, [U([[2, "-1"]], [], "1/2"), U([[0, "1"]], [[0, "-1"]], "1/2"),
                               U([[3, "1"]], [[1, "1"]], "-1/2"), U([[1, "1"]], [[2, "1"]], "-1/2")]),
    "item5-planted-3gate": (3, [U([[0, "1"], [1, "1"]], [], "-1/2"), U([[2, "1"]], [[0, "1"]], "-1/2"),
                                U([], [[1, "1"]], "-1/2")]),
    "item6-restores-at-vertices": (2, [U([[0, "4"]], [], "-3"), U([[0, "1"], [1, "1"]], [], "-1/2")]),
    "item7-xor-copy": (2, [U([[0, "1"], [1, "1"]], [], "-1/2"), U([], [[0, "1"]], "-1/2")]),
    "item8-rstar-open": (2, [U([[0, "1"], [1, "1"]], [], "-1/4")]),
    "item9-rstar-shrink": (2, [U([[0, "-1"], [1, "1"]], [], "3/8"), U([], [[0, "-1"]], "1/4")]),
}

ALL_C = {r: "CERTIFIED" for r in L.LADDER}
ALL_C["1/2"] = "REFUTED"
STOP_14 = {"1/8": "CERTIFIED", "1/4": "REFUTED", "3/8": "REFUTED", "7/16": "REFUTED", "15/32": "REFUTED",
           "1/2": "REFUTED"}

# (cell, expected standings, r* (value, attained), [(radius, class, detail checks)])
EXPECT = {
    "item1-E1": ("XOR-2/r=3/8", ALL_C, ("1/2", True),
                 [(r, "MATCH", {"candidate": {"i": 0, "sign": "+", "protocol_i": 1}}) for r in L.LADDER]),
    "item2-E1prime": ("XOR-2/r=3/8", ALL_C, ("1/2", True),
                      [("3/8", "MATCH", {"candidate": {"i": 1, "sign": "-", "protocol_i": 2}})]),
    "item3-AND-pair": ("XOR-2/r=1/8", STOP_14, ("1/4", True),
                       [("1/8", "ONE-GATE", {"candidate": None, "one_gate": "yes (v = 0)",
                                             "vf": ["0001", "b0 xor b1"]})]),
    "item4-E4-perm-L4": ("PAR-4/r=3/8", ALL_C, ("1/2", True),
                         [("3/8", "MATCH", {"candidate": {"pi": [2, 0, 3, 1], "signs": ["+", "+", "+", "+"],
                                                          "protocol_pi": [3, 1, 4, 2]}, "nq": 64})]),
    "item4b-E4-perm-neg": ("CHAIN-4/r=3/8", ALL_C, ("1/2", True),
                           [("3/8", "MATCH", {"candidate": {"pi": [2, 0, 3, 1], "signs": ["-", "+", "+", "+"],
                                                            "protocol_pi": [3, 1, 4, 2]}, "nq": 64})]),
    "item5-planted-3gate": ("PAR-3/r=1/8", STOP_14, ("1/4", True),
                            [("1/8", "OTHER", {"candidate": None, "nq": 0,
                                               "vf": ["b0 xor b1", "b0 xor b1 xor b2", "b0 xor b1 xor b2"]})]),
    "item6-restores-at-vertices": ("XOR-2/r=1/8", {"1/8": "CERTIFIED", "1/2": "REFUTED"}, None,
                                   [("1/8", "ONE-GATE", {"candidate": {"i": 0, "sign": "+", "protocol_i": 1},
                                                         "match": "NOT MATCH (gate 1 not constant on a ball)",
                                                         "trunc_verdicts": ["CERTIFIED", "CERTIFIED", "REFUTED"],
                                                         "refuted_at": "10", "one_gate": "yes (v = 0)"})]),
    "item7-xor-copy": ("XOR-2/r=1/8", {"1/8": "CERTIFIED", "1/2": "REFUTED"}, None,
                       [("1/8", "OTHER", {"candidate": None, "one_gate": "no",
                                          "vf": ["b0 xor b1", "b0 xor b1"]})]),
    "item8-rstar-open": ("XOR-2/r=1/8", STOP_14, ("1/8", False), []),
    "item9-rstar-shrink": ("XOR-2/r=1/8", STOP_14, ("3/16", True), []),   # SIDE-A.md amendment 2
}


def make_run(folder, name, n, units):
    rd = L.new_dir(os.path.join(folder, "run"))
    eb = export_bytes(n, units, name)
    with open(os.path.join(rd, "export.json"), "wb") as f:
        f.write(eb)
    fit = {"format": "hand-built", "fit_id": "HAND-%s" % name, "seed": None, "status": "hand-built",
           "train_accuracy": None, "steps": None}
    fb = (json.dumps(fit, indent=1) + "\n").encode()
    with open(os.path.join(rd, "fit.json"), "wb") as f:
        f.write(fb)
    fz = {"format": "circ-frozen/1", "fit_id": fit["fit_id"], "fit_json_sha256": L.sha_bytes(fb),
          "export_sha256": L.sha_bytes(eb), "hard_out_sha256": None, "data": None, "frozen_at": L.utc()}
    with open(os.path.join(rd, "frozen.json"), "w") as f:
        f.write(json.dumps(fz, indent=1) + "\n")
    with open(os.path.join(rd, "fidelity.json"), "w") as f:
        f.write(json.dumps({"verdict": "PASS", "note": "hand-built: no training samples"}) + "\n")
    return rd


def run_b(cases, certs, out):
    if os.path.getsize(cases) == 0:
        return None
    e, so, _se = L.run_checkb(cases, certs, out)
    log("checker B on %s: exit %d; %s" % (os.path.basename(cases), e, so.strip().splitlines()[-1] if so else ""))
    return out


def pipeline(folder, name, n, units, cell, radii):
    rd = make_run(folder, name, n, units)
    vd = os.path.join(folder, "verify")
    assert verify_circ.main(["run", "--run-dir", rd, "--cell", cell, "--out", vd]) == 0
    bo = run_b(os.path.join(vd, "robust.cases.jsonl"), os.path.join(vd, "robust.certs.jsonl"),
               os.path.join(vd, "b-robust.jsonl"))
    assert verify_circ.main(["standing", "--out", vd] + (["--b-results", bo] if bo else [])) == 0
    matches = {}
    for r in radii:
        md = os.path.join(folder, "match-r%s" % r.replace("/", "-"))
        assert match_a.main(["run", "--run-dir", rd, "--verify-dir", vd, "--out", md, "--radius", r]) == 0
        bo = run_b(os.path.join(md, "match.cases.jsonl"), os.path.join(md, "match.certs.jsonl"),
                   os.path.join(md, "b-match.jsonl"))
        assert match_a.main(["final", "--out", md] + (["--b-results", bo] if bo else [])) == 0
        matches[r] = md
    return rd, vd, matches


def check3(out):
    ok = True
    for name, (n, units) in ITEMS.items():
        cell, stand, rst, mexp = EXPECT[name]
        folder = L.new_dir(os.path.join(out, "check3", name))
        log("--- %s (%s)" % (name, cell))
        rd, vd, matches = pipeline(folder, name, n, units, cell, [m[0] for m in mexp])
        st = json.load(open(os.path.join(vd, "standing.json")))
        va = json.load(open(os.path.join(vd, "verify-a.json")))
        ok &= expect("%s standings" % name, {r: s["standing"] for r, s in st["standings"].items() if r in stand},
                     stand)
        if len(stand) < len(st["standings"]):
            log("%s other standings (not stated in CALIB-MATCH, information): %s" % (name, json.dumps(
                {r: s["standing"] for r, s in st["standings"].items() if r not in stand})))
        ok &= expect("%s check 2" % name, st["check2"], "fired (REFUTED at 1/2)")
        ok &= expect("%s run REFUSED (control)" % name, st["run_refused_control"], False)
        if rst is not None:
            rs = va["rstar"]
            ok &= expect("%s r*" % name, [rs.get("status"), rs.get("rstar"), rs.get("attained")],
                         ["computed", rst[0], rst[1]])
        else:
            log("%s r*: %s (not stated in CALIB-MATCH, information)" % (name, json.dumps(
                {k: va["rstar"].get(k) for k in ("status", "rstar", "attained")})))
        for r, cls, det in mexp:
            mj = json.load(open(os.path.join(matches[r], "match.json")))
            ma = json.load(open(os.path.join(matches[r], "match-a.json")))
            ok &= expect("%s class at %s" % (name, r), mj["class"], cls)
            ok &= expect("%s B problems at %s" % (name, r), mj["b_problems"], [])
            d = ma.get("detail", {})
            for key, want in det.items():
                if key == "nq":
                    ok &= expect("%s queries at %s" % (name, r), len(ma["queries"]), want)
                elif key == "vf":
                    got = [v.get("text", v["truth_table"]) if v["affine"] else v["truth_table"]
                           for v in ma["vertex_functions"]]
                    ok &= expect("%s vertex functions" % name, got, want)
                elif key == "trunc_verdicts":
                    ok &= expect("%s truncation verdicts" % name,
                                 [q["verdict"] for q in ma["queries"] if q["kind"] == "trunc-k=0"], want)
                elif key == "refuted_at":
                    ok &= expect("%s refuted at" % name,
                                 [q["b"] for q in ma["queries"] if q["verdict"] == "REFUTED"], [want])
                else:
                    ok &= expect("%s %s at %s" % (name, key, r), d.get(key), want)
    return ok


def check2_planted(out):
    ok = True
    src = os.path.join(out, "check3", "item1-E1", "verify")
    va = json.load(open(os.path.join(src, "verify-a.json")))
    bres = L.read_b_results(os.path.join(src, "b-robust.jsonl"))
    plant = copy.deepcopy(va)
    pb = copy.deepcopy(bres)
    for rr in plant["radii"]:
        if rr["r"] == L.HALF:
            for b in rr["balls"]:
                b["verdict"], b["witness"] = "CERTIFIED", None
                pb[b["id"]] = {"id": b["id"], "result": "ACCEPT", "verdict": "CERTIFIED", "reason": None}
    st = verify_circ.derive_standing(plant, pb)
    ok &= expect("check 2 planted: standing at 1/2", st["standings"]["1/2"]["standing"], "CERTIFIED")
    ok &= expect("check 2 planted: run REFUSED (control)", st["run_refused_control"], True)
    real = verify_circ.derive_standing(va, bres)
    ok &= expect("check 2 real E1: run REFUSED (control)", real["run_refused_control"], False)
    # through the count: 60 CERTIFIED primary circuits, one of them the planted run
    sums = synth(60, 0, 40)
    sums[0]["run_refused_control"] = True
    sums[0]["check2"] = st["check2"]
    c = count_a.count_cell(L.PRIMARY_CELL, sums, all_controls())
    ok &= expect("check 2 planted: count reading", c["primary"]["reading"], "REFUSED (control)")
    c = count_a.count_cell(L.PRIMARY_CELL, synth(60, 0, 40), all_controls())
    ok &= expect("check 2 control case: count reading without the plant", c["primary"]["reading"], "S+")
    c_ok = count_a.count_cell(L.PRIMARY_CELL, synth(60, 0, 40), all_controls())
    c_bad = count_a.count_cell(L.PRIMARY_CELL, sums, all_controls())
    ok &= expect("check 2 over the run, all REFUTED at 1/2", count_a.check2_all([c_ok])[0], True)
    ok &= expect("check 2 over the run, one planted CERTIFIED at 1/2", count_a.check2_all([c_ok, c_bad])[0], False)
    with open(os.path.join(out, "check2-planted-standing.json"), "w") as f:
        f.write(json.dumps(st, indent=1, sort_keys=True) + "\n")
    return ok


def all_controls():
    return {k: True for k in count_a.REQUIRED_CONTROLS}


def synth(n_cert, n_refres, n_refuted, cell=L.PRIMARY_CELL):
    out = []
    i = 0
    for st, cnt in (("CERTIFIED", n_cert), ("REFUSED (resources)", n_refres), ("REFUTED", n_refuted)):
        for _ in range(cnt):
            r = L.parse_cell(cell)[2]
            stands = {x: "CERTIFIED" for x in L.LADDER}
            stands[r] = st
            stands["1/2"] = "REFUTED"
            out.append({"fit_id": "SYN-%03d" % i, "cell": cell, "fit_status": "early_stop", "fidelity": "PASS",
                        "verify_status": "queried", "standings": stands, "check2": "fired (REFUTED at 1/2)",
                        "run_refused_control": False, "match": {"class": "MATCH"}})
            i += 1
    return out


def check6():
    ok = True
    ctl = all_controls()

    def reading(nc, nr, nf):
        p = count_a.count_cell(L.PRIMARY_CELL, synth(nc, nr, nf), ctl)["primary"]
        return [p["S_plus"]["verdict_side_A"], p["S_minus"]["verdict_side_A"], p["reading"]]

    ok &= expect("check 6: R = 50", reading(50, 0, 50), ["CERTIFIED", "REFUTED", "S+"])
    ok &= expect("check 6: R = 49", reading(49, 0, 51), ["REFUTED", "REFUTED", "neither"])
    ok &= expect("check 6: R = 10", reading(10, 0, 90), ["REFUTED", "CERTIFIED", "S-"])
    ok &= expect("check 6: R = 11", reading(11, 0, 89), ["REFUTED", "REFUTED", "neither"])
    ok &= expect("check 6: 50 with one CERTIFIED made REFUSED (resources): S+ fails", reading(49, 1, 50),
                 ["REFUTED", "REFUTED", "neither"])
    ok &= expect("check 6: 10 CERTIFIED and one REFUTED made REFUSED (resources): S- fails", reading(10, 1, 89),
                 ["REFUTED", "REFUTED", "neither"])
    p = count_a.count_cell(L.PRIMARY_CELL, synth(10, 1, 89), ctl)["primary"]
    ok &= expect("check 6: counts with one refusal", [p["R_for_S_plus"], p["R_for_S_minus"]], [10, 11])
    c = count_a.count_cell(L.PRIMARY_CELL, synth(50, 0, 50), {k: True for k in count_a.REQUIRED_CONTROLS[1:]})
    ok &= expect("red: one control missing", c["primary"]["reading"], "REFUSED (control)")
    c = count_a.count_cell(L.PRIMARY_CELL, synth(50, 0, 50), None)
    ok &= expect("red: no controls file", c["primary"]["reading"], "REFUSED (control)")
    s = synth(60, 0, 40)
    s[5]["standings"]["3/8"] = "REFUSED (control)"
    c = count_a.count_cell(L.PRIMARY_CELL, s, ctl)
    ok &= expect("red: a primary circuit REFUSED (control)", c["primary"]["reading"], "REFUSED (control)")
    s = synth(50, 0, 50)
    s[0]["fidelity"] = "REFUSED (fidelity)"
    p = count_a.count_cell(L.PRIMARY_CELL, s, ctl)["primary"]
    ok &= expect("check 6: a REFUSED (fidelity) circuit counts against S+", [p["R_for_S_plus"], p["reading"]],
                 [49, "neither"])
    for k, want in ((50, ["0.3983", "0.6017"]), (10, ["0.0490", "0.1763"]), (0, ["0.0000", "0.0363"]),
                    (100, ["0.9637", "1.0000"])):
        ok &= expect("Clopper-Pearson %d/100" % k, count_a.cp_record(k, 100)["interval"], want)
    return ok


def red(out):
    ok = True
    src = os.path.join(out, "check3", "item1-E1", "verify")
    va = json.load(open(os.path.join(src, "verify-a.json")))
    bres = L.read_b_results(os.path.join(src, "b-robust.jsonl"))
    b1 = copy.deepcopy(bres)
    first = va["radii"][0]["balls"][0]["id"]
    b1[first] = dict(b1[first], result="REJECT", reason="planted")
    st = verify_circ.derive_standing(va, b1)
    ok &= expect("red: B REJECT on one ball at 1/8", st["standings"]["1/8"]["standing"], "REFUSED (control)")
    b2 = copy.deepcopy(bres)
    del b2[first]
    st = verify_circ.derive_standing(va, b2)
    ok &= expect("red: B result missing for one ball", st["standings"]["1/8"]["standing"], "REFUSED (control)")
    # a tampered match certificate, checked by the real checker B
    md = os.path.join(out, "check3", "item1-E1", "match-r3-8")
    tdir = L.new_dir(os.path.join(out, "red-tampered-match"))
    lines = open(os.path.join(md, "match.certs.jsonl")).read().splitlines()
    first_cert = json.loads(lines[0])
    first_cert["cert"]["root_bounds"][0][1] = L.canon(Fraction(first_cert["cert"]["root_bounds"][0][1]) + 1)
    lines[0] = json.dumps(first_cert, sort_keys=True)
    with open(os.path.join(tdir, "match.certs.jsonl"), "w") as f:
        f.write("\n".join(lines) + "\n")
    with open(os.path.join(tdir, "match.cases.jsonl"), "w") as f:
        f.write(open(os.path.join(md, "match.cases.jsonl")).read())
    e, so, _ = L.run_checkb(os.path.join(tdir, "match.cases.jsonl"), os.path.join(tdir, "match.certs.jsonl"),
                            os.path.join(tdir, "b-match.jsonl"))
    ok &= expect("red: B's exit on the tampered match bundle", e, 1)
    ma = json.load(open(os.path.join(md, "match-a.json")))
    cls, bad = match_a.final_class(ma, L.read_b_results(os.path.join(tdir, "b-match.jsonl")))
    ok &= expect("red: class with a tampered match certificate", cls, "REFUSED (control)")
    # a changed export byte: REFUSED (data) before any query
    rdir = L.new_dir(os.path.join(out, "red-changed-byte"))
    rd = make_run(rdir, "changed-byte", 2, ITEMS["item1-E1"][1])
    p = os.path.join(rd, "export.json")
    b = bytearray(open(p, "rb").read())
    i = b.index(b'"-1/2"')
    b[i + 1:i + 2] = b"+"
    with open(p, "wb") as f:
        f.write(bytes(b))
    assert verify_circ.main(["run", "--run-dir", rd, "--cell", L.PRIMARY_CELL, "--out", os.path.join(rdir, "v")]) == 0
    va2 = json.load(open(os.path.join(rdir, "v", "verify-a.json")))
    ok &= expect("red: changed export byte", [va2["status"], va2["bundle"]["n"]], ["REFUSED (data)", 0])
    # amendment 2: a failure inside r* never blocks the record, the standing, the match or the summary
    rdir = L.new_dir(os.path.join(out, "red-rstar-fails"))
    rd = make_run(rdir, "rstar-fails", 2, ITEMS["item1-E1"][1])
    saved = verify_circ.rstar

    def boom(*_a, **_k):
        raise L.SideARefused("control", "planted failure inside r*")
    verify_circ.rstar = boom
    try:
        e = verify_circ.main(["run", "--run-dir", rd, "--cell", L.PRIMARY_CELL, "--out", os.path.join(rdir, "v")])
    finally:
        verify_circ.rstar = saved
    va3 = json.load(open(os.path.join(rdir, "v", "verify-a.json")))
    ok &= expect("red: r* fails, verify exit and record", [e, va3["status"], va3["rstar"]["status"],
                                                          va3["rstar"]["refusal"]["kind"]],
                 [0, "queried", "REFUSED", "control"])
    bo = run_b(os.path.join(rdir, "v", "robust.cases.jsonl"), os.path.join(rdir, "v", "robust.certs.jsonl"),
               os.path.join(rdir, "v", "b-robust.jsonl"))
    assert verify_circ.main(["standing", "--out", os.path.join(rdir, "v"), "--b-results", bo]) == 0
    assert match_a.main(["run", "--run-dir", rd, "--verify-dir", os.path.join(rdir, "v"),
                         "--out", os.path.join(rdir, "m")]) == 0
    bo = run_b(os.path.join(rdir, "m", "match.cases.jsonl"), os.path.join(rdir, "m", "match.certs.jsonl"),
               os.path.join(rdir, "m", "b-match.jsonl"))
    assert match_a.main(["final", "--out", os.path.join(rdir, "m"), "--b-results", bo]) == 0
    s = count_a.fit_summary(rd, os.path.join(rdir, "v"), os.path.join(rdir, "m"))
    ok &= expect("red: r* fails, standing and class still derived",
                 [s["standings"]["3/8"], s["match"]["class"], s["rstar"]["status"]], ["CERTIFIED", "MATCH", "REFUSED"])
    c = count_a.count_cell(L.PRIMARY_CELL, [s], None)
    ok &= expect("red: r* REFUSED counted", c["rstar_status"], {"REFUSED": 1})
    return ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    out = L.new_dir(a.out)
    log("side A controls on hand-built circuits; out %s; python %s" % (out, sys.executable))
    sha = {fn: L.sha_file(os.path.join(HERE, fn)) for fn in sorted(os.listdir(HERE))
           if fn.endswith(".py") or fn.endswith(".md") or fn.endswith(".sh")}
    log("sha256 of code/circ files: %s" % json.dumps(sha, sort_keys=True))
    ok = True
    for nm, fn in (("check 3", lambda: check3(out)), ("check 2 planted", lambda: check2_planted(out)),
                   ("check 6", check6), ("red", lambda: red(out))):
        try:
            r = fn()
        except Exception:
            log("ERROR in %s:\n%s" % (nm, traceback.format_exc()))
            r = False
        log("== %s: %s" % (nm, "PASS" if r else "FAIL"))
        ok &= r
    rep = {"format": "circ-side-a-controls/1", "ok": ok, "results": RESULTS, "code_sha256": sha, "written": L.utc()}
    with open(os.path.join(out, "controls.json"), "w") as f:
        f.write(json.dumps(rep, indent=1, sort_keys=True) + "\n")
    with open(os.path.join(out, "controls.log"), "w") as f:
        f.write("\n".join(LOG) + "\n")
    n_fail = sum(1 for x in RESULTS if not x["ok"])
    log("exit %d (%d expectations, %d failed)" % (0 if ok else 1, len(RESULTS), n_fail))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
