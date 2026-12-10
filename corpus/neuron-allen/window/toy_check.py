# toy_check.py -- outcome-blind preflight for PREREG-3.draft.md (toy parameters only, no Allen file). Standard library only. MIT.
# Run: python3 -I toy_check.py
from fractions import Fraction as F
import random
def step(C,G,dt,I,V): return V + dt/C*(I-G*V)
def lean_run(C,G,dt,th,n,I,T):
    # transcription of Discrete.lean `next`, state (V,s); returns list of states run 0..T
    st=[(F(0),0)]
    for _ in range(T):
        V,s=st[-1]
        if s==0:
            if th<V: st.append((step(C,G,dt,I,F(0)),0) if n==0 else (F(0),n))
            else: st.append((step(C,G,dt,I,V),0))
        elif s==1: st.append((step(C,G,dt,I,V),0))
        else: st.append((V,s-1))
    return st
def lean_spikes(C,G,dt,th,n,I,T):
    st=lean_run(C,G,dt,th,n,I,T); return [k for k,(V,s) in enumerate(st) if s==0 and V>th]
def sdk_spikes(C,G,dt,th,n,I,N):
    v0=F(0);t=0;sp=[]
    while t<N:
        v1=step(C,G,dt,I,v0)
        if v1>th: sp.append(t); v0=F(0); t+=n+1
        else: v0=v1; t+=1
    return sp
def K_closed(C,G,dt,th,I,cap=10**4):
    q=1-dt*G/C
    for k in range(1,cap):
        if I/G*(1-q**k)>th: return k
    return None
def count_closed(K,n,N): return 0 if K is None or K>N else 1+(N-K)//(n+K)
def R(C,G,dt,th,N): q=1-dt*G/C; return th*G/(1-q**N)

ex=[("Ex1",F(1),F(1,2),F(1),F(1),2,F(3,4)),("Ex2",F(1),F(1,2),F(1),F(1),3,F(5,8)),("Ex3 (n=0)",F(1),F(1,2),F(1),F(1),0,F(3,4)),
    ("Ex4 boundary I=R_2",F(1),F(1,2),F(1),F(1),2,F(2,3))]
for name,C,G,dt,th,n,I in ex:
    st=lean_run(C,G,dt,th,n,I,12)
    print(name,"q=",1-dt*G/C,"states:",[(str(V),s) for V,s in st])
    ls=lean_spikes(C,G,dt,th,n,I,12); K=K_closed(C,G,dt,th,I)
    print("  lean spikes 1..12:",ls,"K=",K,"p=n+K=",n+K)
    print("  sdk grid spikes N=12:",sdk_spikes(C,G,dt,th,n,I,12))
    print("  counts N=0..12 lean:",[sum(1 for k in ls if 1<=k<=N) for N in range(13)])
    print("  counts closed      :",[count_closed(K,n,N) for N in range(13)])
    print("  counts sdk(N)      :",[len(sdk_spikes(C,G,dt,th,n,I,N)) for N in range(13)])
    print("  variant p+1        :",[0 if N<K else 1+(N-K)//(n+K+1) for N in range(13)])
    print("  variant p-1        :",[0 if N<K else 1+(N-K)//max(1,n+K-1) for N in range(13)])
    print("  variant window N-1 :",[0 if N-1<K else 1+(N-1-K)//(n+K) for N in range(13)])
print("R_N, C=1,G=1/2,dt=1,th=1:",[str(R(F(1),F(1,2),F(1),F(1),N)) for N in range(1,6)])
# randomized
rnd=random.Random(1); bad=0; cases=0
for _ in range(3000):
    C=F(rnd.randint(1,9)); G=F(rnd.randint(1,9),rnd.randint(1,9)); dt=F(rnd.randint(1,9),rnd.randint(1,9))
    a=dt*G/C
    if not (0<a<1): continue
    th=F(rnd.randint(1,20),rnd.randint(1,9)); n=rnd.choice([0,1,2,3,7]); I=th*G*F(rnd.randint(50,400),100)
    if rnd.random()<.15: I=R(C,G,dt,th,rnd.randint(1,6))
    T=rnd.randint(1,80)
    ls=lean_spikes(C,G,dt,th,n,I,T); K=K_closed(C,G,dt,th,I,cap=T+2)
    for N in range(T+1):
        c=sum(1 for k in ls if 1<=k<=N)
        if c!=count_closed(K,n,N): bad+=1
        if c!=len(sdk_spikes(C,G,dt,th,n,I,N)): bad+=1
        if N>=1 and ((c>=1)!=(I>R(C,G,dt,th,N))): bad+=1
        cases+=1
    if ls and any((k-K)%(n+K) for k in ls): bad+=1
    if ls and sorted(ls)!=[K+m*(n+K) for m in range(len(ls))]: bad+=1
print("random cases",cases,"mismatches",bad)
