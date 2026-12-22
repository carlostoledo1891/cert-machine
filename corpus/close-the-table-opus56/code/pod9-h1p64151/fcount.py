import json
from itertools import combinations
G=json.load(open('given.json'))
D=[frozenset(i for i in range(15) if e in G[i]) for e in range(64)]
R=set(range(15))-{0,9}-D[50]
el=[e for e in range(64) if D[e]<=R]
print(R,{e:sorted(D[e]) for e in el})
n1=n2=0
for F in combinations(el,4):
    s=sum(len(D[e]) for e in F); u=len(frozenset().union(*[D[e] for e in F]))
    if s==u==8:n1+=1; print('A1',F)
    if s==u==7:n2+=1
print(n1,n2)
