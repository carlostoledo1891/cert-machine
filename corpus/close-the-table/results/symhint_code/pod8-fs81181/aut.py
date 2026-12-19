import json, itertools, sys, collections
G=[set(b) for b in json.load(open('given.json'))]
n=len(G)
deg={x:sum(1 for b in G if x in b) for x in range(81)}
ip=[[None]*n for _ in range(n)]
for a in range(n):
    for b in range(n):
        if a!=b: ip[a][b]=next(iter(G[a]&G[b]))
def conc(a,b,c): return ip[a][b]==ip[a][c]
prof=[tuple(sorted(deg[x] for x in G[j])) for j in range(n)]
for j in range(n): print(j,prof[j])
order=list(range(n))
auts=[]
S={}
def dfs(k):
    if len(auts)>=5000: return
    if k==n:
        auts.append([S[j] for j in range(n)]); return
    j=order[k]; used=set(S.values())
    for v in range(n):
        if v in used or prof[v]!=prof[j]: continue
        if all(conc(a,b,j)==conc(S[a],S[b],v) for a,b in itertools.combinations(order[:k],2)):
            S[j]=v; dfs(k+1); del S[j]
dfs(0)
print('block auts',len(auts))
for a in auts[:12]: print(a)
# orbits
par=list(range(n))
def f(x):
    while par[x]!=x: x=par[x]
    return x
for a in auts:
    for i,v in enumerate(a): par[f(i)]=f(v)
orb=collections.defaultdict(list)
for i in range(n): orb[f(i)].append(i)
print('orbits',list(orb.values()))
json.dump(auts,open('auts.json','w'))
