# Exploration only (rule I2): as tree.py, with the next point chosen at each node as the one with the
# fewest modes still feasible (a mode whose addition z3 finds infeasible is cut at once). Writes the tree
# as JSON (each internal node: the point split on and its children by mode; each leaf: closed).
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, json
from fractions import Fraction as F
def q(x):
    x = F(x)
    return f"(/ {x.numerator} {x.denominator})" if x >= 0 else f"(- (/ {-x.numerator} {x.denominator}))"
P = json.load(open(sys.argv[1]))
pts = [(tuple(F(t) for t in p[:3]), int(p[3])) for p in P]
z = subprocess.Popen(["z3", "-in", "-smt2"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def send(s): z.stdin.write(s + "\n"); z.stdin.flush()
calls = 0
def check():
    global calls; calls += 1
    send("(check-sat)"); return z.stdout.readline().strip()
for n in ["a1","a2","a3","c","u1","u2","u3","v","d"]: send(f"(declare-const {n} Real)")
def modes(k):
    p, lab = pts[k]
    g = f"(+ (* a1 {q(p[0])}) (* a2 {q(p[1])}) (* a3 {q(p[2])}) c)"
    out = []
    for zone in range(3):
        zl = [f"(<= {g} 0)", f"(and (< 0 {g}) (<= {g} 1))", f"(> {g} 1)"][zone]
        arg = f"(+ (* u1 {q(p[0])}) (* u2 {q(p[1])}) (* u3 {q(p[2])}) {'v' if zone == 1 else '0'} d)"
        if lab: out.append((f"z{zone}", f"(and {zl} (< 0 {arg}) (<= {arg} 1))"))
        else:
            out.append((f"z{zone}lo", f"(and {zl} (<= {arg} 0))"))
            out.append((f"z{zone}hi", f"(and {zl} (> {arg} 1))"))
    return out
def feasible_modes(k):
    res = []
    for name, l in modes(k):
        send("(push 1)"); send(f"(assert {l})")
        if check() == "sat": res.append((name, l))
        send("(pop 1)")
    return res
leaves = 0
def dfs(done, depth):
    global leaves
    best = None
    for k in range(len(pts)):
        if k in done: continue
        fm = feasible_modes(k)
        if best is None or len(fm) < len(best[1]): best = (k, fm)
        if len(fm) == 0: break
    if best is None:
        raise SystemExit("SAT: all points placed")
    k, fm = best
    if len(fm) == 0:
        leaves += 1
        return {"leaf": k}
    kids = {}
    for name, l in fm:
        send("(push 1)"); send(f"(assert {l})")
        kids[name] = dfs(done | {k}, depth + 1)
        send("(pop 1)")
    return {"split": k, "kids": kids}
t = dfs(frozenset(), 0)
json.dump(t, open(sys.argv[2], "w"))
print("leaves", leaves, "z3 calls", calls)
