#!/usr/bin/env python3
"""D1 runner for instruments/grad/subrows.json (compositions with coordinate maps). Usage: d1_subrows.py FAMILY"""
import sys, os, json, time, hashlib, resource
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import algebra as A
ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); FORM = os.path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def main():
    fam = sys.argv[1]
    ins = [os.path.join(FORM, fam + '.json'), os.path.join(HERE, 'subrows.json'), os.path.join(HERE, 'algebra.py'), os.path.abspath(__file__)]
    rec = {'decider': 'D1', 'family': fam, 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in ins},
           'started_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'rows': {}}
    formula = json.load(open(os.path.join(FORM, fam + '.json')))
    spec = json.load(open(os.path.join(HERE, 'subrows.json')))[fam]
    t0 = time.time()
    pv = json.loads(sys.argv[sys.argv.index('--params') + 1]) if '--params' in sys.argv else None
    rec['param_values'] = pv
    ctx = A.build_context(formula, param_values=pv)
    mctxs = {}
    Fgen = list(ctx['F'].n.keys())[0][0][0] if 'F' in ctx else None
    for mname, mp in spec['maps'].items():
        m = dict(ctx)
        for v in mp['vars']: m[v] = A.esym(A.base_symbol(v, 'var'))
        defs = [{'name': n, 'expr': e} for n, e in mp.get('defs', [])]
        if 'defs_from' in mp:
            src = [d for d in formula[mp['defs_from']]['defs'] if d['name'] not in mp.get('skip', [])]
            if 'only' in mp: src = [d for d in src if d['name'] in mp['only']]
            # paper defs first when 'only' is used (they feed our image defs), else ours first
            defs = (src + defs) if 'only' in mp else (defs + src)
        for d in defs:
            if isinstance(d['expr'], list):
                cs = [A.parse(c, m) for c in d['expr']]; m[d['name']] = cs
                for c, nm in zip(cs, 'xyz'): m['%s_%s' % (d['name'], nm)] = c
            else: m[d['name']] = A.parse(d['expr'], m)
        img = [m[n] for n in mp['image']]
        sub = {A.BYNAME['x']: img[0], A.BYNAME['y']: img[1], A.BYNAME['z']: img[2]}
        m['FRAD_at_%s' % mname] = A.esubst(A.SYMS[Fgen].rad, sub)
        gensub = None
        if 'branch' in mp:
            ok = True
            for bid, ex in mp['branch'].items():
                v = A.reduce(A.parse(ex, m))
                rec['rows']['%s@%s' % (bid, mname)] = {'claim': 'branch fact for the override', 'all_zero': v.is0(), 'exprs': [{'expr': ex, 'result': 'zero' if v.is0() else 'nonzero', 'terms': len(v.n)}]}
                ok = ok and v.is0()
            if ok and 'gen_override' in mp:
                gensub = {Fgen: A.parse(mp['gen_override'], m)}
            rec.setdefault('overrides', {})[mname] = mp.get('gen_override') if gensub else None
        for N in spec['pull']:
            m['%s_at_%s' % (N, mname)] = A.esubst(ctx[N], sub, gensub)
        mctxs[mname] = m
    rec['context_seconds'] = round(time.time() - t0, 3)
    def run(rid, row, post=None):
        out = []
        for ex in row['exprs']:
            t1 = time.time()
            try:
                v = A.parse(ex, mctxs[row['map']])
                if post: v = post(v)
                v = A.reduce(v)
                out.append({'expr': ex, 'result': 'zero' if v.is0() else 'nonzero', 'terms': len(v.n), 'seconds': round(time.time() - t1, 3)})
            except A.Unsupported as e:
                out.append({'expr': ex, 'result': 'unsupported', 'reason': str(e), 'seconds': round(time.time() - t1, 3)})
        rec['rows'][rid] = {'claim': row['claim'], 'all_zero': all(o['result'] == 'zero' for o in out), 'exprs': out}
    for rid, row in spec['rows'].items(): run(rid, row)
    for rid, row in spec.get('restrict', {}).items():
        mc = mctxs[row['map']]
        sub2 = {A.BYNAME[v]: A.parse(e, mc) for v, e in row['set'].items()}
        run(rid, row, post=lambda v, s2=sub2: A.esubst(v, s2))
    rec['peak_rss_mb'] = round(A.rss_mb(), 1); rec['seconds'] = round(time.time() - t0, 3)
    rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    json.dump(rec, sys.stdout, indent=1, ensure_ascii=False); print()

if __name__ == '__main__':
    lim = 4 * 1024 ** 3
    try: resource.setrlimit(resource.RLIMIT_AS, (lim, lim))
    except Exception: pass
    main()
