#!/usr/bin/env python3
"""replay.py — an exact, standalone replay of both ends of 13 <= d <= 20 for IBM's PBB [[360,12]] code c447dcb2d101746f.
Python standard library only; nothing from IBM's repository is executed (their record line is read as data).

  python3 -I replay.py          the record line, the 360 generators, commutation, k = 12, the translation symmetry,
                                the weight-20 operator (commutes with every generator, not in the stabilizer group),
                                and the red controls, each of which must fire
  python3 -I replay.py --write-cnf DIR
                                writes those two CNFs into DIR (t12a0.cnf, t12a180.cnf) for a solver and checkers
  python3 -I replay.py --cnf    also writes the two t = 12 lower-bound CNFs with encode_p.py (the generator the runs
                                used) from the record line, and compares their sha256 with the CNFs whose LRAT proofs
                                were checked (lower-bound.json); a SAT solver with LRAT output and cake_lpr then redo
                                the lower bound

The construction (qubit index = 180*block + 6*i + j, block 0 or 1, (i, j) in Z_30 x Z_6), for each (i, j):
  a mixed generator: X on block 0 at (i,j)+a for a in A and on block 1 at (i,j)+b for b in B,
                     times Z on block 0 at (i,j)+c for c in C and on block 1 at (i,j)+d for d in D;
  a Z generator:     Z on block 0 at (i,j)-b for b in B and on block 1 at (i,j)-a for a in A.
Exit 0 when every check holds and every red control fires; 1 otherwise.                                       MIT"""
import hashlib, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
LINE_SHA256 = '06259838ff89365cb7da84726c9cc8a425effb9de78d72546cd7a9bdd0bfb6aa'   # ibm/c447-line.jsonl, checked below
SOURCE = ('https://raw.githubusercontent.com/qiskit-community/qcode-discovery/da9178fd65ffc2eec3dab46089f9879eb02d4b23/'
          'results/campaign7_publication_merged.jsonl, line 16 (whole file sha256 '
          'c0197f0cb5e03bfc94215555ed0fbfefaa72d1c0e3fb89a31fc5045c5f7e25ba)')
fails = []


def check(ok, what):
    print(('ok    ' if ok else 'FAIL  ') + what)
    if not ok:
        fails.append(what)


def generators(r):
    l, m = r['ell'], r['m']
    L = l * m
    q = lambda blk, i, j, a, b, s: blk * L + ((i + s * a) % l) * m + ((j + s * b) % m)
    G = []
    for i in range(l):
        for j in range(m):
            x = z = 0
            for a, b in r['A_terms']: x ^= 1 << q(0, i, j, a, b, 1)
            for a, b in r['B_terms']: x ^= 1 << q(1, i, j, a, b, 1)
            for a, b in r['C_terms']: z ^= 1 << q(0, i, j, a, b, 1)
            for a, b in r['D_terms']: z ^= 1 << q(1, i, j, a, b, 1)
            G.append((x, z))
    for i in range(l):
        for j in range(m):
            z = 0
            for a, b in r['B_terms']: z ^= 1 << q(0, i, j, a, b, -1)
            for a, b in r['A_terms']: z ^= 1 << q(1, i, j, a, b, -1)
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
    com = all(commute(p, g) for g in G)
    nontriv = rank([x | (z << n) for x, z in G] + [p[0] | (p[1] << n)]) > rS
    return com, nontriv


