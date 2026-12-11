"""Red controls of DEV-PROTOCOL-R2 section 10 that verifier A runs now (2, 3, 5, 10, 12, 16), and the tampered
inputs for checker B's red controls (4, 6, 7, 8, 9), written as bundles with a MANIFEST.json.

Mutants (2, 3) are copies of A's files in a temporary folder with one edit to G_CASES in units.py, run in a
subprocess; the edit is printed in the log, and the copy is deleted afterwards.
A's self-check is run on the tampered bundles for information only (it is not checker B).
Exit 0 iff every control A runs fired as stated; 1 otherwise.
"""

import copy
import json
import os
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
RV = os.path.dirname(HERE)
sys.path.insert(0, RV)
sys.path.insert(0, HERE)

from flint import fmpq                     # noqa: E402
from netform import parse_export           # noqa: E402
from verify import verify, to_json         # noqa: E402
from forward import forward                # noqa: E402
from qnum import Q, qs                     # noqa: E402
import cost                                 # noqa: E402
import selfcheck                            # noqa: E402
import nets                                 # noqa: E402

G_ORIG = """G_CASES = (
    (0, None, (fmpq(0), False)),            # case 0: t <= 0
    (1, (fmpq(0), True), (fmpq(1), False)),  # case 1: 0 < t <= 1
    (0, (fmpq(1), True), None),             # case 2: t > 1
)"""
G_RC2 = """G_CASES = (
    (0, None, (fmpq(0), True)),             # MUTANT RC2: t < 0
    (1, (fmpq(0), False), (fmpq(1), False)), # MUTANT RC2: 0 <= t <= 1 active
    (0, (fmpq(1), True), None),             # case 2: t > 1
)"""
G_RC3 = """G_CASES = (
    (0, None, (fmpq(0), False)),            # case 0: t <= 0
    (1, (fmpq(0), True), (fmpq(1), True)),   # MUTANT RC3: 0 < t < 1
    (0, (fmpq(1), False), None),            # MUTANT RC3: t >= 1
)"""


def q(net, x, eps, label, qid):
    return {"format": "rv-query/1", "id": qid, "network_sha256": net.sha256, "x": x, "eps": eps, "clip": False,
            "label": label}


