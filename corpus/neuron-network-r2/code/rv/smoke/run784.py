"""Run verifier A on the timing-smoke networks (make784.py): every export x every synthetic input, eps = 1/255,
clipped ball, the 30 s CPU cap (no node cap), one query at a time in this one process. The label is the network's
own exact class at x (an untrained network has no other); a tie at x is recorded, and then A refutes at the centre.
Engineering only: no verdict here bears on any claim.

Usage: run784.py NETS_DIR OUT_DIR [ARM-wW ...]
Writes OUT_DIR/results.jsonl (one line per query) and OUT_DIR/certs/<arm>-w<w>-<x>.json.gz.
"""

import gzip
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

from netform import parse_export    # noqa: E402
from forward import forward         # noqa: E402
from verify import verify, to_json  # noqa: E402
from qnum import Q                  # noqa: E402

ORDER = ["H-BAND-w16", "RELU-w16", "H-STEP-w16", "HAT-w16", "H-BAND-w64", "RELU-w64", "H-STEP-w64", "HAT-w64"]


def main():
    nets_dir, out = sys.argv[1], sys.argv[2]
    only = sys.argv[3:] or ORDER
    os.makedirs(os.path.join(out, "certs"), exist_ok=True)
    with open(os.path.join(nets_dir, "inputs.json")) as f:
        inputs = json.load(f)["inputs"]
    res = open(os.path.join(out, "results.jsonl"), "a")
    for name in only:
        t0 = time.process_time_ns()
        with open(os.path.join(nets_dir, "net-%s.json" % name), "rb") as f:
            net = parse_export(f.read())
        load_ns = time.process_time_ns() - t0
        for inp in inputs:
            x = [Q(s) for s in inp["x"]]
            h = forward(net, x)
            zs = [h[k] for k in net.out_units]
            best = max(zs)
            tie = zs.count(best) > 1
            label = zs.index(best)
            q = {"format": "rv-query/1", "id": "smoke/%s/%s" % (name, inp["id"]), "network_sha256": net.sha256,
                 "x": inp["x"], "eps": "1/255", "clip": True, "label": label}
            cert = to_json(verify(net, q))
            body = json.dumps(cert, sort_keys=True).encode()
            with gzip.open(os.path.join(out, "certs", "%s-%s.json.gz" % (name, inp["id"])), "wb") as f:
                f.write(body)
            st = cert["stats"]
            row = {"net": name, "input": inp["id"], "kind": inp["kind"], "label": label, "tie_at_x": tie,
                   "verdict": cert["verdict"], "refusal": cert["refusal"], "cpu_ns": st["cpu_ns"],
                   "nodes": st["nodes"], "lps": st["lps"], "pivots": st["pivots"], "max_depth": st["max_depth"],
                   "cert_bytes": len(body), "export_load_cpu_ns": load_ns, "network_sha256": net.sha256}
            res.write(json.dumps(row, sort_keys=True) + "\n")
            res.flush()
            print("%-11s %s %-9s cpu %6d ms nodes %4d lps %4d pivots %6d bytes %8d %s" % (
                name, inp["id"], cert["verdict"], st["cpu_ns"] // 10**6, st["nodes"], st["lps"], st["pivots"],
                len(body), (cert["refusal"] or {}).get("reason", "")), flush=True)
    res.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