def main():
    raw = open(os.path.join(HERE, 'ibm', 'c447-line.jsonl'), 'rb').read()
    print('record  ' + SOURCE)
    check(hashlib.sha256(raw).hexdigest() == LINE_SHA256, 'the record line has the pinned bytes (sha256 ' + LINE_SHA256[:16] + '...)')
    r = json.loads(raw)
    print('record  bliss_hash %s  ell %d  m %d  n %d  k %d  d %d  d_method %s  milp_exact %s  d_is_upper_bound %s  trust_level %s  fom %s' % (
        r['bliss_hash'], r['ell'], r['m'], r['n'], r['k'], r['d'], r['d_method'], r['milp_exact'], r['d_is_upper_bound'], r['trust_level'], r['fom']))
    n, G = generators(r)
    check(n == r['n'] == 360 and len(G) == 360, 'n = 360 qubits, 360 generators')
    check(all(commute(a, b) for a in G for b in G), 'the 360 generators commute pairwise (symplectic form, exact)')
    rS = rank([x | (z << n) for x, z in G])
    k = n - rS
    check(k == 12 == r['k'], 'GF(2) rank of the generators %d, so k = %d (the record says %d)' % (rS, k, r['k']))
    # translations: shifting every qubit by (1,0) or (0,1) inside its block maps the generator set onto itself
    l, m = r['ell'], r['m']
    L = l * m

    def shift(v, di, dj):
        o = 0
        for qb in range(n):
            if v >> qb & 1:
                blk, rest = divmod(qb, L)
                i, j = divmod(rest, m)
                o |= 1 << (blk * L + ((i + di) % l) * m + (j + dj) % m)
        return o
    S = set(G)
    for di, dj in ((1, 0), (0, 1)):
        check({(shift(x, di, dj), shift(z, di, dj)) for x, z in G} == S, 'the translation by (%d,%d) maps the generator set onto itself' % (di, dj))
    print('orbits  the translations move any qubit to any other of its block: two orbits, {0..179} and {180..359}; representatives 0 and 180')
    W = json.load(open(os.path.join(HERE, 'logical-w20.json')))
    p = (sum(1 << qb for qb in W['X']), sum(1 << qb for qb in W['Z']))
    wt = bin(p[0] | p[1]).count('1')
    com, nontriv = is_logical(n, G, rS, p)
    check(wt == 20 and W['weight'] == 20, 'the operator of logical-w20.json has weight 20 (%d Z, %d X)' % (len(W['Z']), len(W['X'])))
    check(com, 'it commutes with all 360 generators')
    check(nontriv, 'it is not in the stabilizer group (it raises the GF(2) rank of the 2n-bit rows): a nontrivial logical')
    if com and nontriv and wt == 20:
        print('result  d <= 20, so kd^2/n <= 12*400/360 = 40/3 = 13.33... (the record says d %d, fom %s)' % (r['d'], r['fom']))
    # red controls: each must fire
    drops = [(p[0], p[1] & ~(1 << qb)) for qb in W['Z']]
    check(all(not all(is_logical(n, G, rS, d)) for d in drops), 'red control: each of the 20 operators with one qubit removed is NOT a nontrivial logical (20 of 20 refused)')
    moved = (p[0], (p[1] & ~(1 << W['Z'][0])) | (1 << (W['Z'][0] + 1)))
    check(not all(is_logical(n, G, rS, moved)), 'red control: the operator with qubit %d moved to %d is NOT a nontrivial logical' % (W['Z'][0], W['Z'][0] + 1))
    stab = (0, G[180][1] ^ G[181][1])
    c2, t2 = is_logical(n, G, rS, stab)
    check(c2 and not t2, 'red control: a product of two Z generators commutes and IS found trivial (in the stabilizer group)')
    bad = dict(r, C_terms=[[2, 0]] + r['C_terms'][1:])
    _, Gb = generators(bad)
    check(not all(commute(a, b) for a in Gb for b in Gb), 'red control: with one C term changed, (1,0) -> (2,0), the generators no longer commute')
    tampered = raw.replace(b'"d": 24', b'"d": 20')
    check(tampered != raw and hashlib.sha256(tampered).hexdigest() != LINE_SHA256, 'red control: the record line with d 24 edited to d 20 fails the sha256 pin')
    if '--write-cnf' in sys.argv:
        d = sys.argv[sys.argv.index('--write-cnf') + 1]
        os.makedirs(d, exist_ok=True)
        code = os.path.join(d, 'code.json')
        json.dump({'A': r['A_terms'], 'B': r['B_terms'], 'C': r['C_terms'], 'D': r['D_terms'], 'ell': r['ell'], 'm': r['m'], 'kind': 'pbb'}, open(code, 'w'))
        for a in (0, 180):
            subprocess.run([sys.executable, '-I', os.path.join(HERE, 'encode_p.py'), code, 'P', '12', str(a), os.path.join(d, 't12a%d' % a)], check=True, stdout=subprocess.DEVNULL)
            print('wrote   ' + os.path.join(d, 't12a%d.cnf' % a))
    if '--cnf' in sys.argv:
        lb = json.load(open(os.path.join(HERE, 'lower-bound.json')))
        want = {(x['t'], x['anchor']): x for x in lb['ladder'] if x['verdict'].startswith('CERTIFIED')}
        with tempfile.TemporaryDirectory() as tmp:
            code = os.path.join(tmp, 'code.json')
            json.dump({'A': r['A_terms'], 'B': r['B_terms'], 'C': r['C_terms'], 'D': r['D_terms'], 'ell': r['ell'], 'm': r['m'], 'kind': 'pbb'}, open(code, 'w'))
            for a in (0, 180):
                out = os.path.join(tmp, 't12a%d' % a)
                subprocess.run([sys.executable, '-I', os.path.join(HERE, 'encode_p.py'), code, 'P', '12', str(a), out], check=True, stdout=subprocess.DEVNULL)
                h = hashlib.sha256(open(out + '.cnf', 'rb').read()).hexdigest()
                w = want[(12, a)]
                check(h == w['cnf']['sha256'], 'the t = 12 CNF at anchor %d written from the record is the one whose LRAT proof both checkers accepted (sha256 %s..., %d variables, %d clauses)' % (a, h[:16], w['cnf']['vars'], w['cnf']['clauses']))
            out = os.path.join(tmp, 'bad')
            json.dump({'A': bad['A_terms'], 'B': bad['B_terms'], 'C': bad['C_terms'], 'D': bad['D_terms'], 'ell': 30, 'm': 6, 'kind': 'pbb'}, open(code, 'w'))
            rc = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'encode_p.py'), code, 'P', '12', '0', out], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode
            h = hashlib.sha256(open(out + '.cnf', 'rb').read()).hexdigest() if os.path.exists(out + '.cnf') else None
            check(h != want[(12, 0)]['cnf']['sha256'], 'red control: from the changed record the encoder does not write the proved CNF (%s)' % ('exit %d, no CNF' % rc if h is None else 'sha256 ' + h[:16] + '...'))
    print('replay  %s' % ('PASS: every check holds and every red control fired' if not fails else 'FAIL: ' + '; '.join(fails)))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
