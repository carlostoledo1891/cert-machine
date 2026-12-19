import json, itertools, collections
G=json.load(open('given.json'))
deg=collections.Counter(x for b in G for x in b)
print('deg hist',collections.Counter(deg[x] for x in range(81)))
print('deg',[deg[x] for x in range(81)])
print('unused',[x for x in range(81) if deg[x]==0])
n=len(G)
I=[[len(set(a)&set(b)) for b in G] for a in G]
for r in I: print(''.join(map(str,[min(v,9) for v in r])), sum(1 for v in r if v==1))
# pair covered
cov=set()
for b in G:
    for p in itertools.combinations(b,2): cov.add(p)
print('pairs covered',len(cov))
# mod structure
for m in (3,9,27):
    print(m,[sorted(x%m for x in b) for b in G][:4])
print([sorted((x//9,x%9) for x in b) for b in G][:3])
