import json,sys,itertools,subprocess,random
# type A: sum f=5, exactly one more missing pair; f-points disjoint
G=[sorted(b) for b in json.load(open("given.json"))]
P=range(64);N=12
D=[[i for i in range(17) if p in G[i]] for p in P]
d=[len(x) for x in D]
def cands():
    c=[p for p in P if 4 not in D[p] and 14 not in D[p]]
    res=[]
    def rec(k,ch,used):
        if len(ch)==5:
            # new slots in f lines =25-traces; olds uncovered = 15-traces
            t=len(used)
            if t in(14,15): res.append(list(ch))
            return
        for a in range(k,len(c)):
            s=set(D[c[a]])
            if s&used: continue
            u=used|s
            if len(u)+4*(4-len(ch))<14: continue
            rec(a+1,ch+[c[a]],u)
    rec(0,[],set())
    return res
def encode(F,anchor=4):
    nv=[0];cl=[]
    def new(): nv[0]+=1; return nv[0]
    x={(p,j):new() for p in P for j in range(N)}
    if F is None:
        f={p:new() for p in P}
        for p in P:
            if 4 in D[p] or 14 in D[p]: cl.append([-f[p]])
    else: f=None
    old_unc=None
    def amo(L):
        for a,b in itertools.combinations(L,2): cl.append([-a,-b])
    def card(L,k): # exactly k, sequential counter
        n=len(L)
        if k==0:
            for l in L: cl.append([-l])
            return
        s=[[new() for _ in range(k+1)] for _ in range(n)]
        for i in range(n):
            for t in range(k+1):
                # s[i][t] <-> at least t+1 among first i+1
                a=s[i-1][t] if i else None
                b=s[i-1][t-1] if i and t else (True if t==0 else None)
                S=s[i][t];l=L[i]
                # S = a or (l and b)
                if a: cl.append([-a,S])
                if b is True: cl.append([-l,S]); cl.append([-S,l]+([a] if a else []))
                elif b: 
                    cl.append([-l,-b,S]); cl.append([-S,l]+([a] if a else [])); cl.append([-S,b]+([a] if a else []))
                else: cl.append([-S]+([a] if a else []))
        cl.append([s[-1][k-1]]); cl.append([-s[-1][k]])
    fs=set(F)
    m={}
    cov=set(i for p in F for i in D[p])
    unc=[i for i in range(17) if i not in cov and i not in(4,14)]
    for p in P:
        k=4-d[p]+(p in fs); card([x[p,j] for j in range(N)],k)
    # missing elements
    if unc:
        mj=[new() for j in range(N)]; amo(mj); cl.append(mj[:])
    for i in range(17):
        for j in range(N):
            L=[x[p,j] for p in G[i]]; amo(L)
            if i in unc: cl.append(L+[mj[j]]); [cl.append([-mj[j],-l]) for l in L]
            else: cl.append(L)
    if not unc: mj=[new() for j in range(N)]; card(mj,2)
    for j in range(N):
        L=[x[p,j] for p in F]+[mj[j]]; amo(L); cl.append(L)
        # b>=4-degree nothing; block size
        card([x[p,j] for p in P],9)
    for j,k in itertools.combinations(range(N),2):
        ys=[]
        for p in P:
            if d[p]-(p in fs)>=3: 
                if d[p]-(p in fs)>=3: continue
            y=new(); cl+= [[-y,x[p,j]],[-y,x[p,k]],[y,-x[p,j],-x[p,k]]]; ys.append(y)
        amo(ys)
        if unc: cl.append(ys)
        else: cl.append(ys+[mj[j]]); cl.append(ys+[mj[k]]); [cl.append([-mj[j],-mj[k],-y]) for y in ys]
    # symmetry: anchor block partitions new elements
    j=0
    for p in sorted(G[anchor],key=lambda p:d[p]):
        for t in range(4-d[p]): cl.append([x[p,j]]); j+=1
    assert j==12
    return nv[0],cl,x
def solve(F,anchor,tl,seed,name):
    n,cl,x=encode(F,anchor)
    with open(name,"w") as h:
        h.write(f"p cnf {n} {len(cl)}\n"); h.writelines(" ".join(map(str,c))+" 0\n" for c in cl)
    r=subprocess.run(["kissat","-q",f"--time={tl}",f"--seed={seed}",name],capture_output=True,text=True)
    if r.returncode==20: return "UNSAT"
    if r.returncode!=10: return "TO"
    T=set(int(v) for l in r.stdout.splitlines() if l[0]=="v" for v in l.split()[1:])
    fam=G+[[p for p in P if x[p,j] in T] for j in range(N)]
    assert len(fam)==29 and all(len(b)==9 for b in fam) and all(len(set(a)&set(b))<2 for a,b in itertools.combinations(fam,2))
    json.dump(fam,open("answer.json","w")); return "SAT"
if __name__=="__main__":
    C=cands()
    if sys.argv[1]=="c":
        print([p for p in P if 4 in D[p] or 14 in D[p]]); print(sorted(d)); print(len(C)); 
        from collections import Counter
        print(Counter(tuple(sorted(d[p] for p in F)) for F in C)); print(C[:5]); sys.exit()
    w=int(sys.argv[1]);tl=int(sys.argv[2]);import time,os
    random.seed(1);random.shuffle(C)
    for q,F in enumerate(C):
        if q%2!=w: continue
        t=time.time();r=solve(F,4,tl,1,f"w{w}.cnf");print(q,F,[d[p] for p in F],r,round(time.time()-t,1),flush=True)
        if r=="SAT": open("done","w").write("1")
        if os.path.exists("done"): break
