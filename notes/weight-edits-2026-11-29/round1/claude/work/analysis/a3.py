import json
from math import comb
R='/Users/carlostoledo/Projects/cert-machine/'
pp=json.load(open(R+'certs/qwen-self-rewriting-stage3.json'))['per_problem']
ids=list(pp['A'])
ok=lambda a,i: pp[a][i]['py']=='CORRECT'
tok=lambda a,i: pp[a][i]['tokens']
def sp(u,d):
    k=u+d; return sum(comb(k,j) for j in range(u,k+1))/2**k
for X,Y in (('A','B'),('A','C')):
    e=[i for i in ids if ok(X,i) and ok(Y,i)]
    u=sum(tok(Y,i)<tok(X,i) for i in e); d=sum(tok(Y,i)>tok(X,i) for i in e)
    print(Y,'vs',X,'both correct n',len(e),'sum ratio %.4f'%(sum(tok(Y,i) for i in e)/sum(tok(X,i) for i in e)),'Y shorter',u,'longer',d,'p(Y shorter) %.3g'%sp(u,d),'p(Y longer) %.3g'%sp(d,u))
