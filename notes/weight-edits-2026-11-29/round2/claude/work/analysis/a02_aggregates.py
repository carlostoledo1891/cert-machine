import sys, os, json, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
out = {}
base_ref = None
for n, d in load_all():
    a = d["aggregates"]
    print("==", n, json.dumps(d["candidate"]["terms"]))
    print("  agg:", {k: v for k, v in a.items() if k not in ("base", "candidate", "reading")})
    print("  base:", a["base"]); print("  cand:", a["candidate"])
    pr = d["problems"]
    # is the base arm identical across packets?
    b = [(p["id"], p["base"]["tokens"], p["base"]["verdict_py"]) for p in pr]
    if base_ref is None: base_ref = b
    print("  base identical to first packet:", b == base_ref)
    for arm in ("base", "candidate"):
        t = [p[arm]["tokens"] for p in pr]
        fin = [p[arm]["tokens"] for p in pr if p[arm]["finished"]]
        cor = sum(p[arm]["verdict_py"] == "CORRECT" for p in pr)
        corjs = sum(p[arm]["verdict_js"] == "CORRECT" for p in pr)
        verd = {}
        for p in pr: verd[p[arm]["verdict_py"]] = verd.get(p[arm]["verdict_py"], 0) + 1
        fr = {}
        for p in pr: fr[p[arm]["finish"]] = fr.get(p[arm]["finish"], 0) + 1
        print("  %-9s correct_py %d js %d | mean tok %.0f median %.0f | finished-only mean %.0f | verdicts %s | finish %s | looping %d" % (
            arm, cor, corjs, st.mean(t), st.median(t), st.mean(fin), verd, fr, sum(p[arm]["looping"] for p in pr)))
    # paired on both finished
    bf = [p for p in pr if p["base"]["finished"] and p["candidate"]["finished"]]
    print("  both finished %d: base tok %.0f cand tok %.0f ratio %.3f; correct base %d cand %d" % (
        len(bf), st.mean(p["base"]["tokens"] for p in bf), st.mean(p["candidate"]["tokens"] for p in bf),
        sum(p["candidate"]["tokens"] for p in bf) / sum(p["base"]["tokens"] for p in bf),
        sum(p["base"]["verdict_py"] == "CORRECT" for p in bf), sum(p["candidate"]["verdict_py"] == "CORRECT" for p in bf)))
    up = [p["id"] for p in pr if p["base"]["verdict_py"] != "CORRECT" and p["candidate"]["verdict_py"] == "CORRECT"]
    dn = [p["id"] for p in pr if p["base"]["verdict_py"] == "CORRECT" and p["candidate"]["verdict_py"] != "CORRECT"]
    print("  up", len(up), up); print("  down", len(dn), dn)
