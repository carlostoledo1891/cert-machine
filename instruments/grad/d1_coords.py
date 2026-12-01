#!/usr/bin/env python3
"""D1 runner for instruments/grad/coords.json (A3 §2). Usage: d1_coords.py FAMILY LABEL [--plant P11|P12]"""
import sys, os, json, time, hashlib, resource
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import algebra as A
ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); FORM = os.path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    fam, label = sys.argv[1], sys.argv[2]
    plant = sys.argv[sys.argv.index('--plant') + 1] if '--plant' in sys.argv else None
    ins = [os.path.join(FORM, fam + '.json'), os.path.join(HERE, 'coords.json'), os.path.join(HERE, 'algebra.py'), os.path.abspath(__file__)]
    rec = {'decider': 'D1', 'family': fam, 'point': label, 'plant': plant, 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in ins},
           'started_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'rows': {}}
    formula = json.load(open(os.path.join(FORM, fam + '.json')))
    C = json.load(open(os.path.join(HERE, 'coords.json')))
    P = [p for p in C['points'][fam] if p['label'] == label][0]
    t0 = time.time()
    ctx = {'pi': A.esym(A.base_symbol('pi', 'param')), 'z': A.esym(A.base_symbol('z', 'var'))}
    for v in C['vars']: ctx[v] = A.esym(A.base_symbol(v, 'var'))
    for k, v in P['params'].items(): ctx[k] = A.parse(v, ctx)
    for n, e in C['defs']:
        if n == 'nu' and fam == 'IS': e = C['nu_IS']
        ctx[n] = A.parse(e, ctx)
    ov = dict(C['override'])
    if plant == 'P11': ov['K'] = C['plant_P11_K']
    ctx['x'] = A.parse(ov['x'], ctx); ctx['y'] = A.parse(ov['y'], ctx)
    for d in formula['defs']:
        ex = ov.get(d['name'], d['expr'])
        if isinstance(ex, list):
            cs = [A.parse(c, ctx) for c in ex]; ctx[d['name']] = cs
            for c, nm in zip(cs, 'xyz'): ctx['%s_%s' % (d['name'], nm)] = c
        else: ctx[d['name']] = A.parse(ex, ctx)
    def run(rid, claim, exprs):
        out = []
        for ex in exprs:
            t1 = time.time()
            try:
                v = A.reduce(A.parse(ex, ctx))
                out.append({'expr': ex, 'result': 'zero' if v.is0() else 'nonzero', 'terms': len(v.n), 'seconds': round(time.time() - t1, 3)})
            except A.Unsupported as e:
                out.append({'expr': ex, 'result': 'unsupported', 'reason': str(e), 'seconds': round(time.time() - t1, 3)})
        rec['rows'][rid] = {'claim': claim, 'all_zero': all(o['result'] == 'zero' for o in out), 'exprs': out}
    for bid, ex in C['branch'].items(): run(bid, 'branch fact: K is the principal root composed with the coordinates', [ex])
    branch_ok = all(rec['rows'][b]['all_zero'] for b in C['branch'])
    rec['branch_ok'] = branch_ok
    if branch_ok and plant != 'P11':
        for n, e in C['lets']: ctx[n] = A.parse(e, ctx)
        rows = dict(C['rows'])
        if plant == 'P12': rows = {'XELL': dict(rows['XELL'], exprs=[C['plant_P12_XELL']])}
        for rid, r in rows.items(): run(rid, r['claim'], r['exprs'])
    rec['peak_rss_mb'] = round(A.rss_mb(), 1); rec['seconds'] = round(time.time() - t0, 3)
    rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    json.dump(rec, sys.stdout, indent=1, ensure_ascii=False); print()

if __name__ == '__main__':
    lim = 4 * 1024 ** 3
    try: resource.setrlimit(resource.RLIMIT_AS, (lim, lim))
    except Exception: pass
    main()
