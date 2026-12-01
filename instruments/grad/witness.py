#!/usr/bin/env python3
"""D1 witness evaluator: rigorous complex-rectangle interval evaluation of grammar expressions (stdlib only).

Numbers are Fractions; every operation rounds its result OUTWARD to the dyadic grid 2^-PREC, so each interval
contains the exact value. exp / sin / cos / cosh / sinh at a point: argument halving + Taylor series with an explicit
remainder bound, then squaring (exp) or double-angle (none; sin/cos use the series directly with |x| reduced by
2*pi multiples taken from a pi enclosure). pi: Machin's formula with alternating-series bounds.

Used only to SEPARATE two quantities (an interval that excludes zero) or to show membership (an interval on one
side of a bound). An interval that straddles is never read as anything."""
from fractions import Fraction as Fr
import math

PREC = 200
SCALE = 1 << PREC

def rdown(x): return Fr(math.floor(x * SCALE), SCALE)
def rup(x): return Fr(math.ceil(x * SCALE), SCALE)

class I:
    __slots__ = ('lo', 'hi')
    def __init__(s, lo, hi=None):
        if hi is None: hi = lo
        if lo > hi: raise ValueError('bad interval')
        s.lo = lo; s.hi = hi
    def __repr__(s): return '[%s, %s]' % (float(s.lo), float(s.hi))

def ipt(x): return I(Fr(x))
def iadd(a, b): return I(rdown(a.lo + b.lo), rup(a.hi + b.hi))
def isub(a, b): return I(rdown(a.lo - b.hi), rup(a.hi - b.lo))
def ineg(a): return I(-a.hi, -a.lo)
def imul(a, b):
    ps = [a.lo * b.lo, a.lo * b.hi, a.hi * b.lo, a.hi * b.hi]
    return I(rdown(min(ps)), rup(max(ps)))
def iinv(a):
    if a.lo <= 0 <= a.hi: raise ZeroDivisionError('interval contains 0')
    return I(rdown(1 / a.hi), rup(1 / a.lo))
def idiv(a, b): return imul(a, iinv(b))
def ihull(a, b): return I(min(a.lo, b.lo), max(a.hi, b.hi))
def iwiden(a, r): return I(rdown(a.lo - r), rup(a.hi + r))

def sqrt_down(x):
    if x <= 0: return Fr(0)
    # floor of sqrt(x * SCALE^2) / SCALE
    n = x.numerator * SCALE * SCALE // x.denominator
    return Fr(math.isqrt(n), SCALE)
