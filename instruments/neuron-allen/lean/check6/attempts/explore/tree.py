import subprocess, sys, json, itertools
from fractions import Fraction as F
CORE=json.load(open(sys.argv[1]))   # list of [[p0,p1,p2],[b0,b1,b2]]
pts=[([F(x) for x in p],tuple(b)) for p,b in CORE]
par=lambda b:sum(b)%2
def s(x):
    x=F(x); n=f"(/ {abs(x.numerator)} {x.denominator})" if x.denominator!=1 else f"{abs(x.numerator)}"
    return f"(- {n})" if x<0 else n
def gexp(k):
    p=pts[k][0]; return f"(+ (* a0 {s(p[0])}) (* a1 {s(p[1])}) (* a2 {s(p[2])}) c)"
def lexp(k,h):
    p=pts[k][0]; return f"(+ (* u0 {s(p[0])}) (* u1 {s(p[1])}) (* u2 {s(p[2])}) d{' v' if h else ''})"
# atoms: ('g>0',k) ('g<=1',k) ('g<=0',k) ('g>1',k) ('l>0',k,h) ('l<=1',k,h) ('l<=0',k,h) ('l>1',k,h)
def atom(a):
    t=a[0];k=a[1]
    if t=='g>0': return f"(> {gexp(k)} 0)"
    if t=='g<=1': return f"(<= {gexp(k)} 1)"
    if t=='g<=0': return f"(<= {gexp(k)} 0)"
    if t=='g>1': return f"(> {gexp(k)} 1)"
    h=a[2]
    return {'l>0':f"(> {lexp(k,h)} 0)",'l<=1':f"(<= {lexp(k,h)} 1)",'l<=0':f"(<= {lexp(k,h)} 0)",'l>1':f"(> {lexp(k,h)} 1)"}[t]
HDR="(set-logic QF_LRA)\n"+"".join(f"(declare-fun {v} () Real)\n" for v in "a0 a1 a2 c u0 u1 u2 v d".split())
def checks(base, cands):
    # returns list of bools: is base+cand unsat
    L=[HDR]+[f"(assert {atom(a)})" for a in base]
    for cand in cands:
        L.append("(push)"); L+= [f"(assert {atom(a)})" for a in cand]; L.append("(check-sat)"); L.append("(pop)")
    out=subprocess.run(["z3","-in"],input="\n".join(L),capture_output=True,text=True).stdout.split()
    return [o=="unsat" for o in out]
# point state: None (unsplit) ; split options produce branch literal sets
def branches(k,state):
    odd=par(pts[k][1]); st=state.get(k)
    if st is None:
        # h=1 branch, h=0 branch
        b1=[('g>0',k),('g<=1',k)]; b0=[]
        if odd: b1+= [('l>0',k,1),('l<=1',k,1)]; b0+=[('l>0',k,0),('l<=1',k,0)]
        return [('h1',b1),('h0',b0)]
    if st=='h0':
        return [('h0lo',[('g<=0',k)]),('h0hi',[('g>1',k)])]
    if st in ('h1','h0lo','h0hi') and not odd:
        h=1 if st=='h1' else 0
        return [(st+'/lo',[('l<=0',k,h)]),(st+'/hi',[('l>1',k,h)])]
    return None
def nexts(st,odd):
    pass
nodes=[0]
def build(base,state,depth=0):
    nodes[0]+=1
    if nodes[0]%50==0: print("nodes",nodes[0],file=sys.stderr,flush=True)
    cands=[]
    for k in range(len(pts)):
        br=branches(k,state)
        if br: cands.append((k,br))
    allb=[b for (k,br) in cands for (_,b) in br]
    res=checks(base,[[]]+allb)
    if res[0]: return ('leaf',)
    i=1; best=None
    for (k,br) in cands:
        r=res[i:i+len(br)]; i+=len(br)
        score=sum(r)
        # prefer state h-splits second
        key=(score, -len(br), 1 if state.get(k) is not None else 0)
        if best is None or key>best[0]: best=(key,k,br,r)
    _,k,br,r=best
    kids=[]
    for (lab,b),closed in zip(br,r):
        ns=dict(state); ns[k]=lab
        if closed: kids.append((lab,b,('leaf',)))
        else: kids.append((lab,b,build(base+b,ns,depth+1)))
    return ('split',k,kids)
T=build([],{})
def count(t): return 1 if t[0]=='leaf' else sum(count(c[2]) for c in t[2])
print("leaves",count(T),"nodes",nodes[0])
json.dump(T,open(sys.argv[2],'w'))
