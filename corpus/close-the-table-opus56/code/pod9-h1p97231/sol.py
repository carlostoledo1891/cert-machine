import json,itertools,subprocess,sys
g=[set(b) for b in json.load(open('given.json'))]
f={}
for o in [(0,2,22),(1,7,19),(3,17,14),(5,9,15),(6,12,20)]:
    for i in range(3): f[o[i]]=o[(i+1)%3]
f[11]=16;f[16]=23;f[23]=11
f[18]=4;f[4]=24;f[24]=18
def col(a,b,c): return bool(g[a]&g[b]&g[c])
kn=[a for a in f if a<23 and f[a]<23]
canfix=[]
for q in (8,10,13,21):
    bad=[(a,b) for a,b in itertools.combinations(kn,2) if col(q,a,b)!=col(q,f[a],f[b])]
    good=sum(col(q,a,b) for a,b in itertools.combinations(kn,2))
    print(q,'fixed conflicts',len(bad),'collinear',good)
    if not bad: canfix.append(q)
traces={}
for p in range(97):
    traces.setdefault(frozenset(i for i in range(23) if p in g[i]),[]).append(p)
def attempt(fixgiven):
    s=dict(f);nx=25
    for q in (8,10,13,21):
        if q in fixgiven: s[q]=q
        else: s[q]=nx;s[nx]=nx+1;s[nx+1]=q;nx+=2
    while (38-nx)>=3 and nx<38-(2-len(fixgiven)): s[nx]=nx+1;s[nx+1]=nx+2;s[nx+2]=nx;nx+=3
    while nx<38: s[nx]=nx;nx+=1
    fx=[v for v in range(38) if s[v]==v];print('fixed',fx)
    assert sorted(s.values())==list(range(38))
    if len(fx)!=2: return None
    def orb(L):
        a=frozenset(L);b=frozenset(s[v] for v in a);c=frozenset(s[v] for v in b);return {a,b,c}
    def ok(L):
        t=frozenset(v for v in L if v<23);return len(t)<2 or t in traces
    lines=[]
    for t in set(traces)|{frozenset([i]) for i in range(23)}|{frozenset()}:
        for k in (4,5):
            e=k-len(t)
            if e>=0: lines+= [t|frozenset(c) for c in itertools.combinations(range(23,38),e)]
    seen=set();cols=[]
    pid={}
    for a,b in itertools.combinations(range(38),2):
        o=orb((a,b));pid[frozenset((a,b))]=min(tuple(sorted(x)) for x in o)
    miss=tuple(fx)
    for L in lines:
        if L in seen: continue
        o=orb(L);seen|=o
        if not all(ok(x) for x in o): continue
        ps=[frozenset(c) for x in o for c in itertools.combinations(x,2)]
        if len(set(ps))<len(ps): continue
        cv={pid[x] for x in ps}
        if miss in cv: continue
        cols.append((o,cv))
    items={}
    for i,(o,cv) in enumerate(cols):
        for x in cv: items.setdefault(x,[]).append(i+1)
    allp=set(pid.values())-{miss}
    print('cols',len(cols),'items',len(allp),'uncovered',len(allp-set(items)),flush=True)
    if allp-set(items): return None
    nv=len(cols);cl=[]
    for x,L in items.items():
        cl.append(list(L))
        # sequential AMO
        if len(L)<=5: cl+=[[-a,-b] for a,b in itertools.combinations(L,2)]
        else:
            prev=None
            for l in L:
                nv+=1;cl.append([-l,nv])
                if prev: cl+=[[-prev,nv],[-prev,-l]]
                prev=nv
    fn='s%s.cnf'%'_'.join(map(str,fixgiven))
    with open(fn,'w') as F:
        F.write('p cnf %d %d\n'%(nv,len(cl)));F.writelines(' '.join(map(str,c))+' 0\n' for c in cl)
    r=subprocess.run(['timeout','60','kissat','-q',fn],capture_output=True,text=True).stdout
    print(r[:20].strip().split('\n')[0],flush=True)
    T=[int(t) for l in r.splitlines() if l.startswith('v') for t in l.split()[1:]]
    if not T: return None
    Ls=[L for i,(o,_) in enumerate(cols) if T[i]>0 for L in o]
    print('lines',len(Ls))
    tr={k:list(v) for k,v in traces.items()};B=[set() for _ in range(38)]
    for L in sorted(Ls,key=lambda L:-len([v for v in L if v<23])):
        p=tr[frozenset(v for v in L if v<23)].pop()
        for v in L:B[v].add(p)
    return B
for k in (2,1,0):
    for fg in itertools.combinations(canfix,k):
        B=attempt(fg)
        if B:
            assert all(len(b)==11 and b<=set(range(97)) for b in B) and all(len(a&b)<=1 for a,b in itertools.combinations(B,2)) and all(B[i]==g[i] for i in range(23)) and len(B)==38
            json.dump([sorted(b) for b in B],open('answer.json','w'));print('SOLVED');sys.exit()
