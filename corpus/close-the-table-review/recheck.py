"""Independent offline review of the December 19f release. Python 3.9+."""
from pathlib import Path
from collections import Counter, defaultdict
from itertools import combinations
from math import factorial, prod
from zipfile import ZipFile
import csv, hashlib, json, sys

if not __debug__:
    sys.exit("Run without -O so checks remain enabled")
root = Path(__file__).resolve().parents[2]
package = root / 'corpus/close-the-table-2026-12-19f.zip'
if (Path(__file__).resolve().parent / package.name).is_file():
    package = Path(__file__).resolve().parent / package.name
assert hashlib.sha256(package.read_bytes()).hexdigest() == '56ac4d6e4f77f0c3e2c6750622b5f21c66b050d3f44152f21bedc5543ee2d8d2'
archive = ZipFile(package)
def read(name):
    return archive.read('close_the_table/' + name).decode()
def table(name):
    return list(csv.DictReader(read('results/' + name + '.csv').splitlines()))
def valid(a, n, w, g):
    if type(a) != list or any(type(b) != list or len(b) != w or
        any(type(x) != int or not 0 <= x < n for x in b) or len(set(b)) != w for b in a):
        return False
    b = list(map(frozenset, a))
    return (len(set(b)) == len(b) and set(map(frozenset, g)) <= set(b)
            and all(len(x & y) <= 1 for x, y in combinations(b, 2)))

def refine(n, blocks, fixed=0):
    """Color refinement on incidence graph. Optionally mark each given block uniquely."""
    adj = [[] for _ in range(n + len(blocks))]
    for i,b in enumerate(blocks,n):
        for x in b:
            adj[x].append(i)
            adj[i].append(x)
    c = [0]*n + list(range(2, fixed+2)) + [1]*(len(blocks)-fixed)
    while True:
        palette = {}
        d = [palette.setdefault((v,tuple(sorted(c[j] for j in adj[i]))),len(palette))
             for i,v in enumerate(c)]
        if len(set(c)) == len(palette):
            return d
        c = d

# Controls. A symmetric triangle must keep its three indistinguishable edges.
assert len(set(refine(3, [[0,1],[1,2],[0,2]])[3:])) == 1
assert not valid([[0,1,2],[0,1,3]],4,3,[])
assert not valid([[0,1,2]],4,3,[[0,1,3]])
assert not valid([[0,True,2]],4,3,[])
hard = {'finish-'+s for s in ['64-15','64-10','81-18','97-23','97-19']}
runs = table('runs') + table('pod_runs')
assert len(set(r['run'] for r in runs)) == len(runs) == 152
counts, totals = Counter(), Counter()
solved = {}
for r in runs:
    task = r['task']
    path = 'tasks/'+task+'/tests/'
    s = json.loads(read(path+'task.json'))
    g = json.loads(read(path+'given.json')) if s['given'] else []
    a = json.loads(read('results/answers/'+r['run']+'.json'))
    assert valid(a,s['n'],s['w'],g), r['run']
    assert len(a) == int(r['valid_blocks']) and int(r['target']) == s['target']
    passed = len(a) >= s['target']
    assert passed == (r['certified']=='yes'), r['run']
    totals[passed] += 1
    if task in hard:
        exp = r.get('experiment','Mac')
        status = 'capped' if 'cost cap' in r.get('agent_note','') else ('solved' if passed else 'short')
        counts[exp,r['model'],status] += 1
        if passed and r['model']=='gpt-6.3-astra':
            solved[task] = s,g,a
print('Independent verdicts', totals)
for group,count in sorted(counts.items()):
    print(*group,count)
assert set(solved) == hard
for task,(s,g,a) in sorted(solved.items()):
    n = s['n']
    # Every automorphism preserves colors. Distinct block colors force fixed blocks.
    assert len(set(refine(n,g)[n:])) == len(g)
    classes = defaultdict(list)
    for x in range(n):
        classes[tuple(i for i,b in enumerate(g) if x in b)].append(x)
    size = prod(factorial(len(v)) for v in classes.values())
    x,y = next(v[:2] for k,v in classes.items() if k and len(v)>1)
    swap = lambda b: frozenset(y if z==x else x if z==y else z for z in b)
    assert all(swap(b)==frozenset(b) for b in g)
    other = [list(swap(b)) for b in a]
    assert valid(other,n,s['w'],g) and set(map(frozenset,a)) != set(map(frozenset,other))
    full = g + [b for b in a if set(b) not in list(map(set,g))]
    # No nonidentity permutation fixing all shown blocks preserves this completion.
    assert len(set(refine(n, full, len(g)))) == n+len(full)
    print(task, 'swap', x,y, 'point permutations = labeled completions in orbit', size)

# Rebuild the other family from the public incidence description.
# In this task the developing permutation is the identity. Reproduce the
# public label shuffle without running code from the submission archive.
s,g,a=solved['finish-64-10']
ref=json.loads(read('tasks/finish-64-10/solution/source.json'))
assert ref['orbits']['permutation']==list(range(29))
columns=ref['orbits']['seeds']
assert [order for block,order in columns]==[[i] for i in range(64)]
def words():
    from itertools import count
    from struct import unpack
    for i in count():
        yield from unpack('>8I',hashlib.sha256((ref['relabel_seed']+':'+str(i)).encode()).digest())
labels=list(range(64))
rng=words()
for k in range(64,1,-1):
    draw=next(rng)
    while draw >= (1<<32)//k*k:
        draw=next(rng)
    j=draw%k
    labels[k-1],labels[j]=labels[j],labels[k-1]
h=[[labels[x] for x,(inc,_) in enumerate(columns) if i in inc] for i in range(29)]
assert valid(h,64,9,g) and len(h)==len(a)==29
def profile(f):
    return Counter(sum(x in b for b in f) for x in range(64))
assert profile(h)=={4:59,5:5} and profile(a)=={3:1,4:57,5:6}
ordered=g+[b for b in h if set(b) not in list(map(set,g))]
assert len(set(refine(64,ordered,len(g))))==93
order=prod(factorial(m) for m in Counter(tuple(i for i,b in enumerate(g) if x in b) for x in range(64)).values())
assert order==3310859059200
print('finish-64-10 distinct profiles',profile(h),profile(a),'union lower bound',2*order)
