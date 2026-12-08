#!/usr/bin/env python3
"""decide.py — decider A of corpus/multiplier-conjecture/preregistration.json: the December 2026 counterexamples to the
multiplier conjecture for abelian difference sets, built from the papers' text and decided in exact integers.

  E1        Feng, Kang, Schmidt and Xiang (arXiv:2612.09665v1, Section 1): the explicit (765, 192, 48) set in Z_3^2 x Z_85.
  K(p,r,m)  Kolsch (arXiv:2612.07668v1, Notation 4 and Theorem 10), with c_j = 0, built over a finite field this file
            constructs itself (GF(2^n) or GF(13^4)): stage 1 K(3,2,2); stage 2 K(7,2,2), K(3,3,2), K(3,2,4).

For each object: |D| = k; every nonzero g occurs exactly lambda times among the k^2 ordered differences; l | n and
l does not divide v; whether lD = D + g for some g (all g, decided by candidate filtering, then a full set check); for
stage 1 the multipliers s in [1, 255) coprime to 765. Then E1 against K(3,2,2) under the automorphisms of the group
and translations, and the red controls the pre-registration names. No program of the authors exists or is run.

The stage-2 difference counts run in count.c (this folder, 64-bit integer counters); every decision is an integer comparison.
usage: python3 -I instruments/diffset/decide.py [--stage1]   prints one JSON object                              MIT
"""
import itertools, json, math, sys, time

# ---------------------------------------------------------------- groups: G = Z_p^r x Z_W, element = (digits, c)
class Group:
    def __init__(self, p, r, W):
        self.p, self.r, self.W = p, r, W
        self.v = p ** r * W
    def enc(self, u, c):            # u: tuple of r digits mod p
        x = 0
        for d in reversed(u):
            x = x * self.p + (d % self.p)
        return x * self.W + (c % self.W)
    def dec(self, x):
        c = x % self.W; x //= self.W
        u = []
        for _ in range(self.r):
            u.append(x % self.p); x //= self.p
        return tuple(u), c
    def sub(self, a, b):
        (ua, ca), (ub, cb) = self.dec(a), self.dec(b)
        return self.enc(tuple((x - y) % self.p for x, y in zip(ua, ub)), ca - cb)
    def add(self, a, b):
        (ua, ca), (ub, cb) = self.dec(a), self.dec(b)
        return self.enc(tuple((x + y) % self.p for x, y in zip(ua, ub)), ca + cb)
    def mul(self, s, a):
        u, c = self.dec(a)
        return self.enc(tuple((s * x) % self.p for x in u), s * c)

def difference_counts(G, D):
    """exact counts of d1 - d2 over all ordered pairs (pure Python; used for k <= 4000)"""
    cnt = [0] * G.v
    dec = [G.dec(d) for d in D]
    for ua, ca in dec:
        for ub, cb in dec:
            cnt[G.enc(tuple((x - y) % G.p for x, y in zip(ua, ub)), ca - cb)] += 1
    return cnt

def counted_in_c(G, D, lam):
    """the same count by count.c (this folder), compiled here with the system C compiler, for the stage-2 sizes"""
    import os, subprocess, tempfile
    here = os.path.dirname(os.path.abspath(__file__))
    exe = os.path.join(tempfile.gettempdir(), 'diffset-count-%d' % os.getuid())
    subprocess.run(['cc', '-O2', '-o', exe, os.path.join(here, 'count.c')], check=True)
    inp = '%d %d %d %d %d\n' % (G.p, G.r, G.W, lam, len(D)) + '\n'.join(map(str, D)) + '\n'
    out = subprocess.run([exe], input=inp, capture_output=True, text=True, check=True).stdout
    r = json.loads(out)
    assert r.get('error') is None and (not r['ok'] or r['total'] == len(D) ** 2), r
    return r

def is_difference_set(G, D, lam):
    zero = G.enc((0,) * G.r, 0)
    if len(D) > 4000:
        r = counted_in_c(G, D, lam)
        if r['ok']:
            return True, None
        return False, {'g': [list(G.dec(r['g'])[0]), G.dec(r['g'])[1]], 'count': r['count']}
    cnt = difference_counts(G, D)
    if cnt[zero] != len(D):
        return False, {'g': G.dec(zero), 'count': cnt[zero]}
    for g, n in enumerate(cnt):
        if g != zero and n != lam:
            return False, {'g': [list(G.dec(g)[0]), G.dec(g)[1]], 'count': n}
    return True, None

