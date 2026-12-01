#!/usr/bin/env python3
"""D1: LS-NI / IS-NI (A3 §3: the axis aspect ratio, its eps-derivative identity, IS values at eps = 6/5 and 1) and
LS-NUM (A3 §4: iota(0) at point D by the composite midpoint rule, K = 2^12, uniform |g''| <= 6)."""
import sys, os, json, time, hashlib
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import algebra as A
import witness as W
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rec = {'decider': 'D1', 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in [os.path.join(HERE, 'algebra.py'), os.path.join(HERE, 'witness.py'), os.path.abspath(__file__)]}, 'rows': {}}
# NI: d/d eps [(h0 - eps)/(h0 + eps)] = -8 S^2 / (h0 (h0 + eps)^2), h0 = sqrt(4 S^2 + eps^2)  (symbolic in eps, S)
ctx = {'pi': A.esym(A.base_symbol('pi', 'param')), 'eps': A.esym(A.base_symbol('eps', 'var')), 'S': A.esym(A.base_symbol('S', 'param'))}
ctx['h0'] = A.parse('sqrt(4*S^2 + eps^2)', ctx)
v = A.reduce(A.parse('d((h0 - eps)/(h0 + eps), eps) + 8*S^2/(h0*(h0 + eps)^2)', ctx))
rec['rows']['NI-derivative'] = {'expr': 'd/d eps [(h0-eps)/(h0+eps)] + 8 S^2/(h0 (h0+eps)^2)', 'result': 'zero' if v.is0() else 'nonzero'}
def ratio2(eps, S):
    h0 = W.isqrt(W.I(4 * S * S + eps * eps)); return W.idiv(W.isub(h0, W.I(eps)), W.iadd(h0, W.I(eps)))
r1, r2 = ratio2(F(6, 5), F(7, 5)), ratio2(F(1), F(7, 5))
rec['rows']['IS-NI values'] = {'eps=6/5': [float(r1.lo), float(r1.hi)], 'eps=1': [float(r2.lo), float(r2.hi)], 'separated': r1.hi < r2.lo or r2.hi < r1.lo}
# LS-NUM: iota(0) = h0 * (1/2pi) int_0^{2pi} sech((eps/2) sin 2 zeta) d zeta at eps = 2, S = 1
t0 = time.time()
K = 4096; eps = F(2)
h = W.idiv(W.imul(W.PI, W.I(F(2))), W.I(F(K)))
S_ = W.I(F(0))
for k in range(K):
    c = W.imul(h, W.I(F(2 * k + 1, 2)))
    s2, _ = W.isincos(W.imul(c, W.I(F(2))))
    u = W.imul(W.I(eps / 2), s2)
    ch = W.imul(W.iadd(W.iexp(u), W.iexp(W.ineg(u))), W.I(F(1, 2)))
    S_ = W.iadd(S_, W.idiv(W.I(F(1)), ch))
integral_mid = W.imul(S_, h)
R = W.imul(W.imul(W.imul(W.imul(h, h), h), W.I(F(6, 24))), W.I(F(K)))   # K cells * h^3/24 * 6
integral = W.I(W.isub(integral_mid, R).lo, W.iadd(integral_mid, R).hi)
h0 = W.isqrt(W.I(F(8)))
iota = W.imul(h0, W.idiv(integral, W.imul(W.PI, W.I(F(2)))))
lo, hi = F(2286895, 1000000), F(2286905, 1000000)   # 2.28690 +- 0.000005
rec['rows']['LS-NUM iota(0) at D'] = {'enclosure': [float(iota.lo), float(iota.hi)], 'printed': '2.28690', 'inside_printed_rounding': lo <= iota.lo and iota.hi <= hi, 'seconds': round(time.time() - t0, 1)}
rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(rec, sys.stdout, indent=1); print()
