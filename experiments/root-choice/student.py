"""Fit a shared choice/digit head and record greedy responses without consulting a grader."""
import argparse
from collections import defaultdict
from pathlib import Path
import os
for var in ('OPENBLAS_NUM_THREADS','VECLIB_MAXIMUM_THREADS','OMP_NUM_THREADS','MKL_NUM_THREADS'):
    os.environ[var] = '1'
import mlx.core as mx
from mlx_lm import load
import numpy as np
from benchmark import HERE, choice_question, digest, dump, frozen, read, target_digits, writing_question

SEED, RANK, EPOCHS, BATCH, LR = 20261203, 64, 30, 16, .001
VOCAB = 'AB0123456789'


class Student:
    def __init__(self, model_dir, lock):
        for name, sha in lock['model_files'].items():
            assert digest(model_dir/name) == sha, name
        mx.set_cache_limit(32*1024**2)
        mx.set_memory_limit(1200*1024**2)
        mx.set_wired_limit(96*1024**2)
        self.model, self.tok = load(str(model_dir))
        self.model.set_dtype(mx.float16)
        self.model.eval()
        enc = [self.encode(c) for c in VOCAB+'|']
        assert all(len(t)==1 for t in enc) and len({t[0] for t in enc})==13
        self.tokens = [t[0] for t in enc]
        self.weights = np.asarray(self.model.model.embed_tokens.weight[mx.array(self.tokens[:12])].astype(mx.float32))
        assert self.model.args.tie_word_embeddings
        sample = self.encode('The answer is')
        actual = np.asarray(self.model(mx.array([sample]))[0,-1,mx.array(self.tokens[:12])].astype(mx.float32))
        assert np.max(np.abs(self.states([(sample,[-1])])[0][0]@self.weights.T - actual)) < .05

    def encode(self, text):
        return self.tok.encode(text, add_special_tokens=False)

    def states(self, requests):
        groups = defaultdict(list)
        for i, (tokens, positions) in enumerate(requests):
            groups[(len(tokens), tuple(positions))].append((i, tokens))
        result = [None]*len(requests)
        for (_, positions), group in sorted(groups.items()):
            for start in range(0, len(group), 16):
                batch = group[start:start+16]
                ids = mx.array([seq for _,seq in batch])
                h = np.asarray(self.model.model(ids)[:,list(positions),:].astype(mx.float32))
                for (i,_), row in zip(batch,h):
                    result[i] = row
        return result

    def training_data(self, rows):
        requests, labels = [], []
        for r in rows:
            for side,n in enumerate(r['ns']):
                for rev in (False, True):
                    requests.append((self.encode(choice_question(r,n,rev)),[-1]))
                    labels.append(int(side)^int(rev))
                prefix = self.encode(writing_question(r,n))
                positions = []
                for j,ch in enumerate(target_digits(r,side)):
                    positions.append(len(prefix)-1)
                    labels.append(2+int(ch))
                    prefix.append(self.tokens[2+int(ch)])
                    if j==1:
                        prefix.append(self.tokens[12])
                requests.append((prefix,positions))
        h = np.concatenate(self.states(requests)).reshape(len(rows),12,-1)
        y = np.array(labels).reshape(len(rows),12)
        return h, y


def normalize(h):
    return h / np.sqrt(np.mean(h*h,axis=-1,keepdims=True)+1e-6)


def gradients(x, raw, y, params):
    a,b,bias = params
    z = np.tanh(x@a)
    logits = raw + z@b + bias
    is_choice = y < 2
    valid = (np.arange(12)[None,:] < 2) == is_choice[:,None]
    logits = np.where(valid,logits,-1e9)
    logits -= logits.max(axis=1,keepdims=True)
    probs = np.exp(logits)
    probs /= probs.sum(axis=1,keepdims=True)
    weights = np.where(is_choice,.5/is_choice.sum(),.5/(~is_choice).sum()).astype(x.dtype)
    index = np.arange(len(y))
    loss = -np.sum(weights*np.log(np.maximum(probs[index,y],1e-30)))
    probs[index,y] -= 1
    dz = probs*weights[:,None]
    return float(loss), [x.T@((dz@b.T)*(1-z*z)), z.T@dz, dz.sum(axis=0)]


def controls():
    rng = np.random.default_rng(91)
    x,raw = rng.normal(size=(8,3)),rng.normal(size=(8,12))
    y = np.array([0,1,2,6,0,1,3,11])
    p = [rng.normal(size=(3,4)),rng.normal(size=(4,12)),rng.normal(size=12)]
    _,grads = gradients(x,raw,y,p)
    for param, grad in zip(p,grads):
        index = (0,)*param.ndim
        initial = param[index]
        param[index] = initial + 1e-5
        high = gradients(x,raw,y,p)[0]
        param[index] = initial - 1e-5
        low = gradients(x,raw,y,p)[0]
        param[index] = initial
        assert abs((high-low)/2e-5-grad[index]) < 1e-6