def run_mutant(block, text, query, log):
    tmp = tempfile.mkdtemp(prefix="rv-mutant-")
    try:
        for fn in os.listdir(RV):
            if fn.endswith(".py"):
                shutil.copy(os.path.join(RV, fn), tmp)
        with open(os.path.join(tmp, "units.py")) as f:
            src = f.read()
        if G_ORIG not in src:
            raise SystemExit("the G_CASES block of units.py is not the one this control edits")
        with open(os.path.join(tmp, "units.py"), "w") as f:
            f.write(src.replace(G_ORIG, block))
        with open(os.path.join(tmp, "e.json"), "w") as f:
            f.write(text)
        with open(os.path.join(tmp, "q.json"), "w") as f:
            json.dump(query, f)
        p = subprocess.run([sys.executable, os.path.join(tmp, "verify.py"), "--export", os.path.join(tmp, "e.json"),
                            "--query", os.path.join(tmp, "q.json"), "--out", os.path.join(tmp, "c.json")],
                           capture_output=True, text=True, cwd=tmp)
        log.append("  mutant run exit %d: %s" % (p.returncode, p.stdout.strip() or p.stderr.strip()[-300:]))
        with open(os.path.join(tmp, "c.json")) as f:
            return json.load(f)
    finally:
        shutil.rmtree(tmp)


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    log = []
    results = {}
    certs = {}

    def A(name, text, qobj, **kw):
        net = parse_export(text.encode())
        c = to_json(verify(net, qobj, **kw))
        certs[name] = (text, qobj, c)
        sc = selfcheck.check(text.encode(), qobj, c)
        log.append("%s: A says %s witness=%s nodes=%d cpu_ns=%d refusal=%s selfcheck=%s" % (
            name, c["verdict"], c["witness"], c["stats"]["nodes"], c["stats"]["cpu_ns"], c["refusal"], sc[0]))
        return net, c

    # RC2: G's strict lower end
    t = nets.RC2_NET()
    net = parse_export(t.encode())
    q2 = q(net, ["1/4", "1/4"], "1/4", 1, "RC2")
    _n, c = A("RC2", t, q2)
    log.append("  mutant edit (units.py G_CASES):\n" + G_RC2)
    m = run_mutant(G_RC2, t, q2, log)
    log.append("  mutant says %s" % m["verdict"])
    results["RC2"] = c["verdict"] == "REFUTED" and c["witness"] == ["0", "0"] and m["verdict"] == "CERTIFIED"

    # RC3: G's closed upper end
    q3 = q(net, ["3/8", "3/8"], "1/8", 1, "RC3")
    _n, c = A("RC3", t, q3)
    log.append("  mutant edit (units.py G_CASES):\n" + G_RC3)
    m = run_mutant(G_RC3, t, q3, log)
    log.append("  mutant says %s witness=%s" % (m["verdict"], m["witness"]))
    results["RC3"] = c["verdict"] == "CERTIFIED" and m["verdict"] == "REFUTED" and m["witness"] == ["1/2", "1/2"]

    # RC5: forced straddle, WV and RV
    tw = nets.RC5_WV()
    nw = parse_export(tw.encode())
    _n, cw = A("RC5-WV", tw, q(nw, ["0"], "1/4", 1, "RC5-WV"))
    tr = nets.RC5_RV()
    nr = parse_export(tr.encode())
    _n, cr = A("RC5-RV", tr, q(nr, ["0"], "1", 1, "RC5-RV"))
    results["RC5"] = (cw["verdict"] == "CERTIFIED" and cw["stats"]["nodes"] >= 2 and cw["nodes"][0]["kind"] == "branch"
                      and cr["verdict"] == "CERTIFIED" and cr["stats"]["nodes"] >= 2
                      and cr["nodes"][0]["kind"] == "branch")

    # RC10: cap of one node, charged C
    _n, cc = A("RC10", tw, q(nw, ["0"], "1/4", 1, "RC10"), node_cap=1)
    ch = cost.charged_ns(cc)
    log.append("  charged %d ns (C = %d ns)" % (ch, cost.C_NS))
    results["RC10"] = cc["verdict"] == "REFUSED" and cc["refusal"]["kind"] == "resources" and ch == cost.C_NS

    # RC12: a tie between two logits (K8 at eps 1/2)
    t8 = nets.K8()
    n8 = parse_export(t8.encode())
    _n, c8 = A("RC12", t8, q(n8, ["1", "0"], "1/2", 0, "RC12"))
    h = forward(n8, [Q(s) for s in c8["witness"]]) if c8["witness"] else None
    if h:
        log.append("  logits at the witness: %s" % [qs(h[k]) for k in n8.out_units])
    results["RC12"] = c8["verdict"] == "REFUTED" and h is not None and h[0] == h[2]

    # RC16: no float on a decision path (static check with its planted float())
    p = subprocess.run([sys.executable, os.path.join(RV, "static_check.py")], capture_output=True, text=True)
    log.append("RC16: static_check exit %d\n%s" % (p.returncode, p.stdout.strip()))
    results["RC16"] = p.returncode == 0 and "FIRED" in p.stdout

    # ---------------- tampered inputs for checker B (RC4, RC6, RC7, RC8, RC9)
    red = os.path.join(out, "red-for-B")
    os.makedirs(red, exist_ok=True)
    manifest = []
    eps30 = fmpq(1, 2**30)
    eps40 = fmpq(1, 2**40)

    def need(name, text, qobj):
        if name not in certs:
            A(name, text, qobj)
        return certs[name]

    t6 = nets.K6()
    n6 = parse_export(t6.encode())
    k6 = need("K6-eps1/4", t6, q(n6, ["1"], "1/4", 1, "K6/K6/r=1/4/x=1"))
    t9 = nets.K9()
    n9 = parse_export(t9.encode())
    k9 = need("K9-eps1/8", t9, q(n9, ["1/2"], "1/8", 1, "K9/K9/r=1/8/x=1/2"))
    t3 = nets.PLANTED()
    n3 = parse_export(t3.encode())
    k3 = need("K3-r1/4-v10", t3, q(n3, ["1", "0"], "1/4", 1, "K3/PLANTED/r=1/4/x=1,0"))
    t1 = nets.E1()
    n1 = parse_export(t1.encode())
    k1 = need("K1-r1/4-v01", t1, q(n1, ["0", "1"], "1/4", 1, "K1/E1/r=1/4/x=0,1"))
    rc5w = certs["RC5-WV"]

    def bundle(rc, cases):
        with open(os.path.join(red, rc + ".cases.jsonl"), "w") as fa, \
                open(os.path.join(red, rc + ".certs.jsonl"), "w") as fb:
            for cid, text, qobj, cj, expected, what in cases:
                fa.write(json.dumps({"id": cid, "export_text": text, "query": qobj}, sort_keys=True) + "\n")
                fb.write(json.dumps({"id": cid, "cert": cj}, sort_keys=True) + "\n")
                sc = selfcheck.check(text.encode(), qobj, cj)
                manifest.append({"control": rc, "id": cid, "expected_B": expected, "tampering": what,
                                 "file": rc + ".cases.jsonl", "a_selfcheck_info_only": list(sc)})
                log.append("%s %s: expected for B %s; A's self-check (info only) %s" % (rc, cid, expected, sc))

    def clean(rc, base):
        text, qobj, cj = base
        return (rc + "/clean", text, qobj, cj, "ACCEPT", "none (the untampered original)")

    # RC4: understated root bound (WV and RV)
    text, qobj, cj = rc5w
    t4 = copy.deepcopy(cj)
    t4["root_bounds"][0][0] = qs(Q(t4["root_bounds"][0][0]) + eps30)
    text6, q6, c6 = k6
    t4b = copy.deepcopy(c6)
    t4b["root_bounds"][0][1] = qs(Q(t4b["root_bounds"][0][1]) - eps30)
    bundle("RC4", [clean("RC4-WV", rc5w), ("RC4-WV/tampered", text, qobj, t4, "REJECT",
                                           "root_bounds[0] lower end raised by 2^-30 (interval shrunk)"),
                   clean("RC4-RV", k6), ("RC4-RV/tampered", text6, q6, t4b, "REJECT",
                                         "root_bounds[0] upper end lowered by 2^-30 (interval shrunk)")])

    # RC6: tampered Motzkin multiplier
    t6m = copy.deepcopy(cj)
    leaf = next(nd for nd in t6m["nodes"] if nd["kind"] == "infeasible")
    old = leaf["motzkin"]["mult"][-1][1]
    leaf["motzkin"]["mult"][-1][1] = qs(Q(old) * 2)
    bundle("RC6", [clean("RC6", rc5w), ("RC6/tampered", text, qobj, t6m, "REJECT",
                                        "node %d: last Motzkin multiplier %s doubled" % (leaf["id"], old))])

    # RC7: tampered dual vector in a ReLU leaf (K6) and in a HAT leaf (K9)
    t7a = copy.deepcopy(c6)
    d = t7a["nodes"][0]["duals"][0]["mult"]
    d[0][1] = qs(Q(d[0][1]) + eps30)
    text9, q9, c9 = k9
    t7b = copy.deepcopy(c9)
    d9 = t7b["nodes"][0]["duals"][0]["mult"]
    d9[-1][1] = qs(Q(d9[-1][1]) + eps30)
    bundle("RC7", [clean("RC7-RELU", k6), ("RC7-RELU/tampered", text6, q6, t7a, "REJECT",
                                           "ReLU leaf: first dual multiplier + 2^-30"),
                   clean("RC7-HAT", k9), ("RC7-HAT/tampered", text9, q9, t7b, "REJECT",
                                          "HAT leaf: last dual multiplier + 2^-30")])

    # RC8: witness moved 2^-40 outside the ball
    text3, q3x, c3 = k3
    t8w = copy.deepcopy(c3)
    t8w["witness"][1] = qs(Q(t8w["witness"][1]) - eps40)
    bundle("RC8", [clean("RC8", k3), ("RC8/tampered", text3, q3x, t8w, "REJECT",
                                      "witness y_1 moved from -1/4 to -1/4 - 2^-40, outside the ball")])

    # RC9: stale model: one weight changed (unit 1's weight on y_1, 1 -> 9/8)
    text1, q1, c1 = k1
    obj = json.loads(text1)
    obj["units"][1]["a"][0][1] = "9/8"
    stale = json.dumps(obj, sort_keys=True, separators=(",", ":"))
    import hashlib
    hs = hashlib.sha256(stale.encode()).hexdigest()
    q9b = dict(q1)
    q9b["network_sha256"] = hs
    c9b = copy.deepcopy(c1)
    c9b["network_sha256"] = hs
    c9b["query"] = q9b
    bundle("RC9", [clean("RC9", k1),
                   ("RC9/stale-hash", stale, q1, c1, "REJECT",
                    "export with one weight changed, certificate and query unchanged: the sha256 differs"),
                   ("RC9/stale-rehashed", stale, q9b, c9b, "REJECT",
                    "the same changed export with the hashes rewritten to match: B's recomputation (root bounds) "
                    "must reject")])
    with open(os.path.join(red, "MANIFEST.json"), "w") as f:
        json.dump({"what": "tampered certificates for checker B's red controls 4, 6, 7, 8, 9 (DEV-PROTOCOL-R2 "
                           "section 10), each with its untampered original; expected_B is what B must return",
                   "cases": manifest}, f, indent=1)
    for k in sorted(results):
        log.append("%s %s" % (k, "FIRED" if results[k] else "DID NOT FIRE"))
    ok = all(results.values())
    log.append("RESULT %s" % ("PASS" if ok else "FAIL"))
    with open(os.path.join(out, "red_a.log"), "w") as f:
        f.write("\n".join(log) + "\n")
    print("red controls run by A:", "PASS" if ok else "FAIL", results)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
