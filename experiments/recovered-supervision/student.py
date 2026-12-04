"""Fit paired digit-output adapters and make one grammar-constrained prediction per task."""
import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path

import mlx.core as mx
from mlx_lm import load
from mlx_lm.models.cache import make_prompt_cache
import numpy as np

from data import HERE, api, hash_bytes, problem, save

MODEL = 'HuggingFaceTB/SmolLM2-135M-Instruct'
REV = '12fd25f77366fa6b3b4b768ec3050bf629380bac'
SEEDS = (17,29,43)
ARMS = ('whole','mixed')
RANK, EPOCHS, BATCH = 4,4,16
LR, DECAY = 0.003,0.01


def digest_file(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda:f.read(1024*1024),b''):
            h.update(block)
    return h.hexdigest()


def verify_lock():
    lock=json.loads((HERE/'lock.json').read_text())
    for name,sha in lock['files'].items():
        if name=='fresh.json':
            continue
        assert digest_file(HERE/name)==sha, f'Changed frozen input: {name}'
    return lock


class Decoder:
    def __init__(self, directory, lock):
        for name,sha in lock['model_files'].items():
            assert digest_file(directory/name)==sha, f'Model file mismatch: {name}'
        self.model,self.tokenizer=load(str(directory))
        self.model.set_dtype(mx.float16)
        self.model.eval()
        special=[self.tokenizer.encode(c,add_special_tokens=False) for c in '0123456789|']
        assert all(len(s)==1 for s in special) and len({s[0] for s in special})==11
        self.digits=[s[0] for s in special[:10]]
        self.sep=special[-1][0]
        self.weight=self.model.model.embed_tokens.weight[mx.array(self.digits)].astype(mx.float32)
        assert self.model.args.tie_word_embeddings
        # Check the digit readout against the shipped full-vocabulary model on a fixed calibration string.
        x=mx.array([self.tokenizer.encode('Two plus two is')])
        ref=self.model(x)[0,-1,mx.array(self.digits)].astype(mx.float32)
        restricted=self.model.model(x)[0,-1,:].astype(mx.float32)@self.weight.T
        assert float(mx.max(mx.abs(ref-restricted)))<0.05
        self.w=np.array(self.weight)

    def prompt(self,t):
        return self.tokenizer.encode(problem(t),add_special_tokens=False)

    def features(self, tasks, rows):
        features={}
        by_length=defaultdict(list)
        for r in rows:
            tid=r['task']
            prompt=self.prompt(tasks[tid])
            for answer in {r[k]['digits'] for k in ('shared','alternate','recovered') if r[k]}:
                token_ids=prompt.copy()
                positions=[]
                for i,c in enumerate(answer):
                    positions.append(len(token_ids)-1)
                    token_ids.append(self.digits[int(c)])
                    if i==3: token_ids.append(self.sep)
                by_length[len(token_ids)].append(((tid,answer),token_ids,positions))
        for L,group in sorted(by_length.items()):
            for j in range(0,len(group),8):
                chunk=group[j:j+8]
                tokens=mx.array([r[1] for r in chunk])
                positions=chunk[0][2]
                assert all(r[2]==positions for r in chunk)
                hs=np.array(self.model.model(tokens)[:,positions,:].astype(mx.float32))
                for (key,_,_),h in zip(chunk,hs):
                    features[key]=h
        return features

    def generate(self,tasks,heads):
        """Cache only past input tokens. Branches sharing a prompt separate before they generate."""
        grouped=defaultdict(list)
        for t in tasks:
            p=self.prompt(t)
            grouped[len(p)].append((t['id'],p))
        answers={}
        count=len(heads)
        for group in grouped.values():
            for start in range(0,len(group),4):
                batch=group[start:start+4]
                ids=mx.array([p for _,p in batch])
                cache=make_prompt_cache(self.model)
                for layer in cache: layer.step=16
                state=self.model.model(ids,cache=cache)[:,-1,:]
                for layer in cache:
                    keys,vals=layer.state
                    layer.state=(mx.repeat(keys,count,axis=0),mx.repeat(vals,count,axis=0))
                state=mx.repeat(state,count,axis=0)
                history=[]
                for pos in range(8):
                    h=state.reshape(len(batch),count,-1).astype(mx.float32)
                    logits=h@self.weight.T
                    changed=[logits[:,i,:]+(h[:,i,:]@a)@b for i,(_,a,b) in enumerate(heads)]
                    choice=mx.argmax(mx.stack(changed,axis=1),axis=-1)
                    history.append(np.array(choice))
                    if pos<7:
                        next_ids=mx.array(self.digits)[choice.reshape(-1)][:,None]
                        if pos==3:
                            next_ids=mx.concatenate([next_ids,mx.full(next_ids.shape,self.sep,dtype=next_ids.dtype)],axis=1)
                        state=self.model.model(next_ids,cache=cache)[:,-1,:]
                strings=np.stack(history,axis=-1)
                for i,(tid,_) in enumerate(batch):
                    answers[tid]={name:''.join(str(v) for v in strings[i,k]) for k,(name,_,_) in enumerate(heads)}
        return answers