def translate_to(G, A, B):
    """a g with A = B + g, or None. Candidates g = a0 - b for b in B, filtered by further elements of A."""
    Bset = set(B)
    if len(A) != len(B):
        return None
    a = list(A)
    cands = [G.sub(a[0], b) for b in B]
    for x in a[1:40]:
        cands = [g for g in cands if G.sub(x, g) in Bset]
        if not cands:
            return None
    for g in cands:
        if all(G.sub(x, g) in Bset for x in a):
            return g
    return None

def multiplier_translate(G, D, s):
    return translate_to(G, [G.mul(s, d) for d in D], D)

# ---------------------------------------------------------------- finite fields
def gf2_irreducible(poly, n):
    """trial division by every polynomial of degree 1..n//2 over GF(2)"""
    def pmod(a, b):
        db = b.bit_length() - 1
        while a and a.bit_length() - 1 >= db:
            a ^= b << (a.bit_length() - 1 - db)
        return a
    return all(pmod(poly, q) != 0 for q in range(2, 1 << (n // 2 + 1)))

class GF2n:
    def __init__(self, n, poly):
        assert gf2_irreducible(poly, n), 'not irreducible'
        self.n, self.poly, self.size = n, poly, 1 << n
        self.one = 1
    def mul(self, a, b):
        r = 0
        while b:
            if b & 1:
                r ^= a
            b >>= 1; a <<= 1
            if a >> self.n:
                a ^= self.poly
        return r
    def pow(self, a, e):
        r = 1
        while e:
            if e & 1:
                r = self.mul(r, a)
            a = self.mul(a, a); e >>= 1
        return r
    def add(self, a, b):
        return a ^ b
    def elements(self):
        return range(1, self.size)

class GFpn:
    """GF(p^n) as polynomials over F_p modulo a monic irreducible f, an element = tuple of n coefficients (low first)"""
    def __init__(self, p, n, f):
        self.p, self.n, self.f = p, n, f    # f: n+1 coefficients, monic
        assert self._irreducible(), 'not irreducible'
        self.size = p ** n
        self.one = tuple([1] + [0] * (n - 1))
    def _irreducible(self):
        p, n = self.p, self.n
        def polymod(a, b):
            a = list(a)
            while len(a) >= len(b):
                if a[-1] % p:
                    q = a[-1] * pow(b[-1], -1, p) % p
                    for i in range(len(b)):
                        a[len(a) - len(b) + i] = (a[len(a) - len(b) + i] - q * b[i]) % p
                a.pop()
            return a
        for deg in range(1, n // 2 + 1):
            for low in itertools.product(range(p), repeat=deg):
                if not any(polymod(self.f, list(low) + [1])):
                    return False
        return True
    def add(self, a, b):
        return tuple((x + y) % self.p for x, y in zip(a, b))
    def mul(self, a, b):
        p, n = self.p, self.n
        prod = [0] * (2 * n - 1)
        for i, x in enumerate(a):
            if x:
                for j, y in enumerate(b):
                    prod[i + j] = (prod[i + j] + x * y) % p
        for d in range(2 * n - 2, n - 1, -1):          # reduce by monic f
            c = prod[d]
            if c:
                for i in range(n + 1):
                    prod[d - n + i] = (prod[d - n + i] - c * self.f[i]) % p
        return tuple(prod[:n])
    def pow(self, a, e):
        r = self.one
        while e:
            if e & 1:
                r = self.mul(r, a)
            a = self.mul(a, a); e >>= 1
        return r
    def elements(self):
        for t in itertools.product(range(self.p), repeat=self.n):
            if any(t):
                yield t

def prime_factors(N):
    out, q = [], 2
    while q * q <= N:
        if N % q == 0:
            out.append(q)
            while N % q == 0:
                N //= q
        q += 1
    if N > 1:
        out.append(N)
    return out

def find_generator(F, N, skip=0):
    qs = prime_factors(N)
    seen = 0
    for a in F.elements():
        if F.pow(a, N) == F.one and all(F.pow(a, N // q) != F.one for q in qs):
            if seen == skip:
                return a
            seen += 1
    raise ValueError('no generator')

# ---------------------------------------------------------------- the objects
def build_E1():
    G = Group(3, 2, 85)
    L = sorted({(7 * 2 ** i) % 255 for i in range(8)} | {(111 * 2 ** i) % 255 for i in range(8)})
    a = [(0, 1), (1, 0), (1, 1), (1, 2)]
    D = set()
    for t in range(4):
        for j in L:
            for x in itertools.product(range(3), repeat=2):
                if (a[t][0] * x[0] + a[t][1] * x[1]) % 3 == j % 3:
                    D.add(G.enc(x, j + 17 * t))
    return G, sorted(D), {'L': L}

FIELDS = {  # (p, r, m) -> the field F_{Q^m} this file builds, and its trace to F_Q
    (3, 2, 2): ('GF2n', 8, 0x11d),        # x^8 + x^4 + x^3 + x^2 + 1
    (7, 2, 2): ('GF2n', 12, 0x1053),      # x^12 + x^6 + x^4 + x + 1
    (3, 2, 4): ('GF2n', 16, 0x1100b),     # x^16 + x^12 + x^3 + x + 1
    (3, 3, 2): ('GFpn', 13, 4),           # an irreducible quartic over F_13, found below
}

def build_field(key):
    kind, a, b = FIELDS[key]
    if kind == 'GF2n':
        return GF2n(a, b), {'field': 'GF(2^%d)' % a, 'poly': hex(b)}
    p, n = a, b
    for low in itertools.product(range(p), repeat=n):
        f = list(low) + [1]
        if f[0] == 0:
            continue
        try:
            return GFpn(p, n, f), {'field': 'GF(%d^%d)' % (p, n), 'poly_low_first': f}
        except AssertionError:
            continue
    raise ValueError

def build_K(p, r, m, gen_skip=0, gamma_power=1):
    t = (p ** r - 1) // (p - 1)
    Q, N, K, M = t * t, t ** (2 * m) - 1, t ** (2 * (m - 1)), sum(t ** (2 * e) for e in range(m))
    F, finfo = build_field((p, r, m))
    assert F.size == Q ** m
    gamma = F.pow(find_generator(F, N, gen_skip), gamma_power)
    # trace F_{Q^m} -> F_Q : sum of y^(Q^e), e < m
    R, y = [], F.one
    for i in range(N):
        tr = y
        z = y
        for _ in range(m - 1):
            z = F.pow(z, Q)
            tr = F.add(tr, z)
        if tr == F.one:
            R.append(i)
        y = F.mul(y, gamma)
    # the t nonzero linear forms on F_p^r with distinct kernels: first nonzero coefficient 1, lexicographic
    forms = [v for v in itertools.product(range(p), repeat=r) if any(v) and v[next(i for i, x in enumerate(v) if x)] == 1]
    assert len(forms) == t
    W = (t + 1) * M
    G = Group(p, r, W)
    D = set()
    for i in R:
        for j, a in enumerate(forms, start=1):
            for u in itertools.product(range(p), repeat=r):
                if sum(x * y for x, y in zip(a, u)) % p == i % p:
                    D.add(G.enc(u, i + j * M))
    params = {'v': p ** r * (t + 1) * M, 'k': p ** (r - 1) * t * K, 'lambda': p ** (r - 1) * (t - p ** (r - 1)) * K,
              'n': p ** (2 * r - 2) * K, 'l': prime_factors(t)[0]}
    finfo.update({'gammaIndex': gen_skip, 'gammaPower': gamma_power, '|R|': len(R), 'forms': [list(f) for f in forms]})
    return G, sorted(D), params, finfo

def decide(G, D, v, k, lam, l, multipliers=False):
    t0 = time.time()
    n = k - lam
    ok, bad = is_difference_set(G, D, lam)
    g = multiplier_translate(G, D, l)
    out = {'v': v, 'k': k, 'lambda': lam, 'n': n, 'l': l, 'groupOrder': G.v, 'size': len(D),
           'isDifferenceSet': ok and len(D) == k and G.v == v, 'firstBadDifference': bad,
           'hypothesisHolds': n % l == 0 and v % l != 0,
           'lIsMultiplier': g is not None, 'lTranslate': None if g is None else [list(G.dec(g)[0]), G.dec(g)[1]],
           'multipliers': None}
    if multipliers:
        expo = math.lcm(G.p, G.W)
        out['multipliers'] = [s for s in range(1, expo) if math.gcd(s, v) == 1 and multiplier_translate(G, D, s) is not None]
    out['seconds'] = round(time.time() - t0, 2)
    return out

def equivalence(G, A, B):
    """is A = phi(B) + g for an automorphism phi of Z_3^2 x Z_85 (GL(2,3) x units of Z_85) and some g?"""
    t0 = time.time()
    mats = [m for m in itertools.product(range(3), repeat=4) if (m[0] * m[3] - m[1] * m[2]) % 3]
    units = [s for s in range(1, 85) if math.gcd(s, 85) == 1]
    if sorted(A) == sorted(B):
        return {'relation': 'equal'}
    if translate_to(G, A, B) is not None:
        return {'relation': 'translate'}
    for mt in mats:
        for s in units:
            def phi(x):
                (u0, u1), c = G.dec(x)
                return G.enc(((mt[0] * u0 + mt[1] * u1) % 3, (mt[2] * u0 + mt[3] * u1) % 3), s * c)
            g = translate_to(G, A, [phi(b) for b in B])
            if g is not None:
                return {'relation': 'equivalent', 'matrix': list(mt), 'unit85': s,
                        'translate': [list(G.dec(g)[0]), G.dec(g)[1]], 'seconds': round(time.time() - t0, 2)}
            if time.time() - t0 > 600:
                return {'relation': 'REFUSED (time)'}
    return {'relation': 'inequivalent', 'automorphismsTried': len(mats) * len(units), 'seconds': round(time.time() - t0, 2)}

def main():
    stage1 = '--stage1' in sys.argv
    res = {'decider': 'A', 'python': sys.version.split()[0], 'objects': {}, 'controls': {}, 'fields': {}}
    G, E1, info = build_E1()
    res['objects']['E1'] = decide(G, E1, 765, 192, 48, 2, multipliers=True)
    res['objects']['E1']['L'] = info['L']
    G2, K322, par, finfo = build_K(3, 2, 2)
    res['fields']['K(3,2,2)'] = finfo
    res['objects']['K(3,2,2)'] = decide(G2, K322, par['v'], par['k'], par['lambda'], par['l'], multipliers=True)
    res['equivalence'] = equivalence(G, E1, K322)
    # red controls
    outside = next(x for x in range(G.v) if x not in set(E1))
    mut = sorted(set(E1[1:]) | {outside})
    ok, bad = is_difference_set(G, mut, 48)
    res['controls']['mutated E1 fails'] = {'fired': not ok, 'detail': bad}
    S = Group(1, 0, 13)
    sing = [0, 1, 3, 9]
    ok13, _ = is_difference_set(S, sing, 1)
    m3 = multiplier_translate(S, sing, 3)
    m2 = multiplier_translate(S, sing, 2)
    res['controls']['Singer (13,4,1): 3 is a multiplier'] = {'fired': ok13 and m3 is not None, 'detail': {'translate': m3}}
    res['controls']['Singer (13,4,1): 2 is not a multiplier'] = {'fired': ok13 and m2 is None}
    # non-generators: gamma^5 (order 51) has no element of trace 1, so it fires only trivially (an empty set);
    # gamma^3 (order 85) gives a non-empty set that must fail (amendment A1)
    for power, order in [(5, 51), (3, 85)]:
        Gn, Kn, parn, finn = build_K(3, 2, 2, gamma_power=power)
        okn, badn = is_difference_set(Gn, Kn, 48) if Kn else (False, None)
        res['controls']['K(3,2,2) with the non-generator gamma^%d (order %d)' % (power, order)] = {
            'fired': not (okn and len(Kn) == 192), 'detail': {'size': len(Kn), '|R|': finn['|R|'], 'isDifferenceSet': okn}}
    if not stage1:
        for key in [(7, 2, 2), (3, 3, 2), (3, 2, 4)]:
            Gk, Dk, pk, fk = build_K(*key)
            name = 'K(%d,%d,%d)' % key
            res['fields'][name] = fk
            res['objects'][name] = decide(Gk, Dk, pk['v'], pk['k'], pk['lambda'], pk['l'])
    print(json.dumps(res, indent=1))

if __name__ == '__main__':
    main()
