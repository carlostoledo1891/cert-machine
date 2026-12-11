"""Side A, robustness of one trained circuit (PREREG-CIRC "Deciding robustness exactly" and "Reported with no verdict").

Two steps, so that checker B sits between them:

  verify_circ.py run --run-dir RUN --cell CELL --out OUT [--frozen-cell F] [--cap-ns N]
      Reads RUN/frozen.json and RUN/export.json (the export's sha256 must be frozen.json's, and frozen.json's sha256
      must be the one F lists for this fit, when F is given: else REFUSED (data), nothing is queried). Then queries
      verifier A (WV-A, code/rv/verify.py's verify(), imported unchanged) on every vertex ball at each radius of the
      ladder 1/8, 1/4, 3/8, 7/16, 15/32, ascending, stopping after the first radius where A REFUTED a ball, then on
      every vertex ball at r = 1/2 (check 2). The cap is 10 CPU s per ball for the primary cell (XOR-2/r=3/8) and 1 s
      for the others; --cap-ns overrides it for controls on hand-built circuits only, and is recorded. Every
      certificate goes into OUT/robust.cases.jsonl + OUT/robust.certs.jsonl (a CERT-FORMAT section 10 bundle) for
      checker B. Then r*, "verifier A only, one implementation" (below). Writes OUT/verify-a.json.

  verify_circ.py standing --out OUT --b-results B.jsonl
      Reads OUT/verify-a.json and checker B's per-case lines for the bundle (checkb.js bundle ... --out B.jsonl) and
      derives the circuit's standing per radius exactly as PREREG-CIRC says:
        CERTIFIED         B accepts the certificate of every ball (and A certified every ball);
        REFUTED           some ball has a witness that B accepts;
        REFUSED resources a ball hit the cap and none was refuted;
        REFUSED control   B rejected a certificate (or could not read one, or A refused for control).
      Side A's reading where two apply: REFUSED (control) first, then REFUTED, then REFUSED (resources).
      Radii above the ladder's stop are REFUTED by nesting (the witness lies in every larger ball). Check 2: the
      standing at 1/2 must be REFUTED; CERTIFIED there makes the run REFUSED (control). Writes OUT/standing.json.

r* ("verifier A only, one implementation", no verdict): for each vertex b in lexicographic order, a depth-first
enumeration of the gates' cases (A's own state sets, split rows and feasibility LP, wva.py, imported) inside the closed
ball of radius rho around b, rho = the least distance found so far (1/2 at the start); at every node whose output is
decided and wrong (not the target of b), an exact LP (A's lpexact) gives the minimum L-infinity distance s0 from b to
the closure of that wrong region; whether s0 is attained is decided by A's feasibility LP (strict rows strict) on the
closed ball of radius s0. r* is the least s0 over every vertex and region; the circuit is robust at r* iff no region
attains it. A wrong region at distance exactly rho that does not attain it is not seen when rho is the current least,
and does not change r* or its attainment. The CPU cap of r* is the cell's per-ball cap times the number of vertices; a
capped r* is reported as an upper bound only.

Amendment 2 (SIDE-A.md): the distance LP is bounded by the radius of the vertex's feasibility box (before, by the
least distance found so far, which can shrink during the vertex's search and made the LP of a farther region
infeasible, refused as "control"). And r* never blocks: any failure inside it is written as r* REFUSED (kind,
reason), verify-a.json is always written, and the robustness queries, certificates and standing are unchanged.
"""
import argparse
import json
import os
import sys
import time

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import side_a_lib as L  # noqa: E402

FORMAT_A = "circ-side-a-verify/1"
FORMAT_S = "circ-side-a-standing/1"