def loss_grad(h,y,w,a,b):
    z=h@a
    logits=h@w.T+z@b
    logits-=logits.max(axis=1,keepdims=True)
    exp=np.exp(logits)
    prob=exp/exp.sum(axis=1,keepdims=True)
    idx=np.arange(len(y))
    loss=-np.log(prob[idx,y]).mean()
    prob[idx,y]-=1
    delta=prob/len(y)
    return float(loss),[h.T@(delta@b.T),z.T@delta]


def controls():
    rng=np.random.default_rng(110)
    h,w,a,b=[rng.normal(size=shape) for shape in [(8,5),(10,5),(5,2),(2,10)]]
    y=np.arange(8)
    _,grads=loss_grad(h,y,w,a,b)
    for param,grad in zip((a,b),grads):
        expected=grad[0,1]; orig=param[0,1]
        param[0,1]=orig+1e-6
        hi=loss_grad(h,y,w,a,b)[0]
        param[0,1]=orig-1e-6
        lo=loss_grad(h,y,w,a,b)[0]
        param[0,1]=orig
        assert abs((hi-lo)/2e-6-expected)<1e-6
    assert np.array_equal(h@w.T+(h@a)@np.zeros_like(b),h@w.T)


def fit(dec, features, tasks, rows, arm, seed):
    rng=np.random.default_rng(seed)
    a=(rng.standard_normal((dec.w.shape[1],RANK))/np.sqrt(dec.w.shape[1])).astype('float32')
    b=np.zeros((RANK,10),dtype='float32')
    params=[a,b]
    m=[np.zeros_like(p) for p in params]
    v=[np.zeros_like(p) for p in params]
    slots=[]
    for row in rows:
        alt=(row['recovered'] if arm=='mixed' and row['recovered'] else row['alternate'])
        for target in [row['shared'],alt]:
            slots.append((row['task'],target['digits']))
    hs=np.stack([features[k] for k in slots])
    ys=np.array([[int(c) for c in d] for _,d in slots])
    initial=loss_grad(hs.reshape(-1,hs.shape[-1]),ys.ravel(),dec.w,a,b)[0]
    shuffler=np.random.default_rng(seed+1000)
    digest=hashlib.sha256()
    steps=0
    for _ in range(EPOCHS):
        order=shuffler.permutation(len(slots))
        digest.update(order.astype('<i4').tobytes())
        for j in range(0,len(order),BATCH):
            sel=order[j:j+BATCH]
            x=hs[sel].reshape(-1,hs.shape[-1]); y=ys[sel].ravel()
            _,grads=loss_grad(x,y,dec.w,a,b)
            norm=np.sqrt(sum(float(np.sum(g*g)) for g in grads))
            steps+=1
            for p,g,mom,var in zip(params,grads,m,v):
                g=g/max(norm,1.)
                mom*=0.9;mom+=0.1*g
                var*=0.999;var+=0.001*g*g
                p*=1-LR*DECAY
                p-=LR*(mom/(1-0.9**steps))/(np.sqrt(var/(1-0.999**steps))+1e-8)
    final=loss_grad(hs.reshape(-1,hs.shape[-1]),ys.ravel(),dec.w,a,b)[0]
    return a,b,dict(seed=seed,arm=arm,steps=steps,examples=len(slots)*EPOCHS,
                    target_tokens=len(slots)*EPOCHS*8,
                    nonpadding_tokens=EPOCHS*sum(len(dec.prompt(tasks[t]))+9 for t,_ in slots),
                    order_sha256=digest.hexdigest(),initial_nll=initial,final_nll=final)


