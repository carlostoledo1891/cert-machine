"""Build matched supervision from pinned Verify Gym replies and freeze fresh tasks."""
import argparse
from collections import defaultdict
from fractions import Fraction
import hashlib
import json
import math
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'environments/verify_gym'))
import crosscheck
from verify_gym import api, exact, rollouts
from verify_gym.families import iroot
from verify_gym.task import grade, make_row

GRID = 9999
FAMILIES = ('xx', 'kroot', 'poly')
SOURCE = ROOT / 'corpus/verify-gym/interval-recovery.json'
SCORE = ROOT / 'certs/verify-gym-scorecard.json'
SPLIT = 'recovery-transfer-v1'
N_TEST = 96


def hash_bytes(b):
    return hashlib.sha256(b).hexdigest()


def save(path, obj):
    path.write_text(json.dumps(obj, sort_keys=True, indent=1, allow_nan=False) + '\n')


def identity(t):
    f, inst = t['family'], t['instance']
    if f == 'poly':
        coefficients = inst['coeffs']
        scale = math.gcd(*coefficients)
        return (f, *(v // scale for v in coefficients))
    if f == 'kroot':
        n, k = inst['n'], inst['k']
        for e in range(k, 1, -1):
            if k % e == 0 and iroot(n, e) ** e == n:
                return f, iroot(n, e), k // e
        return f, n, k
    return f, inst['N']


def endpoints(t, digits):
    a, b = Fraction(t['lo0']), Fraction(t['hi0'])
    return tuple(str(a + (b-a)*int(digits[i:i+4])/GRID) for i in (0,4))


def encode(t, lo, hi):
    a, b = Fraction(t['lo0']), Fraction(t['hi0'])
    lo, hi = Fraction(lo), Fraction(hi)
    if not a <= lo < hi <= b:
        return None
    l = math.floor(GRID*(lo-a)/(b-a))
    h = math.ceil(GRID*(hi-a)/(b-a))
    return f'{l:04d}{h:04d}'


def problem(t):
    f, inst = t['family'], t['instance']
    if f == 'xx':
        equation = f"x^x = {inst['N']}"
    elif f == 'kroot':
        equation = f"x^{inst['k']} = {inst['n']}"
    else:
        equation = 'polynomial coefficients (highest power first): ' + ','.join(map(str,inst['coeffs']))
    return (f'Root of {equation} in ({t["lo0"]}, {t["hi0"]}). '
            'The starting interval has 9999 equal steps. Give a narrower interval containing the root. '
            'Write the lower and upper step indices as four digits each, separated by |.\nAnswer: ')


def verify(t, lo, hi):
    return exact.grade_endpoints(t['family'], t['instance'], str(lo), str(hi),
                                 10**t['limit_digits'], t['cap'], t['d0'])


def check_pairs(pairs):
    """The second grader gets only the task and the endpoint strings."""
    refs, items = {}, []
    for i, (t, lo, hi) in enumerate(pairs):
        k = str(i)
        refs[k] = verify(t,lo,hi)
        items.append(crosscheck.item(k,t,str(lo),str(hi)))
    n, bad = crosscheck.compare(refs,items)
    if bad or n != len(items):
        raise ValueError(f'Grader disagreement: {bad[:1]}')
    return n


def eligible(t, lo, hi):
    digits = encode(t,lo,hi)
    if digits is None:
        return None
    l,h = endpoints(t,digits)
    g = verify(t,l,h)
    return (digits,g['progress']) if g['verdict']==exact.CERTIFIED and g['progress']>0 else None


def training():
    archive = json.loads(SOURCE.read_bytes())
    if hash_bytes(SCORE.read_bytes()) != archive['inputs']['scorecard']:
        raise ValueError('Scorecard hash moved')
    index = {(g['model'],g['task']):g for g in archive['groups']}
    tasks = {t['id']:t for t in api.heldout()}
    whole = defaultdict(dict)
    joined = defaultdict(dict)
    for model in json.loads(SCORE.read_bytes())['models']:
        name = model['id']
        text = rollouts.read(str(ROOT / model['log']['file']))
        if hash_bytes(text.encode()) != archive['inputs']['logs'][name]:
            raise ValueError('Input hash moved: '+name)
        _, samples = rollouts.loads(text)
        decisions = defaultdict(dict)
        for s in samples:
            if s['finish_reason'] == 'length':
                continue
            t = tasks[s['task_id']]
            g = grade(t,s['reply'])
            decisions[t['id']][s['sample']] = g
            if g['verdict'] != exact.CERTIFIED or g['progress'] <= 0:
                continue
            item = eligible(t,g['lo'],g['hi'])
            if item:
                whole[t['id']].setdefault(item, [name,s['sample']])
        for tid, replies in decisions.items():
            g = index[name,tid]
            if (g['values']['refuted'] or 0) <= 0:
                continue
            i,j = g['refuted_parents']
            lower,upper = replies[i],replies[j]
            assert i != j and lower['verdict']==upper['verdict']==exact.REFUTED
            assert lower['sides'][0]==upper['sides'][1]==exact.CERTIFIED
            raw_grade=verify(tasks[tid],lower['lo'],upper['hi'])
            assert raw_grade['verdict']==exact.CERTIFIED and raw_grade['progress']==g['values']['refuted']
            item = eligible(tasks[tid],lower['lo'],upper['hi'])
            if item:
                joined[tid].setdefault(item,[]).append([name,i,j,g['values']['whole'] is None])
    pairs, rows = [], []
    for tid,t in sorted(tasks.items()):
        accepted = whole[tid]
        if not accepted:
            continue
        def order(k):
            return hash_bytes((tid+'|'+k[0]).encode())
        ordered = sorted(accepted,key=order)
        choices = []
        for (d,precision), refs in joined[tid].items():
            if (d,precision) in accepted or len(ordered)<2:
                continue
            parent = min(refs,key=lambda x:(not x[3],x[:3]))
            for alternate in ordered:
                w,p = alternate
                if p != precision: continue
                width_diff = abs((int(d[4:])-int(d[:4]))-(int(w[4:])-int(w[:4])))
                choices.append((not parent[3],width_diff,order(alternate),d,alternate,parent))
        if choices:
            _,_,_,d,alt,parent = min(choices)
            shared = next(v for v in ordered if v!=alt)
            replacement = dict(digits=d,source=parent)
        else:
            shared=ordered[0]
            alt=ordered[-1]
            replacement=None
        def original(key):
            return dict(digits=key[0],source=accepted[key])
        row=dict(task=t['id'],family=t['family'],shared=original(shared),alternate=original(alt),recovered=replacement)
        rows.append(row)
        for d in {row['shared']['digits'],row['alternate']['digits'],(replacement or row['alternate'])['digits']}:
            pairs.append((t,*endpoints(t,d)))
    return dict(source_sha256=hash_bytes(SOURCE.read_bytes()),checked_grid_labels=check_pairs(pairs),rows=rows)


def testset():
    seen = {identity(t) for t in api.heldout()}
    rows = []
    for f in FAMILIES:
        drawn=index=0
        while drawn<N_TEST:
            t=make_row(f,SPLIT,index)
            index+=1
            k=identity(t)
            if k in seen: continue
            seen.add(k)
            rows.append({n:t[n] for n in ('id','family','instance','lo0','hi0','tier','d0','cap','limit_digits','key')})
            drawn+=1
    return rows


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('action',choices=['train','freeze'])
    args=p.parse_args()
    if args.action=='freeze':
        save(HERE/'fresh.json',testset())
    else:
        api.preflight()
        labels=training()
        save(HERE/'labels.json',labels)
        print('training tasks',len(labels['rows']),'matched recovered labels',sum(bool(r['recovered']) for r in labels['rows']))
