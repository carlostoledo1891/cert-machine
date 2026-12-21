"""Exact replay from the puzzle alone. Does not call the discovery solver or grader."""
import json
from pathlib import Path
from collections import Counter
from itertools import combinations
from functools import lru_cache

ROOT=Path(__file__).resolve().parent
N=19
PAIRS=frozenset(combinations(range(N),2))

def require(condition,why):
    if not condition: raise ValueError(why)

def perm(k):
    require(type(k) is int and k in (1,2),'bad action')
    return tuple(range(3))+tuple(3+4*i+((j+k)%2 if k==1 and j<2 else
        2+(j-1)%2 if k==1 else (j+2)%4) for i in range(4) for j in range(4))

def pairs(t):
    return frozenset(combinations(sorted(t),2))

def mapped(t,p):
    return tuple(sorted(p[x] for x in t))

def validated(given):
    blocks=set()
    remaining=set(PAIRS)
    for t in given:
        require(len(t)==3 and all(type(x)==int and 0<=x<N for x in t)
                and len(set(t))==3 and pairs(t)<=remaining,'bad given triple or repeated pair')
        remaining-=pairs(t)
        blocks.add(tuple(sorted(t)))
    return blocks,frozenset(remaining)

def analyze(given,p):
    blocks,remaining=validated(given)
    require(sorted(p)==list(range(N)) and all(p[p[i]]==i for i in range(N))
            and sum(i==x for i,x in enumerate(p))==3,'wrong point cycles')
    require({mapped(t,p) for t in blocks}==blocks and all(mapped(t,p)!=t for t in blocks),
            'not a fixed-block-free action on the givens')
    # An invariant extension must take a whole orbit when covering any open pair.
    # Reconstruct its possible orbits by considering all possible third points.
    options={}
    for e in sorted(remaining):
        possibilities=set()
        for z in range(N):
            if z in e:continue
            t=(*e,z)
            a,b=pairs(t),pairs(mapped(t,p))
            if a!=b and a&b:continue
            if a|b<=remaining:possibilities.add(a|b)
        # A pair set for one or two edge-disjoint triangles determines those triangles.
        options[e]=sorted(possibilities,key=lambda x:tuple(sorted(x)))
    profile=Counter(map(len,options.values()))
    require(0 not in profile,'local contradiction')
    @lru_cache(None)
    def count(left):
        if not left:return 1
        best=None
        for e in sorted(left):
            rows=[r for r in options[e] if r<=left]
            if not rows:return 0
            if best is None or len(rows)<len(best):
                best=rows
                if len(rows)==1:break
        return sum(count(left-r) for r in best)
    total=count(remaining)
    return dict(count=total,states=count.cache_info().misses,
                profile=sorted([k,v] for k,v in profile.items()))

def verify(bank):
    signatures=set()
    proof={}
    for item in bank:
        key=item['id']
        require(key not in proof,'duplicate ID')
        g=item['given']
        validated(g)
        signature=tuple(sorted(sum(i in t for t in g) for i in range(N)))
        require(signature not in signatures,'possible repeated puzzle')
        signatures.add(signature)
        k=item['extends']
        a=analyze(g,perm(k))
        b=analyze(g,perm(3-k))
        require(a['profile']==b['profile'],'different initial option histograms')
        require(a['count']>0 and b['count']==0,'incorrect cue classification')
        proof[key]=dict(shown=len(g),degree=list(signature),support=a,trap=b)
    return proof

if __name__=='__main__':
    result=verify(json.loads((ROOT/'bank.json').read_text()))
    print(json.dumps(result,indent=2))
