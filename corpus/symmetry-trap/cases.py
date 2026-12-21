import json, random, hashlib
from pathlib import Path
from certify import perm, mapped

ROOT=Path(__file__).resolve().parent
BANK=json.loads((ROOT/'bank.json').read_text())
ARMS=('support','neutral','trap')

def instance(item,seed):
    label=list(range(19))
    random.Random(str(seed)+'/'+item['id']).shuffle(label)
    g=sorted([list(mapped(t,label)) for t in item['given']])
    def conjugate(k):
        p=perm(k)
        out=[None]*19
        for i in range(19):out[label[i]]=label[p[i]]
        return out
    k=item['extends']
    return g,dict(support=conjugate(k),neutral=None,trap=conjugate(3-k))
