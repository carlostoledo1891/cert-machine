import collections
G=[sum(1<<int(x) for x in l.split()) for l in open('given.txt')]
A=[int(x) for x in open('A.txt')]
d=[sum(g>>i&1 for g in G) for i in range(64)]
inc=[[i for i in range(15) if G[i]>>p&1] for p in range(64)]
out=[]
for w in range(64):
  if d[w]>3: continue
  t=[0 if i in(0,9) else 1 for i in range(15)]
  for i in inc[w]: t[i]+=1
  for i in inc[50]: t[i]-=1
  if min(t)<0: continue
  P=[p for p in range(64) if p not in(w,50)]
  def rec(t,F,mn):
    if len(F)>5:return
    if not any(t):
      z=[p for p in P if d[p]==0 and p not in F]
      if len(F)==5: out.append((w,tuple(sorted(F))))
      elif len(F)==4 and z: out.append((w,tuple(sorted(F+z))))
      return
    b=next(i for i in range(15) if t[i])
    for p in inc_b[b]:
      if p in F or p==w or p==50: continue
      if all(t[i]>0 for i in inc[p]):
        tt=t[:]
        for i in inc[p]: tt[i]-=1
        rec(tt,F+[p],0)
  inc_b=[[p for p in range(64) if G[i]>>p&1] for i in range(15)]
  rec(t,[],0)
out=sorted(set(out))
print(len(out),collections.Counter(w for w,_ in out))
o=open('casesB.txt','w');sz=[]
for w,F in out:
  r=[4-x for x in d];r[w]-=1
  for p in F+(50,): r[p]+=1
  if min(r)<0: continue
  z=sum(1<<p for p in range(64) if r[p]==0);FF=sum(1<<p for p in F)
  L=[x for x in A if not x&z and bin(x&FF).count('1')==1+(x>>w&1)]
  sz.append((len(L),w,F))
  o.write(' '.join(map(str,r+[0,len(L),0]+L))+'\n')
print(len(sz),sorted(sz)[:5],sorted(sz)[-5:])
