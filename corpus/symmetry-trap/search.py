"""Development search for two involutions of the same partial triple system."""
from itertools import combinations
from random import Random
from collections import Counter

import sys, json

def image(t,p):
    return tuple(sorted(p[x] for x in t))

class Space:
    def __init__(self,n=19,fix=3):
        self.n=n
        self.ps=[]
        for a in range(4):
            def move(x):
                if x<fix: return x
                return fix+((x-fix)^a)
            self.ps.append(tuple(map(move,range(n))))
        self.edges={e:1<<i for i,e in enumerate(combinations(range(n),2))}
        self.full=(1<<len(self.edges))-1
        self.bits={t:sum(self.edges[e] for e in combinations(t,2)) for t in combinations(range(n),3)}
        def options(ps):
            out=[]
            for t in self.bits:
                ts=sorted(set(image(t,p) for p in ps))
                if t!=ts[0]:continue
                m=0
                for b in ts:m|=self.bits[b]
                if m.bit_count()==3*len(ts):out.append((m,ts))
            return out
        self.given=options(self.ps)
        self.moves=[options([self.ps[0],p]) for p in self.ps]

    def solve(self,rem,j,cap):
        idx=[[] for _ in self.edges]
        for m,T in self.moves[j]:
            if m&rem!=m: continue
            x=m
            while x:
                z=x&-x
                idx[z.bit_length()-1].append((m,T))
                x-=z
        profile=sorted(len(idx[i]) for i in range(len(idx)) if rem>>i&1)
        nodes=0
        def go(r):
            nonlocal nodes
            nodes+=1
            if nodes>cap:raise TimeoutError
            if not r:return []
            best=None
            x=r
            while x:
                z=x&-x
                opts=[(m,T) for m,T in idx[z.bit_length()-1] if m&r==m]
                if not opts:return None
                if best is None or len(opts)<len(best):
                    best=opts
                    if len(best)==1:break
                x-=z
            for m,T in best:
                res=go(r^m)
                if res is not None:return T+res
        try:result=go(rem)
        except TimeoutError:result='?'
        return result, nodes,profile
