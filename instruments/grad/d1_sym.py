#!/usr/bin/env python3
"""D1 SYM/SS runner (instruments/grad/sym.json).
 part 1 (algebra): every CLAIMED (O, s) is proved by exact identities B(Ox) - s O B(x) = 0, p(Ox) - p(x) = 0,
        psi(Ox) - psi(x) = 0 and (L2/I2) the radicand of F invariant, for the whole family (parameters symbolic),
        or with tau0 / tau1 set to 0 where the claim is the tau = 0 control;
 part 2 (witness): every other candidate (O, s) at every pinned point is refuted by a witness (witness.py).
Usage: d1_sym.py FAMILY"""
import sys, os, json, time, hashlib, itertools
from fractions import Fraction as Fr
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import algebra as A
import witness as W
ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); FORM = os.path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def diag_of(sx):  # "diag(1,-1,-1)" -> (1,-1,-1)
    return tuple(int(t) for t in sx[sx.index('(') + 1:sx.index(')')].split(','))

def identity_rows(formula, O, s, param_values):
    A.reset()
    ctx = A.build_context(formula, param_values=param_values or None)
    # parameter values for the control (tau = 0) are bound when the context is built
    sub = {A.BYNAME['x']: A.escale(ctx['x'], (Fr(O[0]), Fr(0))), A.BYNAME['y']: A.escale(ctx['y'], (Fr(O[1]), Fr(0))),
           A.BYNAME['z']: A.escale(ctx['z'], (Fr(O[2]), Fr(0)))}
    psub = {}
    exprs = {}
    for i, c in enumerate('xyz'):
        exprs['B_%s(Ox) - s*O*B_%s' % (c, c)] = A.esub(A.esubst(ctx['B_' + c], sub), A.escale(ctx['B_' + c], (Fr(s * O[i]), Fr(0))))
    exprs['p(Ox) - p'] = A.esub(A.esubst(ctx['p'], sub), ctx['p'])
    exprs['psi(Ox) - psi'] = A.esub(A.esubst(ctx['psi'], sub), ctx['psi'])
    if 'F' in ctx:
        g = list(ctx['F'].n.keys())[0][0][0]; R = A.SYMS[g].rad
        exprs['Frad(Ox) - Frad'] = A.esub(A.esubst(R, sub), R)
    out = {}
    for k, v in exprs.items():
        if psub: v = A.esubst(v, psub)
        v = A.reduce(v)
        out[k] = 'zero' if v.is0() else 'nonzero(%d)' % len(v.n)
    return out

def tetra_candidates(eps):
    """L2: the minima of |gamma'|^2 on the axis (2.19) at zeta = pi/4 + k pi/2, as sign patterns times (w, w, e)."""
    S = [(1, 1, 1), (-1, 1, -1), (-1, -1, 1), (1, -1, -1)]
    w2 = (1 - eps * eps) / 2; e2 = eps * eps / 4
    def d2(a, b): return w2 * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) + e2 * (a[2] - b[2]) ** 2
    out = []
    for perm in itertools.permutations(range(4)):
        if all(d2(S[i], S[j]) == d2(S[perm[i]], S[perm[j]]) for i in range(4) for j in range(4)):
            # M = S_perm S^-1 on the first three points (rational 3x3), checked on the fourth
            P = [[Fr(S[j][i]) for j in range(3)] for i in range(3)]
            Q = [[Fr(S[perm[j]][i]) for j in range(3)] for i in range(3)]
            M = matmul(Q, inv3(P))
            # block-diagonal (no x/y <-> z mixing) => O = D M D^-1 = M
            mix = any(M[i][2] != 0 or M[2][i] != 0 for i in range(2))
            ok4 = all(sum(M[i][k] * S[3][k] for k in range(3)) == S[perm[3]][i] for i in range(3))
            out.append({'perm': perm, 'M': [[str(c) for c in row] for row in M], 'mixes_z': mix, 'fourth_point_ok': ok4})
    return out

