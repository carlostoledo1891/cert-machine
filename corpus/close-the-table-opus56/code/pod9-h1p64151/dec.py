import sys,json
from itertools import combinations
G=json.load(open('given.json'))
s=set()
sat=False
for l in open(sys.argv[1]):
    if l.startswith('s SATIS'): sat=True
    if l[0]=='v': s|={int(t) for t in l.split()[1:]}
if not sat: print('no sat'); sys.exit()
B=G+[[e for e in range(64) if b*64+e+1 in s] for b in range(14)]
assert len(B)==29 and all(len(set(b))==9 for b in B)
assert all(len(set(a)&set(b))<=1 for a,b in combinations(B,2))
json.dump(B,open('answer.json','w')); print('SOLVED',B)
