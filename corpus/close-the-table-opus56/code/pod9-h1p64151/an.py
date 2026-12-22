import json
from itertools import combinations
from collections import Counter
G=[frozenset(b) for b in json.load(open('given.json'))]
print("disjoint",[(i,j) for i,j in combinations(range(15),2) if not G[i]&G[j]])
d=[sum(e in g for g in G) for e in range(64)]
print(Counter(d)); print(d)
nb=[0]*64
adj=[0]*64
for e in range(64):
    for f in range(64):
        if e<f and not any(e in g and f in g for g in G): adj[e]|=1<<f
# count candidate 9-sets by degree sum
cnt=Counter()
import sys
def rec(k,c,s):
    if k==0: cnt[s]+=1; return
    while c:
        b=c&-c; c^=b; e=b.bit_length()-1
        if s+d[e]>15: continue
        rec(k-1,c&adj[e],s+d[e])
gdeg=[sum(1 for f in range(64) if (adj[min(e,f)]>>max(e,f))&1) for e in range(64)]
print(gdeg)
import time
json.dump(d,open('/dev/null','w'))
