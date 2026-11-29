#!/usr/bin/env python3
"""record-sketch.py — a SKETCH of the Mac-side recorder of the ns-unforced lane (tristanbuckmaster/navier-stokes at
ad53419d), to become tools/check-ns-unforced.py once the PREREG is sealed. Written 2026-11-29 ~03:25 UTC; NOT run on any
results, NOT wired into any battery, no --write yet. It follows tools/check-grh-lean.py: every row is derived ONLY from
the pulled /results of instruments/ns-unforced/run-pod.sh (corpus/ns-unforced-check/runs/<pod>/) and from the files
F1-reader-A.md, F1-reader-B.md, F2.md, F2X.json and appb/ beside it; an output it cannot read gives `"verdict": null`; it never
writes REFUTED (the PREREG reserves that for a traced rejection, which a person traces and an amendment records).

  python3 -I instruments/ns-unforced/record-sketch.py corpus/ns-unforced-check/runs/<pod>     print the rows

What the finished recorder adds (grh-lean's pattern): the run's seal (RESULTS.sha256) re-hashed before any row; --write
and --check (the battery, restore-the-record-on-refuse); the measures (seconds, peak RSS) on each row; the tools row
(judges.txt pins); the instruments' sha256 against the audit commit.
"""
import json, os, re, sys

LANE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'corpus', 'ns-unforced-check')
HEAD6 = ['Breakdown.breakdown_on_space', 'Breakdown.breakdown_on_torus', 'Breakdown.breakdown_on_space_of_weak',
         'Breakdown.CellLayerSystem.breakdownOnSpace_of_cell_system_condition',
         'Breakdown.CellLayerSystem.breakdownOnTorus_of_cell_system_condition',
         'Breakdown.CellLayerSystem.breakdownOnSpaceAndTorus_of_cell_system_condition']
AXLINE = "depends on axioms: [propext, Classical.choice, Quot.sound]"
SOURCES = 2270          # 2,259 Breakdown modules + 11 root modules at ad53419d
STATEMENT_SORRY = 24    # `sorry` lines in the ten statement files at the pin (Challenge 3, CellLayerChallenge 3, …)


class Unreadable(Exception):
    pass


class Run:
    def __init__(self, d):
        self.d = d

    def rd(self, name):
        p = os.path.join(self.d, name)
        if not os.path.exists(p):
            return None
        try:
            return open(p, encoding='utf-8', errors='strict').read()
        except (OSError, UnicodeDecodeError) as e:
            raise Unreadable('%s: %s' % (name, e))

    def exit(self, s):
        v = self.rd(s + '.exit')
        if v is None:
            return None
        if not re.fullmatch(r'\s*\d+\s*', v):
            raise Unreadable('%s.exit: %r' % (s, v[:40]))
        return int(v)

    def state(self, s):
        if self.rd(s + '.not-run') is not None:
            return 'not-run', self.rd(s + '.not-run').strip()
        if self.exit(s) is not None:
            return 'done', self.exit(s)
        return ('running', None) if self.rd(s + '.start') is not None else ('pending', None)

    def out(self, s):
        o = self.rd(s + '.out') or self.rd(s + '.out.tail')
        if o is None and self.exit(s) is not None:
            raise Unreadable('%s has an exit and no output' % s)
        return (o or '') + (self.rd(s + '.err') or '')


def row(i, v, why, state=None, **kw):
    r = {'id': i, 'verdict': v, 'why': why}
    if state:
        r['state'] = state
    r.update(kw)
    return r


def stopped(run, s):
    st, e = run.state(s)
    if st != 'done':
        return None
    if e == 124:
        return ('cost', 'stopped at the lane\'s deadline') if run.rd(s + '.deadline') else ('resources', 'hit its time limit')
    if e == 137:
        return 'resources', 'killed (exit 137; read %s.mem for oom_kill)' % s
    return None


def not_yet(run, s, rid):
    st, info = run.state(s)
    if st == 'not-run':
        return row(rid, 'REFUSED', '%s was not started: %s' % (s, info), state='not run')
    return row(rid, 'PENDING', '%s %s' % (s, 'is running' if st == 'running' else 'has not run yet'), state=st)


def nanoda_accepts(o):  # grh-lean's A18 rule, verbatim
    t = ' '.join((o or '').split())
    m = re.search(r'Checked (\d+) declarations with no errors', t) or re.search(
        r'Checked (\d+) declarations with no typechecker errors, 1 pretty printer errors: \[ ?"Unable to print axioms",? ?\]', t)
    return int(m.group(1)) if m else None


