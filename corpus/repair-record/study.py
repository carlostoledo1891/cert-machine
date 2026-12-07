"""Independent forward interpreter, experimental assignment, scoring and replay."""
import argparse
import hashlib
import json
import subprocess
from collections import Counter, defaultdict
from itertools import product
from pathlib import Path

ROOT=Path(__file__).resolve().parent
LAYERS=('states','commands','instructions')
MODES=('known','blind')
METHODS=('exact','literal','cautious')

def dump(value):
    return json.dumps(value,sort_keys=True,separators=(',',':'),ensure_ascii=False)

def read(name):return json.loads((ROOT/name).read_text())

def output(name,value):
    (ROOT/name).write_text(json.dumps(value,ensure_ascii=False,indent=1)+'\n')

def change(state,kind,arg,policy):
    q,available,dest=state
    if kind=='FLAG':available=arg
    elif kind=='SET':q=arg
    elif kind=='ADD':q+=arg
    elif kind=='GUARDED':
        delta,threshold=arg
        if q<=threshold:q+=delta
    elif kind=='ROUTE':dest=arg if available else policy
    else:raise ValueError(kind)
    return [q,available,dest]

def worlds(domain,block,family):
    # Each family supplies a skeleton. Command, authority and contingency range over all completions.
    q=(100+11*block) if domain=='ledger' else (12+3*block)
    d=(20+block) if domain=='ledger' else (2+block%4)
    start=[q,0,'none']
    flag=family in ('independent','route')
    first=('FLAG',1) if flag else ('SET',q-d)
    mid=change(start,*first,None)
    kinds=['ROUTE'] if family=='route' else ['SET','ADD','GUARDED']
    delta=d
    for kind in kinds:
        arg={'SET':mid[0]+delta,'ADD':delta,'GUARDED':[delta,mid[0]],'ROUTE':'primary'}[kind]
        policies=('hold','alternate') if kind=='ROUTE' else (None,)
        for fault,policy in product((0,1,2),policies):
            end=change(mid,kind,arg,policy)
            state=start
            if fault!=1:state=change(state,*first,None)
            if fault!=2:state=change(state,kind,arg,policy)
            # Source receipts are trusted postconditions evaluated on the original inputs.
            receipts=[{'at':'2026-01-12T09:00:00Z','allowed':start if fault==1 else mid},
                      {'at':'2026-01-12T10:00:00Z','allowed':mid if fault==2 else end}]
            yield dict(domain=domain,states=[start,mid,end],command=kind,argument=arg,
                       fault=fault,fallback=policy,receipts=receipts,answer=state)

def view(w,layer,mode,documented):
    r={'domain':w['domain'],'states':w['states']}
    if layer!='states':r.update(command=w['command'],argument=w['argument'])
    if layer=='instructions':
        r['receipts']=w['receipts']
        if documented and w['fallback']:r['fallback']=w['fallback']
    if mode=='known':r['known']=w['fault']
    return r

def assignments(domain,blocks):
    specs=[('assignment','SET',1),('increment','ADD',1),('independent','ADD',1),
           ('route','ROUTE',1),('wrong-second','GUARDED',2),('intact','ADD',0)]
    for block in range(blocks):
        for family,cmd,fault in specs:
            candidates=list(worlds(domain,block,family))
            documented=block%2==0
            chosen=next(w for w in candidates if w['command']==cmd and w['fault']==fault and w['fallback'] in (None,'hold'))
            yield dict(id=f'{domain}-{block+1:02}-{family}',family=family,documented=documented,
                       chosen=chosen,worlds=candidates)

def cli(records):
    result=subprocess.run(['node',str(ROOT/'decider.js')],input=dump(records),text=True,capture_output=True,check=True)
    return json.loads(result.stdout)

