import json
from collections import Counter
g=json.load(open('given.json'))
d=Counter(x for b in g for x in b)
print(Counter(d[i] for i in range(64)))
for i in range(10):
  print(i,g[i],[d[x] for x in g[i]],'miss',[j for j in range(10) if j!=i and not set(g[i])&set(g[j])])
print({p:[i for i in range(10) if p in g[i]] for p in range(64) if d[p]>1})
print([p for p in range(64) if d[p]==0])
