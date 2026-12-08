#!/usr/bin/env python3
"""decide.py — decider A of corpus/promislow-unit/preregistration.json: the finite facts behind the claim that the
integral group ring of the Promislow group has a non-trivial unit (O'Neill and Astra, maths-releases df499d7f),
decided in exact integers from the paper's text and the certificate integral-pair.json.

  D1  the word: u is the free reduction of [[[W1, W2], W1], W1], v its formal inverse; counts; denominator powers;
      the certificate's phases and vertices against Section 3.2's.
  D2  the letters: N+ N- = N- N+ = F^8 (equation (4)); Lemma 4 (a), (b), (c) for the six signed letters.
  D3  the twelve congruences of Lemma 9, (C^-1 W_i C)^{+-1} = 1 (mod F) in O_F, by exact division.
  D4  Proposition 10(a): the lexicographic extreme terms of u's component of degree z^14 a, from the 57 syllables.
  D5  Proposition 10(b), Proposition 11, Corollary 2: images at (2, 3, 5) in F_17 and at (s, s^2, s + 1) in F_27.

The group law is derived here from the paper's faithful affine action of P on R^3. No program of the authors is run.
usage: python3 -I instruments/promislow/decide.py CERTIFICATE.json   prints one JSON object            MIT
"""
import json, sys, time

T0 = time.time()
# ------------------------------------------------------------------ the group, from the affine action (Section 2)
# an affine map is (L, t) with L a diagonal of +-1 and t an integer vector; (g h)(xi) = g(h(xi))
A_MAP = ((1, -1, -1), (1, 1, 0))
B_MAP = ((-1, 1, -1), (0, 1, 1))
ID_MAP = ((1, 1, 1), (0, 0, 0))

def compose(g, h):
    (Lg, tg), (Lh, th) = g, h
    return (tuple(Lg[i] * Lh[i] for i in range(3)), tuple(Lg[i] * th[i] + tg[i] for i in range(3)))

AB_MAP = compose(A_MAP, B_MAP)
REPS = [ID_MAP, A_MAP, B_MAP, AB_MAP]             # r = 1, a, b, ab, as indices 0..3
RNAME = ['1', 'a', 'b', 'ab']
LIN = [m[0] for m in REPS]
assert len(set(LIN)) == 4, 'the four coset representatives must have distinct linear parts'

def tvec(i, j, k):                               # x, y, z act as translations by (2,0,0), (0,2,0), (0,0,-2)
    return (2 * i, 2 * j, -2 * k)

def to_map(m):
    i, j, k, r = m
    return compose((ID_MAP[0], tvec(i, j, k)), REPS[r])

