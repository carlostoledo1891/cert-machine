#!/usr/bin/env python3
"""Plant P5 against row L2-AX (D1 witness): psi with the Mathematica offset -2 - eps^2, evaluated on the printed axis
(2.19) at zeta = 1/3, eps in {1/4, 1/2, 7/10}; the plant is refused when the enclosure excludes 0 (the true psi is 0 there by AX-PSI)."""
import sys, os, json, copy, hashlib, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import witness as W
f = json.load(open(os.path.join(HERE, '..', '..', 'corpus', 'grad-conjecture', 'formulas', 'L2.json')))
P = {p['id']: p for p in json.load(open(os.path.join(HERE, '..', '..', 'corpus', 'grad-conjecture', 'formulas', 'PLANTS.json')))['plants']}['P5']
out = {'decider': 'D1', 'plant': 'P5', 'row': 'L2-AX', 'points': {}}
for e in ('1/4', '1/2', '7/10'):
    for label, ff in (('true', f), ('plant', None)):
        g = copy.deepcopy(f)
        if label == 'plant':
            for d in g['defs']:
                if d['name'] == 'psi': d['expr'] = P['edit']['to']
        env0 = {'eps': W.evaluate(e, {})}
        pt = {'x': 'sqrt(1 - eps^2)*cos(1/3)', 'y': 'sqrt(1 - eps^2)*sin(1/3)', 'z': '(eps/2)*sin(2/3)'}
        env = W.context(g, {'eps': e, 'pa': '0', 'delta': '1/64'}, {k: W.evaluate(v, env0) for k, v in pt.items()})
        out['points'].setdefault('eps=' + e, {})[label] = {'psi_on_axis': W.fl(env['psi']), 'excludes0': W.excludes0(env['psi'])}
out['refused'] = all(v['plant']['excludes0'] for v in out['points'].values())
out['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(out, sys.stdout, indent=1); print()
