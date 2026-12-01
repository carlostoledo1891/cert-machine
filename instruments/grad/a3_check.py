#!/usr/bin/env python3
"""Reads corpus/grad-conjecture/runs/a3/ and states, for every A3/A4 control, whether it behaved as stated, and then
collects the rows. Decides nothing new; writes runs/a3/SUMMARY.json."""
import os, json, glob, hashlib
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'corpus', 'grad-conjecture', 'runs', 'a3'))
def L(p):
    try: return json.load(open(os.path.join(R, p)))
    except Exception as e: return {'_error': str(e)}
c = {}
b1, b2, m1, m2 = L('battery/D1.json'), L('battery/D2.json'), L('battery/D1-mutant.json'), L('battery/D2-mutant.json')
c['P14'] = {'D1 green': b1.get('pass') is True, 'D2 green': b2.get('pass') is True, 'D1 mutant red': m1.get('pass') is False,
            'D2 mutant (asin_off) red via exact containment': m2.get('pass') is False and 'exact containment of D1' in m2.get('failures', []) and m2['checks']['exact_containment_of_D1_200']['failures'] >= 1,
            'A5 (b): unmutated D2 battery has 0 enclosures with lo > hi': b2.get('checks', {}).get('enclosures_lo_gt_hi', {}).get('count') == 0}
for d in ('D1', 'D2'):
    p = L('controls/P11-%s.json' % d)
    c['P11 ' + d] = p.get('branch_ok') is False and p['rows']['BR-K2']['exprs'][0]['result'] != 'zero' and set(p['rows']) == {'BR-K1', 'BR-K2'}
    p = L('controls/P12-%s.json' % d)
    c['P12 ' + d] = p.get('branch_ok') is True and p['rows']['XELL']['exprs'][0]['result'] == 'nonzero'
    p = L('controls/axis-%s.json' % d)
    c['P13 ' + d] = p.get('points', {}).get('P13: tau0=0', {}).get('verdict') == 'REFUSED'
    p = L('controls/num-%s.json' % d)
    c['P15 ' + d] = p.get('exact', {}).get('P15: separated from 0 (must be False)') is False
    p = L('controls/ineq-%s.json' % d)
    pp = p.get('points', {}).get('LS P16 (planted)', {})
    c['P16 ' + d] = pp.get('all_hold') is False and pp['rows']['I3']['holds'] is False
    c['P17 ' + d] = p.get('P17', {}).get('SYM_a_certifiable') is False
ok = all(v if isinstance(v, bool) else all(v.values()) for v in c.values())
out = {'controls': c, 'all_controls_as_stated': ok, 'files': {}}
for p in sorted(glob.glob(os.path.join(R, '*', '*.json'))):
    out['files'][os.path.relpath(p, R)] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
# rows
rows = {}
for p in sorted(glob.glob(os.path.join(R, 'rows', 'LS-*-D1.json')) + glob.glob(os.path.join(R, 'rows', 'IS-*-D1.json'))):
    k = os.path.basename(p)[:-8]; a = L('rows/%s-D1.json' % k); bb = L('rows/%s-D2.json' % k)
    rows[k] = {'branch_ok': [a.get('branch_ok'), bb.get('branch_ok')],
               'rows': {r: [a['rows'][r]['all_zero'], bb.get('rows', {}).get(r, {}).get('all_zero')] for r in a.get('rows', {})},
               'seconds': [a.get('seconds'), bb.get('seconds')], 'peak_rss_mb': [a.get('peak_rss_mb'), bb.get('peak_rss_mb')]}
out['coordinate_rows'] = rows
for d in ('D1', 'D2'):
    out['ineq ' + d] = {k: v['all_hold'] for k, v in L('controls/ineq-%s.json' % d).get('points', {}).items()}
    ax = L('controls/axis-%s.json' % d).get('points', {})
    out['axis ' + d] = {k: {kk: v.get(kk) for kk in ('verdict', 'reason', 'non_coplanar', 'mixed_permutations_excluded', 'candidates', 'decisions')} for k, v in ax.items()}
    nm = L('controls/num-%s.json' % d)
    out['num ' + d] = {'rows': {k: v['all_zero'] for k, v in nm.get('rows', {}).items()}, 'exact': nm.get('exact')}
    out['ni-num ' + d] = L('rows/ni-num-%s.json' % d).get('rows')
json.dump(out, open(os.path.join(R, 'SUMMARY.json'), 'w'), indent=1, ensure_ascii=False, default=str)
print(json.dumps(c, indent=1)); print('ALL CONTROLS AS STATED:', ok)
