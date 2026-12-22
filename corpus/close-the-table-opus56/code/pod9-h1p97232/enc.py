import json,sys,itertools,random
# enc.py out mode o1 o2 ; mode: A2 (one old-new miss), A1 (one new-new miss), A(any)
out,mode,o1,o2=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
G=json.load(open("given.json"));N=15;M=97
d=[sum(x in b for b in G) for x in range(M)]
nv=0;cl=[]
def new():
    global nv;nv+=1;return nv
x=[[new() for b in range(M)] for p in range(N)]
f=[new() for b in range(M)]
def amo(L):
    for a,b in itertools.combinations(L,2):cl.append((-a,-b))
def count(L,K): # full counter, returns s[1..K+1] outputs: s_j <-> at least j
    prev=[]
    for i,l in enumerate(L):
        cur=[]
        for j in range(1,min(i+1,K+1)+1):
            v=new();cur.append(v)
            a=prev[j-1] if j-1<len(prev) else None
            c=prev[j-2] if j>=2 else True
            # v <-> a or (l and c)
            if a:cl.append((-a,v))
            cl.append((-l,v) if c is True else (-l,-c,v))
            cl.append((-v,l)+((a,) if a else ()))
            if c is not True: cl.append((-v,c)+((a,) if a else ()))
        prev=cur
    return prev
def exact(L,k,flag=None): # sum==k ; with flag: sum==k-flag
    s=count(L,k)
    if len(s)>k:cl.append((-s[k],))
    if flag is None:cl.append((s[k-1],))
    else:
        cl.append((flag,s[k-1]));cl.append((-flag,-s[k-1]))
        if k>=2:cl.append((s[k-2],))
for b in range(M):
    r=4-d[b];L=[x[p][b] for p in range(N)]
    if r<0:
        for l in L:cl.append((-l,))
        cl.append((f[b],));continue
    if r==0:
        amo(L);cl.append((-f[b],)+tuple(L))
        for l in L:cl.append((-l,f[b]))
        continue
    s=count(L,r+1);cl.append((-s[r+1],));cl.append((s[r-1],))
    cl.append((-s[r],f[b]));cl.append((s[r],-f[b]))
U=[];uold={};unew={}
for p in range(N):
    for o in range(23):
        L=[x[p][b] for b in G[o]];amo(L)
        if mode in("A","A2") and o not in(o1,o2):
            u=new();U.append(u);uold[p,o]=u;L=L+[u]
            for l in L[:-1]:cl.append((-u,-l))
        cl.append(tuple(L))
for p,q in itertools.combinations(range(N),2):
    Y=[]
    for b in range(M):
        if d[b]>3:continue
        y=new();Y.append(y);cl.append((-y,x[p][b]));cl.append((-y,x[q][b]));cl.append((y,-x[p][b],-x[q][b]))
    amo(Y)
    if mode in("A","A1"):
        u=new();U.append(u);unew[p,q]=u
        for l in Y:cl.append((-u,-l))
        Y=Y+[u]
    cl.append(tuple(Y))
exact(U,1)
def orl(L):
    if not L:return None
    v=new()
    for l in L:cl.append((-l,v))
    cl.append((-v,)+tuple(L));return v
for o in range(23):
    exact([f[b] for b in G[o]],4,orl([uold[p,o] for p in range(N) if (p,o) in uold]))
for p in range(N):
    exact(x[p],11)
    fx=[]
    for b in range(M):
        if d[b]>4:continue
        if d[b]==4:fx.append(x[p][b]);continue
        v=new();fx.append(v);cl.append((-v,f[b]));cl.append((-v,x[p][b]));cl.append((v,-f[b],-x[p][b]))
    exact(fx,4,orl([uold[p,o] for o in range(23) if (p,o) in uold]+[unew[e] for e in unew if p in e]))
# symmetry: lexicographic by (block in o1, block in o2)
A=sorted(G[o1],key=lambda b:d[b]);B=sorted(G[o2],key=lambda b:d[b])
for p in range(N-1):
    for i in range(11):
        for j in range(i):cl.append((-x[p][A[i]],-x[p+1][A[j]]))
        for i2 in range(11):
            for j2 in range(i2):cl.append((-x[p][A[i]],-x[p+1][A[i]],-x[p][B[i2]],-x[p+1][B[j2]]))
with open(out,"w") as fo:
    fo.write("p cnf %d %d\n"%(nv,len(cl)))
    for c in cl:fo.write(" ".join(map(str,c))+" 0\n")
print(nv,len(cl))
