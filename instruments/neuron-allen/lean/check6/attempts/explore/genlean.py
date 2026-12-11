import json, sys
from fractions import Fraction as F
CORE=json.load(open(sys.argv[1])); T=json.load(open(sys.argv[2]))
pts=[([F(x) for x in p],tuple(b)) for p,b in CORE]
par=lambda b:sum(b)%2
def lit(x):
    x=F(x)
    if x.denominator==1: return f"({x.numerator})" if x<0 else f"{x.numerator}"
    return f"({x.numerator}/{x.denominator})" if x>=0 else f"(-{-x.numerator}/{x.denominator})"
def bvec(b): return "![" + ", ".join("true" if t else "false" for t in b) + "]"
out=[]
ind="  "
for k,(p,b) in enumerate(pts):
    f="pt_odd" if par(b) else "pt_even"
    out.append(f"{ind}have H{k} := {f} h {bvec(b)} {lit(p[0])} {lit(p[1])} {lit(p[2])} (by simp [par]) (by ball_tac)")
state={}
def emit(t,depth,state):
    pad="  "*(depth+1)
    if t[0]=='leaf':
        out.append(pad+"linarith"); return
    _,k,kids=t
    st=state.get(k); odd=par(pts[k][1])
    lab0=kids[0][0]
    if lab0=='h1':
        pat = f"⟨gA{k}, gB{k}, lA{k}, lB{k}⟩ | ⟨gs{k}, lA{k}, lB{k}⟩" if odd else f"⟨gA{k}, gB{k}, ls{k}⟩ | ⟨gs{k}, ls{k}⟩"
        out.append(pad+f"rcases H{k} with {pat}")
    elif lab0=='h0lo':
        out.append(pad+f"rcases gs{k} with gs{k} | gs{k}")
    else:
        out.append(pad+f"rcases ls{k} with ls{k} | ls{k}")
    for lab,lits,sub in kids:
        ns=dict(state); ns[k]=lab
        out.append(pad+"·")
        # put sub content indented under bullet
        start=len(out)
        emit(sub,depth+1,ns)
        # merge bullet line with first line
        first=out[start].strip(); out[start-1]=pad+"· "+first; del out[start]
emit(T,0,{})
print("\n".join(out))
