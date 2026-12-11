# Exploration only (rule I2: proposes, never decides): a counterexample-guided loop with the z3 binary,
# to learn whether a TwoGate can compute 3-bit parity at radius r and, if not, which finite set of points
# in the balls already rules every TwoGate out (the shape a kernel proof can follow).
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, itertools
from fractions import Fraction as F
R = F(sys.argv[1]) if len(sys.argv) > 1 else F(1, 4)
V = list(itertools.product([0, 1], repeat=3))
par = lambda b: (b[0] ^ b[1] ^ b[2])
def q(x):
    x = F(x)
    return f"(/ {x.numerator} {x.denominator})" if x >= 0 else f"(- (/ {-x.numerator} {x.denominator}))"
def z3(script):
    out = subprocess.run(["z3", "-T:60", "-in", "-smt2"], input=script, capture_output=True, text=True).stdout
    return out
def parse_model(out, names):
    # crude: use (get-value) output
    vals = {}
    import re
    for n in names:
        m = re.search(r"\(\s*" + n + r"\s+(.*?)\)\n", out)
    return out
def solve_params(points):
    s = "(set-option :pp.decimal false)\n"
    ps = ["a1","a2","a3","c","u1","u2","u3","v","d"]
    for n in ps: s += f"(declare-const {n} Real)\n"
    for (p, lab) in points:
        g = f"(+ (* a1 {q(p[0])}) (* a2 {q(p[1])}) (* a3 {q(p[2])}) c)"
        h = f"(and (< 0 {g}) (<= {g} 1))"
        l = f"(+ (* u1 {q(p[0])}) (* u2 {q(p[1])}) (* u3 {q(p[2])}) (ite {h} v 0) d)"
        o = f"(and (< 0 {l}) (<= {l} 1))"
        s += f"(assert {o if lab else '(not ' + o + ')'})\n"
    s += "(check-sat)\n(get-value (" + " ".join(ps) + "))\n"
    out = z3(s)
    if out.startswith("unsat"): return None
    return out
def val(out, n):
    import re
    m = re.search(r"\(" + n + r" ([^()]+|\((?:[^()]|\([^()]*\))*\))\)", out)
    t = m.group(1).strip()
    return sexp(t)
def sexp(t):
    t = t.strip()
    if t.startswith("("):
        inner = t[1:-1].strip()
        if inner.startswith("- "): return -sexp(inner[2:])
        if inner.startswith("/ "):
            a, b = split2(inner[2:]); return sexp(a) / sexp(b)
        raise ValueError(t)
    return F(t)
def split2(s):
    s = s.strip(); depth = 0
    for i, ch in enumerate(s):
        if ch == "(": depth += 1
        elif ch == ")": depth -= 1
        elif ch == " " and depth == 0: return s[:i], s[i+1:]
    raise ValueError(s)
def find_bad(P):
    a1,a2,a3,c,u1,u2,u3,v,d = P
    for b in V:
        s = "(set-option :pp.decimal false)\n(declare-const y1 Real)(declare-const y2 Real)(declare-const y3 Real)\n"
        for yi, bi in zip(["y1","y2","y3"], b):
            s += f"(assert (<= (- {q(bi)} {q(R)}) {yi}))(assert (<= {yi} (+ {q(bi)} {q(R)})))\n"
        g = f"(+ (* {q(a1)} y1) (* {q(a2)} y2) (* {q(a3)} y3) {q(c)})"
        h = f"(and (< 0 {g}) (<= {g} 1))"
        l = f"(+ (* {q(u1)} y1) (* {q(u2)} y2) (* {q(u3)} y3) (ite {h} {q(v)} 0) {q(d)})"
        o = f"(and (< 0 {l}) (<= {l} 1))"
        s += f"(assert {'(not ' + o + ')' if par(b) else o})\n(check-sat)\n(get-value (y1 y2 y3))\n"
        out = z3(s)
        if out.startswith("sat"):
            return (val(out,"y1"), val(out,"y2"), val(out,"y3")), par(b)
    return None
points = [(tuple(F(x) for x in b), par(b)) for b in V]
for it in range(400):
    out = solve_params(points)
    if out is None:
        print("UNSAT with", len(points), "points:")
        for p, l in points: print("  ", [str(x) for x in p], l)
        break
    P = [val(out, n) for n in ["a1","a2","a3","c","u1","u2","u3","v","d"]]
    bad = find_bad(P)
    if bad is None:
        print("WITNESS (no ball point misclassified):", [str(x) for x in P]); break
    points.append(bad)
    print(it, "params", [str(x) for x in P], "bad", [str(x) for x in bad[0]], bad[1], flush=True)