def conleche_accepts(o):
    m = re.search(r'con-leche: accepted (\d+) declarations', o or '')
    return int(m.group(1)) if m else None


def sandbox_ok(run):
    return run.exit('LL1') == 0 and run.exit('LL2') not in (None, 0) and (run.rd('LL2-probe.txt') or '').strip() == 'probe file absent'


# ------------------------------------------------------------------------------------------- the kernel rows
def r_I1(run):
    st, e = run.state('I1')
    if st != 'done':
        return not_yet(run, 'I1', 'I1')
    o = run.out('I1')
    keys = ['HEAD', 'TREE', 'FILES', 'LIST']
    ok = e == 0 and all(re.search(r'^%s \S+ MATCH' % k, o, re.M) for k in keys) and 'LAKEFILE GUARD clean' in o \
        and len(re.findall(r'^PIN .* MATCH$', o, re.M)) == 15 and 'MISMATCH' not in o
    return row('I1', 'CERTIFIED' if ok else 'REFUSED', 'the clone at ad53419d: HEAD, tree, 2,285 files, the list sha256 and 15 pins match' if ok
               else 'an integrity check failed (read I1.out): nothing was built (S-2)', state=None if ok else 'integrity')


def r_B1(run):
    st, e = run.state('B1')
    if st != 'done':
        return not_yet(run, 'B1', 'B1')
    s = stopped(run, 'B1')
    if s:
        return row('B1', 'REFUSED', 'lake build ' + s[1], state=s[0])
    f, rc = run.rd('B1-facts.txt') or '', run.rd('B1-reconcile.txt') or ''
    num = lambda k, t: int(re.search(r'%s (\d+)' % k, t).group(1)) if re.search(r'%s (\d+)' % k, t) else None
    src, miss, inside, sw = num('sources', rc), num('missing', rc), num('sorry_outside_statement_files', f), num('sorry_warnings', f)
    if e == 0 and src == SOURCES and miss == 0 and inside == 0 and sw is not None and sw <= STATEMENT_SORRY and num('error_lines', f) == 0:
        return row('B1', 'CERTIFIED', 'lake build of every default target exits 0 from source: %d modules compiled here, no sorry outside the ten statement files (%d sorry warnings there)' % (src, sw))
    if e == 0:
        raise Unreadable('B1 exits 0 but the reconciliation or the sorry census does not read as the PREREG requires')
    d = run.state('B1-diag')
    return row('B1', 'REFUSED', 'lake build exits %d; B1-diag %s; REFUTED only after a person traces a reproduced elaboration error at a release line (PREREG)' % (e, d), state='rejected')


def r_AX(run):
    rows = []
    for s in ('AX-own', 'AX-release'):
        st, e = run.state(s)
        if st != 'done':
            return not_yet(run, s, 'AX')
        o = run.out(s)
        for t in HEAD6:
            m = re.search(r"'%s' depends on axioms: \[([^\]]*)\]" % re.escape(t), o)
            if not m:
                raise Unreadable('%s: no axiom line for %s' % (s, t))
            rows.append((s, t, m.group(1)))
    extra = [(s, t, a) for s, t, a in rows if set(x.strip() for x in a.split(',')) - {'propext', 'Classical.choice', 'Quot.sound'}]
    if extra:
        return row('AX', 'REFUSED', 'an axiom outside the three: %s (REFUTED once confirmed by a person, PREREG)' % extra[:3], state='extra axiom')
    return row('AX', 'CERTIFIED', 'each of the six headline theorems depends only on the three standard axioms, by both files')


def r_judge(run, step, nanoda):
    st, e = run.state(step)
    if st != 'done':
        return not_yet(run, step, step)
    s = stopped(run, step)
    if s:
        return row(step, 'REFUSED', 'Comparator ' + s[1], state=s[0])
    o = run.out(step)
    acc = 'Your solution is okay!' in o and 'Lean default kernel accepts the solution' in o
    nan = bool(re.search(r'nanoda kernel accepts the solution', o, re.I))
    if e == 0 and acc and (nan or not nanoda):
        if not sandbox_ok(run) or 'challenges unchanged since CHB-seal' not in (run.rd(step + '-gate.txt') or ''):
            return row(step, None, 'Comparator accepted but the sandbox or the challenge gate is not established', state='unreadable')
        return row(step, 'CERTIFIED', 'Comparator v4.33.0 (rebuilt on v4.33.1) accepted%s in its Landlock sandbox' % (' (Lean and nanoda)' if nanoda else ' (Lean)'))
    if e == 0:
        raise Unreadable('%s exits 0 without the acceptance lines' % step)
    names = re.findall(r"(?:does not match|do not match)[^\n]*'([^']+)'", o)
    return row(step, 'REFUSED', 'Comparator rejected (exit %d)%s; REFUSED until traced' % (e, ': constants named %s' % names[:8] if names else ''), state='rejected', constants=names or None)


