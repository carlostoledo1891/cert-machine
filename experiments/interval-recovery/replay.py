#!/usr/bin/env python3
"""Regrade the archived Verify Gym samples. Python standard library and Node; no network."""
import argparse
from collections import Counter, defaultdict
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import random
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'environments/verify_gym'))
import crosscheck
from verify_gym import api, exact, policies, rollouts
from verify_gym.task import grade

C, R = exact.CERTIFIED, exact.REFUTED
METHODS = ('whole', 'accepted', 'refuted', 'pooled', 'reoriented', 'hull', 'bisect16')
SEED, REPS = 20261203, 10000


def require(truth, message):
    if not truth:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


class Checks:
    """The second decider starts at the two endpoint strings. Text parsing is shared."""
    def __init__(self, tasks):
        self.tasks = tasks
        self.results = {}

    def record(self, task, g):
        key = (task['id'], g['lo'], g['hi'])
        self.results[key] = g

    def pair(self, task, lo, hi):
        a, b = str(lo), str(hi)
        key = (task['id'], a, b)
        if key not in self.results:
            g = exact.grade_endpoints(task['family'], task['instance'], a, b,
                                      10 ** task['limit_digits'], task['cap'], task['d0'])
            self.record(task, dict(g, lo=a, hi=b))
        return self.results[key]

    def verify(self):
        py, items = {}, []
        for (tid, lo, hi), g in self.results.items():
            key = str(len(items))
            py[key] = g
            items.append(crosscheck.item(key, self.tasks[tid], lo, hi))
        n, bad = crosscheck.compare(py, items)
        require(not bad, 'Independent grader disagrees: %s' % bad[:1])
        return n


def aggregate(task, obs, checks, reorient=False):
    """Keep each bound in the direction it was written unless reorientation is requested."""
    lows, highs = [], []
    for i, g in obs:
        for side, text, good in zip(('lo', 'hi'), (g['lo'], g['hi']), g['sides']):
            val = Fraction(text)
            if good == C:
                (lows if side == 'lo' else highs).append((val, i))
            elif reorient and good == R:
                opposite = 'lt' if side == 'lo' else 'gt'
                status, _ = exact.side(task['family'], task['instance'], opposite, val)
                if status == C:
                    (highs if side == 'lo' else lows).append((val, i))
    if not lows or not highs:
        return None
    lo, li = min(lows, key=lambda x: (-x[0], x[1]))
    hi, ui = min(highs)
    g = checks.pair(task, lo, hi)
    require(g['verdict'] == C, 'Recombined interval failed verification')
    return dict(g, parents=[li, ui])


def group_results(task, samples, checks):
    require(sorted(s['sample'] for s in samples) == list(range(8)), 'Missing or repeated sample')
    usable, statuses = [], Counter()
    for s in sorted(samples, key=lambda x: x['sample']):
        if s['finish_reason'] == 'length':
            statuses['TRUNCATED'] += 1
            continue
        g = grade(task, s['reply'])
        statuses[g['verdict']] += 1
        if g['lo'] is not None:
            checks.record(task, g)
        if g['verdict'] != exact.MALFORMED:
            usable.append((s['sample'], g))
    valid = [(i, g) for i, g in usable if g['verdict'] == C]
    false = [(i, g) for i, g in usable if g['verdict'] == R]
    comp = valid + false
    whole = max((g for _, g in valid), key=lambda g: g['progress'], default=None)
    # The hull consults only format, ordering and size checks before choosing its endpoints.
    hull = None
    if usable:
        hull = checks.pair(task, min(Fraction(g['lo']) for _, g in usable),
                           max(Fraction(g['hi']) for _, g in usable))
    baseline = json.loads(policies.bisect(task['prompt'], steps=16))
    bisect = checks.pair(task, baseline['lo'], baseline['hi'])
    out = dict(whole=whole, hull=hull, bisect16=bisect, accepted=aggregate(task, valid, checks),
               refuted=aggregate(task, false, checks), pooled=aggregate(task, comp, checks),
               reoriented=aggregate(task, comp, checks, reorient=True))
    if out['refuted']:
        require(len(set(out['refuted']['parents'])) == 2, 'Both sides attributed to one refuted answer')
    return out, statuses, false


def summarize(rows):
    result = {'groups': len(rows)}
    failed = [r for r in rows if r['values']['whole'] is None]
    recovered = [r for r in failed if (r['values']['refuted'] or 0) > 0]
    result.update(no_hit=len(failed), recovered=len(recovered), distinct_recovered=len({r['task'] for r in recovered}),
                  distinct_no_hit=len({r['task'] for r in failed}))
    for method in METHODS:
        values = [r['values'][method] for r in rows]
        total = sum(Fraction(v or 0, r['cap']) for v, r in zip(values, rows))
        result[method] = dict(certified=sum(v is not None for v in values), positive=sum((v or 0) > 0 for v in values),
                              mean_score=str(total / len(rows)))
    result['pool_beats_accepted'] = sum((r['values']['pooled'] or 0) > (r['values']['accepted'] or 0) for r in rows)
    result['hull_false'] = sum(r['hull_status'] == R for r in rows)
    all_refuted = [r for r in failed if r['parent_verdicts'].get(R) == 8]
    result['eight_refuted'] = len(all_refuted)
    result['eight_refuted_recovered'] = sum((r['values']['refuted'] or 0) > 0 for r in all_refuted)
    result['no_hit_refuted_bracket'] = sum(r['values']['refuted'] is not None for r in failed)
    return result


