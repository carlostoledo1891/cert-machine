import json,collections
G=json.load(open('given.json'))
d=collections.Counter(x for b in G for x in b)
print(sorted((d[i],i) for i in range(64)))
S=[set(b) for b in G]
print([sum(1 for t in S if t is not s and s&t) for s in S])
adj=[(1<<64)-1 & ~(1<<i) for i in range(64)]
for b in G:
  for x in b:
    for y in b: adj[x]&=~(1<<y)
print([bin(a).count('1') for a in adj])
