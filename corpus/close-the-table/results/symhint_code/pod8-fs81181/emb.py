import json, itertools, sys
G=[set(b) for b in json.load(open('given.json'))]
n=len(G)
def add(x,y): return (x%3+y%3)%3+3*((x//3+y//3)%3)
def mul(x,y):
    a,b=x%3,x//3; c,d=y%3,y//3
    return (a*c-b*d)%3+3*((a*d+b*c)%3)
def neg(x): return (-(x%3))%3+3*((-(x//3))%3)
inv={x:y for x in range(1,9) for y in range(1,9) if mul(x,y)==1}
def norm(v):
    for c in v:
        if c: s=inv[c]; return tuple(mul(s,t) for t in v)
    return None
PTS=sorted(set(norm(v) for v in itertools.product(range(9),repeat=3) if any(v)))
assert len(PTS)==91
def dot(u,v):
    s=0
    for a,b in zip(u,v): s=add(s,mul(a,b))
    return s
def cross(u,v):
    def d(a,b,c,e): return add(mul(a,e),neg(mul(b,c)))
    return norm((d(u[1],u[2],v[1],v[2]), d(u[2],u[0],v[2],v[0]), d(u[0],u[1],v[0],v[1])))
def col(u,v,w): return dot(cross(u,v),w)==0
ip=[[None]*n for _ in range(n)]
for a in range(n):
    for b in range(n):
        if a!=b:
            s=G[a]&G[b]; assert len(s)==1; ip[a][b]=next(iter(s))
def conc(a,b,c): return ip[a][b]==ip[a][c]
# frame: 4 blocks no three concurrent
frame=None
for q in itertools.combinations(range(n),4):
    if all(not conc(*t) for t in itertools.combinations(q,3)): frame=q;break
print('frame',frame)
order=list(frame)
rest=[j for j in range(n) if j not in frame]
# greedy order by number of concurrencies with assigned
while rest:
    best=max(rest,key=lambda j: sum(1 for a,b in itertools.combinations(order,2) if conc(a,b,j)))
    order.append(best); rest.remove(best)
P={}
fr=[(1,0,0),(0,1,0),(0,0,1),(1,1,1)]
for j,v in zip(frame,fr): P[j]=v
sols=[]
def dfs(k):
    if len(sols)>=3: return
    if k==n:
        sols.append(dict(P)); return
    j=order[k]
    used=set(P.values())
    for v in PTS:
        if v in used: continue
        ok=True
        for a,b in itertools.combinations(order[:k],2):
            if col(P[a],P[b],v)!=conc(a,b,j): ok=False;break
        if ok:
            P[j]=v; dfs(k+1); del P[j]
dfs(4)
print('embeddings',len(sols))
if not sols: sys.exit(1)
P=sols[0]
lab={}  # plane point -> label
for a in range(n):
    for b in range(a+1,n):
        X=cross(P[a],P[b]); x=ip[a][b]
        if X in lab: assert lab[X]==x,(X,lab[X],x)
        lab[X]=x
assert len(set(lab.values()))==len(lab)
deg={x:sum(1 for b in G if x in b) for x in range(81)}
for j in range(n):
    pts=[X for X in PTS if dot(P[j],X)==0]
    assert len(pts)==10
    free=[X for X in pts if X not in lab]
    d1=sorted(x for x in G[j] if deg[x]==1)
    assert len(free)==len(d1),(j,free,d1)
    for X,x in zip(free,d1): lab[X]=x
    assert set(lab[X] for X in pts)==G[j]
left=[X for X in PTS if X not in lab]
print('left',len(left))
zeros=[x for x in range(81) if deg[x]==0]
LINES=PTS
best=None
for C in itertools.combinations(left,10):
    Cs=set(C)
    if any(col(*t) for t in itertools.combinations(C,3)): continue
    ext=[L for L in LINES if all(dot(L,X)!=0 for X in C)]
    print('arc found, ext lines',len(ext))
    l2=dict(lab)
    for X,x in zip([X for X in left if X not in Cs],zeros): l2[X]=x
    fam=[sorted(l2[X] for X in PTS if dot(L,X)==0) for L in ext]
    best=fam; break
fam=best
fs=[set(b) for b in fam]
ok=len(fam)==36 and all(len(b)==10 and all(0<=x<81 for x in b) for b in fs) and all(len(a&b)<=1 for a,b in itertools.combinations(fs,2)) and all(g in fs for g in G)
print('valid',ok,len(fam))
if ok: json.dump(fam,open('answer.json','w'))