def load_run(run_dir, frozen_cell=None):
    """Returns (fit, frozen, export_bytes or None, refusal or None)."""
    fz_path = os.path.join(run_dir, "frozen.json")
    if not os.path.exists(fz_path):
        return None, None, None, {"kind": "data", "why": "no frozen.json in the run folder"}
    fzb = open(fz_path, "rb").read()
    frozen = json.loads(fzb)
    fit = None
    fit_path = os.path.join(run_dir, "fit.json")
    if os.path.exists(fit_path):
        fb = open(fit_path, "rb").read()
        if L.sha_bytes(fb) != frozen.get("fit_json_sha256"):
            return None, frozen, None, {"kind": "data", "why": "fit.json sha256 differs from frozen.json's"}
        fit = json.loads(fb)
    if frozen_cell is not None:
        fc = json.load(open(frozen_cell))
        seed = None if fit is None else fit.get("seed")
        want = fc.get("frozen_json_sha256", {}).get(str(seed))
        if want != L.sha_bytes(fzb):
            return fit, frozen, None, {"kind": "data",
                                       "why": "frozen.json sha256 is not the one frozen-cell.json lists for seed %s"
                                              % seed}
    if frozen.get("export_sha256") is None:
        return fit, frozen, None, None
    ep = os.path.join(run_dir, "export.json")
    if not os.path.exists(ep):
        return fit, frozen, None, {"kind": "data", "why": "frozen.json names an export, and export.json is absent"}
    eb = open(ep, "rb").read()
    if L.sha_bytes(eb) != frozen["export_sha256"]:
        return fit, frozen, None, {"kind": "data", "why": "export.json sha256 differs from frozen.json's"}
    return fit, frozen, eb, None


def ball_summary(q, cert):
    st = cert.get("stats") or {}
    return {"id": q["id"], "b": "".join(q["x"]), "label": q["label"], "verdict": cert["verdict"],
            "refusal": cert["refusal"], "witness": cert["witness"],
            "nodes": st.get("nodes"), "lps": st.get("lps"), "pivots": st.get("pivots"), "cpu_ns": st.get("cpu_ns")}


def a_standing(balls):
    """A's own reading of one radius (provisional: the standing needs B, see standing())."""
    vs = [b["verdict"] for b in balls]
    if any(b["verdict"] == "REFUSED" and (b["refusal"] or {}).get("kind") != "resources" for b in balls):
        return "REFUSED (control)"
    if "REFUTED" in vs:
        return "REFUTED"
    if "REFUSED" in vs:
        return "REFUSED (resources)"
    return "CERTIFIED"


def query_radius(net, eb, fid, n, r, cap_ns, bundle):
    balls = []
    for b in L.vertices(n):
        q = L.make_query(net.sha256, "%s|robust|r=%s|b=%s" % (fid, r, L.bits(b)), b, r, L.target(b))
        cert = L.run_query(net, q, cap_ns)
        bundle.add(eb, q, cert)
        balls.append(ball_summary(q, cert))
    return {"r": r, "balls": balls, "a_standing": a_standing(balls)}


# ---------------------------------------------------------------- r*, verifier A only

def _box(A, net, b, rho, label):
    q = L.make_query(net.sha256, "rstar", b, A["qnum"].qs(rho), label)
    return A["netform"].parse_query(q, net)


def _min_dist(A, n, rows, b, rho, tick):
    """min s subject to the closure of the rows, |y_i - b_i| <= s, y in the ball of radius rho, 0 <= s <= rho."""
    fmpq, fmpq_mat = A["flint"].fmpq, A["flint"].fmpq_mat
    ZERO, ONE = fmpq(0), fmpq(1)
    flat, rhs = [], []
    for g, bnd, _strict in rows:
        line = [ZERO] * (n + 1)
        for i, w in g.items():
            line[i] = w
        flat.extend(line)
        rhs.append(bnd)
    for i in range(n):
        line = [ZERO] * (n + 1)
        line[i], line[n] = ONE, -ONE
        flat.extend(line)
        rhs.append(fmpq(b[i]))
        line = [ZERO] * (n + 1)
        line[i], line[n] = -ONE, -ONE
        flat.extend(line)
        rhs.append(-fmpq(b[i]))
    G = fmpq_mat(len(rhs), n + 1, flat)
    c = [ZERO] * n + [ONE]
    lo = [fmpq(bi) - rho for bi in b] + [ZERO]
    up = [fmpq(bi) + rho for bi in b] + [rho]
    res = A["lpexact"].solve(c, G, rhs, lo, up, tick)
    if res.status != "optimal":
        raise L.SideARefused("control", "r*: the distance LP of a nonempty region is %s" % res.status)
    return res.value, res.x[:n], res.pivots


