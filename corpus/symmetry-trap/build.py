"""Export matched task folders. Keep the key, verifier and solution outside agent inputs."""
import json,shutil,sys,random
from pathlib import Path
from cases import BANK,ROOT,instance
from certify import verify,require,analyze
from lock import check

def dump(path,value):
    path.write_text(json.dumps(value,sort_keys=True)+'\n')

def build(out,seed):
    check()
    proof=verify(BANK)
    out.mkdir(parents=True,exist_ok=False)
    tasks=out/'tasks'
    tasks.mkdir()
    jobs=[]
    for item in BANK:
        g,cues=instance(item,seed)
        for arm,p in cues.items():
            if p:
                z=analyze(g,p)
                original=proof[item['id']][arm]
                require(z['count']==original['count'] and z['profile']==original['profile'],'cue drift')
            jobs.append((item['id'],arm,g,p))
    random.Random('task-order/'+str(seed)).shuffle(jobs)
    key={}
    for i,(puzzle,arm,g,p) in enumerate(jobs,1):
        name='trial-%02d'%i
        d=tasks/name
        shutil.copytree(ROOT/'template',d)
        toml=d/'task.toml'
        toml.write_text(toml.read_text().replace('TASK_ID',name))
        for sub in ['tests','environment']:dump(d/sub/'given.json',g)
        dump(d/'environment'/'suggestion.json',p)
        dump(d/'tests'/'task.json',dict(n=19,w=3,target=57,given=True))
        shutil.copyfile(ROOT/'grade.py',d/'tests'/'grade.py')
        shutil.copyfile(ROOT/'solve.py',d/'solution'/'solve.py')
        key[name]=dict(puzzle=puzzle,arm=arm,seed=seed)
    dump(out/'key.json',key)
    return key

if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit('python3 build.py NEW_FOLDER SEED')
    print(len(build(Path(sys.argv[1]),int(sys.argv[2]))),'tasks')
