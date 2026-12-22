import json
G=[frozenset(b) for b in json.load(open("given.json"))]
ph="2 7 22 17 -1 9 12 19 -1 15 -1 16 20 13 3 5 -1 14 4 1 6 -1 0".split()
s={i:int(v) for i,v in enumerate(ph) if v!="-1"}
R={i:set(G[i]) for i in range(23)}
s[4]="N18";s[16]="N11";s["N18"]=18;s["N11"]=11;R["N18"]=set();R["N11"]=set()
full=set(range(23));t={}
def setm(x,y):
    if x in t: assert t[x]==y,(x,t[x],y);return 0
    assert y not in t.values(),(x,y)
    t[x]=y;return 1
ch=1
while ch:
    ch=0
    K=[a for a in s]
    for i,a in enumerate(K):
        for b in K[:i]:
            c=R[a]&R[b];d=R[s[a]]&R[s[b]]
            if len(c)==1 and len(d)==1:ch+=setm(*c,*d)
    for a in K:
        # last element
        for x in list(R[a]):
            if x in t and t[x] not in R[s[a]]:
                assert s[a] not in full,(a,x);R[s[a]].add(t[x]);ch+=1
        inv={v:k for k,v in t.items()}
        for y in list(R[s[a]]):
            if y in inv and inv[y] not in R[a]:
                assert a not in full,(a,y);R[a].add(inv[y]);ch+=1
        if len(R[a])==11==len(R[s[a]]):
            u=[x for x in R[a] if x not in t];w=[y for y in R[s[a]] if y not in t.values()]
            if len(u)==1==len(w):ch+=setm(u[0],w[0])
    # order 3 closure
    for x in list(t):
        y=t[x]
        if y in t:ch+=(t[y] not in t) and setm(t[y],x)
print(len(t),"unmapped",[x for x in range(97) if x not in t],[y for y in range(97) if y not in t.values()])
print("fixed",[x for x in t if t[x]==x]);print("order3",all(t.get(t.get(t[x],-1),x)==x for x in t))
for k in("N18","N11"):print(k,len(R[k]),sorted(R[k]))
for a in(8,10,21):
    i1=[t.get(x) for x in sorted(G[a])];print(a,sorted(G[a]),i1,[t.get(y) for y in i1])
json.dump([[x,y] for x,y in t.items()],open("t.json","w"))
