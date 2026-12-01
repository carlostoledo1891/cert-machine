#!/usr/bin/env python3
"""D1 row runner: decide the identity rows of instruments/grad/rows.json for one family (and its plants).
Usage: python3 -I d1_rows.py FAMILY [--plant P] [--only ROW,ROW] > record.json
Writes one JSON record: hashes of every input BEFORE anything is computed, then per expression: zero / nonzero /
unsupported, term count, normal-form digest, time, peak RSS."""
import sys, os, json, time, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import algebra as A

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FORM = os.path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas')

def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    fam = sys.argv[1]
    plant = None; only = None
    if '--plant' in sys.argv: plant = sys.argv[sys.argv.index('--plant') + 1]
    if '--only' in sys.argv: only = sys.argv[sys.argv.index('--only') + 1].split(',')
    inputs = {p: sha(p) for p in [os.path.join(FORM, fam + '.json'), os.path.join(FORM, 'PLANTS.json'),
                                   os.path.join(HERE, 'rows.json'), os.path.join(HERE, 'algebra.py'), os.path.abspath(__file__)]}
    rec = {'decider': 'D1', 'family': fam, 'plant': plant, 'inputs_sha256': {os.path.relpath(k, ROOT): v for k, v in inputs.items()},
           'started_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'rows': {}}
    formula = json.load(open(os.path.join(FORM, fam + '.json')))
    rows = json.load(open(os.path.join(HERE, 'rows.json')))
    edits = {}
    if plant and plant.startswith('P10'):
        # P10: the axisymmetric Solov'ev field of L2.json (2.6), with the right (P10R) or wrong (P10W) pressure
        lim = formula['axisymmetric_limit']['cartesian_expr']
        pres = 'pa - 2*Psi0' if plant == 'P10R' else 'pa - Psi0'
        formula = {'variables': ['x', 'y', 'z'], 'parameters': {'pa': {}},
                   'defs': [{'name': 'Psi0', 'expr': lim['Psi0']}, {'name': 'B', 'expr': lim['B0']},
                            {'name': 'p', 'expr': pres}, {'name': 'psi', 'expr': 'Psi0'}]}
        rec['plant_edit'] = {'field': 'B0 (2.6)', 'pressure': pres}
        plant = None; only = ['DIV', 'EQ', 'FL']
    if plant:
        P = {p['id']: p for p in json.load(open(os.path.join(FORM, 'PLANTS.json')))['plants']}[plant]
        ed = P['edit']
        if 'def' in ed:
            d = [x for x in formula['defs'] if x['name'] == ed['def']][0]
            if isinstance(d['expr'], list):
                comps = list(d['expr']); k = 'xyz'.index(ed['component'])
                assert comps[k] == ed['from'], 'plant from-text mismatch'
                comps[k] = ed['to']; edits[d['name']] = comps
            else:
                assert d['expr'] == ed['from'], 'plant from-text mismatch'
                tgt = ed.get('used_as', d['name'])
                edits[tgt] = ed['to']
        rec['plant_edit'] = ed
    t0 = time.time()
    ctx = A.build_context(formula, edits)
    for name, ex in rows['lets']:
        ctx[name] = A.parse(ex, ctx)
    rec['sabotage'] = os.environ.get('GRAD_SABOTAGE')
    rec['context_seconds'] = round(time.time() - t0, 3)
    allrows = dict(rows['common_rows']); allrows.update(rows['family_rows'].get(fam, {}))
    for rid, exprs in allrows.items():
        if only and rid not in only: continue
        if rid == 'TENSION' and 'Q' not in ctx: continue
        out = []
        for ex in exprs:
            t1 = time.time()
            try:
                v = A.reduce(A.parse(ex, ctx))
                out.append({'expr': ex, 'result': 'zero' if v.is0() else 'nonzero', 'terms': len(v.n),
                            'digest': A.digest(v), 'seconds': round(time.time() - t1, 3)})
            except A.Unsupported as e:
                out.append({'expr': ex, 'result': 'unsupported', 'reason': str(e), 'seconds': round(time.time() - t1, 3)})
        rec['rows'][rid] = {'all_zero': all(o['result'] == 'zero' for o in out), 'exprs': out}
    rec['generators'] = [{'name': s.name, 'kind': s.kind} for s in A.SYMS if s.kind in ('sqrt', 'exp')]
    rec['denominator_factors'] = len(A.FACT)
    rec['peak_rss_mb'] = round(A.rss_mb(), 1)
    rec['seconds'] = round(time.time() - t0, 3)
    rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    json.dump(rec, sys.stdout, indent=1, ensure_ascii=False); print()

if __name__ == '__main__':
    import resource
    lim = 4 * 1024 ** 3
    try: resource.setrlimit(resource.RLIMIT_AS, (lim, lim))
    except Exception: pass
    main()
