#!/usr/bin/env python3
"""CNF for "a nontrivial logical Pauli operator of a non-CSS (PBB) stabilizer code with weight <= t whose support
contains the anchor qubit exists" (PREREG-P2-2 section 2). Writes <out>.cnf and <out>.map.json.
Variables: x_q = q + 1 and z_q = n + q + 1 (q = 0..n-1) are the X and Z parts of the operator p = (x | z) (Y = both);
o_q = 2n + q + 1 is the occupancy of qubit q, defined by o_q <-> (x_q or z_q) (three clauses).
Constraints:
  commutation with every generator g = (a | b):  sum_{q in a} z_q + sum_{q in b} x_q = 0 (mod 2)  (the symplectic
     form a.z + b.x); direct parity clauses when the generator touches <= 6 variables, else a Tseitin XOR chain;
  nontriviality: L = a basis of the normalizer N modulo rowspace(S) (2k vectors l_j = (lx | lz)); the symplectic
     product <p, l_j> = sum_{q in lz} x_q + sum_{q in lx} z_q by a Tseitin chain, output p_j; one clause (p_1 or ... or p_2k);
     for p in N: p in rowspace(S) <=> p is symplectically orthogonal to all of N (N^perp = S) <=> all <p, l_j> = 0;
  weight: Sinz's sequential counter sum_q o_q <= t;
  anchor: the unit clause (o_anchor).
Usage: python3 -I sat/encode_p.py <code.json> P <t> <anchor|-1> <out-prefix>   (-1: no anchor clause)"""
import json, sys


def pbb(code):
    l, m = code['ell'], code['m']
    lm = l * m
    n = 2 * lm

    def poly(P, i, j, blk, sign):
        r = 0
        for a, b in P:
            r ^= 1 << (blk * lm + ((i + sign * a) % l) * m + (j + sign * b) % m)
        return r
    S = []
    for i in range(l):
        for j in range(m):
            S.append((poly(code['A'], i, j, 0, 1) | poly(code['B'], i, j, 1, 1),
                      poly(code['C'], i, j, 0, 1) | poly(code['D'], i, j, 1, 1)))
    for i in range(l):
        for j in range(m):
            S.append((0, poly(code['B'], i, j, 0, -1) | poly(code['A'], i, j, 1, -1)))
    return n, S


def supp(x):
    return [i for i in range(x.bit_length()) if x >> i & 1]


class Basis:
    def __init__(self):
        self.p = {}

    def add(self, x):
        while x:
            h = x.bit_length() - 1
            if h not in self.p:
                self.p[h] = x
                return True
            x ^= self.p[h]
        return False


def kernel(rows, N):
    """basis of {v in GF(2)^N : r.v = 0 for every row r}"""
    piv = {}
    for r in rows:
        for c, pr in piv.items():
            if r >> c & 1:
                r ^= pr
        if r:
            c = (r & -r).bit_length() - 1
            for c2 in list(piv):
                if piv[c2] >> c & 1:
                    piv[c2] ^= r
            piv[c] = r
    out = []
    for f in range(N):
        if f in piv:
            continue
        v = 1 << f
        for c, pr in piv.items():
            if pr >> f & 1:
                v |= 1 << c
        out.append(v)
    return out


def main():
    code = json.load(open(sys.argv[1]))
    sector, t, anchor, out = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    assert sector == 'P'
    n, S = pbb(code)
    full = [x | (z << n) for x, z in S]
    # normalizer: p = (px | pz) commutes with g = (a | b) iff a.pz + b.px = 0, i.e. (b | a) . (px | pz) = 0
    swapped = [z | (x << n) for x, z in S]
    B = Basis()
    for v in full:
        B.add(v)
    rS = len(B.p)
    L = [v for v in kernel(swapped, 2 * n) if B.add(v)]
    k2 = len(L)
    assert k2 == 2 * (n - rS)
    X = lambda q: q + 1
    Z = lambda q: n + q + 1
    O = lambda q: 2 * n + q + 1
    nv = [3 * n]
    clauses = []

    def new():
        nv[0] += 1
        return nv[0]

    def chain(vs):
        gates = []
        if len(vs) == 1:
            o = new()
            clauses.extend([[o, -vs[0]], [-o, vs[0]]])
            return o, [['eq', o, vs[0]]]
        cur = vs[0]
        for v in vs[1:]:
            o = new()
            clauses.extend([[-o, cur, v], [-o, -cur, -v], [o, -cur, v], [o, cur, -v]])
            gates.append(['xor', o, cur, v])
            cur = o
        return cur, gates
    occ = []
    for q in range(n):
        clauses.extend([[-X(q), O(q)], [-Z(q), O(q)], [-O(q), X(q), Z(q)]])
        occ.append([O(q), X(q), Z(q)])
    fam_checks = []
    for gi, (a, b) in enumerate(S):
        vs = sorted([Z(q) for q in supp(a)] + [X(q) for q in supp(b)])
        if not vs:
            continue
        if len(vs) <= 6:
            w = len(vs)
            for mask in range(1 << w):
                if bin(mask).count('1') % 2 == 1:
                    clauses.append([(-vs[i] if mask >> i & 1 else vs[i]) for i in range(w)])
            fam_checks.append({'row': gi, 'vars': vs, 'kind': 'direct'})
        else:
            o, gates = chain(vs)
            clauses.append([-o])
            fam_checks.append({'row': gi, 'vars': vs, 'kind': 'chain', 'gates': gates, 'out': o})
    fam_logs = []
    for l_ in L:
        lx, lz = l_ & ((1 << n) - 1), l_ >> n
        vs = sorted([X(q) for q in supp(lz)] + [Z(q) for q in supp(lx)])
        o, gates = chain(vs)
        fam_logs.append({'X': supp(lx), 'Z': supp(lz), 'vars': vs, 'gates': gates, 'out': o})
    clauses.append([f['out'] for f in fam_logs])
    # Sinz sequential counter over o_1..o_n: sum <= t
    xs = [O(q) for q in range(n)]
    s = [[new() for j in range(t)] for i in range(n - 1)]
    if t == 0:
        for x in xs:
            clauses.append([-x])
    else:
        clauses.append([-xs[0], s[0][0]])
        for j in range(1, t):
            clauses.append([-s[0][j]])
        for i in range(1, n - 1):
            clauses.append([-xs[i], s[i][0]])
            clauses.append([-s[i - 1][0], s[i][0]])
            for j in range(1, t):
                clauses.append([-xs[i], -s[i - 1][j - 1], s[i][j]])
                clauses.append([-s[i - 1][j], s[i][j]])
            clauses.append([-xs[i], -s[i - 1][t - 1]])
        clauses.append([-xs[n - 1], -s[n - 2][t - 1]])
    if anchor >= 0:
        clauses.append([O(anchor)])          # anchor -1: no anchor clause (an anchor-free instance)
    with open(out + '.cnf', 'w') as f:
        f.write('p cnf %d %d\n' % (nv[0], len(clauses)))
        for c in clauses:
            f.write(' '.join(map(str, c)) + ' 0\n')
    json.dump({'code': {k: code[k] for k in code if k != 'source'}, 'n': n, 'sector': 'P', 't': t, 'anchor': anchor,
               'k': k2 // 2, 'occupancy': occ, 'checks': fam_checks, 'logicals': fam_logs, 'counter': {'vars': xs, 's': s},
               'nvars': nv[0], 'nclauses': len(clauses)}, open(out + '.map.json', 'w'))
    print('n %d k %d vars %d clauses %d' % (n, k2 // 2, nv[0], len(clauses)))


if __name__ == '__main__':
    main()
