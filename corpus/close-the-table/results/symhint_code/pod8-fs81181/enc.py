import json, itertools, sys
G=[sorted(b) for b in json.load(open('given.json'))]
n=18; NB=18
deg={x:sum(1 for b in G if x in b) for x in range(81)}
nv=[0]; cl=[]
def new():
    nv[0]+=1; return nv[0]
X=[[new() for p in range(81)] for b in range(NB)]
def card(vs,lo,hi):
    m=len(vs); K=hi+1
    prev=[None]*(K+2)  # prev[j] = at least j among first i ; j=0 true
    # represent true as None-with-flag
    T='T'; F='F'
    prev=[T]+[F]*K
    for i,x in enumerate(vs):
        cur=[T]
        for j in range(1,K+1):
            a=prev[j]; b=prev[j-1]
            if a==T: cur.append(T); continue
            if b==F and a==F: cur.append(F); continue
            s=new(); cur.append(s)
            # s <- a
            if a!=F: cl.append([-a,s])
            # s <- x & b
            if b==T: cl.append([-x,s])
            elif b!=F: cl.append([-x,-b,s])
            # s -> a or x ; s -> a or b
            c1=[-s,x]; c2=[-s]
            if a!=F: c1.append(a); c2.append(a)
            if b==T: c2=None
            elif b!=F: c2.append(b)
            cl.append(c1)
            if c2 is not None: cl.append(c2)
        prev=cur
    if prev[K]==T: cl.append([])
    elif prev[K]!=F: cl.append([-prev[K]])
    if lo>0:
        if prev[lo]==F: cl.append([])
        elif prev[lo]!=T: cl.append([prev[lo]])
for b in range(NB):
    for g in G:
        cl.append([X[b][p] for p in g])
        for p,q in itertools.combinations(g,2): cl.append([-X[b][p],-X[b][q]])
    card(X[b],10,10)
for p in range(81):
    card([X[b][p] for b in range(NB)],4-deg[p],5-deg[p])
for b,c in itertools.combinations(range(NB),2):
    Y=[]
    for p in range(81):
        y=new(); Y.append(y)
        cl.append([-y,X[b][p]]); cl.append([-y,X[c][p]]); cl.append([y,-X[b][p],-X[c][p]])
    cl.append(Y)
    for p,q in itertools.combinations(range(81),2): cl.append([-Y[p],-Y[q]])
# symmetry breaking
G0=G[0]; G1=G[1]
for b in range(NB-1):
    for i in range(10):
        for j in range(i):
            cl.append([-X[b][G0[i]],-X[b+1][G0[j]]])
    for i in range(10):
        if G0[i] in G1: continue
        for j,k in itertools.combinations(range(10),2):
            cl.append([-X[b][G0[i]],-X[b+1][G0[i]],-X[b][G1[k]],-X[b+1][G1[j]]])
with open('p.cnf','w') as f:
    f.write('p cnf %d %d\n'%(nv[0],len(cl)))
    for c in cl: f.write(' '.join(map(str,c))+' 0\n')
print(nv[0],len(cl))
