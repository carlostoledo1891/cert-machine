#!/usr/bin/env python3
"""read_lean.py: method "lean" of the nielsen-semita-pnp lane (tools/record-lane-v3.js, plan
corpus/nielsen-semita-pnp/lane.plan.json). It decides nothing itself: the decision is the kernels', run by Comparator
on the pod (tools/runpod-nielsen-pnp.sh). It reports, from the facts imported from the pod, what Lean's own kernel
said, with lane B, the attempts, the axiom census, the two red controls and lane F's table. Its sibling
read_nanoda.mjs reports the nanoda kernel's line from the same facts, through separately written code.
K.negationProved is always false: nothing in this lane can prove the negation of lane K's statement, so the
registered failure of items K1 and A1 cannot be met, and an item that does not hold is REFUSED, never REFUTED.

usage: python3 -I instruments/nielsen-pnp/read_lean.py <run folder> <reading.md>                                 MIT"""
import json, os, re, sys

RUN, READING = sys.argv[1], sys.argv[2]
KERNEL = 'Lean default kernel accepts the solution'


def text(rel):
    with open(os.path.join(RUN, rel), encoding='utf-8') as f:
        return f.read()


def number(rel):
    return int(text(rel).strip())


def result(ch):
    return json.loads(text(ch + '/result.json'))


def shas(attempt):
    out = {}
    for line in text('_audit-files-attempt%d.sha256' % attempt).splitlines():
        h, name = line.split(None, 1)
        out[name.strip()] = h
    return out


attempts = 0
while os.path.exists(os.path.join(RUN, '_audit-sha-attempt%d.txt' % (attempts + 1))):
    attempts += 1
built = [a for a in range(1, attempts + 1) if os.path.exists(os.path.join(RUN, '_solution-attempt%d.exit' % a)) and number('_solution-attempt%d.exit' % a) == 0]
first = {k: v for k, v in shas(1).items() if k != 'AuditHypothesesIff.lean'}
same = all({k: v for k, v in shas(a).items() if k != 'AuditHypothesesIff.lean'} == first for a in range(2, attempts + 1))

K = result('HypothesesIff')
cfg = next(json.loads(l[len('config: '):]) for l in K['env'] if l.startswith('config: '))
last = built[-1] if built else attempts

census = {}
for name, body in re.findall(r"'([^']+)' depends on axioms: \[([^\]]*)\]", text('_axioms/axioms.log')):
    census[name] = sorted(a.strip() for a in body.split(',') if a.strip())
for name in re.findall(r"'([^']+)' does not depend on any axioms", text('_axioms/axioms.log')):
    census[name] = []
theorem = cfg['theorem_names'][0]

R1, R2 = result('PlantedNP'), result('NoAxioms')
r1exit, r2exit = number('PlantedNP/exit.txt'), number('NoAxioms/exit.txt')
mismatch = any('Challenge and solution theorem statement do not match' in l for l in R1['errTail'])
illegal = any('Illegal axiom detected' in l for l in R2['errTail'])
lists = len(census.get(theorem, [])) > 0
predicted = (r2exit != 0 and illegal) if lists else (r2exit == 0)

rows = []
section = open(READING, encoding='utf-8').read().split('## The theorems that conclude PEqNP', 1)[1].split('\n## ', 1)[0]
for line in section.splitlines():
    if line.startswith('| `'):
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        rows.append({'theorem': cells[0].strip('`'), 'noHypothesis': cells[-1] == 'yes'})

out = {
    'method': 'lean',
    'laneB': {'claimSha256': text('_claim.sha256').strip(), 'buildExit': number('_claim-build.exit')},
    'solution': {'attempts': attempts, 'built': built, 'otherFilesAsAttempt1': same},
    'statement': {'theorem': theorem, 'challengeSha256': shas(last).get('ComparatorChallenges/HypothesesIff.lean'),
                  'permittedAxioms': sorted(cfg['permitted_axioms']), 'enableNanoda': cfg['enable_nanoda']},
    'K': {'exit': number('HypothesesIff/exit.txt'), 'okay': 'Your solution is okay!' in K['logTail'], 'negationProved': False},
    'kernel': {'name': "Lean's default kernel", 'accepts': KERNEL in K['logTail'], 'line': KERNEL if KERNEL in K['logTail'] else None},
    'census': census,
    'controls': {'R1': {'exit': r1exit, 'statementMismatch': mismatch, 'fired': r1exit != 0 and mismatch},
                 'R2': {'exit': r2exit, 'illegalAxiom': illegal, 'censusListsAxioms': lists, 'asCensusPredicts': predicted}},
    'reading': {'concludePEqNP': len(rows), 'withNoHypothesis': sum(r['noHypothesis'] for r in rows),
                'hasUnconditional': any(r['noHypothesis'] for r in rows), 'decidedByKernel': False,
                'theorems': [r['theorem'] for r in rows]},
}
print(json.dumps(out, indent=1, ensure_ascii=False, sort_keys=True))
