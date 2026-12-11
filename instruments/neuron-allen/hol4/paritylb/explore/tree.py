# Exploration only (rule I2): a case tree for the 22 corners z3 left in its minimal core. Each node fixes,
# for one point, the first gate's zone (g <= 0, 0 < g <= 1, g > 1) and, for an even point, the side of the
# output window; a node is cut when z3 finds the conjunction so far infeasible (exact). Prints the size of
# the tree for a given point order: the shape a kernel proof would replay.
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, itertools, json
from fractions import Fraction as F
R = F(1, 4)
def q(x):
    x = F(x)
    return f"(/ {x.numerator} {x.denominator})" if x >= 0 else f"(- (/ {-x.numerator} {x.denominator}))"
P = json.loads(sys.argv[1])  # list of [y1,y2,y3,label] as strings
pts = [(tuple(F(t) for t in p[:3]), int(p[3])) for p in P]
z = subprocess.Popen(["z3", "-in", "-smt2"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def send(s):
    z.stdin.write(s + "\n"); z.stdin.flush()
def check():
    send("(check-sat)"); return z.stdout.readline().strip()
for n in ["a1","a2","a3","c","u1","u2","u3","v","d"]: send(f"(declare-const {n} Real)")
def lits(p, lab):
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
nodes = 0; leaves = 0
def dfs(k, path):
    global nodes, leaves
    nodes += 1
    if check() == "unsat":
        leaves += 1; return True
    if k == len(pts):
        print("SAT branch", path); return False
    p, lab = pts[k]
    for name, l in lits(p, lab):
        send("(push 1)"); send(f"(assert {l})")
        ok = dfs(k + 1, path + [name])
        send("(pop 1)")
        if not ok: return False
    return True
print("closed" if dfs(0, []) else "OPEN", "nodes", nodes, "leaves", leaves)
