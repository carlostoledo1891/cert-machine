#!/usr/bin/env python3
"""D1 — exact differential algebra for the grad-conjecture lane (Python standard library only).

Elements are N / D where
  N  is a sparse polynomial over Q(i) in base symbols (variables, real parameters) and GENERATORS;
  D  is a product of base polynomials (factor registry, exponents), never containing a generator.
Generators:
  sqrt  g with g^2 = R (R an element; exponents of g are kept in {0, 1});   dg/dv = R' g / (2 R)
  exp   E = exp(c*m) for a monomial m and a unit c in Q(i) (Laurent exponents); dE/dv = E * (c*m)'
exp(i*pi*q) with 2q an integer is evaluated exactly; any other exp of pi is refused.
conj maps i -> -i, fixes every base symbol (all real), maps sqrt(R) -> sqrt(conj R) (principal branch, valid off
the cut) and exp(f) -> exp(conj f).

SOUNDNESS DIRECTION. Every rewrite is an equality of functions on the domain (for any consistent choice of the
square-root branches), so a zero numerator after reduction PROVES the identity. A non-zero numerator proves
nothing: it only opens a witness search. Anything the algebra cannot represent exactly raises Unsupported.

Parsing: the grammar of corpus/grad-conjecture/formulas/GRAMMAR.md, plus d(expr, var) for a partial derivative.
"""
from fractions import Fraction as Fr
import sys, json, time, hashlib, resource, os

class Unsupported(Exception):
    pass

# ---------------------------------------------------------------- Gaussian rationals
Z0 = (Fr(0), Fr(0)); ONE = (Fr(1), Fr(0)); IU = (Fr(0), Fr(1))
def gadd(a, b): return (a[0] + b[0], a[1] + b[1])
def gsub(a, b): return (a[0] - b[0], a[1] - b[1])
def gmul(a, b): return (a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0])
def gneg(a): return (-a[0], -a[1])
def gconj(a): return (a[0], -a[1])
def ginv(a):
    d = a[0] * a[0] + a[1] * a[1]
    if d == 0: raise ZeroDivisionError('gaussian zero')
    return (a[0] / d, -a[1] / d)
def gis0(a): return a[0] == 0 and a[1] == 0

# ---------------------------------------------------------------- symbols
class Sym:
    __slots__ = ('idx', 'name', 'kind', 'rad', 'arg', 'dcache', 'conj_idx')
    def __init__(s, idx, name, kind):
        s.idx = idx; s.name = name; s.kind = kind; s.rad = None; s.arg = None; s.dcache = {}; s.conj_idx = None

SYMS = []
BYNAME = {}
GENKEY = {}

def base_symbol(name, kind):
    if name in BYNAME:
        s = SYMS[BYNAME[name]]
        if s.kind != kind: raise ValueError('symbol %s redeclared' % name)
        return s.idx
    s = Sym(len(SYMS), name, kind); SYMS.append(s); BYNAME[name] = s.idx
    return s.idx

def is_gen(i): return SYMS[i].kind in ('sqrt', 'exp')

# ---------------------------------------------------------------- polynomials: dict mono -> gauss; mono = tuple(sorted((idx, e)))
def pclean(p): return {m: c for m, c in p.items() if not gis0(c)}
def padd(p, q):
    r = dict(p)
    for m, c in q.items():
        v = r.get(m)
        r[m] = c if v is None else gadd(v, c)
    return pclean(r)
def pscale(p, c):
    if gis0(c): return {}
    return {m: gmul(v, c) for m, v in p.items()}
def mmul(a, b):
    if not a: return b
    if not b: return a
    d = dict(a)
    for i, e in b:
        d[i] = d.get(i, 0) + e
    return tuple(sorted((i, e) for i, e in d.items() if e != 0))
def pmul(p, q):
    if len(p) > len(q): p, q = q, p
    r = {}
    for m1, c1 in p.items():
        for m2, c2 in q.items():
            m = mmul(m1, m2); c = gmul(c1, c2)
            v = r.get(m)
            r[m] = c if v is None else gadd(v, c)
    return pclean(r)
def ppow(p, n):
    r = {(): ONE}
    b = p
    while n:
        if n & 1: r = pmul(r, b)
        n >>= 1
        if n: b = pmul(b, b)
    return r
