"""Amendment 1 preflight: each pod's re-run of the pilot's 60 P3 queries against the Mac's (pilot/out/attempt-1/p3).
Prints, per pod and arm, the verdicts that differ, the CPU-time ratio on queries both machines decided, and each
seed's rho = T(H-BAND)/T(RELU) on the pod and on the Mac (a refused query charged C = 30 s). Writes summary.json."""
import json, os, statistics as st
HERE = os.path.dirname(os.path.abspath(__file__))
C = 30 * 10**9
out = {}
for n in sorted(d for d in os.listdir(HERE) if os.path.isdir(os.path.join(HERE, d))):
    rows = [json.loads(l) for l in open(os.path.join(HERE, n, "pf-out", "results.jsonl"))]
    env = json.load(open(os.path.join(HERE, n, "env", "env.json")))
    o = {"pod": open(os.path.join(HERE, n, "pod.txt")).read().split()[1], "cpu_model": env["cpu_model"],
         "queries": len(rows), "verdict_differs": [r["fid"] for r in rows if r["verdict"] != r["mac"]["verdict"]],
         "steal_jiffies": sum(r["steal_jiffies"] for r in rows), "arms": {}, "rho": {}}
    mac_charged = lambda r: r["mac"]["cpu_ns"] if r["mac"]["verdict"] != "REFUSED" else C
    for arm in ("H-BAND", "RELU"):
        R = [r for r in rows if r["arm"] == arm]
        both = [r for r in R if r["verdict"] != "REFUSED" and r["mac"]["verdict"] != "REFUSED"]
        ratio = sorted(r["cpu_ns"] / r["mac"]["cpu_ns"] for r in both)
        o["arms"][arm] = {"decided_pod": sum(r["verdict"] != "REFUSED" for r in R),
                          "decided_mac": sum(r["mac"]["verdict"] != "REFUSED" for r in R),
                          "cpu_ratio_pod_over_mac": {"n": len(ratio), "min": round(ratio[0], 3) if ratio else None,
                                                     "median": round(st.median(ratio), 3) if ratio else None,
                                                     "max": round(ratio[-1], 3) if ratio else None}}
    for s in sorted({r["seed"] for r in rows}):
        tp = {a: sum(r["charged_ns"] for r in rows if r["seed"] == s and r["arm"] == a) for a in ("H-BAND", "RELU")}
        tm = {a: sum(mac_charged(r) for r in rows if r["seed"] == s and r["arm"] == a) for a in ("H-BAND", "RELU")}
        o["rho"][str(s)] = {"pod": round(tp["H-BAND"] / tp["RELU"], 4), "mac": round(tm["H-BAND"] / tm["RELU"], 4)}
    out[n] = o
    print(n, json.dumps(o, sort_keys=True))
json.dump(out, open(os.path.join(HERE, "summary.json"), "w"), indent=1, sort_keys=True)
