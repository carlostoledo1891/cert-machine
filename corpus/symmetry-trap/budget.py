"""Shared-budget searches. No access to cue labels or hidden answers inside a policy."""
import csv, json, sys, tempfile
from pathlib import Path
from cases import BANK,instance
from solve import complete
from grade import grade
from certify import require
from lock import check

def policy(g,p,kind,limit=128):
    left=limit
    trace=[]
    stages=[]
    if p and kind!='ignore':stages.append((p,32 if kind=='switch' else limit))
    stages.append((None,limit))
    for action,allowance in stages:
        if left<=0:break
        cap=min(left,allowance)
        try:
            answer,used=complete(g,action,cap)
            status='solved' if answer else 'exhausted'
        except TimeoutError:
            answer,used,status=None,cap,'limit'
        left-=used
        trace.append(('restricted' if action else 'free',used,status))
        if answer:return answer,trace
    return None,trace

def run():
    check()
    out=csv.writer(sys.stdout,lineterminator='\n')
    out.writerow(['puzzle','seed','arm','policy','pass','visits','trace'])
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/'answer.json'
        for item in BANK:
            for seed in range(10,30):
                g,cues=instance(item,seed)
                for arm,p in cues.items():
                    for name in ['ignore','commit','switch']:
                        answer,trace=policy(g,p,name)
                        n=sum(t[1] for t in trace)
                        require(0<n<=128,'budget drift')
                        path.write_text(json.dumps(answer))
                        ok=grade(19,3,57,str(path),g)['pass']
                        require(ok==(answer is not None),'grade disagreement')
                        out.writerow([item['id'],seed,arm,name,int(ok),n,json.dumps(trace)])
if __name__=='__main__':run()
