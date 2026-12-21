"""Exact-cover baseline. Reads only the two agent inputs. Python 3.10+."""
import json
from itertools import combinations
from pathlib import Path
from time import perf_counter

def complete(given, action=None, cap=200000):
    """Return a completion or None after exhaustion. A timeout is never a proof."""
    edges={e:1<<i for i,e in enumerate(combinations(range(19),2))}
    def mask(t):
        return sum(edges[e] for e in combinations(sorted(t),2))
    left=(1<<171)-1
    for t in given:
        m=mask(t)
        if m&left!=m:raise ValueError('invalid clues')
        left^=m
    index=[[] for _ in edges]
    for t in combinations(range(19),3):
        other=tuple(sorted(action[x] for x in t)) if action else t
        if other<t:continue
        group=[t] if t==other else [t,other]
        m=mask(t)|mask(other)
        if m.bit_count()!=3*len(group) or m&left!=m: continue
        bits=m
        while bits:
            low=bits&-bits
            index[low.bit_length()-1].append((m,group))
            bits^=low
    visits=0
    def search(rem):
        nonlocal visits
        if visits>=cap:raise TimeoutError
        visits+=1
        if not rem:return []
        choices=None
        bits=rem
        while bits:
            low=bits&-bits
            rows=[r for r in index[low.bit_length()-1] if r[0]&rem==r[0]]
            if not rows:return None
            if choices is None or len(rows)<len(choices):
                choices=rows
                if len(rows)==1:break
            bits^=low
        for m,group in choices:
            tail=search(rem^m)
            if tail is not None:return group+tail
        return None
    answer=search(left)
    return (given+list(map(list,answer)) if answer is not None else None),visits

if __name__=='__main__':
    import argparse
    args=argparse.ArgumentParser()
    args.add_argument('folder',type=Path)
    args.add_argument('--ignore',action='store_true')
    args.add_argument('--output',type=Path,required=True)
    a=args.parse_args()
    g=json.loads((a.folder/'given.json').read_text())
    p=json.loads((a.folder/'suggestion.json').read_text())
    if a.ignore:p=None
    start=perf_counter()
    for action in ([p,None] if p else [None]):
        try:
            answer,visits=complete(g,action)
        except TimeoutError:
            print('budget exhausted',flush=True)
            continue
        print('restricted' if action else 'free',visits,'solved' if answer else 'exhausted',perf_counter()-start)
        if answer:
            with a.output.open('x') as out:json.dump(answer,out)
            break
    else:raise SystemExit('no solution found')
