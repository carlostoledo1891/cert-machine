#!/usr/bin/env python3
"""CNF for "a nontrivial logical of the given sector with weight <= t containing the anchor qubit exists"
(PREREG section 9). BB code from polynomials, convention C1. Writes <out>.cnf and <out>.map.json.
Usage: python3 -I sat/encode.py <code.json> <X|Z> <t> <anchor> <out-prefix>
code.json: {"ell": l, "m": m, "A": [[a,b],...], "B": [[a,b],...]}"""
import json, sys


def bb(l, m, A, B):
    def mat(P, tr):
        s = -1 if tr else 1
        rows = []
        for i in range(l):
            for j in range(m):
                r = 0
                for a, b in P:
                    r ^= 1 << (((i + s * a) % l) * m + (j + s * b) % m)
                rows.append(r)
        return rows
    lm = l * m
    HX = [x | (y << lm) for x, y in zip(mat(A, False), mat(B, False))]
    HZ = [x | (y << lm) for x, y in zip(mat(B, True), mat(A, True))]
    return 2 * lm, HX, HZ


class Basis:
    def __init__(self):
        self.p = {}

    def red(self, x):
        while x:
            h = x.bit_length() - 1
            if h not in self.p:
                return x
            x ^= self.p[h]
        return 0

    def add(self, x):
        x = self.red(x)
        if x:
            self.p[x.bit_length() - 1] = x
        return bool(x)


def kernel(rows, n):
    """basis of {x : r.x = 0 for every row r}"""
    piv = {}  # pivot column -> reduced row (reduced row echelon)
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
    free = [c for c in range(n) if c not in piv]
    out = []
    for f in free:
        x = 1 << f
        for c, pr in piv.items():
            if pr >> f & 1:
                x |= 1 << c
        out.append(x)
    return out


def supp(x):
    return [i for i in range(x.bit_length()) if x >> i & 1]


def main():
    code = json.load(open(sys.argv[1]))
    sector, t, anchor, out = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    n, HX, HZ = bb(code['ell'], code['m'], code['A'], code['B'])
    checks = HZ if sector == 'X' else HX       # an X operator must commute with the Z checks
    opp_stab = HZ if sector == 'X' else HX     # logicals of the opposite type live in ker(own-type checks) / rowspace(opp)
    own = HX if sector == 'X' else HZ
    # opposite-type logical basis: vectors of ker(own) independent modulo rowspace(opp_stab)
    B = Basis()
    for r in opp_stab:
        B.add(r)
    L = []
    for v in kernel(own, n):
        if B.add(v):
            L.append(v)
    clauses = []
    nv = [n]

    def new():
        nv[0] += 1
        return nv[0]

    def xor_gate(o, a, b):
        clauses.extend([[-o, a, b], [-o, -a, -b], [o, -a, b], [o, a, -b]])

    def chain(vars_):
        gates = []
        if len(vars_) == 1:
            o = new()
            clauses.extend([[o, -vars_[0]], [-o, vars_[0]]])
            return o, [['eq', o, vars_[0]]]
        cur = vars_[0]
        for v in vars_[1:]:
            o = new()
            xor_gate(o, cur, v)
            gates.append(['xor', o, cur, v])
            cur = o
        return cur, gates

    fam_checks = []
    for ri, r in enumerate(checks):
        vs = [q + 1 for q in supp(r)]
        if not vs:
            continue
        if len(vs) <= 6:
            w = len(vs)
            for mask in range(1 << w):
                if bin(mask).count('1') % 2 == 1:
                    clauses.append([(-vs[i] if mask >> i & 1 else vs[i]) for i in range(w)])
            fam_checks.append({'row': ri, 'vars': vs, 'kind': 'direct'})
        else:
            o, gates = chain(vs)
            clauses.append([-o])
            fam_checks.append({'row': ri, 'vars': vs, 'kind': 'chain', 'gates': gates, 'out': o})
    fam_logs = []
    for lj in L:
        vs = [q + 1 for q in supp(lj)]
        o, gates = chain(vs)
        fam_logs.append({'support': supp(lj), 'gates': gates, 'out': o})
    clauses.append([f['out'] for f in fam_logs])
    # Sinz sequential counter: sum x_1..x_n <= t
    X = list(range(1, n + 1))
    s = [[new() for j in range(t)] for i in range(n - 1)]
    cnt = [-1]
    c0 = len(clauses)
    if t == 0:
        for x in X:
            clauses.append([-x])
    else:
        clauses.append([-X[0], s[0][0]])
        for j in range(1, t):
            clauses.append([-s[0][j]])
        for i in range(1, n - 1):
            clauses.append([-X[i], s[i][0]])
            clauses.append([-s[i - 1][0], s[i][0]])
            for j in range(1, t):
                clauses.append([-X[i], -s[i - 1][j - 1], s[i][j]])
                clauses.append([-s[i - 1][j], s[i][j]])
            clauses.append([-X[i], -s[i - 1][t - 1]])
        clauses.append([-X[n - 1], -s[n - 2][t - 1]])
    clauses.append([anchor + 1])
    with open(out + '.cnf', 'w') as o:
        o.write('p cnf %d %d\n' % (nv[0], len(clauses)))
        for c in clauses:
            o.write(' '.join(map(str, c)) + ' 0\n')
    json.dump({'code': code, 'n': n, 'sector': sector, 't': t, 'anchor': anchor, 'k': len(L), 'checks': fam_checks,
               'logicals': fam_logs, 'counter': {'s': s}, 'nvars': nv[0], 'nclauses': len(clauses)},
              open(out + '.map.json', 'w'))
    print('n %d k %d vars %d clauses %d' % (n, len(L), nv[0], len(clauses)))


if __name__ == '__main__':
    main()