def r_K2(run):
    st, e = run.state('K2a')
    if st != 'done':
        return not_yet(run, 'K2a', 'K2')
    n = nanoda_accepts(run.out('K2a'))
    roots = (run.rd('export-facts.txt') or '').startswith('roots 6/6')
    if not (e == 0 and n and roots):
        return row('K2', 'REFUSED', 'nanoda exits %s on the export (roots 6/6: %s); REFUSED until traced' % (e, roots), state='rejected')
    cl = {}
    for s in ('K2b', 'K2c-ch', 'K2c-cl'):
        st2, e2 = run.state(s)
        cl[s] = 'not run: ' + run.rd(s + '.not-run').strip() if st2 == 'not-run' else (e2 if st2 == 'done' else st2)
    rej = [s for s, v in cl.items() if isinstance(v, int) and v != 0]
    if rej:
        return row('K2', 'REFUSED', 'nanoda accepted %d declarations, but con-leche rejected (%s): REFUSED until traced' % (n, rej), state='rejected', conleche=cl)
    return row('K2', 'CERTIFIED', 'nanoda 0da9f98f checked %d declarations of the closure of the six with no typechecker error; con-leche: %s' % (n, cl), declarations=n, conleche=cl)


def r_KR(run):
    st, e = run.state('KR')
    if st != 'done':
        return not_yet(run, 'KR', 'KR')
    s = stopped(run, 'KR')
    if s:
        return row('KR', 'REFUSED', 'leanchecker ' + s[1], state=s[0])
    return row('KR', 'CERTIFIED' if e == 0 else 'REFUSED', 'leanchecker --fresh Solution exits %d' % e, state=None if e == 0 else 'rejected')


CONTROLS = {  # (step, what the refusal must name, kind)
    'C1': [('C1S', r"Illegal axiom detected: 'CertMachine\.plantedAxiomC1'", 'comparator'), ('C1K', r'plantedAxiomC1', 'conleche')],
    'C2': [('C2S', r"Illegal axiom detected: 'sorryAx'", 'comparator'), ('C2K', r'sorry', 'conleche')],
    'C3': [('C3S', r"match[^\n]*'Breakdown\.BreakdownOnSpace'", 'comparator'), ('C3K', r'BreakdownOnSpace|breakdown_on_space', 'conleche')],
    'C4': [('C4S', r"match[^\n]*'Breakdown\.CellLayerSystem\.CellSystemCondition'", 'comparator'), ('C4K', r'CellSystemCondition|cell_system_condition', 'conleche')],
}


def r_CTRL(run):
    det, bad, open_ = {}, [], []
    for c, checks in CONTROLS.items():
        for step, named, kind in checks:
            st, e = run.state(step)
            if st == 'not-run' and kind == 'conleche' and 'format' in (run.rd(step + '.not-run') or ''):
                det[step] = 'not run: format'
                continue
            if st != 'done' or stopped(run, step):
                det[step] = st if st != 'done' else stopped(run, step)[0]
                open_.append(step)
                continue
            o = run.out(step)
            acc = ('Your solution is okay!' in o) if kind == 'comparator' else (conleche_accepts(o) is not None and e == 0)
            if e == 0 and acc:
                det[step] = 'ACCEPTED'; bad.append(step)
            elif e not in (0, 124, 137) and re.search(named, o) and not acc:
                det[step] = 'refused'
            else:
                det[step] = 'read it (exit %s)' % e; open_.append(step)
    if bad:
        return row('CTRL', 'REFUSED', 'a control was ACCEPTED (%s): the instrument is broken (S-6)' % bad, state='control accepted', controls=det)
    if open_:
        return row('CTRL', 'PENDING' if all(det[s] in ('pending', 'running') for s in open_) else None, 'controls open: %s' % open_, state='open', controls=det)
    return row('CTRL', 'CERTIFIED', 'C1–C4 each refused by every check it went through, naming the plant', controls=det)


BRIDGE = ['CertMachine.NsBridge.not_clayA_of_breakdownOnSpace', 'CertMachine.NsBridge.not_clayA_of_profile',
          'CertMachine.NsBridge.not_clayA_of_cell_system_condition']