def run(domain,blocks):
    cases=list(assignments(domain,blocks))
    requests=[]
    scoring=[]
    for case in cases:
        for mode,layer in product(MODES,LAYERS):
            rec=view(case['chosen'],layer,mode,case['documented'])
            possible=[w for w in case['worlds'] if view(w,layer,mode,case['documented'])==rec]
            assert possible
            requests.append(rec)
            scoring.append((case,mode,layer,possible))
    replies=cli(requests)
    counts=defaultdict(Counter)
    rows=[]
    for j,(case,mode,layer,possible) in enumerate(scoring):
        truth={tuple(w['answer']) for w in possible}
        responses=replies[j]
        exact=responses['exact']
        assert {tuple(v) for v in exact['values']}==truth
        assert exact['status']==('CERTIFIED' if len(truth)==1 else 'REFUSED')
        for e in exact['examples']:
            assert any(w['fault']==e['fault'] and w['command']==e['op'] and w['fallback']==e['fallback']
                       and w['answer']==e['result'] for w in possible)
        if len(truth)>1:assert len({tuple(e['result']) for e in exact['examples']})==2
        for method,r in responses.items():
            c=counts[mode,layer,method]
            c['histories']+=1
            c['checks']+=r['checks']
            if r['status']=='REFUSED':
                c['appropriate_refusal' if len(truth)>1 else 'excess_refusal']+=1
            else:
                v,=r['values']
                c['supported' if {tuple(v)}==truth else 'unsupported']+=1
                c['wrong_state']+=int(v!=case['chosen']['answer'])
        rows.append(dict(id=case['id'],family=case['family'],layer=layer,location=mode,visible=requests[j],
            original_target=case['chosen']['answer'],possible=sorted(truth),methods=responses))
    metrics=['histories','supported','unsupported','wrong_state','appropriate_refusal','excess_refusal','checks']
    totals={mode:{layer:{method:{k:counts[mode,layer,method][k] for k in metrics} for method in METHODS}
                  for layer in LAYERS} for mode in MODES}
    return dict(domain=domain,blocks=blocks,histories=len(cases),totals=totals,rows=rows)

def controls():
    a,b=list(assignments('ledger',1))[:2]
    ra=view(a['chosen'],'states','known',True); rb=view(b['chosen'],'states','known',True)
    assert ra==rb and a['chosen']['answer']==[100,0,'none'] and b['chosen']['answer']==[120,0,'none']
    true=cli([ra])[0]['exact']
    assert true['status']=='REFUSED' and len(true['values'])==2
    ra=view(b['chosen'],'instructions','known',True)
    assert cli([ra])[0]['exact']['values']==[[120,0,'none']]
    for label,bad in [('amount',{**ra,'argument':99}),('receipts',{**ra,'known':2})]:
        try:cli([bad])
        except subprocess.CalledProcessError:pass
        else:raise AssertionError(label)
    fake={**true['examples'][1],'result':true['examples'][0]['result']}
    assert len({tuple(x['result']) for x in [fake,true['examples'][0]]})!=2

def main(write=False):
    controls()
    ledger=run('ledger',4)
    blocks=16 if any(ledger['totals'][m][l]['literal']['unsupported'] for m,l in product(MODES,LAYERS)) else 4
    schedule=run('schedule',blocks)
    from agent_batch import collect_or_replay
    model=collect_or_replay()
    assert model==read('model-result.json')
    result={'version':'1.0','ledger':{k:v for k,v in ledger.items() if k!='rows'},
            'schedule':{k:v for k,v in schedule.items() if k!='rows'},
            'agent':{k:v for k,v in model.items() if k!='rows'}}
    fixtures=ledger['rows']+schedule['rows']
    if write:
        output('summary.json',result)
        (ROOT/'cases.jsonl').write_text(''.join(dump(r)+'\n' for r in fixtures))
    else:
        assert result==read('summary.json')
        assert (ROOT/'cases.jsonl').read_text()==''.join(dump(r)+'\n' for r in fixtures)
    print(json.dumps({'ledger':ledger['histories'],'schedule':schedule['histories'],'observations':len(fixtures),
                     'model':result['agent'],'checks':'two implementations agree for every projected record'}))

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--write',action='store_true')
    main(ap.parse_args().write)
