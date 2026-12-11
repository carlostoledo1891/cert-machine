# Exploration only (rule I2): a minimal unsatisfiable subset of the 64 ball corners at r = 1/4
# (z3 unsat core, then deletion-based minimisation). Proposes the point set a proof can use.
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, itertools
from fractions import Fraction as F
R = F(sys.argv[1]) if len(sys.argv) > 1 else F(1, 4)
V = list(itertools.product([0, 1], repeat=3))
def q(x):
    x = F(x)
    return f"(/ {x.numerator} {x.denominator})" if x >= 0 else f"(- (/ {-x.numerator} {x.denominator}))"
pts = []
for b in V:
    for dlt in itertools.product([-1, 1], repeat=3):
        pts.append((tuple(b[i] + dlt[i] * R for i in range(3)), b[0] ^ b[1] ^ b[2]))
def script(sel, core=False):
    s = "(set-option :produce-unsat-cores true)\n" if core else ""
    for n in ["a1","a2","a3","c","u1","u2","u3","v","d"]: s += f"(declare-const {n} Real)\n"
    for k in sel:
        p, lab = pts[k]
        g = f"(+ (* a1 {q(p[0])}) (* a2 {q(p[1])}) (* a3 {q(p[2])}) c)"
        h = f"(and (< 0 {g}) (<= {g} 1))"
        l = f"(+ (* u1 {q(p[0])}) (* u2 {q(p[1])}) (* u3 {q(p[2])}) (ite {h} v 0) d)"
        o = f"(and (< 0 {l}) (<= {l} 1))"
        s += f"(assert (! {o if lab else '(not ' + o + ')'} :named p{k}))\n"
    s += "(check-sat)\n" + ("(get-unsat-core)\n" if core else "")
    return s
def run(s):
    return subprocess.run(["z3", "-T:300", "-in", "-smt2"], input=s, capture_output=True, text=True).stdout
out = run(script(range(len(pts)), True))
assert out.startswith("unsat"), out
core = [int(t[1:]) for t in out.split("\n", 1)[1].strip().strip("()").split()]
print("core", len(core))
import random; random.seed(int(sys.argv[2])); random.shuffle(core); k = 0
while k < len(core):
    trial = core[:k] + core[k+1:]
    if run(script(trial)).startswith("unsat"): core = trial
    else: k += 1
print("minimal", len(core))
for k in core:
    p, lab = pts[k]
    print(k, [str(x) for x in p], "odd" if lab else "even")
