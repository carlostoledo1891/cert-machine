import json,sys
G=json.load(open("given.json"))
v=set(int(t) for l in open(sys.argv[1]) if l.startswith("v") for t in l.split()[1:])
F=G+[[b for b in range(97) if p*97+b+1 in v] for p in range(15)]
ok=len(F)==38 and all(len(set(a))==11==len(a) for a in F) and all(len(set(F[i])&set(F[j]))<=1 for i in range(38) for j in range(i))
print("valid",ok)
if ok:json.dump(F,open("answer.json","w"))
