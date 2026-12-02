# Paired token comparisons with bootstrap intervals (problems resampled), each candidate vs base and candidate vs candidate.
import sys, os, json, random, statistics as st, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
random.seed(20261202)
arms = {}
base = None
for n, d in load_all():
    pr = {p["id"]: p for p in d["problems"]}
    if base is None:
        base = {i: p["base"] for i, p in pr.items()}
    arms[n] = {i: p["candidate"] for i, p in pr.items()}
arms["base"] = base
ids = sorted(base)
json.dump({a: {i: {k: v for k, v in arms[a][i].items() if k != "text"} for i in ids} for a in arms},
          open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "slim.json"), "w"))
def boot(f, B=2000):
    vals = []
    n = len(ids)
    for _ in range(B):
        s = [ids[random.randrange(n)] for _ in range(n)]
        vals.append(f(s))
    vals.sort()
    return vals[int(.025*B)], vals[int(.975*B)]
def ratio_total(x, y):
    return lambda s: sum(arms[x][i]["tokens"] for i in s) / sum(arms[y][i]["tokens"] for i in s)
def ratio_bf(x, y):
    def f(s):
        k = [i for i in s if arms[x][i]["finished"] and arms[y][i]["finished"]]
        return sum(arms[x][i]["tokens"] for i in k) / sum(arms[y][i]["tokens"] for i in k)
    return f
def gm(x, y):
    return lambda s: math.exp(st.mean(math.log(arms[x][i]["tokens"] / arms[y][i]["tokens"]) for i in s))
def acc(x, y):
    return lambda s: sum((arms[x][i]["verdict_py"] == "CORRECT") - (arms[y][i]["verdict_py"] == "CORRECT") for i in s) * 245 / len(s)
pairs = [(n, "base") for n, _ in NAMES] + [("c1 dt3/4", "R0 dt1/2"), ("a2 dt1/4", "R0 dt1/2"), ("c3 dt1/2+fn21/20", "R0 dt1/2"),
         ("a1 dt1/2+fn19/20", "R0 dt1/2"), ("c3 dt1/2+fn21/20", "a1 dt1/2+fn19/20"), ("c2 alog1/2", "R0 dt1/2"), ("c1 dt3/4", "c2 alog1/2")]
print("%-36s %-22s %-22s %-22s %s" % ("x vs y", "total-token ratio", "both-finished ratio", "geo-mean per-problem", "correct diff (of 245)"))
for x, y in pairs:
    row = []
    for f in (ratio_total(x, y), ratio_bf(x, y), gm(x, y)):
        lo, hi = boot(f)
        row.append("%.3f [%.3f,%.3f]" % (f(ids), lo, hi))
    lo, hi = boot(acc(x, y))
    row.append("%+d [%+.0f,%+.0f]" % (acc(x, y)(ids), lo, hi))
    print("%-36s %-22s %-22s %-22s %s" % (x + " vs " + y.split()[0], *row))
print()
def q(xs, p):
    xs = sorted(xs); return xs[min(len(xs)-1, int(p*len(xs)))]
print("%-20s %5s %5s %5s %5s %5s | >8k >16k >24k cut | fin-correct fin-wrong fin-refused | acc among finished" % ("arm", "q25", "q50", "q75", "q90", "mean"))
for a in ["base"] + [n for n, _ in NAMES]:
    t = [arms[a][i]["tokens"] for i in ids]
    fin = [i for i in ids if arms[a][i]["finished"]]
    fc = sum(arms[a][i]["verdict_py"] == "CORRECT" for i in fin)
    fw = sum(arms[a][i]["verdict_py"] == "WRONG" for i in fin)
    fr = sum(arms[a][i]["verdict_py"] == "REFUSED" for i in fin)
    print("%-20s %5d %5d %5d %5d %5d | %3d %3d %3d %3d | %3d %3d %3d | %.3f" % (a, q(t,.25), q(t,.5), q(t,.75), q(t,.9), st.mean(t),
          sum(x > 8192 for x in t), sum(x > 16384 for x in t), sum(x > 24576 for x in t), sum(not arms[a][i]["finished"] for i in ids), fc, fw, fr, fc/len(fin)))
