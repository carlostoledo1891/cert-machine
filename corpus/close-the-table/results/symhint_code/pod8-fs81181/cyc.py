import json, itertools, sys
G=[set(b) for b in json.load(open('given.json'))]
n=18; V=41
deg={x:sum(1 for b in G if x in b) for x in range(81)}
ip=[[None]*n for _ in range(n)]
for a in range(n):
    for b in range(n):
        if a!=b: ip[a][b]=next(iter(G[a]&G[b]))
def conc(a,b,c): return ip[a][b]==ip[a][c]
def dset(B):
    s=set()
    for x,y in itertools.combinations(B,2):
        d=(x-y)%V; d=min(d,V-d)
        if d in s: return None
        s.add(d)
    return frozenset(s)
good={}
for c in itertools.combinations(range(1,V),4):
    B=(0,)+c; s=dset(B)
    if s is not None: good.setdefault(s,[]).append(B)
full=frozenset(range(1,21))
fams=[]
seen=set()
for s,Bs in good.items():
    t=full-s
    if t in good and (t,s) not in seen:
        seen.add((s,t)); fams.append((Bs[0],good[t][0]))
print('families',len(fams))
frame=None
for q in itertools.combinations(range(n),3):
    if not conc(*q): frame=q;break
order=list(frame)+[j for j in range(n) if j not in frame]
def attempt(fam):
    blocks=[frozenset((x+t)%V for x in B) for B in fam for t in range(V)]
    bo=[[None]*V for _ in range(V)]
    for i,B in enumerate(blocks):
        for x in B:
            for y in B:
                if x!=y: bo[x][y]=i
    P={order[0]:0}
    res=[]
    def dfs(k):
        if res: return
        if k==n: res.append(dict(P)); return
        j=order[k]; used=set(P.values())
        for v in range(V):
            if v in used: continue
            ok=True
            for a,b in itertools.combinations(order[:k],2):
                if (bo[P[a]][P[b]]==bo[P[a]][v])!=conc(a,b,j): ok=False;break
            if ok:
                P[j]=v; dfs(k+1); del P[j]
    dfs(1)
    if not res: return None
    P=res[0]; img=set(P.values()); inv={v:j for j,v in P.items()}
    for b0,B0 in enumerate(blocks):
        if B0&img: continue
        lab={}; d1={j:sorted(x for x in G[j] if deg[x]==1) for j in range(n)}
        zeros=[x for x in range(81) if deg[x]==0]
        okk=True
        for i,B in enumerate(blocks):
            if i==b0: continue
            im=[inv[v] for v in B if v in img]
            if len(im)>=2: lab[i]=ip[im[0]][im[1]]
            elif len(im)==1:
                if not d1[im[0]]: okk=False;break
                lab[i]=d1[im[0]].pop()
            else:
                if not zeros: okk=False;break
                lab[i]=zeros.pop()
        if not okk or len(set(lab.values()))!=81: continue
        fam36=[]
        for y in range(V):
            if y in B0: continue
            fam36.append(sorted(lab[i] for i,B in enumerate(blocks) if y in B))
        fs=[set(b) for b in fam36]
        ok=len(fs)==36 and all(len(b)==10 for b in fs) and all(len(a&b)<=1 for a,b in itertools.combinations(fs,2)) and all(g in fs for g in G)
        print('B0',sorted(B0),'valid',ok)
        if ok: return fam36
    return None
for fam in fams:
    r=attempt(fam)
    print(fam,'->',r is not None,flush=True)
    if r:
        json.dump(r,open('answer.json','w')); print('WROTE answer.json'); break
