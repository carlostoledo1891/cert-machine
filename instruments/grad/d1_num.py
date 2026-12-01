#!/usr/bin/env python3
"""D1: A3 §3 B2AVG rows (L2-NUM, I2-NI) and the exact J / beta values, plus P15."""
import sys, os, json, time, hashlib, resource
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import algebra as A
ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); FORM = os.path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
NUM = json.load(open(os.path.join(HERE, 'num.json')))
rec = {'decider': 'D1', 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in [os.path.join(HERE, 'num.json'), os.path.join(FORM, 'L2.json'), os.path.join(FORM, 'I2.json'), os.path.join(HERE, 'algebra.py'), os.path.abspath(__file__)]}, 'rows': {}, 'exact': {}}
for fam in ('L2', 'I2'):
    spec = NUM[fam]; formula = json.load(open(os.path.join(FORM, fam + '.json')))
    for P in spec['points']:
        A.reset(); t0 = time.time()
        ctx = A.build_context(formula, param_values=P['params'])
        m = dict(ctx); mp = spec['map']
        for v in mp['vars']: m[v] = A.esym(A.base_symbol(v, 'var'))
        defs = [{'name': n, 'expr': e} for n, e in mp.get('defs', [])] + [d for d in formula[mp['defs_from']]['defs'] if d['name'] not in mp.get('skip', [])]
        for d in defs:
            if isinstance(d['expr'], list):
                cs = [A.parse(c, m) for c in d['expr']]; m[d['name']] = cs
                for c, nm in zip(cs, 'xyz'): m['%s_%s' % (d['name'], nm)] = c
            else: m[d['name']] = A.parse(d['expr'], m)
        res = []
        for ex in spec['rows']['B2AVG']:
            try:
                v = A.reduce(A.parse(ex, m)); res.append({'expr': ex, 'result': 'zero' if v.is0() else 'nonzero', 'terms': len(v.n)})
            except A.Unsupported as e: res.append({'expr': ex, 'result': 'unsupported', 'reason': str(e)})
        rec['rows']['%s B2AVG %s' % (fam, P['label'])] = {'all_zero': all(r['result'] == 'zero' for r in res), 'exprs': res, 'seconds': round(time.time() - t0, 2)}
d = F(NUM['delta']); e = F(1, 2)
rec['exact']['L2 beta_V (eps=1/2, delta=1/64, p_a=2 delta)'] = str(2 * d / (1 - e * e / 2 + d))
J = {}
for t in (F(1, 2), F(-1, 2), F(0)):
    O2 = 1 - t * t; J[t] = 2 * (d / O2) / (1 - O2 * e * e / 2 + d / O2)
    rec['exact']['I2 J tau0=%s' % t] = str(J[t])
rec['exact']['I2-NI: J(1/2) != J(0)'] = J[F(1, 2)] != J[F(0)]
rec['exact']['P15: J(1/2) - J(-1/2)'] = str(J[F(1, 2)] - J[F(-1, 2)])
rec['exact']['P15: separated from 0 (must be False)'] = J[F(1, 2)] != J[F(-1, 2)]
rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(rec, sys.stdout, indent=1); print()
