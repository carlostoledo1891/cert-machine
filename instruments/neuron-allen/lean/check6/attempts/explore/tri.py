import itertools, subprocess, json, sys
from fractions import Fraction as F
exec(open('zcegar.py').read().split("def separate")[0].replace("R=F(sys.argv[1]) if len(sys.argv)>1 else F(1,4)","R=F(1,4)"))
q=F(1,4)
T0=[(3*q,-q,-q),(-q,3*q,-q),(-q,-q,3*q)]
def s12(y): return (1-y[0],1-y[1],y[2])
def s13(y): return (1-y[0],y[1],1-y[2])
def s23(y): return (y[0],1-y[1],1-y[2])
tris=[T0,[s12(y) for y in T0],[s13(y) for y in T0],[s23(y) for y in T0]]
def ball(y):
    b=tuple(round(float(t)) for t in y); assert all(abs(y[i]-b[i])<=q for i in range(3)),y; return b
pts=[]
for T in tris:
    for y in T: pts.append((y,ball(y)))
    for x,z in itertools.combinations(T,2):
        m=tuple((x[i]+z[i])/2 for i in range(3)); pts.append((m,ball(m)))
print(len(pts))
print("tri+mid:", "UNSAT" if master(pts) is None else "SAT")
cent=[]
for T in tris:
    c=tuple(sum(y[i] for y in T)/3 for i in range(3)); cent.append((c,ball(c)))
print("tri+mid+cent:", "UNSAT" if master(pts+cent) is None else "SAT")
json.dump([[[str(t) for t in p],list(b)] for p,b in pts+cent],open('tri.json','w'))
