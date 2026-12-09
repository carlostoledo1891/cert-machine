#!/usr/bin/env python3
"""replay.py — an exact, standalone replay of the upper end of every distance phase 5 certified for IBM Research's
EXACT quantum-code claims, and of the instances behind the lower end. Python standard library only; nothing from IBM's
repository is executed (their rows are read as data).

  python3 -I replay.py      for every claim row in ibm/rows.jsonl: its own fields say the distance is exact (each file's
                            rule below), and n, k, the claimed d and the construction agree with the code's file in
                            codes/; for every code: the stabilizer generators built from IBM's row commute pairwise and
                            give k; for every CERTIFIED code: the witness of results.json has weight d, commutes with
                            every generator and is not in the stabilizer group, so the distance is at most d; then the
                            red controls, each of which must fire
  python3 -I replay.py --cnf NAME [NAME ...]
                            also, for each named code: re-verifies its anchors (autom_verify.py on autom/NAME.json: each
                            listed permutation maps the stabilizer row spaces onto themselves; the orbits give the
                            representatives the run used), then re-writes every lower-bound CNF with encode.py or
                            encode_p.py (the generators the runs used, copied unchanged) and compares its sha256 with the
                            CNF whose LRAT proof both checkers accepted; a SAT solver with LRAT output, lrat-check and
                            cake_lpr then redo the lower bound

The construction (qubit index = l*m*block + m*i + j, block 0 or 1, (i, j) in Z_l x Z_m), for each (i, j): a generator
with X on block 0 at (i,j)+a for a in A and on block 1 at (i,j)+b for b in B, times Z on block 0 at (i,j)+c for c in C
and on block 1 at (i,j)+d for d in D (C = D = {} for the CSS bivariate-bicycle codes); and a Z generator on block 0 at
(i,j)-b for b in B and on block 1 at (i,j)-a for a in A.

Exactness by the row's own fields: campaign4_milp_verified, campaign4_reverified, weight5_css_small_v1_milp_verified:
d_is_exact true and stage not an incumbent or estimate; campaign7_dedup, weight5_pbb_small_v1_winners: d_method exact_w6
or milp_exact, or milp_exact true with d = d_milp; weight5_pbb_small_v1_deep_milp_verify: milp_exact true (d is milp_d);
campaign7_deep_milp, campaign7_publication_merged: d_is_exact true and d_is_upper_bound not true;
weight5_publication_catalogue: distance_direct.is_exact true (d is distance_direct.upper); pareto_front_v2: d_is_exact
true and stage not an incumbent, estimate or trivial stage; consolidated_pareto: evidence ilp_exact or milp_exact.
Exit 0 when every check holds and every red control fires; 1 otherwise.                                       MIT"""
import collections, hashlib, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
fails = []
INC = {'milp_incumbent', 'quick_estimate', 'refined_estimate', 'osd_cs_verified', 'exact_timeout'}


def check(ok, what, quiet=False):
    if not ok or not quiet:
        print(('ok    ' if ok else 'FAIL  ') + what)
    if not ok:
        fails.append(what)
    return ok


