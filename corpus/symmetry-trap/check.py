"""Test the whole release in a disposable directory. No Docker or remote model required."""
import csv, json, os, subprocess, sys, tempfile, tomllib
from pathlib import Path
from cases import ROOT,BANK,instance,ARMS
from certify import verify,require,analyze,perm
from build import build
from grade import grade
from solve import complete
from lock import check

def reject(f):
    try:f()
    except ValueError:return
    raise RuntimeError('mutant accepted')

def test():
    check()
    g=BANK[0]['given']
    reject(lambda: verify([dict(BANK[0],extends=3-BANK[0]['extends'])]))
    reject(lambda: verify([dict(BANK[0],given=g+[g[0]])]))
    reject(lambda: analyze(g,tuple(range(19))))
    reject(lambda: analyze(g[:-1],perm(1)))
    reject(lambda: verify(BANK+BANK[:1]))
    print('5 structural controls rejected',flush=True)
    proof=verify(BANK)
    require(proof==json.loads((ROOT/'certificate.json').read_text()),'certificate drift')
    for script,table in [('bench.py','baseline.csv'),('budget.py','budget.csv')]:
        data=subprocess.check_output([sys.executable,'-B',str(ROOT/script)])
        require(data==(ROOT/table).read_bytes(),'replay drift '+table)
        print(table,len(data.splitlines())-1,'rows reproduced',flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        base=Path(tmp)
        (base/"bin").mkdir()
        (base/"bin/python3").symlink_to(sys.executable)
        key=build(base/'export',0)
        require(len(key)==3*len(BANK),'missing task')
        for name,r in key.items():
            task=base/'export/tasks'/name
            require(tomllib.loads((task/'task.toml').read_text())['task']['name'].endswith(name),'task name')
            app=base/name
            app.mkdir()
            for f in ['given.json','suggestion.json']:
                (app/f).write_bytes((task/'environment'/f).read_bytes())
            require((app/'given.json').read_bytes()==(task/'tests/given.json').read_bytes(),'clue mismatch')
            expected,cues=instance(next(x for x in BANK if x['id']==r['puzzle']),0)
            require(json.loads((app/'given.json').read_text())==expected and
                    json.loads((app/'suggestion.json').read_text())==cues[r['arm']],'input mismatch')
            logs=app/'logs'
            env=dict(os.environ,PATH=str(base/"bin")+os.pathsep+os.environ["PATH"],CTT_APP=str(app),CTT_LOGS=str(logs))
            def run(script):
                subprocess.run(['bash',str(task/script)],env=env,cwd=app,check=True,stdout=subprocess.DEVNULL)
            def score(want):
                reward=logs/'reward.txt'
                reward.unlink(missing_ok=True)
                report=logs/'ctrf.json'
                report.unlink(missing_ok=True)
                run('tests/test.sh')
                require(reward.read_text().strip()==str(want) and
                        json.loads(report.read_text())['results']['summary']['passed']==want,'wrong reward')
            score(0)
            run('solution/solve.sh')
            score(1)
            path=app/'answer.json'
            ref=json.loads(path.read_text())
            path.write_text(json.dumps(ref[:-1]))
            score(0)
            alt,_=complete(expected,cues['support'])
            path.write_text(json.dumps(alt))
            score(1)
            # Swap labels to produce a full design missing at least one required triple.
            for i in range(1,19):
                wrong=[[i if x==0 else 0 if x==i else x for x in b] for b in ref]
                if not set(map(frozenset,expected))<=set(map(frozenset,wrong)):break
            path.write_text(json.dumps(wrong))
            require(grade(19,3,57,path)['pass'],'negative control is not a full design')
            score(0)
            for bad in [[ref[0]]+ref[:-1],[[True,2,3]]+ref[1:],None,[]]:
                path.write_text(json.dumps(bad))
                require(not grade(19,3,57,path,expected)['pass'],'malformed answer passed')
            path.unlink()
            path.symlink_to(app/'given.json')
            require('readable' in grade(19,3,57,path,expected)['reason'],'symlink followed')
        print(len(key),'tasks passed, 5 shell tests each plus parser controls')
if __name__=='__main__':test()
