#!/usr/bin/env python3
"""Collect the Phase B records under corpus/grad-conjecture/runs/ into SUMMARY.json: for every decided row, both
deciders' results side by side and whether they agree. Reads records only; decides nothing new."""
import os, json, glob, hashlib
RUNS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'corpus', 'grad-conjecture', 'runs')
RUNS = os.path.abspath(RUNS)
def load(p):
    try: return json.load(open(p))
    except Exception as e: return {'_error': str(e)}
out = {'identities': {}, 'subrows': {}, 'sym': {}, 'params': {}, 'files': {}}
for p in sorted(glob.glob(os.path.join(RUNS, '*', '*.json'))):
    out['files'][os.path.relpath(p, RUNS)] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
# identities: D1-F[-P] vs D2-F[-P]
for p in sorted(glob.glob(os.path.join(RUNS, 'identities', 'D1-*.json'))):
    key = os.path.basename(p)[3:-5]
    a = load(p); b = load(os.path.join(RUNS, 'identities', 'D2-' + key + '.json'))
    rows = {}
    for r in sorted(set(a.get('rows', {})) | set(b.get('rows', {}))):
        ra = a.get('rows', {}).get(r); rb = b.get('rows', {}).get(r)
        fa = [e['result'] for e in ra['exprs']] if ra else None
        fb = [e['result'] for e in rb['exprs']] if rb else None
        rows[r] = {'D1': fa, 'D2': fb, 'agree': fa == fb, 'both_zero': bool(fa and fb and all(x == 'zero' for x in fa + fb))}
    out['identities'][key] = rows
for p in sorted(glob.glob(os.path.join(RUNS, 'subrows', 'D1-*.json'))):
    key = os.path.basename(p)[3:-5]
    a = load(p); b = load(os.path.join(RUNS, 'subrows', 'D2-' + key + '.json'))
    rows = {}
    for r in sorted(set(a.get('rows', {})) | set(b.get('rows', {}))):
        ra = a.get('rows', {}).get(r); rb = b.get('rows', {}).get(r)
        fa = [e['result'] for e in ra['exprs']] if ra else None
        fb = [e['result'] for e in rb['exprs']] if rb else None
        rows[r] = {'D1': fa, 'D2': fb, 'agree': fa == fb, 'both_zero': bool(fa and fb and all(x == 'zero' for x in fa + fb))}
    out['subrows'][key] = {'rows': rows, 'overrides': [a.get('overrides'), b.get('overrides')]}
for p in sorted(glob.glob(os.path.join(RUNS, 'sym', 'D1-*.json'))):
    key = os.path.basename(p)[3:-5]
    a = load(p); b = load(os.path.join(RUNS, 'sym', 'D2-' + key + '.json'))
    ida = {k: v['all_zero'] for k, v in a.get('identities', {}).items()}
    idb = {k: v['all_zero'] for k, v in b.get('identities', {}).items()}
    pts = {}
    for lab in a.get('points', {}):
        ca = a['points'][lab].get('candidates', {}); cb = b.get('points', {}).get(lab, {}).get('candidates', {})
        def norm(d):
            res = {}
            for k, v in d.items():
                kk = k.replace(' ', '').replace("'", '').replace('"', '')
                res[kk] = 'claimed' if v.startswith('claimed') else ('refuted' if v.startswith('refuted') else 'NOT REFUTED')
            return res
        na, nb = norm(ca), norm(cb)
        pts[lab] = {'n_candidates_D1': len(na), 'n_candidates_D2': len(nb),
                    'refuted_both': sum(1 for k in na if na[k] == 'refuted' and nb.get(k) == 'refuted'),
                    'claimed_both': sum(1 for k in na if na[k] == 'claimed' and nb.get(k) == 'claimed'),
                    'not_refuted_any': sorted(k for k in set(na) | set(nb) if na.get(k) == 'NOT REFUTED' or nb.get(k) == 'NOT REFUTED'),
                    'keys_agree': set(na) == set(nb)}
    out['sym'][key] = {'identities_D1': ida, 'identities_D2': idb, 'points': pts}
a = load(os.path.join(RUNS, 'params', 'D1.json')); b = load(os.path.join(RUNS, 'params', 'D2.json'))
def holds(x):
    if isinstance(x, dict) and 'holds' in x: return x['holds']
    if isinstance(x, dict) and 'nonplanar' in x: return x['nonplanar']
    if isinstance(x, dict): return {k: holds(v) for k, v in x.items()}
    return x
out['params'] = {'D1': holds(a.get('rows', {})), 'D2': holds(b.get('rows', {}))}
json.dump(out, open(os.path.join(RUNS, 'SUMMARY.json'), 'w'), indent=1, ensure_ascii=False)
print('written', os.path.join(RUNS, 'SUMMARY.json'))
