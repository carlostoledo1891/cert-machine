"""Side A, the count rule of PREREG-CIRC ("Primary effect and decision rule") and the per-cell counts; one of the two
rule implementations (the other is checker B's, in Node, from B's own acceptances).

  count_a.py fit-summary --run-dir RUN --verify-dir V --match-dir M --out F
      One fit's side-A summary: training status, steps and accuracy, fidelity, the standing at every radius, check 2,
      the match class at the cell's radius, r* (verifier A only), and the verifier's nodes, LPs and CPU time.

  count_a.py cell --cell CELL --out F [--controls C.json] SUMMARY.json ...
      The counts of one cell at its radius, with exact Clopper-Pearson 95% intervals, and, for the primary cell
      (XOR-2/r=3/8), side A's reading of S+ and S-.

  count_a.py check2 COUNT-A.json ...
      Check 2 over the whole run (every cell's count-a.json): exit 0 iff no queried circuit of any cell is CERTIFIED
      at 1/2 and every queried circuit was REFUTED there. Its answer is the controls-file entry
      "check2_every_circuit_REFUTED_at_half" (side A's reading: "A CERTIFIED at 1/2 makes the whole run REFUSED
      (control)" is read as the whole experiment, every cell).

The rule, as sealed:
  R = the number of seeds whose circuit is CERTIFIED robust at r = 3/8 on all four balls.
  S+ holds iff R >= 50; S- holds iff R <= 10. Each gets its own verdict; if neither holds the reading is "neither".
  Refusals count against the statement being tested: a circuit REFUSED (resources) counts as not robust for S+ and
  as robust for S-. Side A applies the same to a circuit REFUSED (data) or REFUSED (fidelity) (its reading; the
  alternative is reported beside it, see "strict_reading").
  REFUSED (control) for both statements when: a control did not fire (C.json lists every required control as fired,
  a missing one counts as not fired), B rejected a primary certificate (a circuit's standing REFUSED (control)), or a
  primary circuit is CERTIFIED at r = 1/2 (check 2). The readers' agreement (Python against Node) is checked outside.

Exact: counts are integers; the Clopper-Pearson bounds are enclosed by exact rational bisection on the binomial tail
(Python integers), then rounded outward to 4 decimals for display. No float.
"""
import argparse
import json
import os
import sys
from fractions import Fraction

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import side_a_lib as L  # noqa: E402

S_PLUS_MIN = 50
S_MINUS_MAX = 10
N_SEEDS = 100
REQUIRED_CONTROLS = ["check1_calibration_K1_K5", "check2_every_circuit_REFUTED_at_half", "check3_match_A",
                     "check3_match_B", "check4_moved_weight", "check5_fidelity_red", "check6_rule_edges_A",
                     "check6_rule_edges_B", "check7_data", "check8_checker"]
AGAINST = ("REFUSED (resources)", "REFUSED (data)", "REFUSED (fidelity)")


# ---------------------------------------------------------------- Clopper-Pearson, exact enclosure

def _binom_tail(n, k, a, d, upper):
    """P(X >= k) (upper) or P(X <= k) for X ~ Bin(n, a/d), as (numerator, denominator) integers."""
    from math import comb
    rng = range(k, n + 1) if upper else range(0, k + 1)
    num = sum(comb(n, i) * a ** i * (d - a) ** (n - i) for i in rng)
    return num, d ** n


def clopper_pearson(k, n, alpha=Fraction(1, 20), bits=48):
    """Enclosures [lo, hi] of the exact two-sided Clopper-Pearson bounds, each of width 2^-bits."""
    half = alpha / 2

    def ge_half(num, den):
        return num * half.denominator >= den * half.numerator

    d = 2 ** bits
    if k == 0:
        lower = (Fraction(0), Fraction(0))
    else:  # P(X >= k; p) increases in p; the bound is where it reaches alpha/2
        lo, hi = 0, d
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if ge_half(*_binom_tail(n, k, mid, d, True)):
                hi = mid
            else:
                lo = mid
        lower = (Fraction(lo, d), Fraction(hi, d))
    if k == n:
        upper = (Fraction(1), Fraction(1))
    else:  # P(X <= k; p) decreases in p
        lo, hi = 0, d
        while hi - lo > 1:
            mid = (lo + hi) // 2
            if ge_half(*_binom_tail(n, k, mid, d, False)):
                lo = mid
            else:
                hi = mid
        upper = (Fraction(lo, d), Fraction(hi, d))
    return lower, upper


