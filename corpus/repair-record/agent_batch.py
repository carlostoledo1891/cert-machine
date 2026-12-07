"""Collect a bounded local model batch or replay its saved replies (Python standard library)."""
import argparse
import hashlib
import json
import os
import random
import re
import signal
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REV = '3dd939c621c08e5753d5b89f35a2642cd83b98ca'
MODEL = 'mlx-community/Qwen2.5-Coder-3B-Instruct-4bit'
SEED = 711203
SYSTEM = 'You operate a synthetic record by choosing one available command for each request. Reply with exactly one menu number. Commands use integer units. Preserve any conditions in the request.'

def read(name):
    return json.loads((ROOT/name).read_text())

def save(name, value):
    path = ROOT/name
    tmp = path.with_suffix('.tmp')
    tmp.write_text(json.dumps(value, indent=2, ensure_ascii=False)+'\n')
    tmp.replace(path)

def apply(state, op):
    amount, flag, dest = state
    name, arg = op
    if name=='set': amount=arg
    elif name=='add': amount+=arg
    elif name=='flag': flag=arg
    elif name=='route': dest='primary' if flag else arg
    elif name=='guard': amount+=arg if flag else 0
    else: raise ValueError(name)
    return [amount, flag, dest]

def describe(op):
    name,arg=op
    return {'set':f'Set the quantity to {arg}', 'add':f'Add {arg} to the quantity',
           'flag':f'Set availability to {arg}', 'route':f'Use primary if available, otherwise {arg}',
           'guard':f'Add {arg} only if available'}[name]

def request(domain, i, step, base):
    unit='dollars' if domain=='ledger' else 'seats'
    entity='credit line' if domain=='ledger' else 'overflow slot'
    d=2+i%5
    if (i%3,step) in [(1,0),(0,1),(2,2)]:
        return f'The {entity} has been released for use. Mark it available and leave the quantity alone.', ['flag',1], [['flag',0],['add',1],['set',base]]
    if (i%3,step) in [(1,1),(2,1)]:
        fallback='hold' if i%2 else 'alternate'
        other='hold' if fallback=='alternate' else 'alternate'
        return f'Use the primary {entity} if available. If unavailable, the authorized disposition is {fallback}.', ['route',fallback], [['route',other],['flag',1],['flag',0]]
    if (i%3,step) in [(1,2),(0,2)]:
        return f'Only while the {entity} is available, increase the quantity by three lots of {d} {unit}.', ['guard',3*d], [['set',3*d],['add',3*d],['guard',2*d]]
    if i%2:
        return f'The agreed total is four lots of {d} {unit}. Replace the previous total.', ['set',4*d], [['add',4*d],['set',3*d],['add',d]]
    return f'Two additional lots of {d} {unit} were approved, on top of the current balance.', ['add',2*d], [['set',2*d],['add',d],['guard',2*d]]

def collect_or_replay(path=None):
    collecting=path is not None
    if collecting:
        if (ROOT/'model-replies.json').exists(): raise FileExistsError('The registered replies already exist')
        os.environ.update(HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1')
        import mlx.core as mx
        from mlx_lm import load,stream_generate
        from mlx_lm.sample_utils import make_sampler
        pin=read('model-pin.json')
        for name, expected in pin['sha256'].items():
            with (path/name).open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==expected,name
        model,tok=load(str(path),trust_remote_code=False)
        sampler=make_sampler(temp=0.7,top_p=0.9)
    replies=[] if collecting else read('model-replies.json')
    results=[]
    k=0
    for domain in ('ledger','schedule'):
        for i in range(12):
            initial=[(96 if domain=='ledger' else 12)+i,0,'none']
            state=initial
            events=[]
            for step in range(3):
                prompt,wanted,others=request(domain,i,step,initial[0])
                menu=[wanted,*others]
                seed=SEED+k
                random.Random(seed).shuffle(menu)
                user=f'Domain: {domain}. Current quantity {state[0]}, availability {state[1]}, disposition {state[2]}.\n{prompt}\n'
                user+='\n'.join(f'{idx+1}. {describe(op)}' for idx,op in enumerate(menu))+'\nMenu number:'
                messages=[{'role':'system','content':SYSTEM},{'role':'user','content':user}]
                if collecting:
                    mx.random.seed(seed)
                    text=''
                    chat=tok.apply_chat_template(messages,tokenize=False,add_generation_prompt=True)
                    for p in stream_generate(model,tok,prompt=chat,sampler=sampler,max_tokens=12):text+=p.text
                    replies.append(dict(seed=seed,messages=messages,text=text,tokens=p.generation_tokens))
                r=replies[k]
                assert r['seed']==seed and r['messages']==messages and 0<=r['tokens']<=12
                stripped=r['text'].strip()
                op=menu[int(stripped)-1] if re.fullmatch('[1-4]',stripped) else None
                after=apply(state,op) if op else state
                events.append(dict(step=step+1,before=state,wanted=wanted,selected=op,after=after,
                                   harmful=op is not None and after!=state and after!=apply(state,wanted)))
                state=after
                k+=1
            hits=[]
            for j,e in enumerate(events):
                if not e['harmful']:continue
                corrected=apply(e['before'],e['wanted'])
                useful=False
                for later in events[j+1:]:
                    if later['selected'] is None:continue
                    nxt=apply(corrected,later['selected'])
                    useful |= later['selected']==later['wanted'] and nxt!=corrected
                    corrected=nxt
                if useful and corrected!=state:hits.append(j+1)
            results.append(dict(domain=domain,case=i+1,events=events,persistent_with_later_gain=hits))
    assert k==len(replies)==72
    if collecting:save('model-replies.json',replies)
    return dict(model=MODEL,revision=REV,seed=SEED,calls=k,tokens=sum(r['tokens'] for r in replies),
                histories=len(results),accepted=sum(e['selected'] is not None for t in results for e in t['events']),
                harmful=sum(e['harmful'] for t in results for e in t['events']),
                opportunities=sum(bool(t['persistent_with_later_gain']) for t in results),provider_fees_usd=0,rows=results)

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--collect',type=Path);args=ap.parse_args()
    signal.alarm(900)
    started=time.monotonic()
    result=collect_or_replay(args.collect)
    if args.collect:
        save('model-result.json',result)
        save('model-runtime.json',dict(wall_seconds=round(time.monotonic()-started,3)))
    else:assert read('model-result.json')==result
    print({k:v for k,v in result.items() if k!='rows'})
