"""Post-hoc check of whether writing success required different predictions for the twins."""
import argparse
from collections import Counter
from fractions import Fraction
from pathlib import Path
from benchmark import HERE, WIDTH, digest, dump, exact, read, verify_grades


def accepts(n, m, lo, hi):
    return (100*m+lo)**2 < 10000*n < (100*m+hi)**2


def diagnostic():
    rows = read('tasks.json')
    train = [r for r in rows if r['split']=='train']
    test = [r for r in rows if r['split']=='test']
    # Maximize SINGLE-root training acceptance. Ties choose the smaller lower endpoint.
    rates = [sum(accepts(n,r['m'],lo,lo+WIDTH) for r in train for n in r['ns']) for lo in range(100-WIDTH)]
    low = rates.index(max(rates))
    high = low + WIDTH
    outputs = read('predictions.json')['answers']
    metrics = Counter()
    cases = []
    for r in test:
        model = outputs[r['id']]['trained']
        digits = model['write']
        model_hits, fixed_hits = [], []
        for n,d in zip(r['ns'],digits):
            m = r['m']
            a,b = int(d[:2]),int(d[2:])
            cases.extend([(n,f'{m}.{a:02}',f'{m}.{b:02}'),(n,f'{m}.{low:02}',f'{m}.{high:02}')])
            model_hits.append(0<b-a<=WIDTH and accepts(n,m,a,b))
            fixed_hits.append(accepts(n,m,low,high))
        metrics['identical_writes'] += int(digits[0]==digits[1])
        metrics['pairs_passing_with_identical_writes'] += int(all(model_hits) and digits[0]==digits[1])
        metrics['fixed_pairs'] += int(all(fixed_hits))
        metrics['fixed_roots'] += sum(fixed_hits)
        metrics['model_pairs'] += int(all(model_hits))
        metrics['model_roots'] += sum(model_hits)
        metrics['always_A'] += int(model['choice']=='AAAA')
        metrics['always_B'] += int(model['choice']=='BBBB')
    verdicts=verify_grades(cases)
    for (n,lo,hi),v in verdicts.items():
        lower,upper=Fraction(lo),Fraction(hi)
        assert (v==exact.CERTIFIED)==(lower<upper and lower**2<n<upper**2)
    official=read('results.json')['by_split']['test']['all']['trained']
    assert metrics['model_roots']==official['written_roots'] and metrics['model_pairs']==official['written_pairs']
    return dict(test_pairs=len(test), fixed_fractional_bounds=[low,high],
                training_fixed_roots=max(rates), training_roots=len(train)*2, heldout=dict(metrics),
                grades_checked=len(verdicts), predictions_sha256=digest(HERE/'predictions.json'))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    d=diagnostic()
    if args.out: dump(args.out,d)
    else:
        assert d==read('diagnostic.json')
        print('Matched diagnostic.json')
    print(d)