def pconst(c): return {} if gis0(c) else {(): c}
def pkey(p): return tuple(sorted(p.items()))
def has_gen(p): return any(is_gen(i) for m in p for i, _ in m)

# ---------------------------------------------------------------- denominator factor registry (base polynomials only)
FACT = []
FACTKEY = {}
def factor_id(p):
    """p: base polynomial, not a monomial. Normalised so that its largest monomial has coefficient 1.
    Returns (fid, c) with p = c * FACT[fid]."""
    if any(SYMS[i].kind == 'sqrt' for m in p for i, _ in m): raise Unsupported('sqrt generator in a denominator')
    lead = max(p.keys())
    c = p[lead]
    q = pscale(p, ginv(c))
    k = pkey(q)
    if k not in FACTKEY:
        FACTKEY[k] = len(FACT); FACT.append(q)
    return FACTKEY[k], c

# ---------------------------------------------------------------- elements
class E:
    __slots__ = ('n', 'd')
    def __init__(s, n, d=None):
        s.n = n; s.d = d or {}
    def is0(s): return not s.n

def econst(c): return E(pconst(c))
def eint(k): return econst((Fr(k), Fr(0)))
def esym(i): return E({((i, 1),): ONE})

def den_poly(d):
    r = {(): ONE}
    for f, e in d.items():
        r = pmul(r, ppow(FACT[f], e))
    return r

def eadd(a, b):
    if a.is0(): return b
    if b.is0(): return a
    d = dict(a.d)
    for f, e in b.d.items():
        d[f] = max(d.get(f, 0), e)
    na = a.n; nb = b.n
    ma = {f: e - a.d.get(f, 0) for f, e in d.items() if e - a.d.get(f, 0) > 0}
    mb = {f: e - b.d.get(f, 0) for f, e in d.items() if e - b.d.get(f, 0) > 0}
    if ma: na = pmul(na, den_poly(ma))
    if mb: nb = pmul(nb, den_poly(mb))
    return reduce(E(padd(na, nb), d))
def eneg(a): return E(pscale(a.n, (Fr(-1), Fr(0))), dict(a.d))
def esub(a, b): return eadd(a, eneg(b))
def emul(a, b):
    if a.is0() or b.is0(): return E({})
    d = dict(a.d)
    for f, e in b.d.items(): d[f] = d.get(f, 0) + e
    return reduce(E(pmul(a.n, b.n), d))
def escale(a, c): return E(pscale(a.n, c), dict(a.d))
def gpow(c, n):
    r = ONE; b = c
    while n:
        if n & 1: r = gmul(r, b)
        n >>= 1
        if n: b = gmul(b, b)
    return r

def epow(a, n):
    if n == 0: return eint(1)
    if len(a.n) == 1 and not a.d:
        (m, c), = a.n.items()
        if n < 0:
            if any(SYMS[i].kind != 'exp' for i, _ in m): return epow(einv(a), -n)
            c = ginv(c); n2 = -n
            return reduce(E({tuple((i, -e * n2) for i, e in m): gpow(c, n2)}))
        return reduce(E({tuple((i, e * n) for i, e in m): gpow(c, n)}))
    if n < 0: return epow(einv(a), -n)
    r = eint(1); b = a
    while n:
        if n & 1: r = emul(r, b)
        n >>= 1
        if n: b = emul(b, b)
    return r

def split_gen(p, g):
    """p = sum_k p_k g^k ; returns dict k -> p_k (g removed from monomials)."""
    out = {}
    for m, c in p.items():
        k = 0; rest = []
        for i, e in m:
            if i == g: k = e
            else: rest.append((i, e))
        out.setdefault(k, {})[tuple(rest)] = c
    return out

def posnorm(a):
    """Move negative exponents of base symbols (from Laurent exp arguments, A3 §2) into the denominator."""
    lows = {}
    for m in a.n:
        for i, e in m:
            if SYMS[i].kind in ('var', 'param') and e < 0: lows[i] = min(lows.get(i, 0), e)
    if not lows: return a
    shift = tuple(sorted((i, -e) for i, e in lows.items()))
    n = {mmul(m, shift): c for m, c in a.n.items()}
    d = dict(a.d)
    for i, k in shift:
        fid, _ = factor_id({((i, 1),): ONE}); d[fid] = d.get(fid, 0) + k
    return E(n, d)

