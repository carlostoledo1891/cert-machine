"""Information for A's writer, not a calibration item and not B: a stress of verifier A on random untrained networks
whose biases are placed near the unit boundaries at x (so units straddle), n up to NMAX and m up to MMAX. Each
certificate goes through A's self-check, and each CERTIFIED box is sampled on a 5^n grid (corners included); a
refusal, a self-check that does not accept, or a wrong grid point is printed under "bad".
Usage: stress.py N OFFSET NMAX MMAX
"""
import sys, json, random, itertools, time  # time.time only measures this script's wall clock, not A
import os
RV=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, RV); sys.path.insert(0, RV+"/calib")
from flint import fmpq
from netform import parse_export, parse_query
from forward import forward, correct
from verify import verify, to_json
from qnum import qs, Q
import selfcheck
from nets import U, export_text
from collections import Counter

def r8(v):  # nearest multiple of 1/8
    return fmpq(int((v*8 + fmpq(1,2)).floor()), 8) if hasattr(v,'floor') else v

def gen(seed, wv, nmax=4, mmax=6):
    rng = random.Random(seed)
    nl = ("G","S") if wv else ("RELU","HAT")
    kinds = ("circuit","logit","logits") if wv else ("logit","logits")
    while True:
        n = rng.randint(1,nmax); kind = rng.choice(kinds)
        C = rng.randint(2,3) if kind=="logits" else 1
        m = rng.randint(C+1 if kind=="logits" else 1, mmax)
        x = [fmpq(rng.randint(0,8),8) for _ in range(n)]
        units=[]; h=[]
        for k in range(m):
            is_logit=(kind=="logits" and k>=m-C) or (kind=="logit" and k==m-1)
            if kind=="circuit" and k==m-1: act=rng.choice(nl)
            elif is_logit: act="LINEAR" if rng.random()<0.7 else rng.choice(nl)
            else: act=rng.choice(nl) if rng.random()<0.85 else "LINEAR"
            a=[] if (wv and act=="LINEAR") else [(j, fmpq(rng.choice([z for z in range(-16,17) if z]),8)) for j in range(n) if rng.random()<0.7]
            v=[(j, fmpq(rng.choice([z for z in range(-16,17) if z]),8)) for j in range(k) if rng.random()<0.6]
            t0 = sum((w*x[i] for i,w in a), fmpq(0)) + sum((w*h[j] for j,w in v), fmpq(0))
            target = rng.choice([fmpq(0), fmpq(1), fmpq(1,2)]) if act in ("G","HAT") else fmpq(0)
            c = -t0 + target + fmpq(rng.randint(-2,2),8)
            c = fmpq(int((c*8).floor()),8)
            from units import act_value
            h.append(act_value(act, sum((w*x[i] for i,w in a), fmpq(0)) + sum((w*h[j] for j,w in v), fmpq(0)) + c))
            units.append(U(act,[(i,qs(w)) for i,w in a],[(j,qs(w)) for j,w in v],qs(c)))
        out={"kind":"circuit"} if kind=="circuit" else ({"kind":"logit","unit":m-1} if kind=="logit" else {"kind":"logits","units":list(range(m-C,m))})
        text=export_text(n,units,out)
        net=parse_export(text.encode())
        if net.cls==("WV" if wv else "RV"): break
    clip = rng.random()<0.5
    eps = rng.choice(["1/16","1/8","1/4","1/2"]) if clip else rng.choice(["1/16","1/8","1/4","1/2","1"])
    hh=forward(net,x)
    if net.kind=="circuit": label=int(hh[m-1])
    elif net.kind=="logit": z=hh[m-1]; label=1 if z>0 else (0 if z<0 else rng.randint(0,1))
    else:
        zs=[hh[k] for k in net.out_units]; b=max(zs); label=zs.index(b) if zs.count(b)==1 else rng.randrange(C)
    q={"format":"rv-query/1","id":str(seed),"network_sha256":net.sha256,"x":[qs(v) for v in x],"eps":eps,"clip":clip,"label":label}
    return text,net,q

def probe(net,q,k=4):
    Qy=parse_query(q,net)
    axes=[[Qy.lo[i]+(Qy.hi[i]-Qy.lo[i])*fmpq(j,k) for j in range(k+1)] for i in range(net.n)]
    return sum(1 for y in itertools.product(*axes) if not correct(net,forward(net,list(y)),Qy.label))

N=int(sys.argv[1]); off=int(sys.argv[2]); NMAX=int(sys.argv[3]); MMAX=int(sys.argv[4])
cnt=Counter(); nodes=Counter(); bad=[]
t=time.time()
for s in range(off, off+N):
    wv = s%2==0
    text,net,q=gen("stress-%d"%s, wv, NMAX, MMAX)
    c=to_json(verify(net,q,cpu_cap_ns=60*10**9))
    sc=selfcheck.check(text.encode(),q,c)
    cnt[(c["verifier"],c["verdict"])]+=1
    nodes[min(c["stats"]["nodes"],50)//5*5]+=1
    if c["verdict"]=="REFUSED" or sc[0]!="ACCEPT":
        bad.append((s,c["verdict"],c["refusal"],sc))
    elif c["verdict"]=="CERTIFIED":
        p=probe(net,q)
        if p: bad.append((s,"PROBE",p))
print(dict(cnt)); print(sorted(nodes.items())); print("bad",len(bad), bad[:10]); print("secs", int(time.time()-t))
