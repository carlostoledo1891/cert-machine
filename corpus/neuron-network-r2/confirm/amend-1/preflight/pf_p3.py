"""PREREG-R2 Amendment 1, preflight (outcome-blind: no confirmation fit exists, no test image is read).

Re-runs the pilot's P3 smoke queries (pilot/out/attempt-1/p3: 60 queries, the six pilot networks, VALIDATION images,
all seen before PREREG-R2's seal) with the frozen verifier A, one query at a time in this one process, in P3's own
order, with P3's own query files and exports. It measures how a pod's CPU compares with the Mac's on the same work:
per query the verdict, the CPU time charged, and the LP pivots done (at the 30 s cap the pivots done measure speed).
Also the steal time of the host (/proc/stat) across each query.

  pf_p3.py <r2_dir> <out_dir> [<first_n>]        (the flint venv; Linux)
"""
import hashlib
import json
import os
import sys
import time

sys.dont_write_bytecode = True
R2 = os.path.abspath(sys.argv[1])
OUT = os.path.abspath(sys.argv[2])
N = int(sys.argv[3]) if len(sys.argv) > 3 else None
RV = os.path.join(R2, "code", "rv")
P3 = os.path.join(R2, "pilot", "out", "attempt-1", "p3")
FZ = json.load(open(os.path.join(RV, "FROZEN.json")))
for fn, h in FZ["verifier_A"]["decision_code"].items():
    if hashlib.sha256(open(os.path.join(RV, fn), "rb").read()).hexdigest() != h:
        sys.exit("REFUSED (control): code/rv/%s does not match FROZEN.json" % fn)
sys.path.insert(0, RV)
from netform import parse_export  # noqa: E402
from verify import verify, to_json  # noqa: E402
import cost  # noqa: E402


def steal():
    if not os.path.exists("/proc/stat"):
        return 0
    with open("/proc/stat") as f:
        v = f.readline().split()
    return int(v[8])   # cpu line: user nice system idle iowait irq softirq steal (jiffies)


def utc():
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())


os.makedirs(OUT, exist_ok=True)
rows = [json.loads(l) for l in open(os.path.join(P3, "results.jsonl"))]
if N:
    rows = rows[:N]
nets = {}
res = open(os.path.join(OUT, "results.jsonl"), "w")
meta = {"start": utc(), "n": len(rows), "loadavg_start": os.getloadavg()}
for r in rows:
    if r["net"] not in nets:
        body = open(os.path.join(P3, "exports", r["net"] + ".export.json"), "rb").read()
        nets[r["net"]] = parse_export(body)
    net = nets[r["net"]]
    fid = "s%d-%s-v%d" % (r["seed"], r["arm"], r["training_row"])
    qtext = open(os.path.join(P3, "queries", fid + ".query.json")).read()
    q = json.loads(qtext)
    assert hashlib.sha256(qtext.encode()).hexdigest() == r.get("query_sha256", hashlib.sha256(qtext.encode()).hexdigest())
    s0, w0, l0 = steal(), time.perf_counter_ns(), os.getloadavg()
    cert = to_json(verify(net, q))
    wall = time.perf_counter_ns() - w0
    body = (json.dumps(cert, sort_keys=True) + "\n").encode()
    st = cert["stats"]
    out = {"fid": fid, "arm": r["arm"], "seed": r["seed"], "verdict": cert["verdict"], "cpu_ns": st["cpu_ns"],
           "charged_ns": cost.charged_ns(cert), "pivots": st["pivots"], "nodes": st["nodes"], "lps": st["lps"],
           "wall_ns": wall, "steal_jiffies": steal() - s0, "loadavg_before": [round(x, 2) for x in l0],
           "cert_sha256": hashlib.sha256(body).hexdigest(),
           "mac": {"verdict": r["verdict"], "cpu_ns": r["cpu_ns"], "pivots": r["pivots"], "nodes": r["nodes"],
                   "cert_sha256": r["cert_sha256"]}}
    res.write(json.dumps(out, sort_keys=True) + "\n")
    res.flush()
    print("%-28s %-9s cpu %6d ms pivots %7d | mac %-9s %6d ms pivots %7d" % (
        fid, cert["verdict"], st["cpu_ns"] // 10**6, st["pivots"], r["verdict"], r["cpu_ns"] // 10**6, r["pivots"]),
        flush=True)
res.close()
meta["end"] = utc()
json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)
