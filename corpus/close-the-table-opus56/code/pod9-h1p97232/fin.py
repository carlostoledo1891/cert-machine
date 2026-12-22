import json,glob
G=json.load(open("given.json"));best=json.load(open("answer.json")) if glob.glob("answer.json") else []
for fn in glob.glob("p*.txt"):
    F=G+[list(map(int,l.split())) for l in open(fn)]
    ok=all(len(set(a))==11==len(a) and min(a)>=0 and max(a)<97 for a in F) and all(len(set(F[i])&set(F[j]))<=1 for i in range(len(F)) for j in range(i))
    print(fn,len(F),ok)
    if ok and len(F)>len(best):best=F;json.dump(F,open("answer.json","w"))
print(len(best))
