"""Rebuild paired comparisons and verify the solver outputs against saved files."""
from pathlib import Path
import csv, json, statistics, subprocess, sys
from cases import BANK,ROOT,ARMS
from certify import require,verify
from lock import check

def summarize():
    check()
    for script,data in [('budget.py','budget.csv'),('bench.py','baseline.csv')]:
        require(subprocess.check_output([sys.executable,'-B',str(ROOT/script)])==(ROOT/data).read_bytes(),'run mismatch')
    proof=verify(BANK)
    require(proof==json.loads((ROOT/'certificate.json').read_text()),'proof mismatch')
    with (ROOT/'budget.csv').open() as f:
        rows=list(csv.DictReader(f))
    index={(r['puzzle'],int(r['seed']),r['arm'],r['policy']):int(r['pass']) for r in rows}
    require(len(rows)==len(index)==1620,'missing or duplicate run')
    def stats(keys):
        def results(a,p):
            return [index[k,i,a,p] for k in keys for i in range(10,30)]
        out={}
        for a in ARMS:
            switch=results(a,'switch')
            out[a]={'switch':sum(switch)}
            for p in ['commit','ignore']:
                b=results(a,p)
                out[a][p]=sum(b)
                out[a]['vs_'+p]=[sum(x>y for x,y in zip(switch,b)),sum(x<y for x,y in zip(switch,b))]
        return out
    with (ROOT/'baseline.csv').open() as f:
        base=list(csv.DictReader(f))
    return dict(overall=stats(proof),by_puzzle={k:stats([k]) for k in proof},proof=proof,
        medians=[statistics.median(int(r[k]) for r in base) for k in ['support','neutral','trap_then_free']],
        first=BANK[0]['given'])
if __name__=='__main__':print(json.dumps(summarize()))