def read(fn, r):
    """-> (exact?, n, k, d, kind, ell, m, polys) from the row's own fields"""
    fn = fn.split('/')[-1]
    pb = lambda g, l, m: ('pbb', l, m, {x: g[x + '_terms'] for x in 'ABCD'})
    if fn in ('campaign4_milp_verified.jsonl', 'campaign4_reverified.jsonl', 'weight5_css_small_v1_milp_verified.jsonl'):
        return bool(r.get('d_is_exact')) and r.get('stage') not in INC, r['n'], r['k'], r['d'], 'bb', r['ell'], r['m'], {'A': r['A_terms'], 'B': r['B_terms']}
    if fn in ('campaign7_dedup.jsonl', 'weight5_pbb_small_v1_winners.jsonl'):
        ex = r.get('d_method') in ('exact_w6', 'milp_exact') or (bool(r.get('milp_exact')) and r['d'] == r.get('d_milp'))
        return (ex, r['n'], r['k'], r['d']) + pb(r, r['ell'], r['m'])
    if fn == 'weight5_pbb_small_v1_deep_milp_verify.jsonl':
        return (bool(r.get('milp_exact')), r['n'], r['k'], r['milp_d']) + pb(r, r['ell'], r['m'])
    if fn in ('campaign7_deep_milp.jsonl', 'campaign7_publication_merged.jsonl'):
        return (bool(r.get('d_is_exact')) and not r.get('d_is_upper_bound'), r['n'], r['k'], r['d']) + pb(r, r['ell'], r['m'])
    if fn == 'weight5_publication_catalogue.jsonl':
        p, g, dd = r['parameters'], r['generators'], r['distance_direct']
        ex = bool(dd.get('is_exact')) and dd.get('upper') is not None
        if r['family'] == 'CSS':
            return ex, p['n'], p['k'], dd.get('upper'), 'bb', p['ell'], p['m'], {'A': g['A_terms'], 'B': g['B_terms']}
        return (ex, p['n'], p['k'], dd.get('upper')) + pb(g, p['ell'], p['m'])
    if fn == 'pareto_front_v2.json':
        ex = bool(r.get('d_is_exact')) and r.get('stage') not in (INC | {'trivial_distance'})
        if 'C_terms' in r:
            return (ex, r['n'], r['k'], r['d']) + pb(r, r['ell'], r['m'])
        return ex, r['n'], r['k'], r['d'], 'bb', r['ell'], r['m'], {'A': r['A_terms'], 'B': r['B_terms']}
    if fn == 'consolidated_pareto.json':
        return (r.get('evidence') or '') in ('ilp_exact', 'milp_exact'), r['n'], r['k'], r['d'], 'bb', r['ell'], r['m'], {'A': r['A_terms'], 'B': r['B_terms']}
    raise SystemExit('no reader for ' + fn)


def generators(l, m, P):
    L = l * m
    q = lambda blk, i, j, a, b, s: blk * L + ((i + s * a) % l) * m + ((j + s * b) % m)
    G = []
    for i in range(l):
        for j in range(m):
            x = z = 0
            for a, b in P['A']: x ^= 1 << q(0, i, j, a, b, 1)
            for a, b in P['B']: x ^= 1 << q(1, i, j, a, b, 1)
            for a, b in P.get('C', []): z ^= 1 << q(0, i, j, a, b, 1)
            for a, b in P.get('D', []): z ^= 1 << q(1, i, j, a, b, 1)
            G.append((x, z))
    for i in range(l):
        for j in range(m):
            z = 0
            for a, b in P['B']: z ^= 1 << q(0, i, j, a, b, -1)
            for a, b in P['A']: z ^= 1 << q(1, i, j, a, b, -1)
            G.append((0, z))
    return 2 * L, G


def commute(p, g):
    return (bin(p[0] & g[1]).count('1') + bin(p[1] & g[0]).count('1')) % 2 == 0


def rank(vs):
    piv = {}
    for v in vs:
        while v:
            h = v.bit_length() - 1
            if h not in piv:
                piv[h] = v
                break
            v ^= piv[h]
    return len(piv)


def is_logical(n, G, rS, p):
    """(commutes with every generator, outside the stabilizer group)"""
    return all(commute(p, g) for g in G), rank([x | (z << n) for x, z in G] + [p[0] | (p[1] << n)]) > rS


ms = lambda P, l, m: collections.Counter((a % l, b % m) for a, b in P)


def row_ok(o, c, code):
    """the row is EXACT by its own fields and says the claim's n, k, d with the code file's construction"""
    r = json.loads(o['line']) if o.get('line') is not None else o['element']
    ex, n, k, d, kind, l, m, P = read(o['file'], r)
    same = kind == c['kind'] and l == code['ell'] == c['ell'] and m == code['m'] == c['m'] and all(ms(P[x], l, m) == ms(code[x], l, m) for x in P)
    return bool(ex and n == c['n'] == 2 * l * m and k == c['k'] and d == c['claimedD'] and same)


