import json, itertools, sys
G=[sorted(b) for b in json.load(open('given.json'))]
vals=set()
st=None
for line in open(sys.argv[1]):
    if line.startswith('s '): st=line.strip()
    if line.startswith('v '):
        for t in line.split()[1:]:
            if int(t)>0: vals.add(int(t))
print(st)
if st and 'UNSAT' not in st and vals:
    fam=[list(g) for g in G]
    for b in range(18):
        fam.append([p for p in range(81) if (b*81+p+1) in vals])
    fs=[set(x) for x in fam]
    ok=len(fam)==36 and all(len(b)==10 for b in fs) and all(len(a&b)<=1 for a,b in itertools.combinations(fs,2)) and len(set(map(frozenset,fs)))==36
    print('valid',ok)
    if ok: json.dump(fam,open('answer.json','w')); print('written')