def r_BR(run):
    for s in ('BR-install', 'BR-build', 'BR-ax'):
        st, e = run.state(s)
        if st != 'done':
            return not_yet(run, s, 'BR')
        if e != 0:
            return row('BR', 'REFUSED', '%s exits %d: cert-machine\'s bridge, not the release, failed; a repair enters only by a dated amendment with its diff (PREREG)' % (s, e), state='instrument')
    if re.search(r"declaration uses .sorry.", run.out('BR-build')):
        return row('BR', 'REFUSED', 'the bridge uses sorry', state='instrument')
    o = run.out('BR-ax')
    for t in BRIDGE:
        m = re.search(r"'%s' depends on axioms: \[([^\]]*)\]" % re.escape(t), o)
        if not m:
            raise Unreadable('BR-ax: no axiom line for %s' % t)
        if set(x.strip() for x in m.group(1).split(',')) - {'propext', 'Classical.choice', 'Quot.sound'}:
            return row('BR', 'REFUSED', '%s depends on %s' % (t, m.group(1)), state='extra axiom')
    return row('BR', 'CERTIFIED', 'Lean accepts that BreakdownOnSpace, a profile, or data satisfying CellSystemCondition each give Fefferman\'s not-(A) for every nu > 0, as written by cert-machine from his text (three standard axioms); the premises stay open')


# ------------------------------------------------------------------------------------------- the reading rows
def r_F1():
    a, b = (os.path.exists(os.path.join(LANE, 'F1-reader-%s.md' % x)) for x in 'AB')
    if not (a and b):
        return row('F1', 'PENDING', 'the two readings are not both in (F1-reader-A.md %s, F1-reader-B.md %s)' % (a, b), state='reading')
    return row('F1', None, 'both readings are in: the comparison is made by a person and recorded as an amendment (the finished recorder reads its verdict lines)', state='to compare')


def r_F2X():
    p = os.path.join(LANE, 'F2X.json')
    if not os.path.exists(p):
        return row('F2X', 'PENDING', 'issue #2 (manvirjaswal, 20 Nov 2026): its numbers not yet re-decided on the Mac', state='pending')
    return row('F2X', None, 'F2X.json present: the finished recorder reads its enclosures', state='to read')


def r_APPB():
    return row('APPB', 'NEEDS DATA', 'the certificate (hash 3f7a335b…, algorithm not named in the paper) is not released')


def derive(d):
    run = Run(d)
    rows = []
    for f in (r_I1, r_B1, r_AX, r_BR, r_K2, r_KR, r_CTRL):
        try:
            rows.append(f(run))
        except Unreadable as u:
            rows.append(row(f.__name__[2:], None, 'no verdict: %s' % u, state='unreadable'))
    for step, nanoda in (('K1-main', False), ('K1-cl', False), ('K1N-main', True), ('K1N-cl', True), ('K1C', True), ('K1-cert', False), ('K1N-cert', True)):
        try:
            rows.append(r_judge(run, step, nanoda))
        except Unreadable as u:
            rows.append(row(step, None, 'no verdict: %s' % u, state='unreadable'))
    rows += [r_F1(), row('F2', 'PENDING', 'read against the pinned bytes; recorded in F2.md', state='reading'), r_F2X(), r_APPB()]
    by = {r['id']: r['verdict'] for r in rows}
    need = ['I1', 'B1', 'AX', 'K1-main', 'K1-cl', 'K1N-main', 'K1N-cl', 'K1C', 'K2', 'KR', 'CTRL']
    if all(by.get(k) == 'CERTIFIED' for k in need):
        fc = row('FC', 'CERTIFIED', 'Lean v4.33.1 accepts the six headline implications from the three standard axioms (PREREG verdict rule); nothing about the mathematics beyond the kernels, and nothing about whether their hypotheses can be met')
    elif any(by.get(k) is None for k in need):
        fc = row('FC', None, 'no verdict: %s unreadable' % [k for k in need if by.get(k) is None], state='unreadable')
    elif any(by.get(k) == 'PENDING' for k in need):
        fc = row('FC', 'PENDING', 'waiting for %s' % [k for k in need if by.get(k) == 'PENDING'], state='pending')
    else:
        fc = row('FC', 'REFUSED', 'REFUSED on %s' % [k for k in need if by.get(k) != 'CERTIFIED'], state='refused')
    clay = row('CLAY', 'NEEDS DATA', 'never by a kernel row alone: needs FC, BR, F1 and every APPB field CERTIFIED; the certificate is not released (PREREG)')
    return [fc, clay] + rows


if __name__ == '__main__':
    if len(sys.argv) != 2 or not os.path.isdir(sys.argv[1]):
        print(__doc__); sys.exit(2)
    for r in derive(sys.argv[1]):
        print('%-9s %-10s %s' % (r['id'], r['verdict'], r['why'][:160]))
