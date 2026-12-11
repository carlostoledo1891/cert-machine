"""The red controls of DEV-PROTOCOL-R2 section 10 for the confirmation (PREREG-R2, "Red controls"): each is written to
controls/controls.json with `fired`. Called by run_confirm.py's stage `controls`, after the summary.

Two layers:
- On the calibration's hand networks, by the FROZEN scripts, re-run into this attempt (nothing written under code/):
  calib/run_calib.py (item 1: K1-K9 as known), calib/red_a.py (items 2, 3, 5, 10, 12, and the tampered bundles of
  items 4, 6, 7, 8, 9, which checker B must reject), static_check.py (item 16).
- On the frozen confirmation networks, wherever a control needs a network (PREREG-R2): items 4, 6, 7, 8 on this
  attempt's certificates when one of the needed kind exists (else the item stands on the calibration layer and says
  so), 9 (stale model) and 10 (1-node cap) on a primary export and query, 11 (rule edges, both implementations),
  13 (data), 14 (fidelity, a planted mutation), 15 (the T2 comparator).
"""
import copy
import gzip
import hashlib
import json
import os
import shutil
import subprocess
from fractions import Fraction

import run_confirm as R
import testdata

TWO30 = Fraction(1, 2 ** 30)
TWO40 = Fraction(1, 2 ** 40)


def qstr(v):
    v = Fraction(v)
    return str(v.numerator) if v.denominator == 1 else "%d/%d" % (v.numerator, v.denominator)


def b_files(export, query, cert, out):
    p = subprocess.run([R.NODE, os.path.join(R.CHECKB, "checkb.js"), "files", export, query, cert, "--out", out],
                       capture_output=True, text=True)
    got = json.loads(open(out).readline()) if os.path.exists(out) else None
    return p.returncode, got


def primary_certs(att, ctx):
    """Every pass-1 primary query with its files, CERTIFIED and REFUTED first, smallest certificates first."""
    rows = []
    for s in ctx["seeds"]:
        rp = att.p("pass1", "seed-%d" % s, "results.jsonl")
        if os.path.exists(rp):
            for l in open(rp):
                r = json.loads(l)
                if r["verdict"] == "NOT RUN":
                    continue
                sd = att.p("pass1", "seed-%d" % s)
                r["_q"] = os.path.join(sd, "queries", r["fid"] + ".query.json")
                r["_c"] = os.path.join(sd, "certs", r["fid"] + ".cert.json")
                r["_e"] = R.export_path(att, r["net"])
                rows.append(r)
    return sorted(rows, key=lambda r: r["cert_bytes"])


def secondary_certs(att, arm_prefix):
    rows = []
    base = att.p("secondary")
    if not os.path.isdir(base):
        return rows
    for tag in sorted(os.listdir(base)):
        td = os.path.join(base, tag)
        if not os.path.isdir(td):
            continue
        for sd in sorted(os.listdir(td)):
            rp = os.path.join(td, sd, "results.jsonl")
            if sd.startswith("seed-") and os.path.exists(rp):
                for l in open(rp):
                    r = json.loads(l)
                    if r["arm"].startswith(arm_prefix) and r["verdict"] == "CERTIFIED":
                        r["_q"] = os.path.join(td, sd, "queries", r["fid"] + ".query.json")
                        r["_c"] = os.path.join(td, sd, "certs", r["fid"] + ".cert.json")
                        r["_e"] = R.export_path(att, r["net"])
                        rows.append(r)
    return sorted(rows, key=lambda r: r["cert_bytes"])


