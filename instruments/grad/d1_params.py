#!/usr/bin/env python3
"""D1: exact parameter-level checks (SM parameter inequalities incl. plant P6; L2 axis non-planarity incl. plant P8;
L2 non-isolation invariant). Exact Fractions; sin(S) by witness.py intervals where needed."""
import sys, os, json, time, hashlib
from fractions import Fraction as Fr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import witness as W
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rec = {'decider': 'D1', 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in [os.path.abspath(__file__), os.path.join(HERE, 'witness.py')]},
       'started_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'rows': {}}
F = Fr
# L2-SM parameter part: delta < (1 - eps)^2 / 4 (then q <= eps/2 + sqrt(delta) < 1/2 on Omega_delta)
pts = [('eps=1/4', F(1, 4), F(1, 64)), ('eps=1/2', F(1, 2), F(1, 64)), ('eps=7/10', F(7, 10), F(1, 64)),
       ('P6: eps=1/2, delta=(1-eps)^2/4+1/100', F(1, 2), (1 - F(1, 2)) ** 2 / 4 + F(1, 100))]
rec['rows']['L2-SM-param'] = {lab: {'delta': str(d), 'bound': str((1 - e) ** 2 / 4), 'holds': 0 < e < 1 and 0 < d < (1 - e) ** 2 / 4} for lab, e, d in pts}
# I2-SM parameter part: delta < (1 - Omega^2 eps)^2 / 4, 1 - Omega^2 eps > 0, Omega^2 = 1 - tau0^2
out = {}
for t0 in (F(1, 2), F(-1, 2), F(0)):
    e, d = F(1, 2), F(1, 64); O2 = 1 - t0 * t0
    out['tau0=%s' % t0] = {'bound': str((1 - O2 * e) ** 2 / 4), 'holds': 1 - O2 * e > 0 and 0 < d < (1 - O2 * e) ** 2 / 4}
rec['rows']['I2-SM-param'] = out
# LS-SM parameter part (3.15): kb = sqrt(2 delta) < 1 and arcsin(kb) < S  <=>  (S >= pi/2) or (kb < sin S)
out = {}
for lab, eps, S, d in [('A', F(27, 25), F(3), F(49, 200)), ('B', F(4), F(7, 2), F(49, 200)), ('C', F(28, 5), F(4), F(8, 25)), ('D', F(2), F(1), F(1, 200))]:
    kb2 = 2 * d
    sinS = W.isincos(W.I(S))[0]
    halfpi = W.imul(W.PI, W.I(F(1, 2)))
    big = S > halfpi.hi
    ok = kb2 < 1 and (big or (sinS.lo > 0 and kb2 < sinS.lo ** 2))
    out[lab] = {'kb^2': str(kb2), 'S_above_pi/2': big, 'sinS_lo': float(sinS.lo), 'holds': ok}
rec['rows']['LS-SM-param'] = out
# IS-SM parameter part: delta < (1/2) sin^2(min(S, pi/2)); S = 7/5 < pi/2
S = F(7, 5); halfpi = W.imul(W.PI, W.I(F(1, 2)))
sinS = W.isincos(W.I(S))[0]
rec['rows']['IS-SM-param'] = {'S<pi/2': S < halfpi.lo, 'half_sin2_lo': float(sinS.lo ** 2 / 2), 'delta': '7/50',
                              'holds': S < halfpi.lo and F(7, 50) < sinS.lo ** 2 / 2}
# L2 axis non-planarity: the four minima of |gamma'|^2 (w s1, w s2, e s3); det = w^2 e det(sign differences)
Sg = [(1, 1, 1), (-1, 1, -1), (-1, -1, 1), (1, -1, -1)]
D = [[Sg[i][k] - Sg[0][k] for k in range(3)] for i in (1, 2, 3)]
dsg = (D[0][0] * (D[1][1] * D[2][2] - D[1][2] * D[2][1]) - D[0][1] * (D[1][0] * D[2][2] - D[1][2] * D[2][0]) + D[0][2] * (D[1][0] * D[2][1] - D[1][1] * D[2][0]))
out = {}
for lab, e in [('eps=1/4', F(1, 4)), ('eps=1/2', F(1, 2)), ('eps=7/10', F(7, 10)), ('P8: eps=0', F(0))]:
    w2 = (1 - e * e) / 2; det = w2 * (e / 2) * dsg
    out[lab] = {'det': str(det), 'nonplanar': det != 0, 'Bsq_on_axis_constant': e == 0}
rec['rows']['L2-AX-nonplanar'] = out
# L2-NI: the similarity invariant max|B|^2 / min|B|^2 on the axis = 1 / (1 - eps^2) (from AX-B2), strictly increasing
rec['rows']['L2-NI-invariant'] = {lab: str(1 / (1 - e * e)) for lab, e in [('eps=1/4', F(1, 4)), ('eps=1/2', F(1, 2)), ('eps=7/10', F(7, 10))]}
rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(rec, sys.stdout, indent=1); print()