def matmul(X, Y): return [[sum(X[i][k] * Y[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
def inv3(m):
    a, b, c = m[0]; d, e, f = m[1]; g, h, i = m[2]
    det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)
    adj = [[e * i - f * h, c * h - b * i, b * f - c * e], [f * g - d * i, a * i - c * g, c * d - a * f], [d * h - e * g, b * g - a * h, a * e - b * d]]
    return [[x / det for x in row] for row in adj]

def witness_point(formula, params, wc):
    if wc['map'] == 'cartesian':
        env = {}
        for k, v in params.items(): env[k] = W.evaluate(v, env)
        return [W.evaluate(wc['set'][c], env) for c in 'xyz']
    env = {}
    for k, v in params.items(): env[k] = W.evaluate(v, env)
    for d in formula['defs']:   # family defs that do not depend on x, y, z (Omega etc.) are needed by the map
        if d['name'] in ('a', 'b', 'Omega'): env[d['name']] = W.evaluate(d['expr'], env)
    for d in formula['field_line_coordinates']['defs']:
        if d['name'] in ('zc', 'gam', 'ua', 'Ax', 'Ay'):
            env[d['name']] = W.evaluate(d['expr'], env) if d['name'] != 'gam' else W.evaluate(params['__gam'], env)
    for k in ('u', 'v', 'zeta'): env[k] = W.evaluate(wc['set'][k], env)
    for d in formula['field_line_coordinates']['defs']:
        if d['name'] in ('q2', 'L', 'r'):
            if isinstance(d['expr'], list): env[d['name']] = [W.evaluate(c, env) for c in d['expr']]
            else: env[d['name']] = W.evaluate(d['expr'], env)
    if 'q2' not in env: pass
    return env['r']

def fields_at(formula, params, pt):
    pv = {k: v for k, v in params.items() if not k.startswith('__')}
    env = W.context(formula, pv, {'x': pt[0], 'y': pt[1], 'z': pt[2]})
    out = {'B': [env['B_x'], env['B_y'], env['B_z']], 'p': env['p']}
    return out

def frad_at(formula, params, pt):
    pv = {k: v for k, v in params.items() if not k.startswith('__')}
    env = {}
    for k, v in pv.items(): env[k] = W.evaluate(v, env)
    env['x'], env['y'], env['z'] = pt
    for d in formula['defs']:
        if d['name'] == 'F':
            inner = d['expr'][len('sqrt('):-1]
            return W.evaluate(inner, env)
        if isinstance(d['expr'], list): continue
        env[d['name']] = W.evaluate(d['expr'], env)

def refute(formula, params, x0, O, s):
    gx = [W.cmul(W.C(W.I(Fr(O[i]))), x0[i]) for i in range(3)]
    if 'F' in [d['name'] for d in formula['defs']]:
        fr = frad_at(formula, params, gx)
        if fr.re.hi < 0: return 'refuted: F^2(O x0) < 0, O x0 outside U'
        if fr.re.lo <= 0: return None
    f0 = fields_at(formula, params, x0); f1 = fields_at(formula, params, gx)
    dp = W.csub(f1['p'], f0['p'])
    if W.excludes0(dp): return 'refuted: p(O x0) - p(x0) = %s' % W.fl(dp)
    for i in range(3):
        db = W.csub(f1['B'][i], W.cmul(W.C(W.I(Fr(s * O[i]))), f0['B'][i]))
        if W.excludes0(db): return 'refuted: component %d of B(O x0) - s O B(x0) = %s' % (i, W.fl(db))
    return None

def main():
    fam = sys.argv[1]
    spec = json.load(open(os.path.join(HERE, 'sym.json')))
    F = spec['families'][fam]
    formula = json.load(open(os.path.join(FORM, fam + '.json')))
    ins = [os.path.join(FORM, fam + '.json'), os.path.join(HERE, 'sym.json'), os.path.join(HERE, 'algebra.py'), os.path.join(HERE, 'witness.py'), os.path.abspath(__file__)]
    rec = {'decider': 'D1', 'family': fam, 'inputs_sha256': {os.path.relpath(p, ROOT): sha(p) for p in ins},
           'started_utc': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'identities': {}, 'points': {}}
    t0 = time.time()
    # part 1: claimed symmetries by identity
    claims = []
    for key, pv in (('claimed', {}), ('claimed_at_tau0_zero', {'tau0': '0'}), ('claimed_at_tau1_zero', {'tau1': '0'})):
        for sx, s in F.get(key, []): claims.append((key, sx, s, pv))
    for key, sx, s, pv in claims:
        res = identity_rows(formula, diag_of(sx), s, pv)
        rec['identities']['%s %s s=%+d' % (key, sx, s)] = {'all_zero': all(v == 'zero' for v in res.values()), 'exprs': res}
    # part 2: witnesses
    for P in F['points']:
        params = dict(P['params'])
        if 'gam' in P: params['__gam'] = P['gam']
        lab = P['label']
        if F['candidates'] == 'tetra':
            eps = Fr(params['eps'])
            tc = tetra_candidates(eps)
            cands = []
            for c in tc:
                M = [[Fr(x) for x in row] for row in c['M']]
                if c['mixes_z'] or not c['fourth_point_ok']: cands.append(('nonlinear-or-mixing', None)); continue
                cands.append((c['perm'], M))
            rec['points'].setdefault(lab, {})['tetra'] = tc
            Olist = []
            for perm, M in cands:
                if M is None: continue
                # all tetra candidates are expected to be signed permutation matrices; represent as functions
                Olist.append(M)
        elif F['candidates'] == 'D2h':
            Olist = [[[Fr(o[0]), 0, 0], [0, Fr(o[1]), 0], [0, 0, Fr(o[2])]] for o in itertools.product((1, -1), repeat=3)]
        else:
            Olist = [[[Fr(1), 0, 0], [0, Fr(-1), 0], [0, 0, Fr(-1)]]]
        claimed = set()
        for key in ('claimed',) + (('claimed_at_tau0_zero',) if 'tau0' in params and Fr(params['tau0']) == 0 else ()) + (('claimed_at_tau1_zero',) if 'tau1' in params and Fr(params['tau1']) == 0 else ()):
            for sx, s in F.get(key, []): claimed.add((diag_of(sx), s))
        x0 = witness_point(formula, params, F['witness_coords'])
        x1 = witness_point(formula, params, F['extra_witness_coords'])
        res = {}
        for M in Olist:
            is_diag = all(M[i][j] == 0 for i in range(3) for j in range(3) if i != j)
            for s in ((1, -1) if F['candidates'] != 'narrow' else (-1,)):
                name = 'O=%s s=%+d' % ([[str(c) for c in row] for row in M], s)
                if is_diag and (tuple(int(M[i][i]) for i in range(3)), s) in claimed:
                    res[name] = 'claimed (proved by identity, part 1)'; continue
                if not is_diag:
                    r = refute_general(formula, params, x0, M, s) or refute_general(formula, params, x1, M, s)
                else:
                    Od = tuple(int(M[i][i]) for i in range(3))
                    r = refute(formula, params, x0, Od, s) or refute(formula, params, x1, Od, s)
                res[name] = r or 'NOT REFUTED'
        rec['points'].setdefault(lab, {})['candidates'] = res
        rec['points'][lab]['x0'] = [W.fl(c) for c in x0]
    rec['seconds'] = round(time.time() - t0, 2)
    rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    json.dump(rec, sys.stdout, indent=1, ensure_ascii=False); print()

def refute_general(formula, params, x0, M, s):
    gx = []
    for i in range(3):
        acc = W.C(W.I(Fr(0)))
        for j in range(3):
            if M[i][j] != 0: acc = W.cadd(acc, W.cmul(W.C(W.I(Fr(M[i][j]))), x0[j]))
        gx.append(acc)
    if 'F' in [d['name'] for d in formula['defs']]:
        fr = frad_at(formula, params, gx)
        if fr.re.hi < 0: return 'refuted: F^2(O x0) < 0, O x0 outside U'
        if fr.re.lo <= 0: return None
    f0 = fields_at(formula, params, x0); f1 = fields_at(formula, params, gx)
    dp = W.csub(f1['p'], f0['p'])
    if W.excludes0(dp): return 'refuted: p(O x0) - p(x0) = %s' % W.fl(dp)
    for i in range(3):
        acc = W.C(W.I(Fr(0)))
        for j in range(3):
            if M[i][j] != 0: acc = W.cadd(acc, W.cmul(W.C(W.I(Fr(s * M[i][j]))), f0['B'][j]))
        db = W.csub(f1['B'][i], acc)
        if W.excludes0(db): return 'refuted: component %d of B(O x0) - s O B(x0) = %s' % (i, W.fl(db))
    return None

if __name__ == '__main__':
    main()
