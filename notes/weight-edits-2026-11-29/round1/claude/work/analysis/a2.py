import json, statistics as st
from fractions import Fraction
from math import comb
R='/Users/carlostoledo/Projects/cert-machine/'
pp=json.load(open(R+'certs/qwen-self-rewriting-stage3.json'))['per_problem']
ids=list(pp['A'])
ok=lambda a,i: pp[a][i]['py']=='CORRECT'
fin=lambda a,i: pp[a][i]['finish']=='stop'
tok=lambda a,i: pp[a][i]['tokens']
def sign_p(up,down):
    k=up+down; return sum(comb(k,j) for j in range(up,k+1))/2**k
for X,Y in (('A','B'),('A','C')):
    print('==',Y,'vs',X)
    sh=sum(tok(Y,i)<tok(X,i) for i in ids); lo=sum(tok(Y,i)>tok(X,i) for i in ids)
    print(' all 490: shorter',sh,'longer',lo,'p(shorter)',sign_p(sh,lo))
    print(' sum tokens ratio', sum(tok(Y,i) for i in ids)/sum(tok(X,i) for i in ids))
    print(' X fin & Y cut',sum(fin(X,i) and not fin(Y,i) for i in ids),' X cut & Y fin',sum(not fin(X,i) and fin(Y,i) for i in ids))
    for lo_,hi in ((0,4000),(4000,8000),(8000,12000),(12000,16384)):
        s=[i for i in ids if fin(X,i) and fin(Y,i) and lo_<tok(X,i)<=hi]
        if s and Y=='B':
            print('  X-length bin',lo_,hi,'n',len(s),'sum ratio %.3f'%(sum(tok(Y,i) for i in s)/sum(tok(X,i) for i in s)),'median ratio %.3f'%st.median(tok(Y,i)/tok(X,i) for i in s),'accX',sum(ok(X,i) for i in s),'accY',sum(ok(Y,i) for i in s))
# Among A-finished problems (any Y status), B tokens capped vs A
s=[i for i in ids if fin('A',i)]
print('A-finished n',len(s),'sum B/A',sum(tok('B',i) for i in s)/sum(tok('A',i) for i in s),'B correct',sum(ok('B',i) for i in s),'A correct',sum(ok('A',i) for i in s))
s=[i for i in ids if fin('B',i)]
print('B-finished n',len(s),'sum A/B',sum(tok('A',i) for i in s)/sum(tok('B',i) for i in s))
# C: correctness vs tokens for problems easy (A correct)
s=[i for i in ids if fin('C',i)]
print('C finished: correct among <=16384', sum(ok('C',i) for i in s if tok('C',i)<=16384), len([i for i in s if tok('C',i)<=16384]))
print('C finished: correct among >16384', sum(ok('C',i) for i in s if tok('C',i)>16384), len([i for i in s if tok('C',i)>16384]))
# C: tokens on problems both A and B correct (easy)
e=[i for i in ids if ok('A',i) and ok('B',i)]
print('easy (A&B correct) n',len(e),'C correct',sum(ok('C',i) for i in e),'C mean tok',st.mean(tok('C',i) for i in e),'A mean',st.mean(tok('A',i) for i in e),'B mean',st.mean(tok('B',i) for i in e))
# fraction of C tokens spent on problems C got wrong / cut
tot=sum(tok('C',i) for i in ids)
print('C tokens share: correct',sum(tok('C',i) for i in ids if ok('C',i))/tot,' cut',sum(tok('C',i) for i in ids if not fin('C',i))/tot,' finished-wrong',sum(tok('C',i) for i in ids if fin('C',i) and pp['C'][i]['py']=='WRONG')/tot)
