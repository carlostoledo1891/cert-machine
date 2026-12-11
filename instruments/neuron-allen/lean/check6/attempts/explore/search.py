import numpy as np, itertools, sys
from scipy.optimize import milp, LinearConstraint, Bounds
rng=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 0)
r=float(sys.argv[1]) if len(sys.argv)>1 else 0.25
B=list(itertools.product([0,1],repeat=3))
def box_vertices(b):
    return [np.array(b,float)+r*np.array(s) for s in itertools.product([-1,1],repeat=3)]
EDGES=[(i,j) for i in range(8) for j in range(i+1,8) if bin(i^j).count('1')==1]
def part_vertices(b,a,c,lo,hi):
    # vertices of box(b) ∩ {lo <= a.y + c <= hi}
    V=box_vertices(b); g=[a@x+c for x in V]
    out=[V[k] for k in range(8) if lo-1e-12<=g[k]<=hi+1e-12]
    for (i,j) in EDGES:
        for t in (lo,hi):
            if np.isfinite(t) and (g[i]-t)*(g[j]-t)<0:
                lam=(t-g[i])/(g[j]-g[i]); out.append(V[i]+lam*(V[j]-V[i]))
    return out
def solve(a,c):
    parts=[]  # (h, parity, vertices)
    for b in B:
        p=sum(b)%2
        for h,lo,hi in ((1,0,1),(0,-np.inf,0),(0,1,np.inf)):
            V=part_vertices(b,a,c,lo,hi)
            if len(V)>0: parts.append((h,p,V))
    # vars: u0,u1,u2,v,d,eps, z_k for even parts
    ev=[k for k,pt in enumerate(parts) if pt[1]==0]
    nz=len(ev); n=6+nz; M=1e3
    A=[];lb=[];ub=[]
    for k,(h,p,V) in enumerate(parts):
        for x in V:
            row=np.zeros(n); row[0:3]=x; row[3]=h; row[4]=1
            if p==1:
                r1=row.copy(); r1[5]=-1; A.append(r1); lb.append(0); ub.append(np.inf)   # l - eps >=0
                r2=row.copy(); r2[5]=1; A.append(r2); lb.append(-np.inf); ub.append(1)   # l+eps<=1
            else:
                zi=6+ev.index(k)
                r1=row.copy(); r1[5]=1; r1[zi]=-M; A.append(r1); lb.append(-np.inf); ub.append(0) # l+eps <= M z
                r2=row.copy(); r2[5]=-1; r2[zi]=-M; A.append(r2); lb.append(1-M); ub.append(np.inf) # l - eps >= 1 - M(1-z) => l -eps - M z >= 1-M
    cobj=np.zeros(n); cobj[5]=-1
    bl=np.array([-50]*5+[-1]+[0]*nz,float); bu=np.array([50]*5+[0.2]+[1]*nz,float)
    integ=np.array([0]*6+[1]*nz)
    res=milp(cobj,constraints=LinearConstraint(np.array(A),lb,ub),bounds=Bounds(bl,bu),integrality=integ,options={"time_limit":5})
    if res.x is None: return -1,None
    return res.x[5],res.x[:5]
best=-9
for it in range(int(sys.argv[3]) if len(sys.argv)>3 else 300):
    a=rng.normal(size=3); a/=np.abs(a).sum(); scale=np.exp(rng.uniform(-1,3)); a*=scale
    # choose c so the slab passes near some ball centres
    cs=[-(a@np.array(b,float))+off for b in B for off in (0,0.5,1)]
    c=rng.choice(cs)+rng.normal()*0.1*scale
    e,x=solve(a,c)
    if e>best:
        best=e; print(it,round(e,5),a.round(3),round(c,3),None if x is None else x.round(3),flush=True)
