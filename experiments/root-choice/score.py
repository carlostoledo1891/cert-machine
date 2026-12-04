"""Replay the frozen study with two exact graders and no model or network."""
import argparse
from collections import Counter, defaultdict
from fractions import Fraction
import json
from math import floor
from pathlib import Path
from random import Random
from benchmark import BANDS, HERE, WIDTH, cells, check_grid, digest, dump, exact, frozen, read, tasks, verify_grades


def choice_record(answers, gold):
    assert len(answers)==len(gold)==4 and set(answers)<=set('AB')
    return dict(choice_pairs=int(answers==gold), presentations=sum(a==b for a,b in zip(answers,gold)),
                order_consistent=sum(answers[j]!=answers[j+1] for j in (0,2)),
                switched_both_orders=int(answers[0]!=answers[2] and answers[1]!=answers[3]))


def numerical_choices(row, rounded):
    v = row['m']*100+row['c']
    if rounded: v = ((v+5)//10)*10
    return ''.join('BA' if n*10000>=v*v else 'AB' for n in row['ns'])


def percentile(values, p):
    ordered=sorted(values)
    pos=(len(ordered)-1)*p
    i=floor(pos)
    return ordered[i]+(pos-i)*(ordered[min(i+1,len(ordered)-1)]-ordered[i])


def main():
    frozen()
    rows = read('tasks.json')
    assert rows==tasks()
    count = check_grid(rows)
    fit,preds = read('fit.json'),read('predictions.json')
    assert preds['lock_sha256']==fit['lock_sha256']==digest(HERE/'lock.json')
    assert preds['weight_sha256']==fit['weight_sha256']==digest(HERE/'weights.npz')
    assert set(preds['answers'])=={r['id'] for r in rows}
    cases={}
    for r in rows:
        for arm in ('base','trained'):
            ans=preds['answers'][r['id']][arm]
            assert len(ans['write'])==2
            for n,d in zip(r['ns'],ans['write']):
                assert len(d)==4 and d.isascii() and d.isdigit()
                cases[r['id'],arm,n]=(n,f"{r['m']}.{d[:2]}",f"{r['m']}.{d[2:]}")
    grades=verify_grades(cases.values())
    by=defaultdict(lambda:defaultdict(Counter))
    clusters=defaultdict(list)
    transitions=Counter()
    for r in rows:
        ans=preds['answers'][r['id']]
        exact_answers=numerical_choices(r,False)
        assert exact_answers=='ABBA'  # check_grid has independently checked every interval and root
        methods=dict(base=ans['base']['choice'],trained=ans['trained']['choice'],hidden=ans['trained']['blind'],
                     rounded=numerical_choices(r,True),oracle=exact_answers)
        assert methods['hidden'][:2]==methods['hidden'][2:]
        decisions={}
        for arm,letters in methods.items():
            score=choice_record(letters,exact_answers)
            if arm in ('base','trained'):
                successes=[]
                for n in r['ns']:
                    case=cases[r['id'],arm,n]
                    width=Fraction(case[2])-Fraction(case[1])
                    successes.append(grades[case]==exact.CERTIFIED and 0<width<=Fraction(WIDTH,100))
                score.update(written_roots=sum(successes),written_pairs=int(all(successes)))
            decisions[arm]=score
            score['pairs']=1
            for category in ('all',r['band']):
                by[r['split']][category,arm].update(score)
        assert decisions['hidden']['choice_pairs']==0 and decisions['hidden']['presentations']==2
        if r['split']=='test':
            clusters[r['m']].append(decisions['trained']['choice_pairs']-decisions['base']['choice_pairs'])
            transitions[decisions['base']['choice_pairs'],decisions['trained']['choice_pairs']]+=1
    differences=[sum(ds)/len(ds) for _,ds in sorted(clusters.items())]
    assert len(differences)==16 and {len(ds) for ds in clusters.values()}=={12}
    rng=Random(462211)
    boot=[sum(rng.choices(differences,k=len(differences)))/len(differences) for _ in range(10000)]
    summaries={s:{b:{a:table[b,a] for a in methods} for b in ('all',*BANDS)} for s,table in by.items()}
    assert choice_record('AAAA','ABBA')['presentations']==2
    assert choice_record('ABAB','ABBA')['choice_pairs']==0
    assert choice_record('ABBA','ABBA')['choice_pairs']==1
    forged=verify_grades([(200,'14.10','14.15'),(200,'14.15','14.20'),(200,'14.15','14.10')])
    assert list(forged.values())==[exact.CERTIFIED,exact.REFUTED,exact.MALFORMED]
    return dict(fit_sha256=digest(HERE/'fit.json'),predictions_sha256=digest(HERE/'predictions.json'),
                candidate_grades=count,distinct_written_grades=len(grades),by_split=summaries,
                strict_delta=sum(differences)/len(differences),
                strict_ci=[percentile(boot,.025),percentile(boot,.975)],
                paired={name:transitions[key] for key,name in [((0,0),'neither'),((1,0),'base_only'),
                         ((0,1),'trained_only'),((1,1),'both')]},cluster_count=len(clusters))


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    record=main()
    if args.out:
        dump(args.out,record)
    else:
        assert record==read('results.json'), 'Score replay differs from the archived results'
        print('Matched results.json')
    for arm,score in record['by_split']['test']['all'].items():
        print(arm,dict(score))
    print('paired difference',record['strict_delta'],record['strict_ci'])
