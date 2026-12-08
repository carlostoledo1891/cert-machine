#!/usr/bin/env python3
# toy-a.py — toy decider A of the lane recorder's fixtures (cert-machine 2.0, pilot 1). Standard library only.
#
# Decides whether a set S of residues mod v is a (v, k, lambda) difference set: |S| = k and every non-zero residue
# is a difference a - b of two elements of S exactly lambda times. Exact integers. It is a fixture: its claims are
# textbook cases, and it exists so the recorder can be tested on a true claim, a false one and a disagreement.
#
#   python3 -I instruments/recorder/fixtures/toy-a.py --v 13 --k 4 --lam 1 --set 0,1,3,9 [--no-control]
import json, sys, time

def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

def judge(S, v, k, lam):
    count = [0] * v
    for a in S:
        for b in S:
            if a != b:
                count[(a - b) % v] += 1
    bad = None
    for d in range(1, v):
        if count[d] != lam:
            bad = {"d": d, "count": count[d]}
            break
    return {"size": len(set(S)), "isDifferenceSet": len(set(S)) == k and bad is None, "firstBadDifference": bad,
            "differencesCounted": sum(count)}

t0 = time.time()
v, k, lam = int(arg("--v")), int(arg("--k")), int(arg("--lam"))
S = [int(x) % v for x in arg("--set").split(",")]
out = {"decider": "A", "claim": {"v": v, "k": k, "lambda": lam, "set": S}, "result": judge(S, v, k, lam)}
if "--no-control" not in sys.argv:
    # red control: the last element swapped for the least residue outside S must not pass
    outside = min(x for x in range(v) if x not in S)
    M = S[:-1] + [outside]
    r = judge(M, v, k, lam)
    out["controls"] = {"mutated": {"fired": r["isDifferenceSet"] is False, "detail": {"set": M, "firstBadDifference": r["firstBadDifference"]}}}
out["seconds"] = round(time.time() - t0, 4)
print(json.dumps(out))
