import json,random
from collections import Counter
g=json.load(open("given.json"));d=Counter(x for b in g for x in b)
for fn in("c0.bin","c1.bin"):
    r=open(fn,"rb").read();C=[r[i:i+16] for i in range(0,len(r),16)]
    S=[frozenset(c[:11]) for c in C];print(fn,len(S),len(set(S)),all(len(s)==11 for s in S[:1000]))
    e=Counter(x for s in S for x in s)
    print(sorted((e[x],d[x],x) for x in range(97) if d[x]<5))
    h=Counter()
    for _ in range(300000):
        h[len(random.choice(S)&random.choice(S))]+=1
    print(sorted(h.items()))
    if fn=="c1.bin":print(Counter(c[11] for c in C))
    if fn=="c0.bin":S0=S
h=Counter()
for _ in range(300000):h[len(random.choice(S)&random.choice(S0))]+=1
print(sorted(h.items()))