def sqrt_up(x):
    if x <= 0: return Fr(0)
    n = -(-x.numerator * SCALE * SCALE // x.denominator)
    r = math.isqrt(n)
    if r * r < n: r += 1
    return Fr(r, SCALE)
def isqrt(a):
    if a.lo < 0: raise ValueError('sqrt of an interval reaching below 0')
    return I(sqrt_down(a.lo), sqrt_up(a.hi))

# ---- pi by Machin: pi = 16 atan(1/5) - 4 atan(1/239)
def atan_recip(n, terms):
    s = Fr(0); x = Fr(1, n)
    for k in range(terms):
        s += (-1) ** k * x ** (2 * k + 1) / (2 * k + 1)
    err = x ** (2 * terms + 1) / (2 * terms + 1)
    return s, err
def pi_interval():
    a, ea = atan_recip(5, 90); b, eb = atan_recip(239, 30)
    m = 16 * a - 4 * b; e = 16 * ea + 4 * eb
    return I(rdown(m - e), rup(m + e))
PI = pi_interval()

def exp_point(x):
    """enclosure of exp(x), x a Fraction"""
    k = 0
    while abs(x) > Fr(1, 4): x /= 2; k += 1
    s = Fr(0); t = Fr(1); N = 40
    for n in range(N):
        s += t; t = t * x / (n + 1)
    err = abs(t) * 2          # |remainder| <= |x|^N/N! * 1/(1-|x|) <= 2|next term| for |x| <= 1/4
    r = I(rdown(s - err), rup(s + err))
    for _ in range(k): r = imul(r, r)
    return r
def iexp(a): return I(exp_point(a.lo).lo, exp_point(a.hi).hi)

def sincos_point(x):
    """enclosures of sin(x), cos(x) for a Fraction x with |x| <= 8 (Taylor; stop once the terms decrease by at least
    a factor 2 per step and the last term is below 2^-(PREC+8); remainder <= 2 |next term|)"""
    if abs(x) > 8: raise ValueError('argument too large')
    ss = Fr(0); cc = Fr(0); t = Fr(1); n = 0
    while True:
        if n % 2 == 0: cc += t if (n // 2) % 2 == 0 else -t
        else: ss += t if (n // 2) % 2 == 0 else -t
        t = t * x / (n + 1); n += 1
        if n + 1 >= 2 * abs(x) and abs(t) * SCALE < Fr(1, 256): break
    err = abs(t) * 2
    return I(rdown(ss - err), rup(ss + err)), I(rdown(cc - err), rup(cc + err))
def isincos(a):
    """sin and cos of an interval: midpoint enclosure widened by the radius (both are 1-Lipschitz)."""
    m = (a.lo + a.hi) / 2; r = (a.hi - a.lo) / 2
    if abs(m) > 4:   # reduce by an integer multiple of 2 pi (an interval, so the reduction is exact in enclosure)
        k = round(m / (2 * PI.lo))
        a = isub(a, imul(PI, I(Fr(2 * k))))
        m = (a.lo + a.hi) / 2; r = (a.hi - a.lo) / 2
    mt = Fr(round(m * (1 << 96)), 1 << 96)     # a short dyadic centre; the shift is added to the radius
    r = r + abs(m - mt)
    s, c = sincos_point(mt)
    clip = lambda v: I(max(v.lo, Fr(-1)), min(v.hi, Fr(1)))
    return clip(iwiden(s, r)), clip(iwiden(c, r))

# ---- arctan / arcsin (A3 §1). Exact rational argument transformations, then the alternating series with its bound.
import os as _os
_MUT = _os.environ.get('GRAD_MUTATE')   # 'atan_noremainder' only for the battery's planted control P14

def _atan_series(x, N=110):
    """enclosure of atan(x) for a Fraction |x| <= 1/2"""
    if _MUT == 'atan_noremainder': N = 30
    s = Fr(0); p = x; x2 = x * x
    for k in range(N):
        s += p / (2 * k + 1) if k % 2 == 0 else -p / (2 * k + 1)
        p = p * x2
    err = abs(p) / (2 * N + 1)
    if _MUT == 'atan_noremainder': err = Fr(0)
    return I(rdown(s - err), rup(s + err))

def atan_point(x):
    x = Fr(x)
    if x < 0:
        r = atan_point(-x); return I(-r.hi, -r.lo)
    if x <= Fr(1, 2): return _atan_series(x)
    if x <= 2:   # atan(x) = pi/4 + atan((x - 1)/(x + 1)), |(x-1)/(x+1)| <= 1/3
        return iadd(imul(PI, I(Fr(1, 4))), _atan_series((x - 1) / (x + 1)))
    return isub(imul(PI, I(Fr(1, 2))), _atan_series(1 / x))   # x > 2

def iatan(a): return I(atan_point(a.lo).lo, atan_point(a.hi).hi)

def iasin(a):
    """arcsin on an interval inside (-1, 1): atan(x / sqrt(1 - x^2)), increasing, endpoints enclosed separately"""
    if a.lo <= -1 or a.hi >= 1: raise ValueError('arcsin argument must lie in (-1, 1)')
    def at(x, lower):
        xi = I(x)
        q = idiv(xi, isqrt(isub(I(Fr(1)), imul(xi, xi))))
        return atan_point(q.lo).lo if lower else atan_point(q.hi).hi
    return I(at(a.lo, True), at(a.hi, False))

def itanh(a):
    def tp(x):
        e = exp_point(2 * x)
        return idiv(isub(e, I(Fr(1))), iadd(e, I(Fr(1))))
    return I(tp(a.lo).lo, tp(a.hi).hi)

# ---- complex rectangles
class C:
    __slots__ = ('re', 'im')
    def __init__(s, re, im=None): s.re = re; s.im = im if im is not None else I(Fr(0))
    def __repr__(s): return '(%r + i%r)' % (s.re, s.im)
def cadd(a, b): return C(iadd(a.re, b.re), iadd(a.im, b.im))
def csub(a, b): return C(isub(a.re, b.re), isub(a.im, b.im))
def cneg(a): return C(ineg(a.re), ineg(a.im))
def cmul(a, b): return C(isub(imul(a.re, b.re), imul(a.im, b.im)), iadd(imul(a.re, b.im), imul(a.im, b.re)))
def cinv(a):
    d = iadd(imul(a.re, a.re), imul(a.im, a.im))
    di = iinv(d)
    return C(imul(a.re, di), ineg(imul(a.im, di)))
def cdiv(a, b): return cmul(a, cinv(b))
def cconj(a): return C(a.re, ineg(a.im))
def is_real(a): return a.im.lo == 0 and a.im.hi == 0
def cexp(a):
    m = iexp(a.re); s, c = isincos(a.im)
    return C(imul(m, c), imul(m, s))
def csin(a):
    # sin(x+iy) = sin x cosh y + i cos x sinh y
    s, c = isincos(a.re)
    ep = iexp(a.im); em = iexp(ineg(a.im))
    ch = imul(iadd(ep, em), I(Fr(1, 2))); sh = imul(isub(ep, em), I(Fr(1, 2)))
    return C(imul(s, ch), imul(c, sh))
def ccos(a):
    s, c = isincos(a.re)
    ep = iexp(a.im); em = iexp(ineg(a.im))
    ch = imul(iadd(ep, em), I(Fr(1, 2))); sh = imul(isub(ep, em), I(Fr(1, 2)))
    return C(imul(c, ch), ineg(imul(s, sh)))
def csinh(a):
    return cmul(csub(cexp(a), cexp(cneg(a))), C(I(Fr(1, 2))))
def ccosh(a):
    return cmul(cadd(cexp(a), cexp(cneg(a))), C(I(Fr(1, 2))))
def csqrt(a):
    if is_real(a):
        return C(isqrt(a.re))
    # principal branch, only away from the cut: Re(a) > 0 required
    if a.re.lo <= 0: raise ValueError('complex sqrt near the branch cut')
    mod = isqrt(iadd(imul(a.re, a.re), imul(a.im, a.im)))
    re = isqrt(imul(iadd(mod, a.re), I(Fr(1, 2))))
    # im = a.im / (2 re)
    im = idiv(a.im, imul(re, I(Fr(2))))
    return C(re, im)
def cpow(a, n):
    if n < 0: return cpow(cinv(a), -n)
    r = C(I(Fr(1))); b = a
    while n:
        if n & 1: r = cmul(r, b)
        n >>= 1
        if n: b = cmul(b, b)
    return r

# ---- evaluator of the grammar
def _real_only(f):
    def g(a):
        if not is_real(a): raise ValueError('real argument required')
        return C(f(a.re))
    return g
FUN = {'arcsin': _real_only(lambda a: iasin(a)), 'arctan': _real_only(lambda a: iatan(a)), 'tanh': _real_only(lambda a: itanh(a)),
       'sqrt': csqrt, 'exp': cexp, 'sin': csin, 'cos': ccos, 'sinh': csinh, 'cosh': ccosh,
       'Re': lambda a: C(a.re), 'Im': lambda a: C(a.im), 'conj': cconj}

def tok(s):
    out = []; i = 0
    while i < len(s):
        ch = s[i]
        if ch.isspace(): i += 1; continue
        if ch.isdigit():
            j = i
            while j < len(s) and s[j].isdigit(): j += 1
            out.append(('n', int(s[i:j]))); i = j; continue
        if ch.isalpha() or ch == '_':
            j = i
            while j < len(s) and (s[j].isalnum() or s[j] == '_'): j += 1
            out.append(('id', s[i:j])); i = j; continue
        out.append(('op', ch)); i += 1
    out.append(('end', None)); return out

def evaluate(src, env):
    T = tok(src); k = [0]
    def pk(): return T[k[0]]
    def nx(): t = T[k[0]]; k[0] += 1; return t
    def is_(v): return pk() == ('op', v)
    def ssum():
        e = sprod()
        while is_('+') or is_('-'):
            op = nx()[1]; r = sprod(); e = cadd(e, r) if op == '+' else csub(e, r)
        return e
    def sprod():
        e = sun()
        while is_('*') or is_('/'):
            op = nx()[1]; r = sun(); e = cmul(e, r) if op == '*' else cdiv(e, r)
        return e
    def sun():
        if is_('-'): nx(); return cneg(sun())
        if is_('+'): nx(); return sun()
        return spw()
    def spw():
        b = sat()
        if is_('^'):
            nx(); neg = False
            if is_('-'): nx(); neg = True
            t = nx()
            if t[0] == 'n': n = t[1]
            elif t == ('op', '('):
                sg = 1
                if is_('-'): nx(); sg = -1
                n = sg * nx()[1]; nx()
            else: raise ValueError('exponent')
            return cpow(b, -n if neg else n)
        return b
    def sat():
        t = nx()
        if t[0] == 'n': return C(I(Fr(t[1])))
        if t == ('op', '('):
            e = ssum(); nx(); return e
        if t[0] == 'id':
            if is_('('):
                nx(); a = ssum(); nx()
                return FUN[t[1]](a)
            if t[1] == 'I': return C(I(Fr(0)), I(Fr(1)))
            if t[1] == 'pi': return C(PI)
            if t[1] in env: return env[t[1]]
            raise ValueError('unknown name ' + t[1])
        raise ValueError('bad token %r' % (t,))
    e = ssum()
    if pk()[0] != 'end': raise ValueError('trailing')
    return e

def context(formula, params, point, extra=None):
    """env with exact parameter values (grammar strings), the point (grammar strings or C values), then the defs."""
    env = {}
    for k, v in params.items(): env[k] = evaluate(v, env) if isinstance(v, str) else v
    for k, v in point.items(): env[k] = evaluate(v, env) if isinstance(v, str) else v
    for k, v in (extra or {}).items(): env[k] = evaluate(v, env)
    for d in formula['defs']:
        if isinstance(d['expr'], list):
            cs = [evaluate(c, env) for c in d['expr']]
            env[d['name']] = cs
            for c, n in zip(cs, 'xyz'): env['%s_%s' % (d['name'], n)] = c
        else:
            env[d['name']] = evaluate(d['expr'], env)
    return env

def excludes0(c):
    """True when the rectangle provably does not contain 0 (re or im excludes 0)."""
    return c.re.lo > 0 or c.re.hi < 0 or c.im.lo > 0 or c.im.hi < 0

def fl(c): return [float(c.re.lo), float(c.re.hi), float(c.im.lo), float(c.im.hi)]