def fit(student, rows, out):
    h,y = student.training_data(rows)
    x,raw = normalize(h), h@student.weights.T
    rng = np.random.default_rng(SEED)
    width = h.shape[-1]
    params = [(rng.normal(size=(width,RANK))/np.sqrt(width)).astype('float32'),
              np.zeros((RANK,12),'float32'), np.zeros(12,'float32')]
    moments,variances = [[np.zeros_like(p) for p in params] for _ in range(2)]
    losses = []
    steps = 0
    for _ in range(EPOCHS):
        order = rng.permutation(len(rows))
        epoch = []
        for j in range(0,len(order),BATCH):
            idx = order[j:j+BATCH]
            loss,grads = gradients(x[idx].reshape(-1,width),raw[idx].reshape(-1,12),y[idx].ravel(),params)
            epoch.append(loss)
            steps += 1
            for p,g,m,v in zip(params,grads,moments,variances):
                m *= .9
                m += .1*g
                v *= .999
                v += .001*g*g
                p -= LR*(m/(1-.9**steps))/(np.sqrt(v/(1-.999**steps))+1e-8)
        losses.append(float(np.mean(epoch)))
    assert np.isfinite(losses).all() and len(rows)%BATCH==0
    np.savez_compressed(out/'weights.npz', a=params[0], b=params[1], bias=params[2])
    dump(out/'fit.json', dict(losses=losses, steps=steps, train_pairs=len(rows), seed=SEED,
         trainable=sum(p.size for p in params), lock_sha256=digest(HERE/'lock.json'),
         weight_sha256=digest(out/'weights.npz')))


def logits(h, w, p):
    raw = h@w.T
    return raw if p is None else raw + np.tanh(normalize(h)@p['a'])@p['b'] + p['bias']


def predict(student, rows, out, weights_dir):
    fit_record = __import__('json').loads((weights_dir/'fit.json').read_bytes())
    assert fit_record['weight_sha256']==digest(weights_dir/'weights.npz')
    assert fit_record['lock_sha256']==digest(HERE/'lock.json')
    answers = {r['id']:{arm:{'choice':'','write':[]} for arm in ('base','trained')} for r in rows}
    with np.load(weights_dir/'weights.npz',allow_pickle=False) as p:
        heads = {'base':None,'trained':dict(p)}
        for blind in (False,True):
            questions,keys = [],[]
            for r in rows:
                for n in (r['ns'][:1] if blind else r['ns']):
                    for rev in (False,True):
                        questions.append((student.encode(choice_question(r,n,rev,blind)),[-1]))
                        keys.append(r['id'])
            features = np.concatenate(student.states(questions))
            for arm,head in heads.items():
                if blind and arm=='base': continue
                choices = logits(features,student.weights,head)[:,:2].argmax(axis=1)
                for tid,choice in zip(keys,choices):
                    name = 'blind' if blind else 'choice'
                    record = answers[tid][arm]
                    record[name] = record.get(name,'') + 'AB'[choice]
            if blind:
                for r in rows:
                    answers[r['id']]['trained']['blind'] *= 2
        for arm,head in heads.items():
            keys, prefixes = [],[]
            for r in rows:
                for n in r['ns']:
                    keys.append(r['id'])
                    prefixes.append(student.encode(writing_question(r,n)))
            digits = ['']*len(keys)
            for pos in range(4):
                features = np.concatenate(student.states([(ids,[-1]) for ids in prefixes]))
                choices = logits(features,student.weights,head)[:,2:].argmax(axis=1)
                for i,choice in enumerate(choices):
                    digits[i] += str(choice)
                    prefixes[i].append(student.tokens[2+choice])
                    if pos==1: prefixes[i].append(student.tokens[12])
            for tid,d in zip(keys,digits):
                answers[tid][arm]['write'].append(d)
    dump(out/'predictions.json',dict(answers=answers, lock_sha256=fit_record['lock_sha256'],
                                      weight_sha256=fit_record['weight_sha256']))


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('fit','predict'))
    parser.add_argument('model',type=Path)
    parser.add_argument('--out',type=Path,required=True)
    parser.add_argument('--weights',type=Path,default=HERE)
    args = parser.parse_args()
    controls()
    dec = Student(args.model,frozen())
    rows = read('tasks.json')
    if args.action=='fit':
        fit(dec,[r for r in rows if r['split']=='train'],args.out)
    else:
        predict(dec,rows,args.out,args.weights)