def rstar(net, n, cap_ns):
    A = import_a_once()
    wva, verify, qs = A["wva"], A["verify"], A["qnum"].qs
    fmpq = A["flint"].fmpq
    best = fmpq(1, 2)
    found, attained, nearest = False, False, None
    stats = {"nodes": 0, "lps": 0, "pivots": 0}
    t0 = time.process_time_ns()
    budget = verify.Budget(None, cap_ns, t0)
    out_unit = net.out_units[0]
    status = "computed"
    try:
        for b in L.vertices(n):
            T = L.target(b)
            rho = best  # the radius of this vertex's box: feasibility tests and distance LPs alike (amendment 2)
            Qy = _box(A, net, b, rho, T)
            ay = [((lev.A * Qy.mid).entries(), (lev.absA * Qy.rad).entries()) for lev in net.levels]
            stack = [({}, [])]
            while stack:
                fixed, rows = stack.pop()
                budget.node()
                stats["nodes"] += 1
                if rows:
                    stats["lps"] += 1
                    out = wva.feasibility(net, Qy, rows, budget.tick)
                    stats["pivots"] += out[2]
                    if out[0] == "infeasible":
                        continue
                state, _Lo, _Up, vl, vu = wva.wv_states(net, Qy, fixed, ay)
                if vl[out_unit] == vu[out_unit]:
                    if vl[out_unit] == T:
                        continue
                    stats["lps"] += 1
                    s0, ystar, piv = _min_dist(A, n, rows, b, rho, budget.tick)
                    stats["pivots"] += piv
                    if any(strict for _g, _b, strict in rows):
                        stats["lps"] += 1
                        Q2 = _box(A, net, b, s0, T)
                        att = wva.feasibility(net, Q2, rows, budget.tick)[0] == "feasible"
                    else:
                        att = True
                    if not found or s0 < best:
                        best, attained, found = s0, att, True
                        nearest = {"vertex": L.bits(b), "closure_point": [qs(v) for v in ystar], "attained": att}
                    elif s0 == best and att and not attained:
                        attained = True
                        nearest = {"vertex": L.bits(b), "closure_point": [qs(v) for v in ystar], "attained": att}
                    continue
                dec = wva._decided(net, state)
                k = next((j for j in range(net.m) if not dec[j]), None)
                if k is None:
                    raise L.SideARefused("control", "r*: output undecided with every unit decided")
                children = []
                for ci in state[k]:
                    f2 = dict(fixed)
                    f2[k] = ci
                    children.append((f2, rows + wva.split_rows(net, k, ci, state)))
                for ch in reversed(children):
                    stack.append(ch)
    except verify.CapReached as e:
        status = "capped: %s" % e
    cpu = time.process_time_ns() - t0
    rec = {"label": "verifier A only, one implementation", "verdict": None, "cpu_ns": cpu, "cpu_cap_ns": cap_ns}
    rec.update(stats)
    if status != "computed":
        rec.update({"status": "not completed (resources)", "detail": status,
                    "upper_bound": qs(best) if found else None,
                    "note": "a capped r* is an upper bound only (a wrong region found at that distance)"})
    elif not found:
        rec.update({"status": "above 1/2", "rstar": None, "robust_at_rstar": None,
                    "note": "no wrong point within 1/2 of any vertex: robust at 1/2 by A alone"})
    else:
        rec.update({"status": "computed", "rstar": qs(best), "attained": attained, "robust_at_rstar": not attained,
                    "nearest": nearest})
    return rec


def rstar_never_blocks(net, n, cap_ns):
    """r* is information with no verdict (amendment 2): a failure inside it is recorded, never raised."""
    try:
        return rstar(net, n, cap_ns)
    except L.SideARefused as e:
        kind, why = e.kind, e.why
    except Exception as e:  # an engine error or any bug of r*: recorded, the robustness record still written
        kind, why = getattr(e, "kind", "control"), "%s: %s" % (type(e).__name__, e)
    return {"label": "verifier A only, one implementation", "verdict": None, "status": "REFUSED",
            "refusal": {"kind": kind, "reason": why}, "rstar": None, "attained": None, "robust_at_rstar": None}


def import_a_once():
    return L.import_a()


