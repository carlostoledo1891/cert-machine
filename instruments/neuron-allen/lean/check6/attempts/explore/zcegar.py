import itertools, subprocess, sys, re
from fractions import Fraction as F
R=F(sys.argv[1]) if len(sys.argv)>1 else F(1,4)
B=list(itertools.product([0,1],repeat=3)); par=lambda b:sum(b)%2
def s(x):
    x=F(x)
    n=f"(/ {abs(x.numerator)} {x.denominator})" if x.denominator!=1 else f"{abs(x.numerator)}"
    return f"(- {n})" if x<0 else n
def z3run(txt):
    out=subprocess.run(["z3","-in","-T:600"],input=txt,capture_output=True,text=True).stdout
    return out
def parse_model(out,names):
    vals={}
    for nm in names:
        m=re.search(r"\(define-fun "+re.escape(nm)+r" \(\) Real\s+([^\n]*?)\)\n",out)
        # fallback robust parse
    # use get-value output instead
    return vals
def getvals(out):
    # parse ((x val) ...) from get-value
    vals={}
    for nm,val in re.findall(r"\((\w+) ((?:\([^()]*(?:\([^()]*\)[^()]*)*\))|[-\d./]+)\)",out):
        vals[nm]=evalv(val)
    return vals
def evalv(t):
    t=t.strip()
    if t.startswith("(- "): return -evalv(t[3:-1])
    if t.startswith("(/ "):
        a,b=t[3:-1].split(); return F(evalv(a))/F(evalv(b))
    if t.startswith("("): return evalv(t[1:-1])
    return F(t)
def master(P):
    L=["(set-logic QF_LRA)"]+[f"(declare-fun {v} () Real)" for v in "a0 a1 a2 c u0 u1 u2 v d".split()]
    for (p,b) in P:
        g=f"(+ (* a0 {s(p[0])}) (* a1 {s(p[1])}) (* a2 {s(p[2])}) c)"
        h=f"(and (> {g} 0) (<= {g} 1))"
        l=f"(+ (* u0 {s(p[0])}) (* u1 {s(p[1])}) (* u2 {s(p[2])}) d (ite {h} v 0))"
        L.append(f"(assert (and (> {l} 0) (<= {l} 1)))" if par(b) else f"(assert (or (<= {l} 0) (> {l} 1)))")
    L+=["(check-sat)","(get-value (a0 a1 a2 c u0 u1 u2 v d))"]
    out=z3run("\n".join(L))
    if out.startswith("unsat"): return None
    if not out.startswith("sat"): raise Exception(out[:300])
    return getvals(out)
def separate(x):
    a=[x['a0'],x['a1'],x['a2']];c=x['c'];u=[x['u0'],x['u1'],x['u2']];v=x['v'];d=x['d']
    found=[]
    for b in B:
        L=["(set-logic QF_LRA)","(declare-fun y0 () Real)","(declare-fun y1 () Real)","(declare-fun y2 () Real)"]
        ys=["y0","y1","y2"]
        for i in range(3):
            L.append(f"(assert (<= {s(b[i]-R)} {ys[i]} {s(b[i]+R)}))")
        g=f"(+ (* {s(a[0])} y0) (* {s(a[1])} y1) (* {s(a[2])} y2) {s(c)})"
        h=f"(and (> {g} 0) (<= {g} 1))"
        l=f"(+ (* {s(u[0])} y0) (* {s(u[1])} y1) (* {s(u[2])} y2) {s(d)} (ite {h} {s(v)} 0))"
        L.append(f"(assert (or (<= {l} 0) (> {l} 1)))" if par(b) else f"(assert (and (> {l} 0) (<= {l} 1)))")
        L+=["(check-sat)","(get-value (y0 y1 y2))"]
        out=z3run("\n".join(L))
        if out.startswith("sat"):
            vals=getvals(out); found.append(((vals['y0'],vals['y1'],vals['y2']),b))
    return found
P=[]
h=R
for b in B:
    for sg in itertools.product([-1,0,1],repeat=3):
        P.append((tuple(F(b[i])+h*sg[i] for i in range(3)),b))
it=0
while True:
    x=master(P)
    if x is None: print("UNSAT with",len(P),"points"); break
    f=separate(x)
    print(it,len(P),{k:str(v) for k,v in x.items()},"viol",len(f),flush=True)
    if not f: print("WITNESS",x); break
    P+=f; it+=1
import pickle; pickle.dump(P,open(f"P_{R.numerator}_{R.denominator}.pkl","wb"))
