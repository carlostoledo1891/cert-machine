import numpy as np, itertools, sys
from scipy.optimize import milp, linprog, LinearConstraint, Bounds
r=float(sys.argv[1]); EPS=float(sys.argv[2]) if len(sys.argv)>2 else 1e-4
B=list(itertools.product([0,1],repeat=3))
par=lambda b: sum(b)%2
M0=20.0; BIG=500.0
def master(P):
    # vars: a0..2,c,u0..2,v,d (9) ; per point: s1,s2,s3,w,t  (5)
    k=len(P); n=9+5*k
    rows=[];lo=[];hi=[]
    def add(row,l,h): rows.append(row);lo.append(l);hi.append(h)
    integ=np.zeros(n); bl=np.full(n,-M0); bu=np.full(n,M0)
    for i,(p,b) in enumerate(P):
        o=9+5*i; s1,s2,s3,w,t=o,o+1,o+2,o+3,o+4
        for j in (s1,s2,s3,t): integ[j]=1; bl[j]=0; bu[j]=1
        bl[w]=-M0; bu[w]=M0
        R=np.zeros(n); R[s1]=R[s2]=R[s3]=1; add(R,1,1)
        g=np.zeros(n); g[0:3]=p; g[3]=1
        # s1 -> g <= 0 : g - BIG(1-s1) <= 0  => g + BIG s1 <= BIG
        R=g.copy(); R[s1]=BIG; add(R,-np.inf,BIG)
        # s2 -> g >= EPS and g <= 1
        R=g.copy(); R[s2]=-BIG; add(R,EPS-BIG,np.inf)
        R=g.copy(); R[s2]=BIG; add(R,-np.inf,1+BIG)
        # s3 -> g >= 1+EPS
        R=g.copy(); R[s3]=-BIG; add(R,1+EPS-BIG,np.inf)
        # w = v*s2 : |w| <= M0 s2 ; |w - v| <= M0(1-s2)
        R=np.zeros(n); R[w]=1; R[s2]=-M0; add(R,-np.inf,0)
        R=np.zeros(n); R[w]=1; R[s2]=M0; add(R,0,np.inf)
        R=np.zeros(n); R[w]=1; R[7]=-1; R[s2]=M0; add(R,-np.inf,M0)
        R=np.zeros(n); R[w]=1; R[7]=-1; R[s2]=-M0; add(R,-M0,np.inf)
        l=np.zeros(n); l[4:7]=p; l[w]=1; l[8]=1
        if par(b)==1:
            add(l,EPS,1)
        else:
            R=l.copy(); R[t]=-BIG; add(R,-np.inf,0)          # t=0 -> l<=0
            R=l.copy(); R[t]=-BIG; add(R,1+EPS-BIG,np.inf)    # t=1 -> l>=1+eps
            # fix: when t=0 the second must be vacuous
    # correct the even disjunction: l <= BIG*t ; l >= 1+eps - BIG*(1-t)
    rows2=[];lo2=[];hi2=[]
    A=np.array(rows)
    # rebuild even constraints properly
    rows=[];lo=[];hi=[]
    for i,(p,b) in enumerate(P):
        pass
    return A,lo,hi,integ,bl,bu,n
def master2(P):
    k=len(P); n=9+5*k
    rows=[];lo=[];hi=[]
    def add(row,l,h): rows.append(row);lo.append(l);hi.append(h)
    integ=np.zeros(n); bl=np.full(n,-M0); bu=np.full(n,M0)
    for i,(p,b) in enumerate(P):
        o=9+5*i; s1,s2,s3,w,t=o,o+1,o+2,o+3,o+4
        for j in (s1,s2,s3,t): integ[j]=1; bl[j]=0; bu[j]=1
        R=np.zeros(n); R[s1]=R[s2]=R[s3]=1; add(R,1,1)
        g=np.zeros(n); g[0:3]=p; g[3]=1
        R=g.copy(); R[s1]=BIG; add(R,-np.inf,BIG)
        R=g.copy(); R[s2]=-BIG; add(R,EPS-BIG,np.inf)
        R=g.copy(); R[s2]=BIG; add(R,-np.inf,1+BIG)
        R=g.copy(); R[s3]=-BIG; add(R,1+EPS-BIG,np.inf)
        R=np.zeros(n); R[w]=1; R[s2]=-M0; add(R,-np.inf,0)
        R=np.zeros(n); R[w]=1; R[s2]=M0; add(R,0,np.inf)
        R=np.zeros(n); R[w]=1; R[7]=-1; R[s2]=2*M0; add(R,-np.inf,2*M0)
        R=np.zeros(n); R[w]=1; R[7]=-1; R[s2]=-2*M0; add(R,-2*M0,np.inf)
        l=np.zeros(n); l[4:7]=p; l[w]=1; l[8]=1
        if par(b)==1: add(l,EPS,1)
        else:
            R=l.copy(); R[t]=-BIG; add(R,-np.inf,0)            # l <= BIG t
            R=l.copy(); R[t]=-BIG; add(R,1+EPS-BIG,np.inf)      # l >= 1+eps - BIG(1-t)
    res=milp(np.zeros(n),constraints=LinearConstraint(np.array(rows),lo,hi),bounds=Bounds(bl,bu),integrality=integ,options={"time_limit":300})
    return res
def separate(x):
    a=x[0:3];c=x[3];u=x[4:7];v=x[7];d=x[8]
    found=[]
    for b in B:
        p=par(b); bb=np.array(b,float)
        # systems: list of (strict rows, nonstrict rows) as (coef,const) meaning coef.y+const >0 / >=0
        G=(a,c); 
        hregs=[(1,[(a,c)],[(-a,1-c)]), (0,[],[(-a,-c)]), (0,[(a,c-1)],[])]
        for h,S,N in hregs:
            L=(u,v*h+d)
            outs = [([],[(-u,-(v*h+d))]), ([(u,v*h+d-1)],[])] if p==1 else [([(u,v*h+d)],[(-u,1-(v*h+d))])]
            for S2,N2 in outs:
                SS=S+S2; NN=N+N2
                # LP vars y0..2,t ; maximize t
                Aub=[];bub=[]
                for (co,k) in NN: Aub.append(list(-co)+[0]); bub.append(k)
                for (co,k) in SS: Aub.append(list(-co)+[1]); bub.append(k)
                bnds=[(bb[i]-r,bb[i]+r) for i in range(3)]+[(None,1)]
                res=linprog([0,0,0,-1],A_ub=np.array(Aub) if Aub else None,b_ub=bub if Aub else None,bounds=bnds)
                if res.status==0 and (not SS or -res.fun>-1e-9):
                    found.append((-res.fun if SS else 1, res.x[:3], b))
    return found
# initial samples: ball vertices, centres, face/edge midpoints
P=[]
for b in B:
    bb=np.array(b,float)
    for s in itertools.product([-1,1],repeat=3):
        P.append((bb+r*np.array(s),b))
it=0
while True:
    res=master2(P)
    if res.x is None:
        print("MASTER INFEASIBLE with",len(P),"points; status",res.status,res.message); break
    x=res.x[:9]
    f=separate(x)
    print(it,len(P),"cand a,c,u,v,d=",x.round(4),"violations",len(f),flush=True)
    if not f: print("CANDIDATE PASSES",x); break
    f.sort(key=lambda z:-z[0])
    for (tv,y,b) in f[:6]: P.append((y,b))
    it+=1
    if it>200: break
