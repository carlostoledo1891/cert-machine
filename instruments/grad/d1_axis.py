#!/usr/bin/env python3
"""D1: A3 §3 I2 axis candidate procedure + decisions of the surviving candidates (identity via d1_sym, witnesses via d1_sym)."""
import sys, os, json, time, hashlib
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import witness as W
import d1_sym as S
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
A = json.load(open(os.path.join(HERE, 'axis.json')))
formula = json.load(open(os.path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas', 'I2.json')))
SYM = json.load(open(os.path.join(HERE, 'sym.json')))['families']['I2']
rec = {'decider': 'D1', 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in [os.path.join(HERE, 'axis.json'), os.path.join(HERE, 'sym.json'), os.path.join(HERE, 'witness.py'), os.path.join(HERE, 'd1_sym.py'), os.path.join(HERE, 'algebra.py'), os.path.abspath(__file__)]},
       'started_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'points': {}}
N = A['cells']
def ev(ex, env, zeta):
    e = dict(env); e['zeta'] = zeta
    return W.evaluate(ex, e).re
def zi(lo_k, hi_k):   # the cell [lo_k pi/N, hi_k pi/N] as an interval
    a = W.imul(W.PI, W.I(F(lo_k, N))); b = W.imul(W.PI, W.I(F(hi_k, N)))
    return W.C(W.I(a.lo, b.hi))
def zpt(k):
    return W.C(W.imul(W.PI, W.I(F(k, N))))
for P in A['points']:
    t0 = time.time()
    env = {}
    for k, v in P['params'].items(): env[k] = W.evaluate(v, env)
    for n, e in A['defs']: env[n] = W.evaluate(e, env)
    out = {'control': P.get('control')}
    kept = [k for k in range(N) if (lambda r: r.lo <= 0 <= r.hi)(ev(A['fp'], env, zi(k, k + 1)))]
    # cyclic clusters of consecutive kept cells
    clusters = []
    for k in kept:
        if clusters and clusters[-1][1] == k: clusters[-1][1] = k + 1
        else: clusters.append([k, k + 1])
    if len(clusters) > 1 and clusters[0][0] == 0 and clusters[-1][1] == N:
        clusters[0] = [clusters[-1][0] - N, clusters[0][1]]; clusters.pop()
    crit = []; refused = None
    for a, b in clusters:
        fa = ev(A['fp'], env, zpt(a)); fb = ev(A['fp'], env, zpt(b))
        fpp = ev(A['fpp'], env, zi(a, b))
        sa = 1 if fa.lo > 0 else (-1 if fa.hi < 0 else 0); sb = 1 if fb.lo > 0 else (-1 if fb.hi < 0 else 0)
        unique = sa != 0 and sb != 0 and sa != sb and (fpp.lo > 0 or fpp.hi < 0)
        if not unique: refused = 'root isolation failed in cells %d..%d (resolution)' % (a, b); break
        fv = ev(A['f'], env, zi(a, b))
        crit.append({'cells': [a, b], 'type': 'min' if fpp.lo > 0 else 'max', 'f': fv})
    out['n_clusters'] = len(clusters)
    if refused:
        out['verdict'] = 'REFUSED'; out['reason'] = refused
    else:
        def strict(kind):
            cs = [c for c in crit if c['type'] == kind]
            best = max(cs, key=lambda c: c['f'].lo) if kind == 'max' else min(cs, key=lambda c: c['f'].hi)
            ok = all((best['f'].lo > c['f'].hi) if kind == 'max' else (best['f'].hi < c['f'].lo) for c in crit if c is not best)
            return best, ok
        (pmax, okmax), (pmin, okmin) = strict('max'), strict('min')
        out['critical_points'] = [{'cells': c['cells'], 'type': c['type'], 'f': [float(c['f'].lo), float(c['f'].hi)]} for c in crit]
        if not (okmax and okmin):
            out['verdict'] = 'REFUSED'; out['reason'] = 'extrema not strictly separated (ties)'
        else:
            def pt(c):
                z = zi(*c['cells']); return [ev(x, env, z) for x in A['axis']]
            Pp = pt(pmax); Q = pt(pmin)
            RzP = [W.ineg(Pp[0]), W.ineg(Pp[1]), Pp[2]]; RzQ = [W.ineg(Q[0]), W.ineg(Q[1]), Q[2]]
            v1 = [W.isub(Pp[i], RzP[i]) for i in range(3)]; v2 = [W.isub(Q[i], RzQ[i]) for i in range(3)]; v3 = [W.isub(Pp[i], Q[i]) for i in range(3)]
            det = W.isub(W.iadd(W.imul(v1[0], W.isub(W.imul(v2[1], v3[2]), W.imul(v2[2], v3[1]))), W.imul(v1[2], W.isub(W.imul(v2[0], v3[1]), W.imul(v2[1], v3[0])))), W.imul(v1[1], W.isub(W.imul(v2[0], v3[2]), W.imul(v2[2], v3[0]))))
            noncop = det.lo > 0 or det.hi < 0
            d2 = lambda U, V: W.iadd(W.iadd(W.imul(W.isub(U[0], V[0]), W.isub(U[0], V[0])), W.imul(W.isub(U[1], V[1]), W.isub(U[1], V[1]))), W.imul(W.isub(U[2], V[2]), W.isub(U[2], V[2])))
            dPQ, dPRQ = d2(Pp, Q), d2(Pp, RzQ)
            mixed_excluded = dPQ.hi < dPRQ.lo or dPRQ.hi < dPQ.lo
            out.update({'E_max_cells': pmax['cells'], 'E_min_cells': pmin['cells'], 'det': [float(det.lo), float(det.hi)], 'non_coplanar': noncop,
                        '|P-Q|^2': [float(dPQ.lo), float(dPQ.hi)], '|P-RzQ|^2': [float(dPRQ.lo), float(dPRQ.hi)], 'mixed_permutations_excluded': mixed_excluded})
            if not (noncop and mixed_excluded):
                out['verdict'] = 'REFUSED'; out['reason'] = 'E coplanar or a mixed permutation not excluded'
            else:
                out['candidates'] = ['diag(1,1,1)', 'diag(-1,-1,1)']
                params = {'eps': P['params']['eps'], 'tau0': P['params']['tau0'], 'pa': '0', 'delta': '1/64', '__gam': P['params']['gam']}
                x0 = S.witness_point(formula, params, SYM['witness_coords']); x1 = S.witness_point(formula, params, SYM['extra_witness_coords'])
                dec = {}
                dec['diag(1,1,1) s=+1'] = 'identity'
                dec['diag(1,1,1) s=-1'] = S.refute(formula, params, x0, (1, 1, 1), -1) or S.refute(formula, params, x1, (1, 1, 1), -1) or 'NOT REFUTED'
                idr = S.identity_rows(formula, (-1, -1, 1), 1, {})   # symbolic in every parameter
                dec['diag(-1,-1,1) s=+1'] = 'proved by identity (all parameters)' if all(v == 'zero' for v in idr.values()) else 'identity FAILED: %s' % idr
                if not dec['diag(-1,-1,1) s=+1'].startswith('proved'):
                    dec['diag(-1,-1,1) s=+1'] += ' | witness: ' + (S.refute(formula, params, x0, (-1, -1, 1), 1) or S.refute(formula, params, x1, (-1, -1, 1), 1) or 'NOT REFUTED')
                dec['diag(-1,-1,1) s=-1'] = S.refute(formula, params, x0, (-1, -1, 1), -1) or S.refute(formula, params, x1, (-1, -1, 1), -1) or 'NOT REFUTED'
                out['decisions'] = dec
                out['verdict'] = 'COMPUTED'
    for c in out.get('critical_points', []): pass
    out['seconds'] = round(time.time() - t0, 2)
    rec['points'][P['label']] = out
rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(rec, sys.stdout, indent=1, default=str); print()
