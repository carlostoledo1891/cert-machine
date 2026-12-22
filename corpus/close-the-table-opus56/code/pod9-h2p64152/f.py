import array,collections
G=[sum(1<<int(x) for x in l.split()) for l in open('given.txt')]
a=array.array('Q');a.frombytes(open('cl.bin','rb').read())
d=[sum(g>>i&1 for g in G) for i in range(64)]
h=collections.Counter();A=[];B=[]
for c in a:
  m=sum(1 for g in G if not g&c); h[m]+=1
  if m==0:A.append(c)
  elif m==1:B.append(c)
print(sorted(h.items()))
def cov(L): return [sum(c>>i&1 for c in L) for i in range(64)]
ca=cov(A);print([(i,d[i],ca[i]) for i in range(64)])
print(collections.Counter(sum(1 for i in (17,22,24,50) if c>>i&1) for c in A))
import collections
print(collections.Counter(tuple(i for i,g in enumerate(G) if not g&c) for c in B))
open('A.txt','w').write('\n'.join(map(str,A)));open('B.txt','w').write('\n'.join(map(str,B)))
