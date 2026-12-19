#!/usr/bin/env python3
"""Is the 81-point code of this package the classical one?

The classical maximum code with these parameters is the set of 36 lines of the projective plane
PG(2,9) that miss a conic, read on the 81 points off the conic. This script builds that code and
searches exhaustively for an isomorphism to codes/a81.18.10.36. It also tests the search on a
relabelled copy of the classical code, which must come out isomorphic.

Usage: python3 solver/not_classical.py
"""
import itertools, os, sys
sys.setrecursionlimit(10000)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# GF(9) = GF(3)[i]/(i^2+1); element (a,b) = a+bi
els = [(a, b) for a in range(3) for b in range(3)]
add = lambda x, y: ((x[0] + y[0]) % 3, (x[1] + y[1]) % 3)
mul = lambda x, y: ((x[0] * y[0] - x[1] * y[1]) % 3, (x[0] * y[1] + x[1] * y[0]) % 3)
Z, O = (0, 0), (1, 0)
def norm(v):
    for c in v:
        if c != Z:
            inv = next(e for e in els if mul(e, c) == O); return tuple(mul(inv, t) for t in v)
pts = sorted({norm(v) for v in itertools.product(els, repeat=3) if v != (Z, Z, Z)})
assert len(pts) == 91
conic = [p for p in pts if add(mul(p[0], p[2]), tuple((-t) % 3 for t in mul(p[1], p[1]))) == Z]
assert len(conic) == 10, len(conic)
dot = lambda l, p: add(add(mul(l[0], p[0]), mul(l[1], p[1])), mul(l[2], p[2]))
lines = [[p for p in pts if dot(l, p) == Z] for l in pts]
ext = [L for L in lines if not set(L) & set(conic)]
assert len(ext) == 36 and all(len(L) == 10 for L in ext)
off = [p for p in pts if p not in conic]; idx = {p: i for i, p in enumerate(off)}
C0 = [sorted(idx[p] for p in L) for L in ext]
def space(code, n):
    """dual linear space: points = sets of the code, lines = elements; line through two points"""
    M = len(code); inc = [[b for b in range(M) if e in code[b]] for e in range(n)]
    line = {}
    for e in range(n):
        for a, b in itertools.combinations(inc[e], 2): assert (a, b) not in line; line[(a, b)] = line[(b, a)] = e
    return M, [frozenset(x) for x in inc], line
def iso(A, B, n):
    M, incA, lA = space(A, n); M2, incB, lB = space(B, n)
    if M != M2 or sorted(map(len, incA)) != sorted(map(len, incB)): return None
    if len(lA) != M * (M - 1) or len(lB) != M * (M - 1): return None
    img = [-1] * M; used = [False] * M; count = [0]
    def ok(a, x):
        for b in range(M):
            if img[b] < 0 or b == a: continue
            ea, eb = lA[(a, b)], lB[(x, img[b])]
            if len(incA[ea]) != len(incB[eb]): return False
            for c in incA[ea]:
                if c != a and c != b and img[c] >= 0 and img[c] not in incB[eb]: return False
            for c in range(M):
                if img[c] >= 0 and c != a and c != b and c not in incA[ea] and img[c] in incB[eb]: return False
        return True
    order = list(range(M))
    def rec(i):
        count[0] += 1
        if count[0] > 3000000: raise TimeoutError
        if i == M: return True
        a = order[i]
        for x in range(M):
            if not used[x] and ok(a, x):
                img[a] = x; used[x] = True
                if rec(i + 1): return True
                img[a] = -1; used[x] = False
        return False
    try: r = rec(0)
    except TimeoutError: return 'undecided after %d steps' % count[0]
    return (list(img), count[0]) if r else ('not isomorphic', count[0])
W = [[i for i, c in enumerate(line.strip()) if c == '1'] for line in open(os.path.join(ROOT, 'codes', 'a81.18.10.36')) if line.strip()]
assert len(W) == 36 and all(len(b) == 10 for b in W)
print('PG(2,9) external-line code: 36 sets of 10 on 81 points; pair intersections',
      sorted({len(set(a) & set(b)) for a, b in itertools.combinations(C0, 2)}))
r = iso(W, C0, 81)
print('this package\'s code against the classical code:', r if isinstance(r, str) else ('NOT ISOMORPHIC (exhaustive search, %d steps)' % r[1] if isinstance(r[0], str) else 'ISOMORPHIC'))
print('control, classical code against a relabelled copy of itself:', end=' ')
import random; random.seed(1); p = list(range(81)); random.shuffle(p); C1 = [sorted(p[x] for x in b) for b in C0]; random.shuffle(C1)
r2 = iso(C1, C0, 81); print('ISOMORPHIC' if not isinstance(r2, str) and not isinstance(r2[0], str) else r2)
