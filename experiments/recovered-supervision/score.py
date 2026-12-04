"""Paired, task-clustered scoring. No network, model runtime or model selection."""
from collections import Counter
import json
import numpy as np

from data import HERE, FAMILIES, api, check_pairs, endpoints, exact, hash_bytes, identity, save, verify
from verify_gym import policies
from verify_gym.task import render_prompt

SEEDS=(17,29,43)
DRAWS=10000
BOOTSTRAP_SEED=88179


def summarize(rows):
    n=len(rows)
    return dict(attempts=n,certified=sum(r['status']==exact.CERTIFIED for r in rows),
                useful=sum(r['gain']>0 for r in rows),mean_score=sum(r['gain']/r['cap'] for r in rows)/n,
                statuses=dict(Counter(r['status'] for r in rows)))


def paired_bootstrap(values, families):
    rng=np.random.default_rng(BOOTSTRAP_SEED)
    means=np.zeros((DRAWS,values.shape[1]))
    for f in FAMILIES:
        sample=values[np.array(families)==f]
        assert len(sample)>0
        indices=rng.integers(0,len(sample),size=(DRAWS,len(sample)))
        means+=sample[indices].sum(axis=1)/len(values)
    return np.quantile(means,[.025,.975],axis=0).T.tolist()


def main():
    lock=json.loads((HERE/'lock.json').read_text())
    assert all(hash_bytes((HERE/n).read_bytes())==h for n,h in lock['files'].items())
    tasks=json.loads((HERE/'fresh.json').read_text())
    preds=json.loads((HERE/'predictions.json').read_text())
    fit=json.loads((HERE/'fit.json').read_text())
    assert fit['lock_sha256']==hash_bytes((HERE/'lock.json').read_bytes())
    assert preds['adapters_sha256']==fit['adapters_sha256']==hash_bytes((HERE/'adapters.npz').read_bytes())
    assert preds['fresh_sha256']==lock['files']['fresh.json']
    ids={identity(t) for t in tasks}
    assert len(ids)==len(tasks) and not ids.intersection(map(identity,api.heldout()))
    assert set(preds['answers'])=={t['id'] for t in tasks}
    names=['base']+[f'{a}_{s}' for s in SEEDS for a in ('whole','mixed')]
    rows=[]; pairs={}
    for t in tasks:
        tid=t['id']; answers=preds['answers'][tid]; assert sorted(answers)==sorted(names)
        baseline=json.loads(policies.bisect(render_prompt(t),steps=16))
        proposals={'bisection':(baseline['lo'],baseline['hi'])}
        for name,d in answers.items():
            assert len(d)==8 and d.isascii() and d.isdigit()
            proposals[name]=endpoints(t,d)
        for name,(l,h) in proposals.items():
            key=(tid,l,h)
            pairs[key]=(t,l,h)
            g=verify(t,l,h)
            if name=='bisection': assert g['verdict']==exact.CERTIFIED
            rows.append(dict(task=tid,family=t['family'],name=name,cap=t['cap'],status=g['verdict'],gain=g['progress']))
    n_checked=check_pairs(pairs.values())
    by_name={n:summarize([r for r in rows if r['name']==n]) for n in names+['bisection']}
    by_arm={a:summarize([r for r in rows if r['name'].startswith(a+'_')]) for a in ('whole','mixed')}
    by_family={f:{a:summarize([r for r in rows if r['family']==f and r['name'].startswith(a+'_')])
                  for a in ('whole','mixed')} for f in FAMILIES}
    by_key={(r['task'],r['name']):r for r in rows}
    pairs_by_seed={s:dict(win=0,loss=0,tie=0) for s in SEEDS}
    values=[]
    for t in tasks:
        deltas=[]
        for s in SEEDS:
            a=by_key[t['id'],f'whole_{s}']['gain']; b=by_key[t['id'],f'mixed_{s}']['gain']
            hit=int(b>0)-int(a>0)
            pairs_by_seed[s][{1:'win',-1:'loss',0:'tie'}[hit]]+=1
            deltas.append([hit,(b-a)/t['cap']])
        values.append(np.mean(deltas,axis=0))
    values=np.array(values)
    ci=paired_bootstrap(values,[t['family'] for t in tasks])
    # A manufactured constant difference must survive pairing and resampling.
    control=paired_bootstrap(np.ones((3,1)),list(FAMILIES))
    assert control==[[1.,1.]]
    probe=dict(family='kroot',instance={'k':3,'n':8},lo0='1',hi0='3',cap=20,d0=0,limit_digits=30)
    assert verify(probe,'1.99','2.01')['progress']>0
    assert verify(probe,'2.01','2.02')['progress']==0
    assert verify(probe,'2.01','1.99')['progress']==0
    assert verify(probe,'1','3')['verdict']==exact.CERTIFIED and verify(probe,'1','3')['progress']==0
    record=dict(fit_sha256=hash_bytes((HERE/'fit.json').read_bytes()),
                predictions_sha256=hash_bytes((HERE/'predictions.json').read_bytes()),
                tasks=len(tasks),paired_seeds=list(SEEDS),distinct_grades_checked=n_checked,
                by_name=by_name,by_arm=by_arm,by_family=by_family,pairs_by_seed=pairs_by_seed,
                delta_useful=float(values[:,0].mean()),delta_useful_ci=ci[0],
                delta_score=float(values[:,1].mean()),delta_score_ci=ci[1])
    save(HERE/'results.json',record)
    print(json.dumps({k:record[k] for k in ('by_arm','delta_useful','delta_useful_ci','delta_score','delta_score_ci')},indent=2))


if __name__=='__main__': main()
