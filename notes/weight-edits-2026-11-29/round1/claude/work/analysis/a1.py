import json, statistics as st, sys
R='/Users/carlostoledo/Projects/cert-machine/'
cert=json.load(open(R+'certs/qwen-self-rewriting-stage3.json'))
pp=cert['per_problem']
ids=list(pp['A'])
def ok(arm,i): return pp[arm][i]['py']=='CORRECT'
def fin(arm,i): return pp[arm][i]['finish']=='stop'
def tok(arm,i): return pp[arm][i]['tokens']
print('keys', list(pp['C'][ids[0]].keys()))
for arm in 'ABC':
    t=[tok(arm,i) for i in ids]
    print(arm,'mean',st.mean(t),'median',st.median(t),'correct',sum(ok(arm,i) for i in ids),'fin',sum(fin(arm,i) for i in ids))
# C truncated at 16384
cC16=sum(1 for i in ids if ok('C',i) and tok('C',i)<=16384)
print('C correct within 16384 tokens:',cC16, ' A correct:',sum(ok('A',i) for i in ids))
# both finished in A and C: tokens & accuracy
both=[i for i in ids if fin('A',i) and fin('C',i)]
print('finished in both A,C:',len(both),'A acc',sum(ok('A',i) for i in both),'C acc',sum(ok('C',i) for i in both))
print(' tokens A mean',st.mean(tok('A',i) for i in both),'C mean',st.mean(tok('C',i) for i in both))
print(' median ratio C/A',st.median(tok('C',i)/tok('A',i) for i in both))
print(' C shorter count',sum(tok('C',i)<tok('A',i) for i in both))
both=[i for i in ids if fin('A',i) and fin('B',i)]
print('finished in both A,B:',len(both),'A acc',sum(ok('A',i) for i in both),'B acc',sum(ok('B',i) for i in both))
print(' tokens A mean',st.mean(tok('A',i) for i in both),'B mean',st.mean(tok('B',i) for i in both),'median ratio',st.median(tok('B',i)/tok('A',i) for i in both), 'B shorter',sum(tok('B',i)<tok('A',i) for i in both))
# C distribution by tokens bins
bins=[0,2000,4000,8000,16384,24000,32768,10**9]
for lo,hi in zip(bins,bins[1:]):
    s=[i for i in ids if lo<tok('C',i)<=hi]
    if s: print('C tok',lo,hi,'n',len(s),'correct',sum(ok('C',i) for i in s),'fin',sum(fin('C',i) for i in s))
# C cut: what did A/B do on those
cut=[i for i in ids if not fin('C',i)]
print('C cut n',len(cut),'A correct on them',sum(ok('A',i) for i in cut),'B correct',sum(ok('B',i) for i in cut))
# C wrong & finished
wf=[i for i in ids if fin('C',i) and pp['C'][i]['py']=='WRONG']
print('C finished wrong',len(wf),'A correct on them',sum(ok('A',i) for i in wf),'B correct',sum(ok('B',i) for i in wf), 'mean tok',st.mean(tok('C',i) for i in wf))
cf=[i for i in ids if fin('C',i) and ok('C',i)]
print('C finished correct',len(cf),'mean tok',st.mean(tok('C',i) for i in cf),'median',st.median(tok('C',i) for i in cf))
print('C refused',[ (i,pp['C'][i]['pred']) for i in ids if pp['C'][i]['py']=='REFUSED'][:40])
