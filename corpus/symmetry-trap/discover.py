from search import Space, image, Random, Counter, json, sys
n,fix,runs,seed=map(int,sys.argv[1:])
s=Space(n,fix)
rand=Random(seed)
c=Counter()
choices=[(m,T) for m,T in s.given if all(image(T[0],p)!=T[0] for p in s.ps[1:3])]
def hist(rem,j):
    occ=[0]*20
    for m,T in s.moves[j]:
        if m&rem!=m:continue
        carry=m
        for i in range(20):
            old=occ[i];occ[i]^=carry;carry&=old
            if not carry:break
    return [x.bit_count() for x in occ]
for trial in range(runs):
    rem=s.full
    g=[]
    options=choices.copy()
    rand.shuffle(options)
    count=rand.randrange(14,27,2) if n==19 else rand.randrange(46,73,2)
    for m,T in options:
        if m&rem!=m or len(g)+len(T)>count:continue
        g+=T
        rem^=m
        if count==len(g):break
    if hist(rem,1)!=hist(rem,2):continue
    a,b=[s.solve(rem,j,0) for j in (1,2)]
    if a[2]!=b[2] or not a[2][0]:continue
    c["match"]+=1
    a,b=[s.solve(rem,j,5000) for j in (1,2)]
    if not (a[0]=='?' or b[0]=='?') and bool(a[0])!=bool(b[0]):
        good,bad=(1,2) if a[0] else (2,1)
        if good==2:a,b=b,a
        print(json.dumps(dict(n=n,fix=fix,seed=seed,trial=trial,g=g,good=good,bad=bad,yes=a[1],no=b[1],match=True,profiles=[dict(Counter(x[2])) for x in [a,b]])),flush=True)
        c['diff']+=1
        if c['diff']>=35:break
print(c,file=sys.stderr)
