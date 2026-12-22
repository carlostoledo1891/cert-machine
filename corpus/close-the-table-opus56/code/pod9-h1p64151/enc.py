import json,sys
from itertools import combinations
# usage enc.py mode out ; mode A1 (uncovered pair both new) A2 (mixed) B
mode,out=sys.argv[1:3]
G=[sorted(b) for b in json.load(open('given.json'))]
D=[[i for i in range(15) if e in G[i]] for e in range(64)]
d=[len(x) for x in D]
nv=0; C=[]
def v():
    global nv; nv+=1; return nv
def amo(L):
    L=list(L)
    if len(L)<=5:
        for a,b in combinations(L,2): C.append([-a,-b])
    else:
        t=v(); amo(L[:4]+[t]); amo([-t]+L[4:])
def card(L,lo,hi):  # sequential counter, full equivalence
    n=len(L); prev={0:True}
    s=[None]*(hi+2)  # s[j]: count>=j
    cur=[True]+[False]*(hi+1)
    for x in L:
        new=[True]+[None]*(hi+1)
        for j in range(1,hi+2):
            a,b=cur[j],cur[j-1]   # new = a or (b and x)
            if a is False and b is False: new[j]=False; continue
            t=v(); new[j]=t
            if a is not False: C.append([-a,t]); 
            if b is True: C.append([-x,t])
            elif b is not False: C.append([-b,-x,t])
            if a is False:
                C.append([-t,x]); 
                if b is not True: C.append([-t,b])
            else:
                C.append([-t,a,x])
                if b is not True: C.append([-t,a,b])
        cur=new
    return cur
N=14
x=[[v() for e in range(64)] for b in range(N)]
# five flags
f=[v() for e in range(64)]
g=[v() for e in range(64)]
if mode!='B':
    for e in range(64): C.append([-g[e]])
else:
    c=card(g,1,1); C.append([c[1]]); C.append([-c[2]])
nf=6 if mode=='B' else 5
c=card(f,nf,nf); C.append([c[nf]]); C.append([-c[nf+1]])
C.append([f[50]])
for b in (0,9):
    for e in G[b]: C.append([-f[e]]); C.append([-g[e]])
for e in range(64): C.append([-f[e],-g[e]])
for e in range(64):
    c=card([x[b][e] for b in range(N)],0,5-d[e])
    # count>=j : count = 4-d + f - g
    r=4-d[e]
    if r<0: C.append([f[e]]); assert d[e]==5; C.append([-c[1]]); continue
    if r-1>=1: C.append([c[r-1]])
    if r>=1: C.append([c[r],g[e]]); C.append([-g[e],-c[r]])
    else: C.append([-g[e]])
    C.append([-f[e],c[r+1]]); C.append([f[e],-c[r+1]])
    if r+2<len(c): C.append([-c[r+2]])
# uncovered
ug=[[v() for i in range(15)] for b in range(N)]
un={p:v() for p in combinations(range(N),2)}
allg=[q for r in ug for q in r]
if mode in('B','A1'):
    for q in allg: C.append([-q])
if mode in('B','A2'):
    for q in un.values(): C.append([-q])
if mode=='A1': amo(un.values()); C.append(list(un.values()))
if mode=='A2': amo(allg); C.append(allg)
for b in range(N):
    C.append([-ug[b][0]]);C.append([-ug[b][9]])
    c=card(x[b],9,9); C.append([c[9]]); C.append([-c[10]])
    for i in range(15):
        L=[x[b][e] for e in G[i]]
        amo(L); C.append(L+[ug[b][i]])
        for l in L: C.append([-ug[b][i],-l])
Y={}
for (a,b) in un:
    L=[]
    for e in range(64):
        if d[e]>=4: continue
        y=v(); L.append(y); Y[a,b,e]=y
        C.append([-y,x[a][e]]);C.append([-y,x[b][e]]);C.append([y,-x[a][e],-x[b][e]])
    amo(L); C.append(L+[un[a,b]])
    for l in L: C.append([-un[a,b],-l])
# five-lines per block
fb=[[v() for e in range(64)] for b in range(N)]
gb=[[v() for e in range(64)] for b in range(N)]
for b in range(N):
    for e in range(64):
        C.append([-fb[b][e],f[e]]);C.append([-fb[b][e],x[b][e]]);C.append([fb[b][e],-f[e],-x[b][e]])
        C.append([-gb[b][e],g[e]]);C.append([-gb[b][e],x[b][e]]);C.append([gb[b][e],-g[e],-x[b][e]])
for i in range(15+N):
    if i in(0,9): continue
    F=[f[e] for e in G[i]] if i<15 else fb[i-15]
    H=[g[e] for e in G[i]] if i<15 else gb[i-15]
    if mode=='B':
        t=v()  # on 3-line
        for h in H: C.append([-h,t])
        C.append([-t]+H)
        c=card(F,1,2); C.append([c[1]]); C.append([-c[3]]); C.append([-t,c[2]]); C.append([t,-c[2]])
    else:
        amo(F)
        if i<15: U=[ug[b][i] for b in range(N)]
        else: U=ug[i-15]+[un[p] for p in un if i-15 in p]
        C.append(F+U)
        t=v()
        for q in U: C.append([-q,t])
        for q in F: C.append([-q,-t])
# symmetry: block0 elements
k=0; grp=[]
for e in sorted(G[0],key=lambda e:d[e]):
    r=4-d[e]
    grp.append(list(range(k,k+r)))
    for b in range(k,k+r): C.append([x[b][e]])
    k+=r
assert k==14
for gr in grp:
    for a,b in zip(gr,gr[1:]):
        g9=G[9]
        for p in range(9):
            for q in range(p+1): C.append([-x[a][g9[p]],-x[b][g9[q]]]) 
C2=[]
for c in C:
    assert all(l is not True and l is not False and l is not None for l in c)
    C2.append(c)
with open(out,'w') as h:
    h.write(f"p cnf {nv} {len(C2)}\n")
    for c in C2: h.write(' '.join(map(str,c))+' 0\n')
print(mode,nv,len(C2))