def main():
    RES = json.load(open(os.path.join(HERE, 'results.json')))['codes']
    rows = [json.loads(l) for l in open(os.path.join(HERE, 'ibm', 'rows.jsonl'), encoding='utf-8')]
    by = collections.defaultdict(list)
    for o in rows:
        by[o['code']].append(o)
    print('rows    %d EXACT claim rows of %d codes, read as data from ibm/rows.jsonl' % (len(rows), len(RES)))
    built = {}
    nrow_ok = ncode_ok = nwit = nwit_ref = 0
    for c in RES:
        nm = c['name']
        cj = open(os.path.join(HERE, 'codes', nm + '.json'), 'rb').read()
        code = json.loads(cj)
        good = check(hashlib.sha256(cj).hexdigest() == c['codeSha256'], nm + ': the code file has the sealed bytes', quiet=True)
        good &= check(len(by[nm]) == len(c['claims']) > 0, nm + ': its claim rows are present', quiet=True)
        for o in by[nm]:
            okr = row_ok(o, c, code)
            nrow_ok += check(okr, '%s %s: row %s of %s is EXACT by its own fields, with the claim\'s n, k, d and the construction of the code file' % (nm, o['claim_id'], o['row'], o['file']), quiet=True)
            good &= okr
        P = {x: code[x] for x in ('ABCD' if c['kind'] == 'pbb' else 'AB')}
        n, G = generators(c['ell'], c['m'], P)
        com = all(commute(a, b) for i, a in enumerate(G) for b in G[i + 1:])
        rS = rank([x | (z << n) for x, z in G])
        good &= check(com and n - rS == c['k'], '%s: %d generators commute pairwise; GF(2) rank %d, so k = %d' % (nm, len(G), rS, n - rS), quiet=True)
        built[nm] = (n, G, rS)
        line = '%s  %s [[%d,%d]] claimed d = %d, %d row%s EXACT, generators commute, k = %d' % (nm, c['kind'], c['n'], c['k'], c['claimedD'], len(by[nm]), '' if len(by[nm]) == 1 else 's', n - rS)
        if c['witnesses']:
            ws = c['witnesses']
            wok = bool(ws)
            for w in ws:
                p = (sum(1 << q for q in w['X']), sum(1 << q for q in w['Z']))
                wt = bin(p[0] | p[1]).count('1')
                cm, nt = is_logical(n, G, rS, p)
                wok &= cm and nt and wt == c['claimedD']
            check(wok, '%s: the witness has weight %d, commutes with every generator and is not a stabilizer' % (nm, c['claimedD']), quiet=True)
            nwit += wok and c['certified']
            nwit_ref += wok and not c['certified']
            good &= wok
            line += '; a logical of weight %d: d <= %d' % (c['claimedD'], c['claimedD'])
        elif c['certified']:
            good = check(False, '%s: a CERTIFIED code without a witness' % nm)
        if not c['certified']:
            line += '; REFUSED (%s)' % c['cause']
        ncode_ok += good
        print(('code    ' if good else 'FAIL    ') + line)
    ncert = sum(c['certified'] for c in RES)
    check(nrow_ok == len(rows), '%d of %d claim rows EXACT by their own fields and equal to their code' % (nrow_ok, len(rows)))
    check(ncode_ok == len(RES), '%d of %d codes: rows, sealed code file, commuting generators, k' % (ncode_ok, len(RES)))
    check(nwit == ncert, '%d of %d CERTIFIED codes: the witness is a nontrivial logical of the claimed weight' % (nwit, ncert))
    nref_w = sum(1 for c in RES if not c['certified'] and c['witnesses'])
    check(nwit_ref == nref_w, '%d of %d REFUSED codes with a witness: it is a nontrivial logical of the claimed weight (the upper end only)' % (nwit_ref, nref_w))
    # red controls: each must fire
    c0 = next(c for c in RES if c['certified'] and c['kind'] == 'pbb' and c['n'] == 144)
    n, G, rS = built[c0['name']]
    w = c0['witnesses'][0]
    p = (sum(1 << q for q in w['X']), sum(1 << q for q in w['Z']))
    drops = [(p[0] & ~(1 << q), p[1] & ~(1 << q)) for q in sorted(set(w['X']) | set(w['Z']))]
    check(all(not all(is_logical(n, G, rS, d)) for d in drops), 'red control: each operator with one qubit of %s\'s witness removed is NOT a nontrivial logical (%d of %d refused)' % (c0['name'], len(drops), len(drops)))
    stab = (G[0][0] ^ G[1][0], G[0][1] ^ G[1][1])
    cm, nt = is_logical(n, G, rS, stab)
    check(cm and not nt, 'red control: a product of two generators of %s commutes and IS found trivial' % c0['name'])
    c1 = next(c for c in RES if c['certified'] and c['kind'] == 'bb' and c['n'] == 144)
    n1, G1, rS1 = built[c1['name']]
    w1 = c1['witnesses'][0]
    p1 = (sum(1 << q for q in w1['X']), sum(1 << q for q in w1['Z']))
    check(not all(is_logical(n, G, rS, p1)), 'red control: the witness of %s is NOT a nontrivial logical of %s' % (c1['name'], c0['name']))
    code0 = json.load(open(os.path.join(HERE, 'codes', c0['name'] + '.json')))
    bad = {x: code0[x] for x in 'ABCD'}
    bad['C'] = [[(bad['C'][0][0] + 1) % c0['ell'], bad['C'][0][1]]] + bad['C'][1:]
    _, Gb = generators(c0['ell'], c0['m'], bad)
    check(not all(commute(a, b) for i, a in enumerate(Gb) for b in Gb[i + 1:]), 'red control: with one C term of %s moved by (1,0), the generators no longer commute' % c0['name'])
    code1 = json.load(open(os.path.join(HERE, 'codes', c1['name'] + '.json')))
    o = by[c1['name']][0]
    check(row_ok(o, c1, code1), 'control: the first row of %s, unmodified, passes' % c1['name'])
    r = json.loads(o['line']) if o.get('line') is not None else dict(o['element'])
    t1 = dict(o, line=json.dumps(dict(r, d=r['d'] + 1)), element=None) if 'd' in r else None
    check(t1 is not None and not row_ok(t1, c1, code1), 'red control: the same row with its d raised by one is refused')
    t2 = dict(o, line=json.dumps(dict(r, A_terms=[[(r['A_terms'][0][0] + 1) % c1['ell'], r['A_terms'][0][1]]] + r['A_terms'][1:])), element=None) if 'A_terms' in r else None
    check(t2 is not None and not row_ok(t2, c1, code1), 'red control: the same row with one A term moved by (1,0) is refused (its construction differs from the code file)')
    t3 = dict(o, line=json.dumps(dict(r, d_is_exact=False, stage='milp_incumbent')), element=None)
    check(not row_ok(t3, c1, code1), 'red control: the same row marked not exact (d_is_exact false, stage milp_incumbent) is refused')
    if '--cnf' in sys.argv:
        names = sys.argv[sys.argv.index('--cnf') + 1:]
        for nm in names:
            c = next(x for x in RES if x['name'] == nm)
            av = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'autom_verify.py'), os.path.join(HERE, 'codes', nm + '.json'), os.path.join(HERE, 'autom', nm + '.json')], capture_output=True, text=True).stdout.strip()
            reps = json.load(open(os.path.join(HERE, 'autom', nm + '.json')))['representatives']
            check(av.startswith('ANCHORS OK') and reps == c['anchors']['representatives'], '%s: %s' % (nm, av[:150]))
            enc = 'encode_p.py' if c['kind'] == 'pbb' else 'encode.py'
            with tempfile.TemporaryDirectory() as d:
                for li in c['lower']:
                    if not li['verdict'].startswith('CERTIFIED'):
                        print('skip    %s: %s' % (li['tag'], li['verdict']))
                        continue
                    pre = os.path.join(d, li['tag'])
                    subprocess.run([sys.executable, '-I', os.path.join(HERE, enc), os.path.join(HERE, 'codes', nm + '.json'), li['sector'], str(li['t']), str(li['anchor']), pre], check=True, stdout=subprocess.DEVNULL)
                    h = hashlib.sha256(open(pre + '.cnf', 'rb').read()).hexdigest()
                    check(h == li['cnf']['sha256'], '%s: the CNF re-written by %s is the one whose LRAT proof both checkers accepted (sha256 %s...)' % (li['tag'], enc, h[:16]))
    print('replay  ' + ('PASS' if not fails else 'FAIL (%d)' % len(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