def dec4(x, up):
    """x (Fraction) rounded to 4 decimals, down or up, as a string."""
    s = x * 10000
    q = s.numerator // s.denominator
    if up and q * s.denominator != s.numerator:
        q += 1
    return "%d.%04d" % (q // 10000, q % 10000)


def cp_record(k, n):
    lower, upper = clopper_pearson(k, n)
    return {"k": k, "n": n, "level": "95%, exact (Clopper-Pearson)",
            "interval": [dec4(lower[0], False), dec4(upper[1], True)],
            "lower_enclosure": [str(lower[0]), str(lower[1])], "upper_enclosure": [str(upper[0]), str(upper[1])],
            "rounding": "outward to 4 decimals"}


# ---------------------------------------------------------------- one fit

def fit_summary(run_dir, verify_dir, match_dir):
    va = json.load(open(os.path.join(verify_dir, "verify-a.json")))
    st = json.load(open(os.path.join(verify_dir, "standing.json")))
    fid_path = os.path.join(run_dir, "fidelity.json")
    fidelity = json.load(open(fid_path)).get("verdict") if os.path.exists(fid_path) else None
    fit_path = os.path.join(run_dir, "fit.json")
    fit = json.load(open(fit_path)) if os.path.exists(fit_path) else {}
    match = None
    if match_dir and os.path.exists(os.path.join(match_dir, "match.json")):
        mj = json.load(open(os.path.join(match_dir, "match.json")))
        ma = json.load(open(os.path.join(match_dir, "match-a.json")))
        match = {"radius": mj["radius"], "class": mj["class"], "class_a": mj["class_a"],
                 "b_problems": mj["b_problems"], "vertex_functions": ma.get("vertex_functions"),
                 "detail": ma.get("detail"), "queries": len(ma.get("queries", []))}
    return {"format": "circ-side-a-fit/1", "fit_id": va["fit_id"], "seed": va.get("seed"), "cell": va["cell"],
            "r_cell": va["r_cell"], "fit_status": fit.get("status", va.get("fit_status")),
            "refused_kind": fit.get("refused_kind"), "steps": fit.get("steps"),
            "train_accuracy": fit.get("train_accuracy"), "fidelity": fidelity,
            "export_sha256": va.get("export_sha256"), "verify_status": va["status"],
            "ladder_stopped_after": va.get("ladder_stopped_after"),
            "standings": {r: s["standing"] for r, s in st["standings"].items()},
            "check2": st["check2"], "run_refused_control": st["run_refused_control"], "match": match,
            "rstar": va.get("rstar"), "verifier_totals": va.get("totals"), "shape": va.get("shape")}


def status_at(s, r):
    """The status of one fit at radius r, for counting."""
    if s.get("fit_status") == "REFUSED":
        return "REFUSED (%s)" % (s.get("refused_kind") or "resources")
    vs = s.get("verify_status")
    if vs not in ("queried", "NO EXPORT"):
        return vs
    if vs == "NO EXPORT":
        return "NO EXPORT"
    if s.get("fidelity") != "PASS":
        return "REFUSED (fidelity)"
    return s["standings"][r]


# ---------------------------------------------------------------- one cell

def rstar_counts(rows):
    """How many r* values were computed, refused, capped or absent (information; r* carries no verdict)."""
    out = {}
    for s, _st in rows:
        k = (s.get("rstar") or {}).get("status") or "none (no query)"
        k = "not completed (resources)" if k.startswith("not completed") else k
        out[k] = out.get(k, 0) + 1
    return out


def count_cell(cell, summaries, controls=None):
    arm, n, r = L.parse_cell(cell)
    seen = set()
    rows = []
    for s in summaries:
        if s["cell"] != cell:
            raise L.SideARefused("data", "summary %s is of cell %s, not %s" % (s["fit_id"], s["cell"], cell))
        if s["fit_id"] in seen:
            raise L.SideARefused("data", "fit %s counted twice" % s["fit_id"])
        seen.add(s["fit_id"])
        rows.append((s, status_at(s, r)))
    by = {}
    for _s, st in rows:
        by[st] = by.get(st, 0) + 1
    R = by.get("CERTIFIED", 0)
    against = sum(by.get(k, 0) for k in AGAINST)
    classes = {}
    for s, st in rows:
        if st == "CERTIFIED":
            c = (s.get("match") or {}).get("class", "no match record")
            classes[c] = classes.get(c, 0) + 1
    out = {"format": "circ-side-a-count/1", "cell": cell, "radius": r, "fits": len(rows), "by_status": by, "R": R,
           "R_interval": cp_record(R, len(rows)) if rows else None, "match_classes_among_CERTIFIED": classes,
           "M": classes.get("MATCH", 0), "rstar_status": rstar_counts(rows), "check2_failed": [s["fit_id"] for s, _ in rows if s["run_refused_control"]],
           "check2_not_shown": [s["fit_id"] for s, _ in rows
                                if s.get("verify_status") == "queried" and not str(s["check2"]).startswith("fired")
                                and not s["run_refused_control"]],
           "verdict_note": "side A's reading only; a verdict needs both readers to agree and every control fired"}
    if cell == L.PRIMARY_CELL:
        out["primary"] = decide_primary(R, against, len(rows), by, out["check2_failed"], controls)
    return out


def decide_primary(R, against, nfits, by, check2_failed, controls):
    Rp = R
    Rm = R + against
    holds_plus = Rp >= S_PLUS_MIN
    holds_minus = Rm <= S_MINUS_MAX
    problems = []
    if nfits != N_SEEDS:
        problems.append("%d fits, not %d" % (nfits, N_SEEDS))
    if by.get("REFUSED (control)", 0):
        problems.append("%d circuit(s) REFUSED (control) at r = 3/8" % by["REFUSED (control)"])
    if check2_failed:
        problems.append("check 2: CERTIFIED at 1/2 for %s" % check2_failed)
    unfired = None
    if controls is None:
        unfired = list(REQUIRED_CONTROLS)
    else:
        unfired = [c for c in REQUIRED_CONTROLS if controls.get(c) is not True]
    if unfired:
        problems.append("controls not shown fired: %s" % unfired)
    if problems:
        vp = vm = "REFUSED (control)"
        reading = "REFUSED (control)"
    else:
        vp = "CERTIFIED" if holds_plus else "REFUTED"
        vm = "CERTIFIED" if holds_minus else "REFUTED"
        reading = "S+" if holds_plus else ("S-" if holds_minus else "neither")
    strict = None
    kinds = [k for k in AGAINST if by.get(k, 0)]
    if kinds:
        strict = "under the stricter reading (any primary refusal of kind K makes S+ and S- REFUSED (K)), both " \
                 "would be REFUSED (%s)" % ", ".join(k[9:-1] for k in kinds)
    return {"R_for_S_plus": Rp, "R_for_S_minus": Rm, "refusals_counted_against": against,
            "S_plus": {"rule": "R >= 50", "holds_by_count": holds_plus, "verdict_side_A": vp},
            "S_minus": {"rule": "R <= 10", "holds_by_count": holds_minus, "verdict_side_A": vm},
            "reading": reading, "control_problems": problems, "strict_reading": strict,
            "R_plus_interval": cp_record(Rp, max(nfits, 1)), "R_minus_interval": cp_record(Rm, max(nfits, 1))}


def check2_all(counts):
    """Check 2 over every cell: (holds, failed fits, fits where it was not shown)."""
    failed, not_shown = [], []
    for c in counts:
        failed += ["%s: %s" % (c["cell"], f) for f in c["check2_failed"]]
        not_shown += ["%s: %s" % (c["cell"], f) for f in c["check2_not_shown"]]
    return (not failed and not not_shown), failed, not_shown


def main(argv=None):
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("fit-summary")
    p.add_argument("--run-dir", required=True)
    p.add_argument("--verify-dir", required=True)
    p.add_argument("--match-dir")
    p.add_argument("--out", required=True)
    p = sub.add_parser("cell")
    p.add_argument("--cell", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--controls")
    p.add_argument("summaries", nargs="+")
    p = sub.add_parser("check2")
    p.add_argument("counts", nargs="+")
    a = ap.parse_args(argv)
    try:
        if a.cmd == "check2":
            ok, failed, not_shown = check2_all([json.load(open(p)) for p in a.counts])
            print(json.dumps({"check2_every_circuit_REFUTED_at_half": ok, "certified_at_half": failed,
                              "not_shown": not_shown, "counts_sha256": {p: L.sha_file(p) for p in a.counts},
                              "written": L.utc()}, indent=1))
            return 0 if ok else 1
        if a.cmd == "fit-summary":
            s = fit_summary(a.run_dir, a.verify_dir, a.match_dir)
            s["written"] = L.utc()
            h = L.write_json(a.out, s)
            print("%s: status at %s %s; match %s; summary %s" % (
                s["fit_id"], s["r_cell"], status_at(s, s["r_cell"]), (s["match"] or {}).get("class"), h))
            return 0
        sums = [json.load(open(p)) for p in a.summaries]
        ctl = json.load(open(a.controls)) if a.controls else None
        c = count_cell(a.cell, sums, ctl)
        c["summaries_sha256"] = {os.path.basename(p): L.sha_file(p) for p in a.summaries}
        c["controls_file_sha256"] = L.sha_file(a.controls) if a.controls else None
        c["written"] = L.utc()
        h = L.write_json(a.out, c)
        print("%s: R = %d of %d %s; M = %d; %s; count %s" % (
            a.cell, c["R"], c["fits"], c["R_interval"]["interval"] if c["R_interval"] else "", c["M"],
            json.dumps(c.get("primary", {}).get("reading")), h))
        return 0
    except L.SideARefused as e:
        print("REFUSED (%s): %s" % (e.kind, e.why))
        return 1


if __name__ == "__main__":
    sys.exit(main())
