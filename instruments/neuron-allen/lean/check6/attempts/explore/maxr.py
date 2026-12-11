import numpy as np, itertools, sys
from scipy.optimize import milp, LinearConstraint, Bounds, minimize
B=list(itertools.product([0,1],repeat=3))
EDGES=[(i,j) for i in range(8) for j in range(i+1,8) if bin(i^j).count('1')==1]
SG=list(itertools.product([-1,1],repeat=3))
def part_vertices(b,r,a,c,lo,hi):
    V=[np.array(b,float)+r*np.array(s) for s in SG]; g=[a@x+c for x in V]
    out=[V[k] for k in range(8) if lo<=g[k]<=hi]
    for (i,j) in EDGES:
        for t in (lo,hi):
            if np.isfinite(t) and (g[i]-t)*(g[j]-t)<0:
                lam=(t-g[i])/(g[j]-g[i]); out.append(V[i]+lam*(V[j]-V[i]))
    return out
def feasible(a,c,r,eps=1e-7):
    parts=[]
    for b in B:
        p=sum(b)%2
        for h,lo,hi in ((1,0,1),(0,-np.inf,0),(0,1,np.inf)):
            V=part_vertices(b,r,a,c,lo,hi)
            if V: parts.append((h,p,V))
    ev=[k for k,pt in enumerate(parts) if pt[1]==0]; nz=len(ev); n=5+nz; M=1e4
    A=[];lb=[];ub=[]
    for k,(h,p,V) in enumerate(parts):
        for x in V:
            row=np.zeros(n); row[0:3]=x; row[3]=h; row[4]=1
            if p==1: A.append(row); lb.append(eps); ub.append(1)
            else:
                zi=5+ev.index(k)
                r1=row.copy(); r1[zi]=-M; A.append(r1); lb.append(-np.inf); ub.append(0)
                r2=row.copy(); r2[zi]=-M; A.append(r2); lb.append(1+eps-M); ub.append(np.inf)
    bl=np.array([-100]*5+[0]*nz,float); bu=np.array([100]*5+[1]*nz,float)
    res=milp(np.zeros(n),constraints=LinearConstraint(np.array(A),lb,ub),bounds=Bounds(bl,bu),integrality=np.array([0]*5+[1]*nz),options={"time_limit":5})
    return res.x is not None, (res.x[:5] if res.x is not None else None)
def maxr(a,c,lo=0.0,hi=0.5,it=14):
    if not feasible(a,c,lo)[0]: return -1
    for _ in range(it):
        m=(lo+hi)/2
        if feasible(a,c,m)[0]: lo=m
        else: hi=m
    return lo
if __name__=="__main__":
    print("P1 first gate", maxr(np.array([1.,1,0]),-0.5))
    rng=np.random.default_rng(int(sys.argv[1]))
    best=0
    for t in range(int(sys.argv[2])):
        a=rng.normal(size=3)*np.exp(rng.uniform(-1,2.5)); 
        c=-(a@np.array(B[rng.integers(8)],float))+rng.uniform(-1,1)*np.abs(a).sum()/2
        m=maxr(a,c,it=10)
        if m>best-0.02:
            f=lambda x: -maxr(x[:3],x[3],it=12)
            res=minimize(f,np.r_[a,c],method='Nelder-Mead',options={'maxfev':150,'xatol':1e-4,'fatol':1e-5})
            if -res.fun>best: best=-res.fun; print(t,"best r",round(best,5),"a,c",res.x.round(4),flush=True)