def tamper_and_check(cd, item, r, fn, what):
    """Copy r's certificate, tamper it with fn, and ask B: fired iff B REJECTs the tampered one and ACCEPTs the
    original (the original's B result is re-read here, not assumed)."""
    cert = json.load(open(r["_c"]))
    t = copy.deepcopy(cert)
    if not fn(t):
        return None
    tp = os.path.join(cd, "%s.tampered.cert.json" % item)
    with open(tp, "w") as f:
        f.write(json.dumps(t, sort_keys=True) + "\n")
    e0, g0 = b_files(r["_e"], r["_q"], r["_c"], os.path.join(cd, "%s.original.b.jsonl" % item))
    e1, g1 = b_files(r["_e"], r["_q"], tp, os.path.join(cd, "%s.tampered.b.jsonl" % item))
    fired = bool(g0 and g0["result"] == "ACCEPT" and g1 and g1["result"] == "REJECT")
    return {"fired": fired, "on": "confirmation certificate %s (%s)" % (r["fid"], r["verdict"]), "tampering": what,
            "b_original": g0 and g0["result"], "b_tampered": g1 and g1["result"],
            "b_reason": g1 and g1.get("reason")}


def run(att, ctx):
    cd = att.p("controls")
    os.makedirs(cd, exist_ok=True)
    out = []

    def add(i, what, fired, on, **kw):
        out.append(dict({"id": i, "what": what, "fired": bool(fired), "on": on}, **kw))
        att.log("control %s: %s (%s)" % (i, "FIRED" if fired else "DID NOT FIRE", on))

    # ---------------- layer 1: the frozen calibration scripts, re-run into this attempt
    calib = os.path.join(cd, "calib")
    os.makedirs(calib, exist_ok=True)
    rv = R.RV
    e1, _, _ = R.run_rusage([R.PY_R, os.path.join(rv, "calib", "run_calib.py"), calib],
                            os.path.join(calib, "run_calib.stdout"))
    e2, _, _ = R.run_rusage([R.PY_R, os.path.join(rv, "calib", "red_a.py"), calib], os.path.join(calib, "red_a.stdout"))
    e3, _, _ = R.run_rusage([R.PY_R, os.path.join(rv, "static_check.py")], os.path.join(calib, "static.log"))
    add("RC1", "K1-K9 come out as known (calib/run_calib.py, frozen)", e1 == 0, "calibration hand networks",
        exit=e1)
    for i, w in (("RC2", "G's strict lower end: A refutes, the 0 <= t mutant certifies"),
                 ("RC3", "G's closed upper end: A certifies, the t < 1 mutant refutes"),
                 ("RC5", "forced straddle: the search branches (nodes >= 2)"),
                 ("RC10-calibration", "1-node cap: REFUSED (resources), charged C"),
                 ("RC12", "tie: a ball holding a tie point is REFUTED")):
        add(i, w, e2 == 0, "calibration hand networks (calib/red_a.py, frozen; its exit 0 means every A control "
                           "fired)", exit=e2)
    add("RC16", "no float on a decision path; a planted float() is caught (static_check.py, frozen)", e3 == 0,
        "verifier A's source", exit=e3)
    man = {c["id"]: c for c in json.load(open(os.path.join(calib, "red-for-B", "MANIFEST.json")))["cases"]} \
        if os.path.exists(os.path.join(calib, "red-for-B", "MANIFEST.json")) else {}
    calib_b = {}
    for rc in ("RC4", "RC6", "RC7", "RC8", "RC9"):
        o = os.path.join(calib, "B-%s.out" % rc)
        p = subprocess.run([R.NODE, os.path.join(R.CHECKB, "checkb.js"), "bundle",
                            os.path.join(calib, "red-for-B", "%s.cases.jsonl" % rc),
                            os.path.join(calib, "red-for-B", "%s.certs.jsonl" % rc), "--out", o],
                           capture_output=True, text=True)
        lines = [json.loads(l) for l in open(o)] if os.path.exists(o) else []
        ok = bool(lines) and all(man.get(l["id"], {}).get("expected_B") == l["result"] for l in lines) and \
            len(lines) == sum(1 for c in man.values() if c["control"] == rc)
        calib_b[rc] = ok
        add("%s-calibration" % rc, "checker B on the calibration's tampered bundle (each tampered case REJECTED, each "
            "original ACCEPTED)", ok, "calibration hand networks", exit=p.returncode,
            results={l["id"]: l["result"] for l in lines})

    # ---------------- layer 2: the confirmation's frozen networks and certificates
    prim = primary_certs(att, ctx)
    cert_prim = [r for r in prim if r["verdict"] == "CERTIFIED"]
    refuted = [r for r in prim if r["verdict"] == "REFUTED"]

    def shrink_root(t):
        for k, (lo, hi) in enumerate(t.get("root_bounds") or []):
            if Fraction(lo) < Fraction(hi):
                t["root_bounds"][k][0] = qstr(Fraction(lo) + TWO30)
                t["_where"] = k
                return True
        return False

    def stand_in(i, what, rc):
        add(i, what, calib_b.get(rc, False), "calibration networks only: no confirmation certificate of the kind "
                                             "needed (stands on %s-calibration)" % rc)

    r4 = None
    for r in cert_prim:
        r4 = tamper_and_check(cd, "RC4", r, lambda t: shrink_root(t) and (t.pop("_where") is not None),
                              "the first nondegenerate root bound's lower end raised by 2^-30")
        if r4:
            break
    if r4:
        add("RC4", "understated interval: B rejects", r4.pop("fired"), r4.pop("on"), **r4)
    else:
        stand_in("RC4", "understated interval: B rejects", "RC4")

    def tamper_motzkin(t):
        for nd in t.get("nodes") or []:
            if "motzkin" in nd and nd["motzkin"]["mult"]:
                m = nd["motzkin"]["mult"][-1]
                m[1] = qstr(Fraction(m[1]) * 2) if Fraction(m[1]) != 0 else "1"
                return True
        return False
    mot = [r for r in cert_prim if any("motzkin" in nd for nd in (json.load(open(r["_c"])).get("nodes") or []))][:1]
    if mot:
        r6 = tamper_and_check(cd, "RC6", mot[0], tamper_motzkin, "the last Motzkin multiplier of the first Motzkin leaf "
                                                                  "doubled")
        add("RC6", "tampered Motzkin multiplier: B rejects", r6.pop("fired"), r6.pop("on"), **r6)
    else:
        stand_in("RC6", "tampered Motzkin multiplier: B rejects", "RC6")

    def tamper_dual(t):
        for nd in t.get("nodes") or []:
            for d in nd.get("duals") or []:
                if d["mult"]:
                    d["mult"][0][1] = qstr(Fraction(d["mult"][0][1]) + TWO30)
                    return True
        return False
    relu = [r for r in cert_prim if r["arm"] == "RELU"][:1]
    if relu:
        r7 = tamper_and_check(cd, "RC7-RELU", relu[0], tamper_dual, "the first dual multiplier moved by 2^-30")
        add("RC7-RELU", "tampered dual vector in a ReLU leaf: B rejects", r7.pop("fired"), r7.pop("on"), **r7)
    else:
        stand_in("RC7-RELU", "tampered dual vector in a ReLU leaf: B rejects", "RC7")
    hat = secondary_certs(att, "HAT")[:1]
    if hat:
        r7h = tamper_and_check(cd, "RC7-HAT", hat[0], tamper_dual, "the first dual multiplier moved by 2^-30")
        add("RC7-HAT", "tampered dual vector in a HAT leaf: B rejects", r7h.pop("fired"), r7h.pop("on"), **r7h)
    else:
        stand_in("RC7-HAT", "tampered dual vector in a HAT leaf: B rejects (HAT is a secondary arm)", "RC7")

    if refuted:
        r = refuted[0]
        q = json.load(open(r["_q"]))

        def move_witness(t):
            x, eps = [Fraction(v) for v in q["x"]], Fraction(q["eps"])
            hi = min(x[0] + eps, Fraction(1)) if q["clip"] else x[0] + eps
            t["witness"][0] = qstr(hi + TWO40)
            return True
        r8 = tamper_and_check(cd, "RC8", r, move_witness, "witness coordinate 0 set 2^-40 above the ball")
        add("RC8", "witness moved 2^-40 outside the ball: B rejects", r8.pop("fired"), r8.pop("on"), **r8)
    else:
        stand_in("RC8", "witness moved 2^-40 outside the ball: B rejects", "RC8")

    # RC9: stale model, on a primary export. The hash half needs any primary query; the recomputation half needs a
    # CERTIFIED certificate (B recomputes its root bounds); B rightly makes no claim on a REFUSED one, and a REFUTED
    # witness may stay wrong under the stale weights. Without a CERTIFIED primary certificate, the recomputation half
    # stands on RC9-calibration.
    base = (cert_prim or prim)[:1]
    if base:
        r = base[0]
        obj = json.loads(open(r["_e"], "rb").read())
        u = obj["units"][0]
        u["a"][0][1] = qstr(Fraction(u["a"][0][1]) + Fraction(1, 2 ** 20))
        stale_text = json.dumps(obj, sort_keys=True, separators=(",", ":"))
        sp = os.path.join(cd, "RC9.stale.export.json")
        with open(sp, "w") as f:
            f.write(stale_text)
        stale_sha = hashlib.sha256(stale_text.encode()).hexdigest()
        _, g_hash = b_files(sp, r["_q"], r["_c"], os.path.join(cd, "RC9.stale-hash.b.jsonl"))
        # A's hash check: the query names the original network
        a_ref = subprocess.run([R.PY_R, "-c", "import sys, json; sys.path.insert(0, %r)\n"
                                "from netform import parse_export, parse_query\n"
                                "net = parse_export(open(%r, 'rb').read())\n"
                                "try:\n    parse_query(json.load(open(%r)), net); print('accepted')\n"
                                "except ValueError as e:\n    print('refused:', e)\n" % (R.RV, sp, r["_q"])],
                               capture_output=True, text=True, env=R.ENV).stdout.strip()
        q2 = json.load(open(r["_q"]))
        q2["network_sha256"] = stale_sha
        c2 = json.load(open(r["_c"]))
        c2["network_sha256"] = stale_sha
        c2["query"] = q2
        qp, cp = os.path.join(cd, "RC9.rehashed.query.json"), os.path.join(cd, "RC9.rehashed.cert.json")
        open(qp, "w").write(json.dumps(q2, sort_keys=True) + "\n")
        open(cp, "w").write(json.dumps(c2, sort_keys=True) + "\n")
        _, g_re = b_files(sp, qp, cp, os.path.join(cd, "RC9.rehashed.b.jsonl"))
        hash_half = bool(g_hash and g_hash["result"] == "REJECT" and a_ref.startswith("refused"))
        if r["verdict"] == "CERTIFIED":
            re_half, re_on = bool(g_re and g_re["result"] == "REJECT"), "this certificate"
        else:
            re_half, re_on = calib_b.get("RC9", False), "RC9-calibration (no CERTIFIED primary certificate)"
        add("RC9", "stale model (one weight changed by 2^-20): the hash check refuses it, and B's recomputation "
            "rejects the rehashed certificate", hash_half and re_half, "confirmation export %s, certificate %s (%s); "
            "recomputation half on %s" % (r["net"], r["fid"], r["verdict"], re_on),
            b_stale_hash=g_hash and g_hash["result"], a_hash_check=a_ref, b_rehashed=g_re and g_re["result"],
            b_rehashed_reason=g_re and g_re.get("reason"))
    else:
        stand_in("RC9", "stale model: refused and rejected", "RC9")

    # RC10 on a primary query whose pass-1 search used >= 2 nodes (a 1-node cap stops it): REFUSED (resources), C
    multi = [r for r in prim if r.get("nodes", 0) >= 2][:1]
    if multi:
        r = multi[0]
        code = ("import sys, json; sys.path.insert(0, %r)\n"
                "from netform import parse_export\nfrom verify import verify, to_json\nimport cost\n"
                "net = parse_export(open(%r, 'rb').read()); q = json.load(open(%r))\n"
                "c = to_json(verify(net, q, node_cap=1))\n"
                "print(json.dumps({'verdict': c['verdict'], 'refusal': c['refusal'], 'charged_ns': cost.charged_ns(c),"
                " 'nodes': c['stats']['nodes']}))\n") % (R.RV, r["_e"], r["_q"])
        p = subprocess.run([R.PY_R, "-c", code], capture_output=True, text=True, env=R.ENV)
        res = json.loads(p.stdout.strip().split("\n")[-1]) if p.returncode == 0 else {"error": p.stderr[-400:]}
        fired = res.get("verdict") == "REFUSED" and (res.get("refusal") or {}).get("kind") == "resources" and \
            res.get("charged_ns") == R.C_NS
        add("RC10", "1-node cap: REFUSED (resources), and the metric code charges it C", fired,
            "confirmation query %s (pass 1: %d nodes)" % (r["fid"], r["nodes"]), result=res)
    else:
        add("RC10", "1-node cap: REFUSED (resources), charged C", any(o["id"] == "RC10-calibration" and o["fired"]
                                                                       for o in out),
            "calibration networks only: no confirmation query used 2 nodes or more")

    # RC11: rule edges, both implementations, on synthetic per-seed rows
    def rows(rhos, accs):   # rho_s = T_band / T_relu exactly, as integer nanoseconds
        return [{"seed": i, "T_band": rh.numerator * 10 ** 9, "T_relu": rh.denominator * 10 ** 9, "c_band": cb,
                 "c_relu": cr, "n_test": 10000} for i, (rh, (cb, cr)) in enumerate(zip(rhos, accs))]
    H, E = Fraction(1, 2), Fraction(1, 2 ** 20)
    ok_acc = [(9000, 9000)] * 10
    cases = {
        "V+ edge: rho = 1/2 on 9 seeds": (rows([H] * 9 + [Fraction(1)], ok_acc), "V+"),
        "V+ moved: one rho = 1/2 + 2^-20": (rows([H] * 8 + [H + E, Fraction(1)], ok_acc), "inconclusive"),
        "V+ accuracy edge: a(H-BAND) = a(RELU) - 1/100 on 9 seeds": (rows([H] * 9 + [Fraction(1)],
                                                                           [(8900, 9000)] * 9 + [(9000, 9000)]), "V+"),
        "V+ accuracy moved: one a(H-BAND) = a(RELU) - 1/100 - 1/10000": (
            rows([H] * 9 + [Fraction(1)], [(8900, 9000)] * 8 + [(8899, 9000), (9000, 9000)]), "inconclusive"),
        "V- edge: rho = 2 on 9 seeds": (rows([Fraction(2)] * 9 + [Fraction(1)], ok_acc), "V-"),
        "V- moved: one rho = 2 - 2^-20": (rows([Fraction(2)] * 8 + [2 - E, Fraction(1)], ok_acc), "inconclusive"),
        "V- accuracy edge: a(RELU) = a(H-BAND) - 1/100 on 9 seeds": (
            rows([Fraction(2)] * 9 + [Fraction(1)], [(9000, 8900)] * 9 + [(9000, 9000)]), "V-"),
        "V- accuracy moved": (rows([Fraction(2)] * 9 + [Fraction(1)], [(9000, 8900)] * 8 + [(9000, 8899),
                                                                                           (9000, 9000)]),
                              "inconclusive"),
    }
    res11 = {}
    for name, (rs, want) in cases.items():
        a = R.rule_count(rs, 9)["reading"]
        b = R.rule_order({"k": 9, "seeds": rs}, "rows", cd, "RC11-%d" % len(res11)).get("reading")
        res11[name] = {"want": want, "count": a, "order_statistic": b, "ok": a == want and b == want}
    add("RC11", "rule edges: rho = 1/2 (2) exactly on 9 seeds decides, 2^-20 past it does not; the same at the "
        "accuracy margin; both implementations change their answer", all(v["ok"] for v in res11.values()),
        "synthetic per-seed rows", cases=res11)

    # RC13: data
    d13 = {}
    dd = os.path.join(cd, "RC13")
    os.makedirs(dd, exist_ok=True)
    src_dir, pins = ctx["data_dir"], ctx["pins_path"]
    iname = testdata.DRY_IMAGES if ctx["dry"] else testdata.REAL_IMAGES
    raw = bytearray(open(os.path.join(src_dir, iname), "rb").read())
    raw[len(raw) // 2] ^= 0x01
    if ctx["dry"]:   # a copy of the synthetic set with one byte changed, read through the same loader
        for f in os.listdir(src_dir):
            if f.endswith(".gz") or f == "pins.json":
                shutil.copy(os.path.join(src_dir, f), dd)
        open(os.path.join(dd, iname), "wb").write(bytes(raw))
        try:
            testdata.load(dd, os.path.join(dd, "pins.json"), True, ctx["n_test"])
            d13["idx_byte"] = "accepted"
        except testdata.DataRefused as e:
            d13["idx_byte"] = "refused: %s" % e
    else:            # the real file's copy is only hashed (the loader checks the sha256 before decompressing)
        h = hashlib.sha256(bytes(raw)).hexdigest()
        want = {e["file"]: e["sha256"] for e in json.load(open(pins))["files"]}[iname]
        d13["idx_byte"] = "refused: sha256 %s, pinned %s" % (h, want) if h != want else "accepted"
    vi = bytearray(open(os.path.join(R.PILOT, "val-index.json"), "rb").read())
    vi[len(vi) // 2] ^= 0x01
    vp = os.path.join(dd, "val-index.json")
    open(vp, "wb").write(bytes(vi))
    want_vi = open(os.path.join(R.PILOT, "val-index.sha256")).read().split()[0]
    d13["index_byte"] = "refused: sha256 differs" if hashlib.sha256(bytes(vi)).hexdigest() != want_vi else "accepted"
    val = json.load(open(os.path.join(R.PILOT, "val-index.json")))["validation"]
    order = list(ctx["orders"][str(ctx["seeds"][0])])
    big = next(v for v in val if v >= ctx["n_test"])
    small = next(v for v in val if v < ctx["n_test"])
    for tag, v in (("validation_index_out_of_range", big), ("validation_index_repeat", small)):
        o = list(order)
        o[0] = v
        if o == order:
            o[1] = v
        try:
            testdata.check_order(o, ctx["n_test"])
            d13[tag] = "accepted (%d)" % v
        except testdata.DataRefused as e:
            d13[tag] = "refused (%d): %s" % (v, e)
    add("RC13", "data: one byte changed in an IDX file or an index file, and the sha256 refuses it; a validation "
        "index placed among the test indices is refused", all(v.startswith("refused") for v in d13.values()),
        "a copy of the %s test images file; a copy of val-index.json; seed %d's order" % (
            "synthetic" if ctx["dry"] else "real", ctx["seeds"][0]), results=d13)

    # RC14: fidelity, a planted mutation of a primary export
    fz = R.jload(att.p("frozen.json"))
    sel = R.jload(att.p("selection.json"))["seeds"][str(ctx["seeds"][0])]
    n = sel["nets"]["RELU"]["name"]
    c = R.cell_of(ctx, "RELU@matched")
    if fz["fits"][n]["status"] == "done":
        obj = json.loads(open(R.export_path(att, n), "rb").read())
        out_units = obj["output"]["units"]
        obj["units"][out_units[0]]["c"] = qstr(Fraction(obj["units"][out_units[0]]["c"]) + 1000)
        mp = os.path.join(cd, "RC14.mutant.export.json")
        open(mp, "w").write(json.dumps(obj, sort_keys=True, separators=(",", ":")))
        cmd = [R.PY_T, os.path.join(R.HERE, "fidelity_t.py"), "fidelity", mp, att.p("fits", n + ".fit.json"), "RELU",
               str(c["width"]), c["knob"]] + ([ctx["synthetic_val"]] if ctx["dry"] else [])
        p = subprocess.run(cmd, capture_output=True, text=True, env=R.ENV)
        cmd0 = cmd[:3] + [R.export_path(att, n)] + cmd[4:]
        p0 = subprocess.run(cmd0, capture_output=True, text=True, env=R.ENV)
        try:
            mut, orig = json.loads(p.stdout.strip().split("\n")[-1]), json.loads(p0.stdout.strip().split("\n")[-1])
            fired = (not mut["equal"]) and orig["equal"]
        except (ValueError, IndexError):
            mut, orig, fired = tilde_err(p), tilde_err(p0), False
        add("RC14", "fidelity: an export whose float forward does not reproduce the trained classes on validation is "
            "REFUSED (fidelity); a planted mutation (class 0's readout bias + 1000) fires it", fired,
            "confirmation export %s" % n, mutant=mut, original=orig)
    else:
        add("RC14", "fidelity: planted mutation", False, "the primary RELU fit of the first seed is not done")

    # RC15: the T2 comparator, on this attempt's pass-2 rows if one changed time can flip the reading, else synthetic
    rows1, _ = R.pass_rows(att, ctx, 1)
    rows2, _ = R.pass_rows(att, ctx, 2)
    kth = ctx["kth"]
    base_cmp = R.t2_compare(rows1, rows2, kth)
    flip = None
    for i in range(len(rows2)):
        for key, val in (("T_band", 10 ** 15), ("T_relu", 10 ** 15), ("T_band", 1), ("T_relu", 1)):
            r2 = [dict(r) for r in rows2]
            r2[i][key] = val
            cmp = R.t2_compare(rows1, r2, kth)
            if base_cmp["mismatch"] != cmp["mismatch"] and cmp["mismatch"]:
                flip = {"seed": r2[i]["seed"], "changed": key, "to_ns": val, "comparator": cmp}
                break
        if flip:
            break
    if flip and not base_cmp["mismatch"]:
        add("RC15", "T2 comparator: a pass-2 file with one time changed so that the reading flips; the comparison "
            "reports the mismatch", True, "this attempt's pass-2 rows, one seed's total time changed", flip=flip)
    else:
        H = Fraction(1, 2)
        s1 = rows([H] * 9 + [Fraction(1)], ok_acc)
        s2 = [dict(r) for r in s1]
        s2[0]["T_band"] = s2[0]["T_relu"]   # one time changed: seed 0's rho 1/2 -> 1
        cmp = R.t2_compare(s1, s2, 9)
        add("RC15", "T2 comparator: one time changed so that the reading flips; the comparison reports the mismatch",
            cmp["mismatch"], "synthetic per-seed rows (no single time change flips this attempt's reading: pass 1 "
                             "reads %s)" % base_cmp["pass1"], comparator=cmp)

    obj = {"what": "DEV-PROTOCOL-R2 section 10's red controls for the confirmation, each with fired (PREREG-R2)",
           "written": R.utc(), "dry": ctx["dry"], "controls": out}
    R.jdump(os.path.join(cd, "controls.json"), obj)
    return {"fired": sum(o["fired"] for o in out), "of": len(out),
            "not_fired": [o["id"] for o in out if not o["fired"]]}


def tilde_err(p):
    return {"error": R.tilde(p.stdout + p.stderr)[-400:]}
