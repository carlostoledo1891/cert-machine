"""Verifier A's entry point: verify(export, query) -> certificate (CERT-FORMAT.md section 6), and the certificate writer.

The time charged (protocol section 3, tau) is the process CPU time of verify(), read with time.process_time_ns
(an integer, no float), certificate construction included and file writing excluded. Caps: a node cap and a CPU cap
(nanoseconds); reaching either returns REFUSED (resources), never a verdict.

CLI:
  verify.py --export E.json --query Q.json --out C.json [--node-cap N] [--cpu-cap-s S]
"""

import argparse
import json
import sys
import time

from netform import parse_export, parse_query
from qnum import qs
import lpexact
import wva
import rva

DEFAULT_CPU_CAP_NS = 30 * 10**9   # C = 30 s (protocol section 3)


class CapReached(Exception):
    pass


class Budget:
    def __init__(self, node_cap, cpu_cap_ns, start_ns):
        self.node_cap, self.cpu_cap_ns, self.start_ns = node_cap, cpu_cap_ns, start_ns
        self.stats = {"nodes": 0, "lps": 0, "pivots": 0, "max_depth": 0}

    def tick(self):
        if self.cpu_cap_ns is not None and time.process_time_ns() - self.start_ns >= self.cpu_cap_ns:
            raise CapReached("cpu cap of %d ns reached" % self.cpu_cap_ns)

    def node(self):
        if self.node_cap is not None and self.stats["nodes"] >= self.node_cap:
            raise CapReached("node cap of %d reached" % self.node_cap)
        self.tick()
        self.stats["nodes"] += 1


def verify(net, query_obj, node_cap=None, cpu_cap_ns=DEFAULT_CPU_CAP_NS):
    """Returns the certificate as a Python object with exact rationals (fmpq); see to_json()."""
    t0 = time.process_time_ns()
    Qy = parse_query(query_obj, net)
    budget = Budget(node_cap, cpu_cap_ns, t0)
    if net.cls == "WV":
        name, fn = "WV-A", wva.verify_wv
    elif net.cls == "RV":
        name, fn = "RV-A", rva.verify_rv
    else:
        raise ValueError("the network is in neither class (CERT-FORMAT.md section 5)")
    cert = {"format": "rv-cert/1", "verifier": name, "network_sha256": net.sha256, "query": query_obj,
            "verdict": None, "refusal": None, "witness": None, "root_bounds": None, "nodes": None}
    try:
        res = fn(net, Qy, budget)
        cert["verdict"] = res["verdict"]
        if res["verdict"] == "REFUTED":
            cert["witness"] = res["witness"]
        else:
            cert["root_bounds"] = res["root_bounds"]
            cert["nodes"] = res["nodes"]
    except CapReached as e:
        cert["verdict"] = "REFUSED"
        cert["refusal"] = {"kind": "resources", "reason": str(e)}
    except (wva.Refused, lpexact.EngineError) as e:
        cert["verdict"] = "REFUSED"
        cert["refusal"] = {"kind": getattr(e, "kind", "control"), "reason": str(e)}
    t1 = time.process_time_ns()
    st = dict(budget.stats)
    st["cpu_ns"] = t1 - t0
    st["node_cap"] = node_cap
    st["cpu_cap_ns"] = cpu_cap_ns
    cert["stats"] = st
    return cert


def _mult(lst):
    return [[r, qs(v)] for r, v in lst]


def to_json(cert):
    """The certificate with every rational as its canonical string (CERT-FORMAT.md section 1)."""
    out = {k: cert[k] for k in ("format", "verifier", "network_sha256", "query", "verdict", "refusal")}
    out["witness"] = None if cert["witness"] is None else [qs(v) for v in cert["witness"]]
    out["root_bounds"] = None if cert["root_bounds"] is None else [[qs(a), qs(b)] for a, b in cert["root_bounds"]]
    if cert["nodes"] is None:
        out["nodes"] = None
    else:
        nodes = []
        for nd in cert["nodes"]:
            o = {"id": nd["id"], "parent": nd["parent"], "case": nd["case"], "kind": nd["kind"]}
            if nd["kind"] == "branch":
                o["unit"] = nd["unit"]
                o["children"] = list(nd["children"])
            if "motzkin" in nd:
                o["motzkin"] = {"mult": _mult(nd["motzkin"])}
            if "farkas" in nd:
                o["farkas"] = {"mult": _mult(nd["farkas"])}
            if "duals" in nd:
                o["duals"] = [{"objective": d["objective"], "mult": _mult(d["mult"])} for d in nd["duals"]]
            nodes.append(o)
        out["nodes"] = nodes
    out["stats"] = cert["stats"]
    return out


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--export", required=True)
    ap.add_argument("--query", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--node-cap", type=int, default=None)
    ap.add_argument("--cpu-cap-s", type=int, default=30)
    a = ap.parse_args(argv)
    with open(a.export, "rb") as f:
        net = parse_export(f.read())
    with open(a.query) as f:
        q = json.load(f)
    cert = verify(net, q, node_cap=a.node_cap, cpu_cap_ns=a.cpu_cap_s * 10**9)
    with open(a.out, "w") as f:
        f.write(json.dumps(to_json(cert), sort_keys=True) + "\n")
    print(cert["verdict"], cert["stats"]["nodes"], "nodes", cert["stats"]["cpu_ns"], "ns")
    return 0


if __name__ == "__main__":
    sys.exit(main())