def from_map(g):
    L, t = g
    r = LIN.index(L)
    tr = REPS[r][1]
    d = [t[q] - tr[q] for q in range(3)]
    assert all(v % 2 == 0 for v in d), 'not in the group'
    return (d[0] // 2, d[1] // 2, -d[2] // 2, r)

# precomputed law: (x^v r)(x^v' r') = x^(v + sigma_r(v') + w[r][r']) r''[r][r']
SIG = [L for L in LIN]                           # sigma_r on the exponents of x, y, z is the diagonal of L_r
W, RR = [[None] * 4 for _ in range(4)], [[None] * 4 for _ in range(4)]
for r in range(4):
    for s in range(4):
        i, j, k, q = from_map(compose(REPS[r], REPS[s]))
        W[r][s], RR[r][s] = (i, j, k), q

def mono_mul(m, n):
    s = SIG[m[3]]
    w = W[m[3]][n[3]]
    return (m[0] + s[0] * n[0] + w[0], m[1] + s[1] * n[1] + w[1], m[2] + s[2] * n[2] + w[2], RR[m[3]][n[3]])

def check_law():
    """the precomputed law agrees with composing affine maps, on a box of normal forms"""
    rng = range(-2, 3)
    for m in [(i, j, k, r) for i in rng for j in rng for k in (-1, 1) for r in range(4)]:
        for n in [(i, j, k, r) for i in (-1, 2) for j in (0, -2) for k in (0, 1) for r in range(4)]:
            assert mono_mul(m, n) == from_map(compose(to_map(m), to_map(n)))

check_law()
E = (0, 0, 0, 0)
GA, GB = (0, 0, 0, 1), (0, 0, 0, 2)

def mono_inv(m):
    L, t = to_map(m)
    return from_map((L, tuple(-L[q] * t[q] for q in range(3))))

def mono_pow(m, n):
    out = E
    base = m if n >= 0 else mono_inv(m)
    for _ in range(abs(n)):
        out = mono_mul(out, base)
    return out

# ------------------------------------------------------------------ Z[P]: dict normal form -> int
def add(*xs):
    out = {}
    for x in xs:
        for m, c in x.items():
            out[m] = out.get(m, 0) + c
    return {m: c for m, c in out.items() if c}

def scale(x, c):
    return {m: c * v for m, v in x.items()} if c else {}

def mul(x, y):
    out = {}
    for m, c in x.items():
        for n, d in y.items():
            p = mono_mul(m, n)
            out[p] = out.get(p, 0) + c * d
    return {m: c for m, c in out.items() if c}

def mono(m, c=1):
    return {m: c}

ONE = mono(E)
X1, Y1, Z1 = (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0)

def sx(i):                                        # x^i, y^j as elements
    return (i, 0, 0, 0)

def sy(j):
    return (0, j, 0, 0)

# ------------------------------------------------------------------ letters (Section 3)
CYC = {3: [1, 1, 1], 5: [1, 1, 1, 1, 1]}          # Phi_3, Phi_5, coefficients from t^0 upwards
SEC32_PHASES = [(-1, 0), (1, -1), (-1, -2), (1, -1), (1, 0), (-1, -1), (1, -2), (-1, -1)]

class Vertex:
    def __init__(self, hname, m, k):
        self.hname, self.m, self.k = hname, m, k
        self.d = (m - 1) // 2
        if hname == 'a':                          # (h, t, w) = (a, x, y)
            self.h, self.t, self.w = GA, sx, sy
        else:                                     # (h, t, w) = (b, y, x)
            self.h, self.t, self.w = GB, sy, sx

    def P(self):
        return add(*[mono(self.t(e)) for e in range(self.d + 1)])

    def Q(self):
        return add(*[mono(self.t(e)) for e in range(self.d)])

    def E(self, eps, n):                          # E(c) = P(t) + Q(t) c h with c = eps w^n
        c_h = mono(mono_mul(self.w(n), self.h), eps)
        return add(self.P(), mul(self.Q(), c_h))

    def F(self):                                  # F = t^-d Phi_m(t)
        return add(*[mono(self.t(e - self.d), c) for e, c in enumerate(CYC[self.m])])

    def numerators(self, phases):
        """N+ = t^-4d E(c1)...E(c8), N- = t^-4d E(-c8)...E(-c1); c_l = eps v0^e = eps w^(k e)"""
        cs = [(eps, self.k * e) for eps, e in phases]
        pre = mono(self.t(-4 * self.d))
        Np, Nm = pre, pre
        for eps, n in cs:
            Np = mul(Np, self.E(eps, n))
        for eps, n in reversed(cs):
            Nm = mul(Nm, self.E(-eps, n))
        return Np, Nm

    def halves(self, phases):
        """C = E(c1)..E(c4); K = t^-4d E(c5)..E(c8); F^4 C^-1 = t^-4d E(-c4)..E(-c1); F^4 K^-1 = E(-c8)..E(-c5)"""
        cs = [(eps, self.k * e) for eps, e in phases]
        C = ONE
        for eps, n in cs[:4]:
            C = mul(C, self.E(eps, n))
        F4Cinv = mono(self.t(-4 * self.d))
        for eps, n in reversed(cs[:4]):
            F4Cinv = mul(F4Cinv, self.E(-eps, n))
        return C, F4Cinv

def power(x, n):
    out = ONE
    for _ in range(n):
        out = mul(out, x)
    return out

# ------------------------------------------------------------------ coefficient polynomials and divisibility
def coeff_polys(x):
    """s_r for r = 1, a, b, ab: dict (i, j, k) -> int each (S-coefficient on the left of r)"""
    out = [{}, {}, {}, {}]
    for (i, j, k, r), c in x.items():
        out[r][(i, j, k)] = c
    return out

def divisible_by_cyclotomic_power(s, var, m, e):
    """is the Laurent polynomial s (dict (i,j,k) -> int) divisible by Phi_m(var)^e? var 0 = x, 1 = y; exact"""
    if not s:
        return True
    divisor = [1]
    for _ in range(e):
        divisor = polymul(divisor, CYC[m])
    groups = {}
    for key, c in s.items():
        rest = tuple(v for q, v in enumerate(key) if q != var)
        groups.setdefault(rest, {})[key[var]] = c
    for rest, uni in groups.items():
        lo = min(uni)
        poly = [0] * (max(uni) - lo + 1)
        for p, c in uni.items():
            poly[p - lo] = c
        if not poly_divides(divisor, poly):
            return False
    return True

def polymul(a, b):
    out = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        if x:
            for j, y in enumerate(b):
                out[i + j] += x * y
    return out

def poly_divides(d, p):
    """exact division of p by the monic d over Z: remainder zero? (coefficient lists, lowest degree first)"""
    p = list(p)
    n, m = len(p) - 1, len(d) - 1
    assert d[-1] == 1
    for top in range(n, m - 1, -1):
        c = p[top]
        if c:
            for q in range(m + 1):
                p[top - m + q] -= c * d[q]
    return not any(p[:m]) and not any(p[m:])

# ------------------------------------------------------------------ the certificate and the word
def free_reduce(w):
    out = []
    for l in w:
        if out and out[-1] == -l:
            out.pop()
        else:
            out.append(l)
    return out

def inv_word(w):
    return [-l for l in reversed(w)]

def comm(X, Y):
    return X + Y + inv_word(X) + inv_word(Y)

def word_of_1():
    W1, W2 = [1, 3, -1, -3], [2, 3, -2, -3]
    return free_reduce(comm(comm(comm(W1, W2), W1), W1))

def main():
    cert = json.load(open(sys.argv[1]))
    res = {'decider': 'A', 'python': sys.version.split()[0], 'D1': {}, 'D2': {}, 'D3': {}, 'D4': {}, 'D5': {},
           'controls': {}, 'seconds': {}}
    t = time.time()
    # ---------------- D1
    u, v = cert['u'], cert['v']
    w1 = word_of_1()
    counts = {'A1': sum(1 for l in u if abs(l) == 1), 'A2': sum(1 for l in u if abs(l) == 2), 'B': sum(1 for l in u if abs(l) == 3)}
    pw = cert['centered_denominator_powers']
    vert_ok = cert['vertices'] == [[3, 'a', 3], [5, 'a', 3], [3, 'b', 15]]
    res['D1'] = {'uIsFreeReductionOf1': u == w1, 'vIsFormalInverseOfU': v == inv_word(u), 'lengthU': len(u), 'lengthV': len(v),
                 'counts': counts, 'denominatorPowers': pw,
                 'denominatorPowersAreFourTimesCounts': pw == [4 * counts['A1'], 4 * counts['A2'], 4 * counts['B']],
                 'phasesMatchSection32': [tuple(p) for p in cert['phases']] == SEC32_PHASES, 'verticesMatchTable': vert_ok}
    res['seconds']['D1'] = round(time.time() - t, 2)
    # the letter types, from the paper's table (Section 3.2): (m, vertex, k) = (3, a, 3), (5, a, 3), (3, b, 15)
    VX = {1: Vertex('a', 3, 3), 2: Vertex('a', 5, 3), 3: Vertex('b', 3, 15)}
    FV = {1: ('F1', 0, 3), 2: ('F2', 0, 5), 3: ('F3', 1, 3)}          # name, variable (x = 0, y = 1), m
    NUM = {}
    t = time.time()
    # ---------------- D2
    for L, name in [(1, 'A1'), (2, 'A2'), (3, 'B')]:
        vx = VX[L]
        Np, Nm = vx.numerators(SEC32_PHASES)
        NUM[L], NUM[-L] = Np, Nm
        F8 = power(vx.F(), 8)
        res['D2'][name] = {'NplusNminusEqualsF8': mul(Np, Nm) == F8, 'NminusNplusEqualsF8': mul(Nm, Np) == F8,
                           'lemma4': {'plus': lemma4(vx, Np), 'minus': lemma4(vx, Nm)}}
    res['seconds']['D2'] = round(time.time() - t, 2)
    # ---------------- D3: the twelve congruences of Lemma 9
    t = time.time()
    res['D3'] = twelve(VX, FV, NUM)
    res['seconds']['D3'] = round(time.time() - t, 2)
    # ---------------- D4
    t = time.time()
    res['D4'] = extremes(u, VX)
    res['seconds']['D4'] = round(time.time() - t, 2)
    # ---------------- D5
    t = time.time()
    res['D5'] = images(u, v, NUM, FV)
    res['seconds']['D5'] = round(time.time() - t, 2)
    # ---------------- red controls
    t = time.time()
    res['controls'] = controls(VX, FV, NUM, u)
    res['seconds']['controls'] = round(time.time() - t, 2)
    res['seconds']['total'] = round(time.time() - T0, 2)
    print(json.dumps(res, indent=1))

# ------------------------------------------------------------------ Lemma 4, in the vertex's own coordinates
def vertex_parts(vx, N):
    """split N (an element of Z[<h, w>]) into p~ and q~ with N = p~ + q~ h, both as dicts (t-exponent, w-exponent) -> int"""
    p, q = {}, {}
    for m, c in N.items():
        tm = m[0] if vx.hname == 'a' else m[1]     # exponent of t
        wm = m[1] if vx.hname == 'a' else m[0]     # exponent of w
        assert m[2] == 0, 'a vertex element has no z'
        if m[3] == 0:
            p[(tm, wm)] = p.get((tm, wm), 0) + c
        elif m[3] == (1 if vx.hname == 'a' else 2):
            q[(tm, wm)] = q.get((tm, wm), 0) + c     # x^i y^j h = (t^. w^.) h
        else:
            raise AssertionError('a vertex element outside <h, w>')
    return p, q

def lemma4(vx, N):
    p, q = vertex_parts(vx, N)
    k = vx.k
    assert all(w % k == 0 for (_, w) in list(p) + list(q)), 'w-exponents must be multiples of k (powers of v0)'
    F4 = {}
    for mm, c in power(vx.F(), 4).items():
        key = (mm[0] if vx.hname == 'a' else mm[1], 0)
        F4[key] = F4.get(key, 0) + c
    a_ok = all(p.get((-tt, w), 0) == c for (tt, w), c in p.items())
    # (b) p~ - F^4 vanishes at v0 = 1
    diff = dict(p)
    for key, c in F4.items():
        diff[key] = diff.get(key, 0) - c
    at1 = {}
    for (tt, w), c in diff.items():
        at1[tt] = at1.get(tt, 0) + c
    b_ok = not any(at1.values())
    # (c) q~ divisible by (v0 - 1)^5: for each power of t, the Laurent polynomial in v0 is divisible by (v0 - 1)^5
    by_t = {}
    for (tt, w), c in q.items():
        by_t.setdefault(tt, {})[w // k] = c
    c_ok = True
    for tt, uni in by_t.items():
        lo = min(uni)
        poly = [0] * (max(uni) - lo + 1)
        for e, c in uni.items():
            poly[e - lo] = c
        d = [1]
        for _ in range(5):
            d = polymul(d, [-1, 1])
        if not poly_divides(d, poly):
            c_ok = False
    return {'a': a_ok, 'b': b_ok, 'c': c_ok}

# ------------------------------------------------------------------ D3
def twelve(VX, FV, NUM, phases=SEC32_PHASES, num=None):
    num = num or NUM
    out = {}
    for L in (1, 2, 3):
        fname, var, m = FV[L]
        C, F4Cinv = VX[L].halves(phases)
        out[fname] = {}
        for i, Wname in [(1, 'W1'), (2, 'W2')]:
            out[fname][Wname] = {}
            for sign, word in [('plus', [i, 3, -i, -3]), ('minus', [3, i, -3, -i])]:
                # factors: (F^4 C^-1)/F^4, the four letters (each numerator over its own F^4), C
                N = F4Cinv
                powers = {'F1': 0, 'F2': 0, 'F3': 0}
                powers[fname] += 4
                for l in word:
                    N = mul(N, num[l])
                    powers[FV[abs(l)][0]] += 4
                N = mul(N, C)
                alpha = powers[fname]
                other = {f: e for f, e in powers.items() if f != fname}
                G = ONE
                for f, e in other.items():
                    L2 = {'F1': 1, 'F2': 2, 'F3': 3}[f]
                    G = mul(G, power(VX[L2].F(), e))
                target = mul(power(VX[L].F(), alpha), G)
                diff = add(N, scale(target, -1))
                holds = all(divisible_by_cyclotomic_power(s, var, m, alpha + 1) for s in coeff_polys(diff))
                out[fname][Wname][sign] = {'holds': holds, 'alpha': alpha, 'otherPowers': {**{fname: 0}, **other}}
    return out

# ------------------------------------------------------------------ D4
def extremes(u, VX):
    """Proposition 10(a), the paper's argument: syllables, screw parts, automorphisms, lexicographic extremes"""
    syl = []
    for l in u:
        hv = VX[abs(l)].hname
        if syl and syl[-1][0] == hv:
            syl[-1][1].append(l)
        else:
            syl.append([hv, [l]])
    low_exp, low_c, high_exp, high_c = [0, 0], 1, [0, 0], 1
    flip_x, flip_y = False, False                 # the automorphism of the generators to the left (on x, y)
    for hv, letters in syl:
        vx = VX[abs(letters[0])]
        N = ONE
        for l in letters:
            N = mul(N, NUM_GLOBAL[l])
        q = {}
        hidx = 1 if hv == 'a' else 2
        for (i, j, k, r), c in N.items():
            assert k == 0
            if r == hidx:
                q[(i, j)] = q.get((i, j), 0) + c
        q = {(-i if flip_x else i, -j if flip_y else j): c for (i, j), c in q.items() if c}
        lo, hi = min(q), max(q)                  # lexicographic: x-exponent first, then y
        low_exp = [low_exp[0] + lo[0], low_exp[1] + lo[1]]
        high_exp = [high_exp[0] + hi[0], high_exp[1] + hi[1]]
        low_c *= q[lo]
        high_c *= q[hi]
        if hv == 'a':
            flip_y = not flip_y                   # a inverts y (and z)
        else:
            flip_x = not flip_x                   # b inverts x (and z)
    # D = F1^80 F2^64 F3^112: lexicographic least x^-80 x^-128 y^-112, greatest x^208 y^112, extreme coefficients 1
    Dlo, Dhi = [-208, -112], [208, 112]
    g = E
    for hv, _ in syl:
        g = mono_mul(g, GA if hv == 'a' else GB)
    return {'least': {'x': low_exp[0] - Dlo[0], 'y': low_exp[1] - Dlo[1], 'z': g[2], 'r': RNAME[g[3]], 'coefficient': str(low_c)},
            'greatest': {'x': high_exp[0] - Dhi[0], 'y': high_exp[1] - Dhi[1], 'z': g[2], 'r': RNAME[g[3]], 'coefficient': str(high_c)},
            'syllables': len(syl), 'productOfGenerators': list(g),
            'letterCountsInSyllables': [len(s[1]) for s in syl]}

# ------------------------------------------------------------------ D5: the right regular representation, evaluated
class Fp:
    def __init__(self, p): self.p = p
    def add(self, a, b): return (a + b) % self.p
    def mul(self, a, b): return (a * b) % self.p
    def inv(self, a): return pow(a, self.p - 2, self.p)
    def zero(self): return 0
    def one(self): return 1
    def of(self, n): return n % self.p

class F27:
    """F_3[s]/(s^3 - s - 1): elements are tuples (c0, c1, c2)"""
    def add(self, a, b): return tuple((a[i] + b[i]) % 3 for i in range(3))
    def mul(self, a, b):
        c = [0] * 5
        for i in range(3):
            for j in range(3):
                c[i + j] += a[i] * b[j]
        for d in (4, 3):                          # s^3 = s + 1
            c[d - 3] += c[d]; c[d - 2] += c[d]; c[d] = 0
        return tuple(v % 3 for v in c[:3])
    def zero(self): return (0, 0, 0)
    def one(self): return (1, 0, 0)
    def of(self, n): return (n % 3, 0, 0)
    def inv(self, a):
        for c0 in range(3):
            for c1 in range(3):
                for c2 in range(3):
                    if self.mul(a, (c0, c1, c2)) == self.one():
                        return (c0, c1, c2)
        raise ZeroDivisionError

def fpow(K, a, n):
    if n < 0:
        a, n = K.inv(a), -n
    out = K.one()
    for _ in range(n):
        out = K.mul(out, a)
    return out

def rho(K, pt, X):
    """matrix of right multiplication by X on the left S-basis 1, a, b, ab, entries evaluated at pt"""
    M = [[K.zero()] * 4 for _ in range(4)]
    for m, c in X.items():
        for r in range(4):
            n = mono_mul((0, 0, 0, r), m)          # e_r * m = (monomial) * r''
            val = K.of(c)
            for q in range(3):
                val = K.mul(val, fpow(K, pt[q], n[q]))
            M[r][n[3]] = K.add(M[r][n[3]], val)
    return M

def matmul(K, A, B):
    return [[_dot(K, A[i], [B[k][j] for k in range(4)]) for j in range(4)] for i in range(4)]

def _dot(K, a, b):
    s = K.zero()
    for x, y in zip(a, b):
        s = K.add(s, K.mul(x, y))
    return s

def chi(X):
    return {m: (-c if m[3] in (1, 3) else c) for m, c in X.items()}

def evalD(K, pt, FV):
    x, y = pt[0], pt[1]
    F1 = K.add(K.add(fpow(K, x, -1), K.one()), x)
    F2 = K.add(K.add(K.add(K.add(fpow(K, x, -2), fpow(K, x, -1)), K.one()), x), fpow(K, x, 2))
    F3 = K.add(K.add(fpow(K, y, -1), K.one()), y)
    return K.mul(K.mul(fpow(K, F1, 80), fpow(K, F2, 64)), fpow(K, F3, 112))

def word_rho(K, pt, word, num, twist=False):
    M = rho(K, pt, ONE)
    cache = {}
    for l in word:
        if l not in cache:
            cache[l] = rho(K, pt, chi(num[l]) if twist else num[l])
        M = matmul(K, M, cache[l])
    return M

def images(u, v, NUM, FV):
    K17, pt17 = Fp(17), (2, 3, 5)
    Mu = word_rho(K17, pt17, u, NUM)
    Mv_chi = word_rho(K17, pt17, v, NUM, twist=True)
    D17 = evalD(K17, pt17, FV)
    Di = K17.inv(D17)
    uvals = [K17.mul(Mu[0][r], Di) for r in range(4)]
    Muchi = matmul(K17, Mu, Mv_chi)
    uchivals = [K17.mul(Muchi[0][r], K17.mul(Di, Di)) for r in range(4)]   # chi(D) = D
    K27 = F27()
    s = (0, 1, 0)
    pt27 = (s, K27.mul(s, s), K27.add(s, K27.one()))
    Mu27 = word_rho(K27, pt27, u, NUM)
    D27 = evalD(K27, pt27, FV)
    vals27 = [list(K27.mul(Mu27[0][r], K27.inv(D27))) for r in range(4)]
    return {'uAt235mod17': uvals, 'uChiAt235mod17': uchivals, 'DAt235mod17': D17, 'uMod3AtF27': vals27, 'DAtF27': list(D27)}

# ------------------------------------------------------------------ red controls
def controls(VX, FV, NUM, u):
    out = {}
    # the multiplication model
    a, b = GA, GB
    ainv, binv = mono_inv(a), mono_inv(b)
    x, y, z = mono_pow(a, 2), mono_pow(b, 2), mono_pow(mono_mul(a, b), 2)
    rel1 = mono_mul(mono_mul(binv, mono_pow(a, 2)), b) == mono_pow(a, -2)
    rel2 = mono_mul(mono_mul(ainv, mono_pow(b, 2)), a) == mono_pow(b, -2)
    conj = lambda g, m: mono_mul(mono_mul(g, m), mono_inv(g))
    act = (conj(a, X1) == X1 and conj(a, Y1) == sy(-1) and conj(a, Z1) == (0, 0, -1, 0)
           and conj(b, X1) == sx(-1) and conj(b, Y1) == Y1 and conj(b, Z1) == (0, 0, -1, 0))
    # a flipped model: a's linear part diag(1, 1, -1), so a would fix y; composing affine maps directly
    a2 = ((1, 1, -1), (1, 1, 0))
    def amap_pow(g, n):
        out_ = ID_MAP
        for _ in range(n):
            out_ = compose(out_, g)
        return out_
    def amap_inv(g):
        L, t = g
        return (L, tuple(-L[q] * t[q] for q in range(3)))
    flipped_rel1 = compose(compose(amap_inv(B_MAP), amap_pow(a2, 2)), B_MAP) == amap_inv(amap_pow(a2, 2))
    flipped_rel2 = compose(compose(amap_inv(a2), amap_pow(B_MAP, 2)), a2) == amap_inv(amap_pow(B_MAP, 2))
    out['the multiplication model'] = {'fired': x == X1 and y == Y1 and z == Z1 and rel1 and rel2 and act and not (flipped_rel1 and flipped_rel2),
                                       'detail': {'a2=x': x == X1, 'b2=y': y == Y1, '(ab)2=z': z == Z1, 'relations': [rel1, rel2], 'action(2)': act,
                                                  'flippedModelRelations': [flipped_rel1, flipped_rel2]}}
    # a letter with phase c2 changed from v0^-1 to -v0^-1
    bad = list(SEC32_PHASES)
    bad[1] = (-1, -1)
    vx = VX[1]
    Np, Nm = vx.numerators(bad)
    # amendment A1.1 (corpus/promislow-unit/amendments.json): with N+ and N- BOTH built from the changed phases,
    # N+ N- = F^8 holds for any phases (the paper's Lemma 3), so the control as worded cannot fire. That product is
    # still computed and reported (asWorded, expected to hold). `fired` means the redefined control: the N+ of the
    # changed phases against the ORIGINAL N- is not F^8, in either order, for each of A1, A2 and B.
    detail, fired = {}, True
    for L, name in [(1, 'A1'), (2, 'A2'), (3, 'B')]:
        mNp, mNm = VX[L].numerators(bad)
        F8 = power(VX[L].F(), 8)
        as_worded = {'NplusNminusEqualsF8': mul(mNp, mNm) == F8, 'NminusNplusEqualsF8': mul(mNm, mNp) == F8}
        redefined = {'mutatedNplusOriginalNminusEqualsF8': mul(mNp, NUM[-L]) == F8,
                     'originalNminusMutatedNplusEqualsF8': mul(NUM[-L], mNp) == F8}
        detail[name] = {'asWorded': as_worded, 'redefined': redefined}
        if redefined['mutatedNplusOriginalNminusEqualsF8'] or redefined['originalNminusMutatedNplusEqualsF8']:
            fired = False
    out['a changed phase fails N+ N- = F^8'] = {'fired': fired, 'detail': detail}
    # the divisibility routine
    F1 = VX[1].F()
    two_not = not all(divisible_by_cyclotomic_power(s, 0, 3, 1) for s in coeff_polys(add(mono(E, 2), mono(E, -1))))
    onef2 = all(divisible_by_cyclotomic_power(s, 0, 3, 1) for s in coeff_polys(add(ONE, power(F1, 2), scale(ONE, -1))))
    out['the divisibility routine: 2 is not 1 mod F1, 1 + F1^2 is'] = {'fired': two_not and onef2}
    # a word with two adjacent letters swapped
    sw = list(u)
    sw[10], sw[11] = sw[11], sw[10]
    out['a swapped word is not the free reduction of (1)'] = {'fired': sw != word_of_1(), 'detail': {'swapped': [10, 11]}}
    # the twelve congruences with A1's c2 changed (recorded either way)
    num_bad = dict(NUM)
    num_bad[1], num_bad[-1] = Np, Nm
    t12 = twelve(VX, FV, NUM, phases=SEC32_PHASES, num=num_bad)
    failed = [(f, w, s) for f in t12 for w in t12[f] for s in t12[f][w] if not t12[f][w][s]['holds']]
    out['the twelve congruences with A1 built from a changed phase'] = {'fired': bool(failed), 'detail': {'failed': failed}}
    # the representation is a homomorphism (F_17 at (2, 3, 5))
    K, pt = Fp(17), (2, 3, 5)
    ra, rb = rho(K, pt, mono(GA)), rho(K, pt, mono(GB))
    ok = (matmul(K, ra, ra) == rho(K, pt, mono(X1)) and matmul(K, rb, rb) == rho(K, pt, mono(Y1))
          and matmul(K, matmul(K, rho(K, pt, mono(binv)), matmul(K, ra, ra)), rb) == rho(K, pt, mono(mono_pow(a, -2)))
          and matmul(K, matmul(K, rho(K, pt, mono(ainv)), matmul(K, rb, rb)), ra) == rho(K, pt, mono(mono_pow(b, -2))))
    out['the representation is a homomorphism'] = {'fired': ok}
    return out

NUM_GLOBAL = {}

if __name__ == '__main__':
    _cert = json.load(open(sys.argv[1]))
    for _L in (1, 2, 3):
        _vx = {1: Vertex('a', 3, 3), 2: Vertex('a', 5, 3), 3: Vertex('b', 3, 15)}[_L]
        NUM_GLOBAL[_L], NUM_GLOBAL[-_L] = _vx.numerators(SEC32_PHASES)
    main()
