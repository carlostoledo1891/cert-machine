"""Verify every plain-text witness, orbit development, Lean mask and numerical bound."""
import collections
import csv
import itertools
import json
import re
from pathlib import Path
from math import comb

if not __debug__:
    raise RuntimeError("Run Python without optimization")

ROOT = Path(__file__).resolve().parent
SEEDS = json.loads((ROOT / 'seeds.json').read_text())


def develop(entry, n, b):
    """Expand each seed in its specified column order."""
    perm = entry['permutation']
    assert sorted(perm) == list(range(b))
    out = [None] * n
    for seed, order in entry['seeds']:
        block = set(seed)
        assert len(block) == len(seed) and block <= set(range(b)) and order
        for j in order:
            assert 0 <= j < n and out[j] is None
            out[j] = block
            block = {perm[i] for i in block}
        assert block == set(seed)
    assert None not in out
    return [''.join('1' if i in block else '0' for block in out) for i in range(b)]


def distances(rows, n, w, b):
    assert len(rows) == len(set(rows)) == b
    assert all(len(row) == n and set(row) == set('01') and row.count('1') == w for row in rows)
    hist = collections.Counter(sum(x != y for x, y in zip(a, c))
                               for a, c in itertools.combinations(rows, 2))
    assert min(hist) >= 2*w-2
    return hist


def check(row, alternate=False):
    n, d, w, b = [int(row[t]) for t in ('n', 'd', 'w', 'optimum')]
    assert d == 2*w-2
    filename = 'alternate97.txt' if alternate else f'a{n}.{d}.{w}.{b}'
    words = (ROOT / filename).read_text().splitlines()
    assert words == develop(SEEDS['alt' if alternate else str(n)], n, b)
    hist = distances(words, n, w, b)
    lean = ROOT / 'lean' / ('Designs.lean' if alternate else f'W{w}.lean')
    src = lean.read_text()
    if not alternate:
        src = src.split(f'namespace A{n}\n')[1].split(f'end A{n}\n')[0]
        assert f'theorem optimum : Optimal {n} {w} {b}' in src
    assert list(map(int, re.search(r'#\[([0-9,]+)\]', src).group(1).split(','))) == [
        int(a[::-1], 2) for a in words]
    if alternate:
        assert hist == {20: 703}
        return
    assert hist[d] == int(row['min_distance_pairs'])
    assert hist[d+2] == int(row['disjoint_pairs'])
    q, r = divmod(w*(b+1), n)
    required, available = n*comb(q, 2) + q*r, comb(b+1, 2)
    assert required > available
    assert (required, available) == tuple(int(row[k]) for k in ('next_required','next_available'))
    if n == 94:
        blocks = [{i for i, x in enumerate(col) if x == '1'} for col in zip(*words)]
        assert blocks[:2] == [{0,1,2}, {3,4,5}]
        assert all(len(x)==4 for x in blocks[2:])
        edges = [e for c in blocks[2:] for e in itertools.combinations(sorted(c), 2)]
        assert len(edges) == len(set(edges)) == 552
        assert set(itertools.combinations(range(34),2)) - set(edges) == {
            (0,1),(0,2),(1,2),(3,4),(3,5),(4,5),(0,3),(1,4),(2,5)}
        for bad in ([words[1]]+words[1:], ['0'*n]+words[1:]):
            try:
                distances(bad,n,w,b)
            except AssertionError:
                continue
            raise AssertionError("A corrupted witness passed")
    print(f'A({n},{d},{w}) = {b}   pairs {dict(sorted(hist.items()))}   '
          f'one more word would require {required} > {available}')
    return sum(hist.values())


if __name__ == '__main__':
    with (ROOT/'table.csv').open() as stream:
        table = list(csv.DictReader(stream))
    assert [int(row['n']) for row in table] == [64,65,*range(76,83),*range(86,100)]
    total = sum(check(row) for row in table)
    check(next(row for row in table if row['n']=='97'), True)
    print(f'PASS   {len(table)} optima   {total} primary pairs   703 alternate pairs')