def train(dec):
    rows=json.loads((HERE/'labels.json').read_text())['rows']
    tasks={t['id']:t for t in api.heldout()}
    features=dec.features(tasks,rows)
    weights={}; records=[]
    for seed in SEEDS:
        pair=[]
        for arm in ARMS:
            a,b,rec=fit(dec,features,tasks,rows,arm,seed)
            weights[f'{arm}_{seed}_a']=a; weights[f'{arm}_{seed}_b']=b
            print(arm,seed,rec['steps'],rec['final_nll'],flush=True)
            records.append(rec);pair.append(rec)
        assert all(pair[0][k]==pair[1][k] for k in ['steps','nonpadding_tokens','target_tokens','order_sha256','examples'])
    np.savez_compressed(HERE/'adapters.npz',**weights)
    save(HERE/'fit.json',dict(model=MODEL,revision=REV,rank=RANK,trainable_parameters=(dec.w.shape[1]+10)*RANK,
                              lock_sha256=digest_file(HERE/'lock.json'),records=records,
                              adapters_sha256=digest_file(HERE/'adapters.npz')))


def predict(dec,lock):
    fitrecord=json.loads((HERE/'fit.json').read_text())
    assert fitrecord['adapters_sha256']==digest_file(HERE/'adapters.npz')
    assert fitrecord['lock_sha256']==digest_file(HERE/'lock.json')
    assert lock['files']['fresh.json']==digest_file(HERE/'fresh.json')
    tasks=json.loads((HERE/'fresh.json').read_text())
    dw=dec.w.shape[1]
    heads=[('base',mx.zeros((dw,RANK)),mx.zeros((RANK,10)))]
    with np.load(HERE/'adapters.npz',allow_pickle=False) as w:
        for s in SEEDS:
            for arm in ARMS:
                name=f'{arm}_{s}'
                heads.append((name,mx.array(w[name+'_a']),mx.array(w[name+'_b'])))
    # Compare shared KV-cache inference to teacher forcing on a calibration prompt only.
    calibration=dict(id='calibration',family='kroot',instance={'n':8,'k':3},lo0='1',hi0='3')
    cal=dec.generate([calibration],heads)
    for name,a,b in heads:
        p=dec.prompt(calibration)
        for j,c in enumerate(cal['calibration'][name]):
            h=dec.model.model(mx.array([p]))[0,-1,:].astype(mx.float32)
            assert int(mx.argmax(h@dec.weight.T+(h@a)@b))==int(c)
            p.append(dec.digits[int(c)])
            if j==3:p.append(dec.sep)
    answers=dec.generate(tasks,heads)
    save(HERE/'predictions.json',dict(adapters_sha256=fitrecord['adapters_sha256'],fresh_sha256=lock['files']['fresh.json'],answers=answers))


if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('action',choices=['train','predict'])
    parser.add_argument('model_directory',type=Path); args=parser.parse_args()
    controls(); frozen=verify_lock()
    decoder=Decoder(args.model_directory,frozen)
    if args.action=='train': train(decoder)
    else: predict(decoder,frozen)
