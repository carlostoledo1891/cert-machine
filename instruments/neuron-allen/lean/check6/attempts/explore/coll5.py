import numpy as np, itertools
from scipy.optimize import linprog
B=list(itertools.product([0,1],repeat=3)); par=lambda b:sum(b)%2
odd=[b for b in B if par(b)]; ev=[b for b in B if not par(b)]
def minr(seq, lams):
    # vars z1(3), z5(3), r ; minimize r s.t. z_k in ball(seq[k]) radius r, z_k=(1-l)z1+l z5
    lam=[0]+list(lams)+[1]
    A=[];bb=[]
    for k,b in enumerate(seq):
        l=lam[k]
        for i in range(3):
            row=np.zeros(7); row[i]=1-l; row[3+i]=l; row[6]=-1; A.append(row); bb.append(b[i])
            row=np.zeros(7); row[i]=-(1-l); row[3+i]=-l; row[6]=-1; A.append(row); bb.append(-b[i])
    res=linprog(np.r_[np.zeros(6),1],A_ub=np.array(A),b_ub=bb,bounds=[(None,None)]*7)
    return res.fun
best=9
grid=np.linspace(0.05,0.95,19)
for seq in itertools.product(odd,ev,odd,ev,odd):
    if len(set(seq))<5: continue
    for l in itertools.combinations(grid,3):
        m=minr(seq,l)
        if m<best-1e-9: best=m; print(round(m,4),seq,l)
