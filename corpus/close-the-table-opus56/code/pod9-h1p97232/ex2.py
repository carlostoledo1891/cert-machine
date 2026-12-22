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
GR=sorted([[c for c in C if p<=c] for p in part.values()],key=len)
import collections
G0=json.load(open("given.json"));nt=0;best=0;hist=collections.Counter()
def save(S):
    global best
    F=G0+[sorted(map(int,c)) for c in S]
    ok=all(len(set(a))==11==len(a) and min(a)>=0 and max(a)<97 for a in F) and all(len(set(F[i])&set(F[j]))<=1 for i in range(len(F)) for j in range(i))
    if ok and len(F)>best:
        best=len(F);print("best",best,flush=True)
        if best>35:json.dump(F,open("answer.json","w"))
        if best>=38:raise SystemExit
def clq(P,S):
    if len(S)>=13:save(S)
    for i,c in enumerate(P):
        if len(S)+len(P)-i<max(15,best-22):return
        clq([x for x in P[i+1:] if len(x&c)<=1],S+[c])
def rec(gr,S,P):
    global nt
    if not gr:
        nt+=1;hist[len(P)//10]+=1
        if len(P)>=7:clq(P,S)
        return
    gr=sorted(gr,key=len)
    for c in gr[0]:
        g2=[[x for x in g if len(x&c)<=1] for g in gr[1:]]
        if all(g2):rec(g2,S+[c],[x for x in P if len(x&c)<=1] )
rec(GR,[],C)
print(nt,best,hist)
