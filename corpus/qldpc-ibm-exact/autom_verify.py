#!/usr/bin/env python3
"""Second, independent check of the anchors (PREREG-P2-1 section 3): reads autom.py's JSON (explicit permutations),
rebuilds the check matrices itself from the registered polynomials (sets of column indices, convention C1, a different
code path from autom.py), and checks by RANK that every listed permutation maps each stabilizer row space onto itself
(rank(H) == rank(H + perm(H)); for non-CSS the rows are 2n-bit symplectic vectors and the permutation acts on the X
and Z halves alike). Then recomputes the qubit orbits of the group they generate by closure (BFS over generators) and
compares them with autom.py's orbits and representatives. Prints ANCHORS OK <reps> or exits 1.
Usage: python3 -I sat/autom_verify.py <code.json> <autom.json>"""
import json, sys


def fail(m):
    print('ANCHORS FAIL: ' + m)
    sys.exit(1)


def mats(code):
    l, m = code['ell'], code['m']
    lm = l * m
    n = 2 * lm
    col = lambda blk, i, j: blk * lm + (i % l) * m + (j % m)

    def P(terms, i, j, blk, tr):
        s = set()
        for a, b in terms:
            s ^= {col(blk, i - a, j - b) if tr else col(blk, i + a, j + b)}
        return s
    idx = [(i, j) for i in range(l) for j in range(m)]
    if code.get('kind', 'bb') == 'bb':
        HX = [(P(code['A'], i, j, 0, 0) | P(code['B'], i, j, 1, 0), set()) for i, j in idx]
        HZ = [(set(), P(code['B'], i, j, 0, 1) | P(code['A'], i, j, 1, 1)) for i, j in idx]
        return n, [HX, HZ]
    S = [(P(code['A'], i, j, 0, 0) | P(code['B'], i, j, 1, 0), P(code['C'], i, j, 0, 0) | P(code['D'], i, j, 1, 0)) for i, j in idx]
    S += [(set(), P(code['B'], i, j, 0, 1) | P(code['A'], i, j, 1, 1)) for i, j in idx]
    return n, [S]


def vec(n, xz):
    x, z = xz
    v = 0
    for q in x:
        v |= 1 << q
    for q in z:
        v |= 1 << (n + q)
    return v


def rank(vs):
    piv, r = {}, 0
    for v in vs:
        while v:
            p = (v & -v).bit_length() - 1
            if p in piv:
                v ^= piv[p]
            else:
                piv[p] = v
                r += 1
                break
    return r


def main():
    code = json.load(open(sys.argv[1]))
    A = json.load(open(sys.argv[2]))
    n, groups = mats(code)
    perms = A['permutations']['translations'] + A['permutations']['V']
    for pi, perm in enumerate(perms):
        if sorted(perm) != list(range(n)):
            fail('permutation %d is not a bijection' % pi)
        for H in groups:
            base = [vec(n, r) for r in H]
            img = [vec(n, ({perm[q] for q in r[0]}, {perm[q] for q in r[1]})) for r in H]
            r0 = rank(base)
            if rank(base + img) != r0:
                fail('permutation %d does not preserve a stabilizer row space' % pi)
    seen, orbits = set(), []
    for s in range(n):
        if s in seen:
            continue
        orb, todo = {s}, [s]
        while todo:
            x = todo.pop()
            for perm in perms:
                y = perm[x]
                if y not in orb:
                    orb.add(y)
                    todo.append(y)
        seen |= orb
        orbits.append(sorted(orb))
    reps = sorted(min(o) for o in orbits)
    if reps != A['representatives'] or sorted(len(o) for o in orbits) != sorted(A['orbits']):
        fail('orbits differ from autom.py: %s vs %s' % (reps, A['representatives']))
    print('ANCHORS OK: %d permutations verified by rank; %d orbits of sizes %s; representatives %s'
          % (len(perms), len(orbits), [len(o) for o in orbits], reps))


if __name__ == '__main__':
    main()
