#!/usr/bin/env python3
"""Rows I2-RED / IS-RED (D1): the Issan families at tau = 0 equal Landreman's term for term (B, psi, p; Q too)."""
import sys, os, json, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import algebra as A
FORM = os.path.join(HERE, '..', '..', 'corpus', 'grad-conjecture', 'formulas')
out = {'decider': 'D1', 'rows': {}}
for new, old, tau in (('I2', 'L2', 'tau0'), ('IS', 'LS', 'tau1')):
    A.reset()
    co = A.build_context(json.load(open(os.path.join(FORM, old + '.json'))))
    cn = A.build_context(json.load(open(os.path.join(FORM, new + '.json'))), param_values={tau: '0'})
    res = {}
    for n in ('B_x', 'B_y', 'B_z', 'psi', 'p', 'Q'):
        v = A.reduce(A.esub(cn[n], co[n])); res[n] = 'zero' if v.is0() else 'nonzero(%d)' % len(v.n)
    out['rows'][new + '-RED'] = {'all_zero': all(x == 'zero' for x in res.values()), 'exprs': res}
out['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(out, sys.stdout, indent=1); print()
