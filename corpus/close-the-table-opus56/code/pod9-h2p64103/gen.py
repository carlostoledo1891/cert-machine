# Z3-invariant linear space on 29 points: orbits (o,i)=3*o+i, o<9; fixed 27,28 (pair missing)
import sys,random,subprocess,itertools
seed=int(sys.argv[1]); random.seed(seed)
s=lambda p:p if p>=27 else p//3*3+(p+1)%3
im=lambda B:tuple(sorted(map(s,B)))
def orb(B):
    B=tuple(sorted(B)); r=[B]; C=im(B)
    while C!=B: r.append(C); C=im(C)
    return r
def pairs(bl): return [q for B in bl for q in itertools.combinations(B,2)]
base=[(0,1,2),(0,3,6,9,12),(0,15,18,21,24)]
forced=[B for b in base for B in orb(b)]
cov=set(pairs(forced)); assert len(cov)==len(pairs(forced))
cov.add((27,28))
rep={}
for q in itertools.combinations(range(29),2): rep[q]=min(orb(q))
items=sorted({rep[q] for q in rep if q not in cov})
cols=[];seen=set()
for B in itertools.combinations(range(29),4):
    if B in seen: continue
    O=orb(B); seen.update(O)
    P=pairs(O)
    if len(set(P))<len(P) or any(q in cov for q in P): continue
    cols.append((O,{rep[q] for q in P}))
random.shuffle(cols)
by={i:[] for i in items}
for k,(O,R) in enumerate(cols):
    for i in R: by[i].append(k+1)
n=len(cols); cl=[]
random.shuffle(items)
for i in items:
    L=by[i]; cl.append(L[:])
    # sequential AMO
    m=len(L); a=[n+j+1 for j in range(m-1)]; n+=m-1
    for j in range(m-1):
        cl.append([-L[j],a[j]]); cl.append([-L[j+1],-a[j]])
        if j: cl.append([-a[j-1],a[j]])
f=f'c{seed}.cnf'
with open(f,'w') as h:
    h.write(f'p cnf {n} {len(cl)}\n'); h.writelines(' '.join(map(str,c))+' 0\n' for c in cl)
out=subprocess.run(['kissat','-q',f'--seed={seed}','--sat','--time=250',f],capture_output=True,text=True).stdout
if 's SAT' not in out: print(seed,'items',len(items),'cols',len(cols),out[:30]); sys.exit()
T={int(x) for l in out.splitlines() if l[0]=='v' for x in l.split()[1:]}
bl=forced+[B for k,(O,R) in enumerate(cols) if k+1 in T for B in O]
print(seed,'FOUND',len(bl),flush=True)
open(f'd{seed}.txt','w').write(f'{len(bl)}\n'+''.join(f"{len(B)} {' '.join(map(str,B))}\n" for B in bl))
