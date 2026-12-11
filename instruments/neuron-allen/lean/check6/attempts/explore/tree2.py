import subprocess, sys, json, itertools
from fractions import Fraction as F
exec(open('tree.py').read().split("nodes=[0]")[0].replace("CORE=json.load(open(sys.argv[1]))","CORE=json.load(open('tri.json'))[:24]"))
# points: tri t: vertices 6t,6t+1,6t+2 ; midpoints 6t+3 (x,y) 6t+4 (x,z) 6t+5 (y,z)
def vlits(k,st):
    if st=='h1': return [('g>0',k),('g<=1',k),('l>0',k,1),('l<=1',k,1)]
    return [('g<=0',k) if st=='h0lo' else ('g>1',k),('l>0',k,0),('l<=1',k,0)]
TRICASES=[]
for on in range(3):
    others=[i for i in range(3) if i!=on]
    for lo in others:
        st={on:'h1',lo:'h0lo',[o for o in others if o!=lo][0]:'h0hi'}
        TRICASES.append(st)
nodes=[0]
def build(base,state,tris_left):
    nodes[0]+=1
    if nodes[0]%200==0: print("nodes",nodes[0],file=sys.stderr,flush=True)
    if tris_left:
        # choose triangle whose 6 cases close most
        best=None
        for t in tris_left:
            cands=[sum((vlits(6*t+i,st[i]) for i in range(3)),[]) for st in TRICASES]
            r=checks(base,cands)
            if best is None or sum(r)>sum(best[1]): best=(t,r,cands)
        t,r,cands=best
        kids=[]
        for ci,(st,closed,lits) in enumerate(zip(TRICASES,r,cands)):
            ns=dict(state); ns.update({6*t+i:st[i] for i in range(3)})
            kids.append((ci,lits,('leaf',) if closed else build(base+lits,ns,[x for x in tris_left if x!=t])))
        return ('tri',t,kids)
    cands=[]
    for k in range(len(pts)):
        br=branches(k,state)
        if br: cands.append((k,br))
    allb=[b for (k,br) in cands for (_,b) in br]
    res=checks(base,[[]]+allb)
    if res[0]: return ('leaf',)
    i=1; best=None
    for (k,br) in cands:
        r=res[i:i+len(br)]; i+=len(br)
        key=(sum(r), 1 if state.get(k) is not None else 0)
        if best is None or key>best[0]: best=(key,k,br,r)
    _,k,br,r=best
    kids=[]
    for (lab,b),closed in zip(br,r):
        ns=dict(state); ns[k]=lab
        kids.append((lab,b,('leaf',) if closed else build(base+b,ns)))
    return ('split',k,kids)
import functools
_b=build
def build_wrap(base,state,tris_left=()):
    return _b(base,state,list(tris_left))
build=lambda base,state,tris_left=(): _b(base,state,list(tris_left))
T=build([],{},[0,1,2,3])
def count(t): return 1 if t[0]=='leaf' else sum(count(c[2]) for c in t[2])
print("leaves",count(T),"nodes",nodes[0])
json.dump(T,open('tree_tri.json','w'))
