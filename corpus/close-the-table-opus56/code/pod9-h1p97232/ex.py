import json
G=[frozenset(b) for b in json.load(open("given.json"))]
t=dict(json.load(open("t.json")))
C=[]
for fn in("c0.bin","c1.bin"):
    r=open(fn,"rb").read();C+=[frozenset(r[i:i+11]) for i in range(0,len(r),16)]
part={"N18":{3,27,39,47,59,69,83},"N11":{1,6,14,26,28,43,54,65,83}}
for a in(8,10,21):
    i1=[t[x] for x in G[a] if x in t];part["s%d"%a]=set(i1);part["ss%d"%a]={t[y] for y in i1 if y in t}
for k,p in part.items():
    L=[sorted(c) for c in C if p<=c];print(k,sorted(p),len(L),L[:5])
new=[];
cur=C
while 1:
    f=0
    for k,p in part.items():
        L=[c for c in cur if p<=c]
        if len(L)==1 and L[0] not in new:
            new.append(L[0]);f=1;cur=[c for c in cur if c==L[0] or c in new or len(c&L[0])<=1]
    if not f:break
rest=[c for c in cur if c not in new];print("forced",len(new),"rest",len(rest))
# clique search on rest
import sys
best=[]
def rec(P,S):
    global best
    if len(S)>len(best):best=S[:];print("clique",len(new)+len(best),flush=True)
    if len(new)+len(best)>=15:return True
    for i,c in enumerate(P):
        if len(S)+len(P)-i<=len(best):return
        if rec([x for x in P[i+1:] if len(x&c)<=1],S+[c]):return True
if len(rest)<3000:rec(rest,[])
F=[list(map(int,l.split())) for l in ()]
F=json.load(open("given.json"))+[sorted(map(int,c)) for c in new+best]
ok=all(len(set(a))==11==len(a) and min(a)>=0 and max(a)<97 for a in F) and all(len(set(F[i])&set(F[j]))<=1 for i in range(len(F)) for j in range(i))
print(len(F),ok)
if ok and len(F)>35:json.dump(F,open("answer.json","w"))
