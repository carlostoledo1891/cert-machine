import re
src=open('emb.py').read()
pre=src.split("P={}\nfr=")[0]
exec(pre)
import collections
print(collections.Counter(sum(1 for X in PTS if dot(L,X)==0) for L in PTS))
print(all(dot(cross(u,v),u)==0 and dot(cross(u,v),v)==0 for u in PTS[:20] for v in PTS[30:50]))
P={}
fr=[(1,0,0),(0,1,0),(0,0,1),(1,1,1)]
for j,v in zip(frame,fr): P[j]=v
mx=[0]; cnt=collections.Counter()
def dfs(k):
    mx[0]=max(mx[0],k); cnt[k]+=1
    if k==n: return
    j=order[k]; used=set(P.values())
    for v in PTS:
        if v in used: continue
        if all(col(P[a],P[b],v)==conc(a,b,j) for a,b in itertools.combinations(order[:k],2)):
            P[j]=v; dfs(k+1); del P[j]
dfs(4)
print('maxdepth',mx,sorted(cnt.items()))
print(order)
