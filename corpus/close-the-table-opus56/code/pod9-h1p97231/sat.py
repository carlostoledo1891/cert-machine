import json,sys,itertools,random
mode=int(sys.argv[1]);g=json.load(open('given.json'));N=15
seed=int(sys.argv[2]);random.seed(seed)
nv=0;cl=[]
def new():
    global nv;nv+=1;return nv
def amo(L):
    L=list(L)
    if len(L)<=5:
        for a,b in itertools.combinations(L,2):cl.append([-a,-b]);
        return
    y=new();amo(L[:3]+[y]);amo([-y]+L[3:])
def card(L,lo,hi): # sequential counter
    prev=[]
    for i,x in enumerate(L):
        cur=[new() for _ in range(min(i+1,hi+1))]
        for j in range(len(cur)):
            # cur[j] <-> count>=j+1
            a=prev[j] if j<len(prev) else None
            b=prev[j-1] if j>0 else True
            if a: cl.append([-a,cur[j]])
            cl.append([-x,cur[j]]+([] if b is True else [-b]))
            cl.append([-cur[j],x]+([a] if a else []))
            if b is not True: cl.append([-cur[j],b]+([a] if a else []))
        prev=cur
    if lo>0:cl.append([prev[lo-1]])
    if len(prev)>hi:cl.append([-prev[hi]])
x=[[new() for p in range(97)] for b in range(N)]
deg=[sum(p in G for G in g) for p in range(97)]
miss=[]
for b in range(N):
    card(x[b],11,11)
    for G in g:
        L=[x[b][p] for p in G];amo(L)
        if mode: m=new();miss.append(m);cl.append(L+[m]);[cl.append([-m,-l]) for l in L]
        else: cl.append(L)
if mode==1: card(miss,1,1)
z=[[[None]*97 for _ in range(N)] for _ in range(N)]
for b,c in itertools.combinations(range(N),2):
    L=[]
    for p in range(97):
        if deg[p]>3: continue
        y=new();L.append(y);cl+= [[-y,x[b][p]],[-y,x[c][p]],[y,-x[b][p],-x[c][p]]]
    amo(L)
    if mode==1 or (b,c)!=(0,1): cl.append(L)
for p in range(97):
    L=[x[b][p] for b in range(N)]
    if deg[p]==5:
        for l in L:cl.append([-l])
    elif deg[p]==4: amo(L)
    else: card(L,4-deg[p],5-deg[p])
# order blocks by their point in a given block (mode 1): skip rows that miss
if mode==1:
    G=max(g,key=lambda G:sum(5-deg[p]<=1 for p in G))
    G=sorted(G,key=lambda p:deg[p])
    for b in range(N-1):
        for i in range(11):
            for j in range(i): cl.append([-x[b][G[i]],-x[b+1][G[j]]])
print('p cnf',nv,len(cl))
for c in cl:print(*c,0)