def reduce(a):
    """Bring every sqrt generator to exponent 0 or 1 (highest index first); base exponents non-negative."""
    a = posnorm(a)
    while True:
        gs = set()
        for m in a.n:
            for i, e in m:
                if SYMS[i].kind == 'sqrt' and (e >= 2 or e < 0): gs.add(i)
        if not gs: return a
        g = max(gs)
        R = SYMS[g].rad
        parts = split_gen(a.n, g)
        if min(parts) < 0: raise Unsupported('negative power of a sqrt generator')
        J = max(k // 2 for k in parts)
        newn = {}
        Rd = den_poly(R.d)
        for k, pk in parts.items():
            j, r = divmod(k, 2)
            t = pk
            if j: t = pmul(t, ppow(R.n, j))
            if J - j: t = pmul(t, ppow(Rd, J - j))
            if r: t = pmul(t, {((g, 1),): ONE})
            newn = padd(newn, t)
        d = dict(a.d)
        for f, e in R.d.items(): d[f] = d.get(f, 0) + e * J
        a = E(newn, d)

def einv(a):
    if a.is0(): raise ZeroDivisionError('inverse of zero')
    num = E({(): ONE}, {})            # result numerator part (an element)
    num = E(den_poly(a.d), {}) if a.d else num
    N = a.n
    # eliminate sqrt generators by conjugation, highest index first
    while True:
        gs = [i for m in N for i, _ in m if SYMS[i].kind == 'sqrt']
        if not gs: break
        g = max(gs)
        parts = split_gen(N, g)
        if set(parts) - {0, 1}: raise Unsupported('unreduced sqrt in inverse')
        N0 = parts.get(0, {}); N1 = parts.get(1, {})
        C = padd(N0, pscale(pmul(N1, {((g, 1),): ONE}), (Fr(-1), Fr(0))))
        num = emul(num, E(C))
        R = SYMS[g].rad
        # N*C = N0^2 - N1^2 R  -> over R.d
        t = E(pmul(N0, N0))
        t = esub(t, emul(E(pmul(N1, N1)), R))
        # t = (stuff)/R.d ; 1/t = R.d / stuff
        if t.is0(): raise Unsupported('zero norm in inverse')
        num = emul(num, E(den_poly(t.d), {}))
        N = t.n
    # exp generators: factor out the common Laurent monomial; the rest must be base
    eidx = sorted({i for m in N for i, _ in m if SYMS[i].kind == 'exp'})
    common = []
    for i in eidx:
        lo = min(dict(m).get(i, 0) for m in N)
        if lo != 0: common.append((i, lo))
    if common:
        inv_common = tuple((i, -e) for i, e in common)
        N = {mmul(m, inv_common): c for m, c in N.items()}
        num = emul(num, E({inv_common: ONE}))
    # remaining exponential generators (a Laurent polynomial with a non-zero formal value) become a denominator factor
    # base polynomial
    if len(N) == 1:
        (m, c), = N.items()
        res = escale(num, ginv(c))
        d = dict(res.d)
        for i, e in m:
            fid, cc = factor_id({((i, 1),): ONE})
            d[fid] = d.get(fid, 0) + e
        return reduce(E(res.n, d))
    fid, c = factor_id(N)
    res = escale(num, ginv(c))
    d = dict(res.d); d[fid] = d.get(fid, 0) + 1
    return reduce(E(res.n, d))

def ediv(a, b): return emul(a, einv(b))

# ---------------------------------------------------------------- generators
def _isqrt_exact(n):
    if n < 0: return None
    r = int(n ** 0.5)
    for c in (r - 1, r, r + 1):
        if c >= 0 and c * c == n: return c
    return None

def esqrt(R):
    R = reduce(R)
    if R.is0(): return E({})
    # a positive rational perfect square constant: the exact non-negative root
    if not R.d and list(R.n.keys()) == [()] and R.n[()][1] == 0 and R.n[()][0] > 0:
        q = R.n[()][0]
        a, b = _isqrt_exact(q.numerator), _isqrt_exact(q.denominator)
        if a is not None and b is not None:
            return econst((Fr(a, b), Fr(0)))
    key = ('sqrt', pkey(R.n), tuple(sorted(R.d.items())))
    if key in GENKEY: return esym(GENKEY[key])
    # the same radicand FUNCTION in another representation is the same root (zero test of the difference)
    for k2, i2 in list(GENKEY.items()):
        if reduce(esub(R, SYMS[i2].rad)).is0():
            GENKEY[key] = i2
            return esym(i2)
    i = base_symbol('sqrt#%d' % len(GENKEY), 'sqrt')
    SYMS[i].rad = R; GENKEY[key] = i
    return esym(i)

def gauss_is_int(q): return q[1] == 0 and q[0].denominator == 1

def norm_unit(c):
    # sign normalisation: first non-zero of (re, im) positive
    if c[0] < 0 or (c[0] == 0 and c[1] < 0): return gneg(c)
    return c

EXP_DEN = 720720   # lcm(1..16): every exponential atom is exp(dir * m / EXP_DEN), dir in {1, i}

def exp_atom(m, c):
    """exp(c * m), m a monomial (possibly empty), c real or purely imaginary and non-zero: (exp(dir*m/EXP_DEN))^k."""
    if c[0] != 0 and c[1] != 0: raise Unsupported('complex exponent coefficient')
    if c[1] == 0: dirn = ONE; q = c[0]
    else: dirn = IU; q = c[1]
    kq = q * EXP_DEN
    if kq.denominator != 1: raise Unsupported('exponent coefficient denominator does not divide EXP_DEN')
    k = int(kq)
    key = (m, dirn)
    if key not in UNIT:
        i = base_symbol('exp#%d' % len(UNIT), 'exp')
        SYMS[i].arg = E({m: gmul(dirn, (Fr(1, EXP_DEN), Fr(0)))})
        UNIT[key] = i
    return E({((UNIT[key], k),): ONE})
UNIT = {}

def eexp(f):
    f = reduce(f)
    if f.d:
        shift = []
        for fid, e in f.d.items():
            P = FACT[fid]
            if len(P) == 1 and list(P.values())[0] == ONE and len(list(P.keys())[0]) == 1 and list(P.keys())[0][0][1] == 1 \
                    and SYMS[list(P.keys())[0][0][0]].kind in ('var', 'param'):
                shift.append((list(P.keys())[0][0][0], -e))
            else:
                raise Unsupported('exp of an argument with a non-monomial denominator')
        sh = tuple(sorted(shift))
        f = E({mmul(m, sh): c for m, c in f.n.items()})   # Laurent monomials, kept un-normalised inside the exponent
    r = eint(1)
    pi = BYNAME.get('pi')
    for m, c in f.n.items():
        if not m:
            # exp of a numeric constant: an atom with the empty monomial (a constant generator, derivative 0)
            if c[0] != 0: r = emul(r, exp_atom((), (c[0], Fr(0))))
            if c[1] != 0: r = emul(r, exp_atom((), (Fr(0), c[1])))
            continue
        asin_i = [i for i, _ in m if SYMS[i].kind == 'param' and SYMS[i].name.startswith('asin#')]
        if asin_i:
            # exp(i*n*arcsin(c)) = (sqrt(1 - c^2) + i c)^n, |arcsin| <= pi/2 so the cosine is the non-negative root
            if len(m) != 1 or m[0][1] != 1 or c[0] != 0 or c[1].denominator != 1: raise Unsupported('exp of an arcsin term')
            cc = SYMS[asin_i[0]].rad
            base = eadd(esqrt(esub(eint(1), emul(cc, cc))), escale(cc, IU))
            r = emul(r, epow(base, int(c[1])))
            continue
        if pi is not None and any(i == pi for i, _ in m):
            if m != ((pi, 1),) or c[0] != 0: raise Unsupported('exp of a pi term other than i*pi*q')
            q2 = 2 * c[1]
            if q2.denominator != 1: raise Unsupported('exp(i*pi*q) with 2q not an integer')
            k = int(q2) % 4
            r = escale(r, [ONE, IU, (Fr(-1), Fr(0)), (Fr(0), Fr(-1))][k])
            continue
        if c[0] != 0: r = emul(r, exp_atom(m, (c[0], Fr(0))))
        if c[1] != 0: r = emul(r, exp_atom(m, (Fr(0), c[1])))
    return r

ASIN = {}
def easin(f):
    f = reduce(f)
    if any(SYMS[i].kind != 'param' for m in f.n for i, _ in m) or f.d:
        raise Unsupported('arcsin of a non-parameter argument')
    key = pkey(f.n)
    if key not in ASIN:
        i = base_symbol('asin#%d' % len(ASIN), 'param'); SYMS[i].rad = f; ASIN[key] = i
    return esym(ASIN[key])

def esin(f):
    a = eexp(escale(f, IU)); b = eexp(escale(f, (Fr(0), Fr(-1))))
    return escale(esub(a, b), ginv((Fr(0), Fr(2))))
def ecos(f):
    a = eexp(escale(f, IU)); b = eexp(escale(f, (Fr(0), Fr(-1))))
    return escale(eadd(a, b), (Fr(1, 2), Fr(0)))
def esinh(f): return escale(esub(eexp(f), eexp(eneg(f))), (Fr(1, 2), Fr(0)))
def ecosh(f): return escale(eadd(eexp(f), eexp(eneg(f))), (Fr(1, 2), Fr(0)))
def etanh(f): return ediv(esinh(f), ecosh(f))

# ---------------------------------------------------------------- conjugation
def conj_mono(m):
    r = E({(): ONE})
    for i, e in m:
        s = SYMS[i]
        if s.kind in ('var', 'param'):
            r = emul(r, E({((i, e),): ONE}))
        elif s.kind == 'sqrt':
            if s.conj_idx is None:
                g = esqrt(econj(s.rad))
                (mm,), = [tuple(g.n.keys())]
                s.conj_idx = mm[0][0]
            r = emul(r, epow(esym(s.conj_idx), e))
        elif s.kind == 'exp':
            g = eexp(econj(s.arg))
            r = emul(r, epow(g, e))
        else:
            raise Unsupported('conj of unknown symbol')
    return r

def econj(a):
    out = E({})
    for m, c in a.n.items():
        out = eadd(out, escale(conj_mono(m), gconj(c)))
    d = {}
    coef = ONE
    later = []
    for f, e in a.d.items():
        if any(SYMS[i].kind == 'exp' for m in FACT[f] for i, _ in m):
            later.append((f, e)); continue
        fid, c = factor_id(pconj_base(FACT[f]))
        d[fid] = d.get(fid, 0) + e
        for _ in range(e): coef = gmul(coef, ginv(c))
    out = escale(out, coef)
    out = reduce(E(out.n, mergeden(out.d, d)))
    for f, e in later:
        cp = E({})
        for m, c in FACT[f].items(): cp = eadd(cp, escale(conj_mono(m), gconj(c)))
        out = ediv(out, epow(cp, e))
    return out
def pconj_base(p): return {m: gconj(c) for m, c in p.items()}
def mergeden(a, b):
    d = dict(a)
    for f, e in b.items(): d[f] = d.get(f, 0) + e
    return d

def ere(a): return escale(eadd(a, econj(a)), (Fr(1, 2), Fr(0)))
def eim(a): return escale(esub(a, econj(a)), ginv((Fr(0), Fr(2))))

# ---------------------------------------------------------------- derivatives
def dsym(i, v):
    s = SYMS[i]
    if s.kind == 'var': return eint(1 if i == v else 0)
    if s.kind == 'param': return eint(0)
    if v in s.dcache: return s.dcache[v]
    if s.kind == 'sqrt':
        if os.environ.get('GRAD_SABOTAGE') == 'sqrt_chain':   # planted control P9 only
            s.dcache[v] = E({}); return s.dcache[v]
        Rp = ederiv(s.rad, v)
        r = E({}) if Rp.is0() else ediv(emul(Rp, esym(i)), escale(s.rad, (Fr(2), Fr(0))))
    elif s.kind == 'exp':
        r = emul(esym(i), ederiv(s.arg, v))
    s.dcache[v] = r
    return r

def dpoly(p, v):
    out = E({})
    for m, c in p.items():
        for j, (i, e) in enumerate(m):
            di = dsym(i, v)
            if di.is0(): continue
            rest = list(m); rest[j] = (i, e - 1)
            rest = tuple((a, b) for a, b in rest if b != 0)
            term = emul(E({rest: gmul(c, (Fr(e), Fr(0)))}), di)
            out = eadd(out, term)
    return out

def ederiv(a, v):
    r = dpoly(a.n, v)
    if a.d:
        r = E(r.n, mergeden(r.d, a.d))
        for f, e in a.d.items():
            fp = dpoly(FACT[f], v)
            if fp.is0(): continue
            t = emul(E(a.n, mergeden(a.d, {f: 1})), fp)
            r = esub(r, escale(t, (Fr(e), Fr(0))))
    return reduce(r)

# ---------------------------------------------------------------- parser
def tokenize(s):
    toks = []; i = 0
    while i < len(s):
        ch = s[i]
        if ch.isspace(): i += 1; continue
        if ch.isdigit():
            j = i
            while j < len(s) and s[j].isdigit(): j += 1
            if j < len(s) and s[j] == '.': raise ValueError('decimal in expression: %r' % s)
            toks.append(('num', int(s[i:j]))); i = j; continue
        if ch.isalpha() or ch == '_':
            j = i
            while j < len(s) and (s[j].isalnum() or s[j] == '_'): j += 1
            toks.append(('name', s[i:j])); i = j; continue
        if ch in '+-*/^(),':
            toks.append(('op', ch)); i += 1; continue
        raise ValueError('bad character %r in %r' % (ch, s))
    toks.append(('end', None))
    return toks

FUNCS = {}

class Parser:
    def __init__(s, text, ctx):
        s.t = tokenize(text); s.k = 0; s.ctx = ctx
    def peek(s): return s.t[s.k]
    def eat(s, v=None):
        tok = s.t[s.k]
        if v is not None and tok[1] != v: raise ValueError('expected %r got %r' % (v, tok))
        s.k += 1; return tok
    def parse(s):
        e = s.expr()
        if s.peek()[0] != 'end': raise ValueError('trailing tokens')
        return e
    def expr(s):
        e = s.term()
        while s.peek() in (('op', '+'), ('op', '-')):
            op = s.eat()[1]; r = s.term()
            e = eadd(e, r) if op == '+' else esub(e, r)
        return e
    def term(s):
        e = s.unary()
        while s.peek() in (('op', '*'), ('op', '/')):
            op = s.eat()[1]; r = s.unary()
            e = emul(e, r) if op == '*' else ediv(e, r)
        return e
    def unary(s):
        if s.peek() == ('op', '-'):
            s.eat(); return eneg(s.unary())
        if s.peek() == ('op', '+'):
            s.eat(); return s.unary()
        return s.power()
    def power(s):
        b = s.atom()
        if s.peek() == ('op', '^'):
            s.eat()
            neg = False
            if s.peek() == ('op', '-'): s.eat(); neg = True
            tok = s.eat()
            if tok[0] == 'num': n = tok[1]
            elif tok == ('op', '('):
                inner = s.unary_int(); s.eat(')'); n = inner
            else: raise ValueError('exponent must be an integer')
            return epow(b, -n if neg else n)
        return b
    def unary_int(s):
        neg = False
        if s.peek() == ('op', '-'): s.eat(); neg = True
        tok = s.eat()
        if tok[0] != 'num': raise ValueError('integer exponent expected')
        return -tok[1] if neg else tok[1]
    def atom(s):
        tok = s.eat()
        if tok[0] == 'num': return eint(tok[1])
        if tok == ('op', '('):
            e = s.expr(); s.eat(')'); return e
        if tok[0] == 'name':
            name = tok[1]
            if s.peek() == ('op', '('):
                s.eat('(')
                if name == 'ct':
                    f = s.expr(); s.eat(','); v = s.eat()[1]; s.eat(')')
                    return ect(f, BYNAME[v])
                if name == 'd':
                    f = s.expr(); s.eat(','); v = s.eat()[1]; s.eat(')')
                    if v not in BYNAME or SYMS[BYNAME[v]].kind != 'var': raise ValueError('d(): %s is not a variable' % v)
                    return ederiv(f, BYNAME[v])
                arg = s.expr(); s.eat(')')
                if name not in FUNCS: raise ValueError('unknown function ' + name)
                return FUNCS[name](arg)
            if name == 'I': return econst(IU)
            if name in s.ctx: return s.ctx[name]
            raise ValueError('unknown name ' + name)
        raise ValueError('unexpected token %r' % (tok,))

FUNCS.update({'arcsin': easin, 'sqrt': esqrt, 'exp': eexp, 'sin': esin, 'cos': ecos, 'sinh': esinh, 'cosh': ecosh,
              'tanh': etanh, 'Re': ere, 'Im': eim, 'conj': econj})

def parse(text, ctx): return Parser(text, ctx).parse()

# ---------------------------------------------------------------- context from a formula file
def build_context(formula, edits=None, extra_vars=(), param_values=None):
    ctx = {}
    ctx['pi'] = esym(base_symbol('pi', 'param'))
    for v in list(formula.get('variables', [])) + list(extra_vars):
        ctx[v] = esym(base_symbol(v, 'var'))
    for p in formula['parameters']:
        if param_values and p in param_values: ctx[p] = parse(param_values[p], ctx)
        else: ctx[p] = esym(base_symbol(p, 'param'))
    edits = edits or {}
    for d in formula['defs']:
        expr = edits.get(d['name'], d['expr'])
        if isinstance(expr, list):
            comps = [parse(c, ctx) for c in expr]
            ctx[d['name']] = comps
            for c, nm in zip(comps, 'xyz'): ctx['%s_%s' % (d['name'], nm)] = c
        else:
            ctx[d['name']] = parse(expr, ctx)
    return ctx

def ect(a, v):
    """The zeta-average (constant Fourier term) of a in the variable v: allowed only when v enters through atoms
    exp(i v / EXP_DEN) with exponents that are multiples of EXP_DEN (integer frequencies) and nowhere else."""
    a = reduce(a)
    def dep(i):
        s_ = SYMS[i]
        if i == v: return True
        if s_.kind == 'exp': return any(j == v or dep(j) for m in s_.arg.n for j, _ in m)
        if s_.kind == 'sqrt': return any(j == v or dep(j) for m in s_.rad.n for j, _ in m)
        return False
    four = set()
    for m in a.n:
        for i, e in m:
            if i == v: raise Unsupported('ct: polynomial dependence on the variable')
            if SYMS[i].kind == 'exp' and dep(i):
                arg = SYMS[i].arg.n
                if list(arg.keys()) != [((v, 1),)] or arg[((v, 1),)] != (Fr(0), Fr(1, EXP_DEN)): raise Unsupported('ct: non-Fourier atom')
                if e % EXP_DEN: raise Unsupported('ct: non-integer frequency')
                four.add(i)
            elif dep(i): raise Unsupported('ct: generator depends on the variable')
    for f in a.d:
        if any(j == v or dep(j) for m in FACT[f] for j, _ in m): raise Unsupported('ct: denominator depends on the variable')
    return E({m: c for m, c in a.n.items() if all(e == 0 for i, e in m if i in four)}, dict(a.d))

def esubst(a, sub, gensub=None):
    """a o sub, sub: {var index: element}. sqrt(R) -> sqrt(R o sub) and exp(f) -> exp(f o sub): equalities of
    functions (the real/principal root of the composed radicand)."""
    memo = {}
    def ssym(i):
        if i in memo: return memo[i]
        s = SYMS[i]
        if gensub and i in gensub: r = gensub[i]
        elif s.kind == 'var': r = sub.get(i, esym(i))
        elif s.kind == 'param': r = esym(i)
        elif s.kind == 'sqrt': r = esqrt(inner(s.rad))
        elif s.kind == 'exp': r = eexp(inner(s.arg))
        else: raise Unsupported('subst')
        memo[i] = r; return r
    def spoly(p):
        out = E({})
        for m, c in p.items():
            t = econst(c)
            for i, e in m: t = emul(t, epow(ssym(i), e))
            out = eadd(out, t)
        return out
    def inner(x):
        r = spoly(x.n)
        for f, e in x.d.items(): r = ediv(r, epow(spoly(FACT[f]), e))
        return r
    return inner(a)

def is_zero(a): return reduce(a).is0()

def size(a): return len(a.n)

def digest(a):
    a = reduce(a)
    h = hashlib.sha256(repr((pkey(a.n), sorted(a.d.items()))).encode()).hexdigest()
    return h

def reset():
    SYMS.clear(); BYNAME.clear(); GENKEY.clear(); FACT.clear(); FACTKEY.clear(); UNIT.clear(); ASIN.clear()

def rss_mb():
    r = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return r / (1024 * 1024) if sys.platform == 'darwin' else r / 1024
