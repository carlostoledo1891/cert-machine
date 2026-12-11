import itertools, subprocess, sys, re
from fractions import Fraction as F
exec(open('zcegar.py').read().split("P=[]")[0].replace("R=F(sys.argv[1]) if len(sys.argv)>1 else F(1,4)","R=F(1,4)"))
P=[]
for b in B:
    for sg in itertools.product([-1,0,1],repeat=3):
        P.append((tuple(F(b[i])+R*sg[i] for i in range(3)),b))
L=["(set-option :produce-unsat-cores true)","(set-option :smt.core.minimize true)","(set-logic QF_LRA)"]+[f"(declare-fun {v} () Real)" for v in "a0 a1 a2 c u0 u1 u2 v d".split()]
for k,(p,b) in enumerate(P):
    g=f"(+ (* a0 {s(p[0])}) (* a1 {s(p[1])}) (* a2 {s(p[2])}) c)"
    h=f"(and (> {g} 0) (<= {g} 1))"
    l=f"(+ (* u0 {s(p[0])}) (* u1 {s(p[1])}) (* u2 {s(p[2])}) d (ite {h} v 0))"
    body=f"(and (> {l} 0) (<= {l} 1))" if par(b) else f"(or (<= {l} 0) (> {l} 1))"
    L.append(f"(assert (! {body} :named p{k}))")
L+=["(check-sat)","(get-unsat-core)"]
out=z3run("\n".join(L))
print(out[:2000])
core=[int(x) for x in re.findall(r"p(\d+)",out)]
for k in core: print(k,[str(t) for t in P[k][0]],P[k][1],"odd" if par(P[k][1]) else "even")
