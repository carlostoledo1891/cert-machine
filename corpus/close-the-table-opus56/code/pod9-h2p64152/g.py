import collections,itertools
G=[sum(1<<int(x) for x in l.split()) for l in open('given.txt')]
A=[int(x) for x in open('A.txt')];B=[int(x) for x in open('B.txt')]
d=[sum(g>>i&1 for g in G) for i in range(64)]
four=0
for i in (0,9,4,6,10,11,13): four|=G[i]
rest=[1,2,3,5,7,8,12,14]
P=[p for p in range(64) if not four>>p&1]
print('possible f points',[(p,d[p],[i for i in rest if G[i]>>p&1]) for p in P])
full=(1<<22)|(1<<24)|(1<<50)
A1=[c for c in A if not c&full]; print('A1',len(A1))
def cover(blocks,avoid,k):
  res=[]
  def rec(rem,pts,start_free):
    if len(pts)>k:return
    if not rem:
      res.append(pts);return
    b=min(rem)
    for p in P:
      if G[b]>>p&1:
        s={i for i in range(15) if G[i]>>p&1}
        if s<=rem: rec(rem-s,pts+[p],0)
  rec(frozenset(blocks),[],0)
  out=[]
  z=[p for p in P if d[p]==0]
  for r in res:
    for e in itertools.combinations(z,k-len(r)): out.append(r+list(e))
  return out
fs=[(None,f) for f in cover(rest,None,4)]
for c in rest: fs+=[(c,f) for f in cover([x for x in rest if x!=c],None,4)]
print(collections.Counter(c for c,f in fs))
sz=[]
for c,f in fs[:]:
  if c is None:
    r=[4-x for x in d]
    for p in f:r[p]+=1
    r[50]=0
    z=sum(1<<p for p in range(64) if r[p]==0);F=sum(1<<p for p in f)
    L=[x for x in A if not x&z]
    n1=[x for x in L if bin(x&F).count('1')==1];n0=[x for x in L if not x&F]
    sz.append((len(n1),len(n0),f))
sz.sort();print(len(sz),sz[:5],sz[-5:])
o=open('cases.txt','w')
for c,f in fs:
  r=[4-x for x in d]
  for p in f:r[p]+=1
  r[50]=0
  if min(r)<0: continue
  z=sum(1<<p for p in range(64) if r[p]==0);F=sum(1<<p for p in f)
  n1=[x for x in A if not x&z and bin(x&F).count('1')==1]
  if c is None: n0=[x for x in A if not x&(z|F)]
  else: n0=[x for x in B if not x&(z|F) and not x&G[c]]
  print(c,f,len(n1),len(n0))
  o.write(' '.join(map(str,r+[2 if c is None else 1,len(n1),len(n0)]+n1+n0))+'\n')