# ---------------------------------------------------------------- run

def cmd_run(a):
    A = L.import_a()
    arm, n, r_cell = L.parse_cell(a.cell)
    cap = L.cap_for(a.cell) if a.cap_ns is None else int(a.cap_ns)
    out = L.new_dir(a.out)
    rec = {"format": FORMAT_A, "cell": a.cell, "arm": arm, "n": n, "r_cell": r_cell, "run_dir": L.tilde(
        os.path.abspath(a.run_dir)), "cap_ns_per_ball": cap, "cap_note": (
        "PREREG-CIRC cap" if a.cap_ns is None else "OVERRIDDEN for a control on a hand-built circuit"),
        "ladder": L.LADDER, "started": L.utc()}
    fit, frozen, eb, refusal = load_run(a.run_dir, a.frozen_cell)
    rec["fit_id"] = (fit or {}).get("fit_id") or (frozen or {}).get("fit_id") or os.path.basename(a.run_dir)
    rec["seed"] = (fit or {}).get("seed")
    rec["fit_status"] = (fit or {}).get("status")
    rec["steps"] = (fit or {}).get("steps")
    rec["train_accuracy"] = (fit or {}).get("train_accuracy")
    bundle = L.Bundle(out, "robust")
    if refusal is not None:
        rec.update({"status": "REFUSED (%s)" % refusal["kind"], "why": refusal["why"], "radii": []})
    elif eb is None:
        rec.update({"status": "NO EXPORT", "why": "frozen.json names no export (fit status %s)" % rec["fit_status"],
                    "radii": []})
    else:
        rec["export_sha256"] = L.sha_bytes(eb)
        net = A["netform"].parse_export(eb)
        obj = L.load_export_obj(eb)
        want_m = 2 if arm == "XOR" else n
        rec["shape"] = {"n": obj["n"], "m": len(obj["units"]), "expected_n": n, "expected_m": want_m,
                        "ok": obj["n"] == n and len(obj["units"]) == want_m}
        if obj["n"] != n:
            rec.update({"status": "REFUSED (data)", "why": "the export has n = %d, the cell n = %d" % (obj["n"], n),
                        "radii": []})
        else:
            rec["status"] = "queried"
            radii = []
            stop = None
            for r in L.LADDER:
                rr = query_radius(net, eb, rec["fit_id"], n, r, cap, bundle)
                radii.append(rr)
                if any(b["verdict"] == "REFUTED" for b in rr["balls"]):
                    stop = r
                    break
            rec["ladder_stopped_after"] = stop
            radii.append(query_radius(net, eb, rec["fit_id"], n, L.HALF, cap, bundle))
            rec["radii"] = radii
            rec["rstar"] = rstar_never_blocks(net, n, cap * (2 ** n))
            tot = {"nodes": 0, "lps": 0, "pivots": 0, "cpu_ns": 0, "queries": 0}
            for rr in radii:
                for b in rr["balls"]:
                    tot["queries"] += 1
                    for k in ("nodes", "lps", "pivots", "cpu_ns"):
                        tot[k] += b[k] or 0
            rec["totals"] = tot
    rec["bundle"] = {"cases": "robust.cases.jsonl", "certs": "robust.certs.jsonl", "n": bundle.n,
                     "cases_sha256": L.sha_file(bundle.cases_path), "certs_sha256": L.sha_file(bundle.certs_path)}
    rec["finished"] = L.utc()
    h = L.write_json(os.path.join(out, "verify-a.json"), rec)
    print("%s: %s; %s; verify-a.json %s" % (rec["fit_id"], rec["status"], " ".join(
        "%s:%s" % (x["r"], x["a_standing"]) for x in rec.get("radii", [])), h))
    return 0


# ---------------------------------------------------------------- standing

