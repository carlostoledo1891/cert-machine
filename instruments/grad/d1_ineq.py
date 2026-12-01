#!/usr/bin/env python3
"""D1: A3 §2 inequalities (I1)-(I4), P16, P17 with witness.py intervals (arcsin/arctan of A3 §1)."""
import sys, os, json, time, hashlib
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import witness as W
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
spec = json.load(open(os.path.join(HERE, 'ineq.json')))
rec = {'decider': 'D1', 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in [os.path.join(HERE, 'ineq.json'), os.path.join(HERE, 'witness.py'), os.path.abspath(__file__)]}, 'points': {}}
for P in spec['points']:
    env = {}
    for k in ('eps', 'S', 'delta'): env[k] = W.evaluate(P[k], env)
    env['abs_tau1'] = W.evaluate(str(abs(F(P['tau1']))), env)
    res = {}
    for iid, (ex, side, *_) in spec['inequalities'].items():
        try:
            v = W.evaluate(ex, env).re
            res[iid] = {'enclosure': [float(v.lo), float(v.hi)], 'holds': v.lo > 0}
        except Exception as e:
            res[iid] = {'error': str(e), 'holds': False}
    rec['points'][P['family'] + ' ' + P['label']] = {'plant': P.get('plant', False), 'rows': res, 'all_hold': all(r['holds'] for r in res.values())}
e0 = F(spec['P17']['eps'])
rec['P17'] = {'bc2_minus_ac2': str(e0), 'axis_is_circle': e0 == 0, 'SYM_a_certifiable': e0 != 0}
rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(rec, sys.stdout, indent=1); print()