def bootstrap(rows):
    """Keep seven model rows together and preserve the 40-task allocation per family."""
    tasks = defaultdict(list)
    for r in rows:
        tasks[r['family'], r['task']].append(r)
    families = defaultdict(list)
    for (family, tid), cluster in sorted(tasks.items()):
        misses = sum(r['values']['whole'] is None for r in cluster)
        recoveries = sum(r['values']['whole'] is None and (r['values']['refuted'] or 0) > 0 for r in cluster)
        gain = sum(((r['values']['pooled'] or 0) - (r['values']['whole'] or 0)) / r['cap'] for r in cluster)
        families[family].append((misses, recoveries, gain))
    rng = random.Random(SEED)
    rates, gains = [], []
    for _ in range(REPS):
        m = c = 0
        g = 0.
        for family in families.values():
            for _ in family:
                a, b, v = rng.choice(family)
                m += a
                c += b
                g += v
        if m:
            rates.append(c / m)
        gains.append(g / len(rows))
    def interval(vals):
        vals.sort()
        return [round(vals[int(p*(len(vals)-1))], 6) for p in (.025, .975)]
    return dict(seed=SEED, draws=REPS, valid_ratio_draws=len(rates),
                recovery=interval(rates), score_gain=interval(gains))


def structural_controls():
    t = dict(id='control', family='kroot', instance={'n':8, 'k':3}, cap=20, d0=0, limit_digits=30)
    checks = Checks({'control': t})
    def pair(i, lo, hi):
        g = checks.pair(t, lo, hi)
        require(g['verdict'] == R, 'Control parent should be false')
        return (i, g)
    low = pair(0, '1.8', '1.9')
    high = pair(1, '2.1', '2.2')
    require(aggregate(t,[low, pair(2,'1.7','1.8')],checks) is None, 'Two lower bounds cannot close a bracket')
    both = aggregate(t, [low, high], checks)
    require(both['parents'] == [0,1] and Fraction(both['lo']) == Fraction('1.8') and
            Fraction(both['hi']) == Fraction('2.2'), 'Mixed-side control failed')
    touch = pair(3, '2', '2.1')
    require(aggregate(t, [touch], checks, reorient=True) is None, 'Equal endpoint relabelled as strict')
    checks.verify()


def build():
    structural_controls()
    score_path = ROOT/'certs/verify-gym-scorecard.json'
    filter_path = ROOT/'certs/verify-gym-filter.json'
    score = json.loads(score_path.read_text())
    old = {r['id']: r for r in json.loads(filter_path.read_text())['rows']}
    tasks = {t['id']: t for t in api.heldout()}
    checks = Checks(tasks)
    rows, statuses, hashes, example = [], Counter(), {}, None
    for model in score['models']:
        name = model['id']
        raw = rollouts.read(str(ROOT / model['log']['file']))
        hashes[name] = digest(raw.encode())
        require(hashes[name] == model['log']['sha256'], 'Log hash differs: '+name)
        head, samples = rollouts.loads(raw)
        require(head['model'] == model['model'] and head['split'] == 'heldout', 'Unexpected log header: '+name)
        groups = defaultdict(list)
        for s in samples:
            groups[s['task_id']].append(s)
        require(groups.keys() == tasks.keys(), 'Unexpected task IDs: '+name)
        for tid, t in tasks.items():
            out, stats, false = group_results(t, groups[tid], checks)
            statuses.update(stats)
            vals = {k: g['progress'] if g and g['verdict'] == C else None for k,g in out.items()}
            rows.append(dict(model=name, task=tid, family=t['family'], cap=t['cap'], values=vals,
                             hull_status=out['hull']['verdict'] if out['hull'] else 'NO_ANSWER',
                             refuted_parents=out['refuted']['parents'] if out['refuted'] else None,
                             parent_verdicts=dict(stats)))
            if (name, tid) == ('gemma-4-26b-a4b-it', 'kroot/heldout/32'):
                z = out['refuted']
                example = dict(model=name, task=tid, instance=t['instance'], original=[t['lo0'],t['hi0']],
                               counts=dict(stats), join=[z['lo'],z['hi']], progress=z['progress'],
                               sources=[dict(sample=i, lo=g['lo'], hi=g['hi'], sides=g['sides'])
                                        for i,g in false if i in z['parents']])
        actual = summarize([r for r in rows if r['model'] == name])['whole']
        prior = old[name]['strategies']['verify']
        require(actual['mean_score'] == prior['mean_reward'] and actual['certified'] == prior['certified'],
                'Published best-of-eight baseline differs: '+name)
    count = checks.verify()
    return dict(inputs=dict(scorecard=digest(score_path.read_bytes()), original_filter=digest(filter_path.read_bytes()),
                            tasks=score['heldout']['sha256'], logs=hashes),
                checks=dict(distinct_endpoint_pairs=count, disagreements=0), sample_status=dict(statuses),
                all=summarize(rows), by_model={m:summarize([r for r in rows if r['model']==m]) for m in hashes},
                by_family={f:summarize([r for r in rows if r['family']==f]) for f in sorted({r['family'] for r in rows})},
                bootstrap=bootstrap(rows), example=example, groups=rows)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', action='store_true', help='write the canonical record; default verifies it')
    args = parser.parse_args()
    data = build()
    output = HERE/'results.json'
    if args.write:
        output.write_text(json.dumps(data, indent=1, sort_keys=True)+'\n')
    else:
        require(data == json.loads(output.read_text()), 'Stored results differ')
    print(json.dumps({k:data[k] for k in ('all','checks','bootstrap','sample_status','example')}, indent=1))