def standing_at(rr, bres):
    """The standing at one radius from A's balls and B's per-case results (PREREG-CIRC, side A's precedence)."""
    rej, refuted, capped, missing = [], [], [], []
    for b in rr["balls"]:
        res = bres.get(b["id"])
        if res is None:
            missing.append(b["id"])
            continue
        r = res.get("result")
        if b["verdict"] == "REFUSED":
            if (b["refusal"] or {}).get("kind") != "resources":
                rej.append("%s: A refused for control (%s)" % (b["id"], (b["refusal"] or {}).get("reason")))
            elif r != "NO-CLAIM":
                rej.append("%s: B gave %s to a REFUSED certificate" % (b["id"], r))
            else:
                capped.append(b["id"])
            continue
        if r != "ACCEPT" or res.get("verdict") not in (None, b["verdict"]):
            rej.append("%s: B %s (%s)" % (b["id"], r, res.get("reason")))
            continue
        if b["verdict"] == "REFUTED":
            refuted.append(b["id"])
    if missing:
        return {"standing": "REFUSED (control)", "why": "B has no result for %d ball(s): %s" % (len(missing), missing)}
    if rej:
        return {"standing": "REFUSED (control)", "why": "; ".join(rej)}
    if refuted:
        return {"standing": "REFUTED", "why": "witness accepted by B: %s" % refuted}
    if capped:
        return {"standing": "REFUSED (resources)", "why": "capped, none refuted: %s" % capped}
    return {"standing": "CERTIFIED", "why": "B accepted the certificate of every ball (%d)" % len(rr["balls"])}


def derive_standing(va, bres):
    out = {"format": FORMAT_S, "fit_id": va["fit_id"], "cell": va["cell"], "r_cell": va["r_cell"],
           "status": va["status"], "standings": {}, "check2": None, "run_refused_control": False}
    if va["status"] != "queried":
        for r in L.LADDER + [L.HALF]:
            out["standings"][r] = {"standing": va["status"], "why": va.get("why")}
        out["check2"] = "not applicable (%s)" % va["status"]
        return out
    by_r = {rr["r"]: rr for rr in va["radii"]}
    stop = va.get("ladder_stopped_after")
    for r in L.LADDER:
        if r in by_r:
            out["standings"][r] = standing_at(by_r[r], bres)
        else:
            s_stop = out["standings"][stop]["standing"]
            if s_stop == "REFUTED":
                out["standings"][r] = {"standing": "REFUTED", "why": "nested: REFUTED at %s, not queried" % stop}
            else:
                out["standings"][r] = {"standing": "REFUSED (control)",
                                       "why": "not queried: A refuted at %s and the standing there is %s"
                                              % (stop, s_stop)}
    s_half = standing_at(by_r[L.HALF], bres)
    out["standings"][L.HALF] = s_half
    if s_half["standing"] == "REFUTED":
        out["check2"] = "fired (REFUTED at 1/2)"
    elif s_half["standing"] == "CERTIFIED":
        out["check2"] = "FAILED: CERTIFIED at 1/2"
        out["run_refused_control"] = True
    else:
        out["check2"] = "not shown (%s at 1/2)" % s_half["standing"]
    out["b_results"] = {k: sum(1 for x in bres.values() if x.get("result") == k)
                        for k in ("ACCEPT", "REJECT", "NO-CLAIM", "ERROR")}
    return out


def cmd_standing(a):
    va = json.load(open(os.path.join(a.out, "verify-a.json")))
    bres = L.read_b_results(a.b_results) if a.b_results else {}
    st = derive_standing(va, bres)
    st["b_results_file"] = L.tilde(os.path.abspath(a.b_results)) if a.b_results else None
    st["b_results_sha256"] = L.sha_file(a.b_results) if a.b_results else None
    st["written"] = L.utc()
    h = L.write_json(os.path.join(a.out, "standing.json"), st)
    print("%s: %s; check 2: %s; standing.json %s" % (st["fit_id"], " ".join(
        "%s:%s" % (r, s["standing"]) for r, s in st["standings"].items()), st["check2"], h))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("run")
    p.add_argument("--run-dir", required=True)
    p.add_argument("--cell", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--frozen-cell")
    p.add_argument("--cap-ns")
    p = sub.add_parser("standing")
    p.add_argument("--out", required=True)
    p.add_argument("--b-results")
    a = ap.parse_args(argv)
    try:
        return cmd_run(a) if a.cmd == "run" else cmd_standing(a)
    except L.SideARefused as e:
        print("REFUSED (%s): %s" % (e.kind, e.why))
        return 1


if __name__ == "__main__":
    sys.exit(main())
