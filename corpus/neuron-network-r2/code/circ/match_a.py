"""Side A, the match classifier of PREREG-CIRC "Matching the proved construction up to symmetry" (no verdict).

  match_a.py run --run-dir RUN --verify-dir V --out OUT [--radius R] [--cap-ns N]
      Decided only when V/standing.json (verify_circ.py, with checker B's acceptances) says CERTIFIED at the radius R
      (default: the cell's radius). Steps, as the section says:
        1. every gate's exact value at every vertex (verifier A's exact forward, forward.py, imported unchanged);
        2. the candidate read from those values: for XOR-2 the input i and the sign (gate 1 = b_i or 1 - b_i), for
           PAR-L and CHAIN-L the permutation pi and the signs (gate k = parity of b_pi(0..k), or its negation);
        3. "gate k equals that value on the whole ball" asked of WV-A for every vertex, on the network truncated so
           that gate k is the output (TRUNCATION.md section 1), each certificate written for checker B
           (OUT/match.cases.jsonl + OUT/match.certs.jsonl);
        4. otherwise "robust, other structure" (OTHER), with the vertex function of every gate;
        5. XOR-2 at R < 1/4 only: the one-gate class (ONE-GATE), asked as "the one-gate section of gate 2 with gate 1
           held at v is CERTIFIED on all four balls" for v = 0, then v = 1 (TRUNCATION.md section 2).
      The class order (first that holds): MATCH, ONE-GATE, OTHER; UNDECIDED (resources) when a capped query leaves
      the class open. Queries stop at the first REFUTED. The cap per query is the cell's per-ball cap.
      Writes OUT/match-a.json (A's classification, before B).

  match_a.py final --out OUT --b-results B.jsonl
      The class stands only if checker B accepts every certificate it rests on (NO-CLAIM for a capped one); any
      REJECT, ERROR or missing result makes the class REFUSED (control). Writes OUT/match.json.

Vertex functions are written as GF(2) affine forms ("b0 xor b2", "1 xor b2", "0") when affine, else as the truth
table over the vertices in lexicographic order of (b_0, ..., b_{n-1}).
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

FORMAT_A = "circ-side-a-match/1"


def affine(n, verts, f):
    """f: tuple of 0/1 values over verts (lexicographic). Returns (c, S) if f is GF(2)-affine, else None."""
    idx = {v: i for i, v in enumerate(verts)}
    zero = tuple([0] * n)
    c = f[idx[zero]]
    S = []
    for j in range(n):
        e = tuple(1 if i == j else 0 for i in range(n))
        if f[idx[e]] != c:
            S.append(j)
    for v, val in zip(verts, f):
        if (c + sum(v[j] for j in S)) % 2 != val:
            return None
    return c, S


def describe(n, verts, f):
    af = affine(n, verts, f)
    if af is None:
        return {"affine": False, "truth_table": "".join(str(x) for x in f)}
    c, S = af
    terms = (["1"] if c else []) + ["b%d" % j for j in S]
    return {"affine": True, "const": c, "support": S, "text": " xor ".join(terms) if terms else "0",
            "truth_table": "".join(str(x) for x in f)}


def vertex_functions(A, net, verts):
    vals = [[] for _ in range(net.m)]
    for b in verts:
        h = A["forward"].forward(net, [A["flint"].fmpq(x) for x in b])
        for k in range(net.m):
            if h[k] not in (0, 1):
                raise L.SideARefused("control", "a G unit gave a value outside {0, 1}")
            vals[k].append(int(h[k]))
    return [tuple(v) for v in vals]


class Asker:
    """Asks WV-A one query on a derived export, writes it to the bundle, and keeps the list."""

    def __init__(self, A, bundle, cap_ns, fid, r):
        self.A, self.bundle, self.cap, self.fid, self.r = A, bundle, cap_ns, fid, r
        self.asked = []
        self.nets = {}

    def ask(self, kind, eb, b, label):
        h = L.sha_bytes(eb)
        if h not in self.nets:
            self.nets[h] = self.A["netform"].parse_export(eb)
        net = self.nets[h]
        q = L.make_query(h, "%s|%s|r=%s|b=%s" % (self.fid, kind, self.r, L.bits(b)), b, self.r, label)
        cert = L.run_query(net, q, self.cap)
        self.bundle.add(eb, q, cert)
        st = cert.get("stats") or {}
        rec = {"id": q["id"], "kind": kind, "export_sha256": h, "b": L.bits(b), "label": label,
               "verdict": cert["verdict"], "refusal": cert["refusal"], "witness": cert["witness"],
               "nodes": st.get("nodes"), "lps": st.get("lps"), "cpu_ns": st.get("cpu_ns")}
        self.asked.append(rec)
        return cert["verdict"]

    def all_balls(self, kind, eb, verts, labels):
        """'CERTIFIED' if every ball is CERTIFIED, 'REFUTED' at the first REFUTED, else 'UNDECIDED'."""
        capped = False
        for b, lab in zip(verts, labels):
            v = self.ask(kind, eb, b, lab)
            if v == "REFUTED":
                return "REFUTED"
            if v != "CERTIFIED":
                capped = True
        return "UNDECIDED" if capped else "CERTIFIED"


def classify_xor(A, asker, eb, verts, vf, r):
    rec = {"rule": "XOR-2 matches E1 iff gate 1 is a restoration of one input (PREREG-CIRC)"}
    af = affine(2, verts, vf[0])
    match = "no candidate"
    if af is not None and len(af[1]) == 1:
        i, sign = af[1][0], "-" if af[0] == 1 else "+"
        rec["candidate"] = {"i": i, "sign": sign, "protocol_i": i + 1}
        res = asker.all_balls("trunc-k=0", L.truncation_bytes(eb, 0), verts, list(vf[0]))
        match = {"CERTIFIED": "MATCH", "REFUTED": "NOT MATCH (gate 1 not constant on a ball)",
                 "UNDECIDED": "UNDECIDED"}[res]
    else:
        rec["candidate"] = None
        match = "NOT MATCH (gate 1's vertex function is not a literal)"
    rec["match"] = match
    if match == "MATCH":
        return "MATCH", rec
    one = "not asked (r >= 1/4: no one-gate circuit is robust, PREREG-5 E2)"
    if Fraction(r) < Fraction(1, 4):
        one = "no"
        und = False
        for v in (0, 1):
            res = asker.all_balls("onegate-v=%d" % v, L.onegate_bytes(eb, v), verts, [L.target(b) for b in verts])
            if res == "CERTIFIED":
                one = "yes (v = %d)" % v
                break
            if res == "UNDECIDED":
                und = True
        if one == "no" and und:
            one = "UNDECIDED"
    rec["one_gate"] = one
    if one.startswith("yes"):
        return "ONE-GATE", rec
    if match == "UNDECIDED" or one == "UNDECIDED":
        return "UNDECIDED (resources)", rec
    return "OTHER", rec


def classify_chain(A, asker, eb, n, verts, vf):
    rec = {"rule": "PAR-L and CHAIN-L match the E4 chain iff gate k is the parity of b_pi(0..k) or its negation on "
                   "every ball, for every k (PREREG-CIRC)"}
    pi, signs, prev = [], [], set()
    why = None
    for k, f in enumerate(vf):
        af = affine(n, verts, f)
        if af is None:
            why = "gate %d's vertex function is not affine" % k
            break
        c, S = af
        S = set(S)
        if len(S) != k + 1 or not prev < S:
            why = "gate %d's support %s is not the support of gate %d plus one input" % (k, sorted(S), k - 1)
            break
        pi.append(sorted(S - prev)[0])
        signs.append("-" if c else "+")
        prev = S
    if why is not None:
        rec.update({"candidate": None, "match": "NOT MATCH (%s)" % why})
        return "OTHER", rec
    rec["candidate"] = {"pi": pi, "signs": signs, "protocol_pi": [p + 1 for p in pi]}
    capped = False
    for k in range(len(vf)):
        res = asker.all_balls("trunc-k=%d" % k, L.truncation_bytes(eb, k), verts, list(vf[k]))
        if res == "REFUTED":
            rec["match"] = "NOT MATCH (gate %d not constant on a ball)" % k
            return "OTHER", rec
        if res == "UNDECIDED":
            capped = True
    if capped:
        rec["match"] = "UNDECIDED"
        return "UNDECIDED (resources)", rec
    rec["match"] = "MATCH"
    return "MATCH", rec


def cmd_run(a):
    A = L.import_a()
    va = json.load(open(os.path.join(a.verify_dir, "verify-a.json")))
    st = json.load(open(os.path.join(a.verify_dir, "standing.json")))
    arm, n = va["arm"], va["n"]
    r = L.canon(a.radius) if a.radius else va["r_cell"]
    cap = va["cap_ns_per_ball"] if a.cap_ns is None else int(a.cap_ns)
    out = L.new_dir(a.out)
    rec = {"format": FORMAT_A, "fit_id": va["fit_id"], "cell": va["cell"], "radius": r, "cap_ns_per_query": cap,
           "verdict": None, "note": "reported beside the verdict, with no verdict (PREREG-CIRC)", "started": L.utc()}
    bundle = L.Bundle(out, "match")
    standing = st["standings"].get(r, {}).get("standing")
    rec["standing_at_radius"] = standing
    if standing != "CERTIFIED" or st.get("run_refused_control"):
        rec.update({"class_a": "not decided (standing at %s is %s)" % (r, standing), "queries": []})
    else:
        eb = open(os.path.join(a.run_dir, "export.json"), "rb").read()
        if L.sha_bytes(eb) != va["export_sha256"]:
            raise L.SideARefused("data", "export.json differs from the one verify_circ queried")
        net = A["netform"].parse_export(eb)
        verts = L.vertices(n)
        vf = vertex_functions(A, net, verts)
        rec["vertex_order"] = [L.bits(b) for b in verts]
        rec["vertex_functions"] = [describe(n, verts, f) for f in vf]
        asker = Asker(A, bundle, cap, va["fit_id"], r)
        if arm == "XOR":
            if net.m != 2:
                cls, det = "not decided (XOR-2 needs two gates, the export has %d)" % net.m, {}
            else:
                cls, det = classify_xor(A, asker, eb, verts, vf, r)
        else:
            cls, det = classify_chain(A, asker, eb, n, verts, vf)
        rec["class_a"] = cls
        rec["detail"] = det
        rec["queries"] = asker.asked
        rec["derived_exports"] = sorted(set(q["export_sha256"] for q in asker.asked))
    rec["bundle"] = {"cases": "match.cases.jsonl", "certs": "match.certs.jsonl", "n": bundle.n,
                     "cases_sha256": L.sha_file(bundle.cases_path), "certs_sha256": L.sha_file(bundle.certs_path)}
    rec["finished"] = L.utc()
    h = L.write_json(os.path.join(out, "match-a.json"), rec)
    print("%s r=%s: %s (%d queries); match-a.json %s" % (rec["fit_id"], r, rec["class_a"], bundle.n, h))
    return 0


def final_class(ma, bres):
    bad = []
    for q in ma.get("queries", []):
        res = bres.get(q["id"])
        if res is None:
            bad.append("%s: no B result" % q["id"])
        elif q["verdict"] == "REFUSED":
            if res.get("result") != "NO-CLAIM":
                bad.append("%s: B %s on a REFUSED certificate" % (q["id"], res.get("result")))
        elif res.get("result") != "ACCEPT" or res.get("verdict") not in (None, q["verdict"]):
            bad.append("%s: B %s (%s)" % (q["id"], res.get("result"), res.get("reason")))
    if bad:
        return "REFUSED (control)", bad
    return ma["class_a"], []


def cmd_final(a):
    ma = json.load(open(os.path.join(a.out, "match-a.json")))
    bres = L.read_b_results(a.b_results) if a.b_results else {}
    cls, bad = final_class(ma, bres)
    rec = {"format": "circ-side-a-match-final/1", "fit_id": ma["fit_id"], "radius": ma["radius"], "class": cls,
           "class_a": ma["class_a"], "b_problems": bad, "verdict": None,
           "b_results_sha256": L.sha_file(a.b_results) if a.b_results else None, "written": L.utc()}
    h = L.write_json(os.path.join(a.out, "match.json"), rec)
    print("%s r=%s: %s; match.json %s" % (rec["fit_id"], rec["radius"], cls, h))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("run")
    p.add_argument("--run-dir", required=True)
    p.add_argument("--verify-dir", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--radius")
    p.add_argument("--cap-ns")
    p = sub.add_parser("final")
    p.add_argument("--out", required=True)
    p.add_argument("--b-results")
    a = ap.parse_args(argv)
    try:
        return cmd_run(a) if a.cmd == "run" else cmd_final(a)
    except L.SideARefused as e:
        print("REFUSED (%s): %s" % (e.kind, e.why))
        return 1


if __name__ == "__main__":
    sys.exit(main())
