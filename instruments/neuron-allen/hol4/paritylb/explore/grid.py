# Exploration only (rule I2): is there a TwoGate that classifies a fixed finite grid of points of the
# balls of radius r correctly? An UNSAT here would be a finite certificate shape for P2-; a SAT is
# only a candidate to examine. z3 binary, exact rationals.
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, itertools
from fractions import Fraction as F
R = F(sys.argv[1]); steps = [F(x) for x in sys.argv[2].split(",")]
V = list(itertools.product([0, 1], repeat=3))
def q(x):
    x = F(x)
    return f"(/ {x.numerator} {x.denominator})" if x >= 0 else f"(- (/ {-x.numerator} {x.denominator}))"
pts = []
for b in V:
    for dlt in itertools.product(steps, repeat=3):
        pts.append((tuple(b[i] + dlt[i] * R for i in range(3)), b[0] ^ b[1] ^ b[2]))
s = "(set-option :pp.decimal false)\n"
ps = ["a1","a2","a3","c","u1","u2","u3","v","d"]
for n in ps: s += f"(declare-const {n} Real)\n"
for (p, lab) in pts:
    g = f"(+ (* a1 {q(p[0])}) (* a2 {q(p[1])}) (* a3 {q(p[2])}) c)"
    h = f"(and (< 0 {g}) (<= {g} 1))"
    l = f"(+ (* u1 {q(p[0])}) (* u2 {q(p[1])}) (* u3 {q(p[2])}) (ite {h} v 0) d)"
    o = f"(and (< 0 {l}) (<= {l} 1))"
    s += f"(assert {o if lab else '(not ' + o + ')'})\n"
s += "(check-sat)\n(get-value (" + " ".join(ps) + "))\n"
open("/private/tmp/claude-501/s/750449882107/scratchpad/hol4w/grid.smt2", "w").write(s)
print(len(pts), "points")
print(subprocess.run(["z3", "-T:600", "-in", "-smt2"], input=s, capture_output=True, text=True).stdout)
