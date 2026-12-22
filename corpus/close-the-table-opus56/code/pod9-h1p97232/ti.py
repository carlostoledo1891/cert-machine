import math,sys
R=[]
for l in open(sys.argv[1]):
    if l.startswith("T "):
        a=l.split()[1:];R.append((float(a[0]),float(a[1]),list(map(int,a[2:]))))
R.sort(reverse=True)
lz=14*math.log(13325)-math.lgamma(15);b=0;e=None
for T,E,h in R:
    nb=1/T
    lz-=(nb-b)*(E+(e if e is not None else E))/2;b=nb;e=E
    n=sum(h);print("T%.3f E%.2f lnZ%.2f"%(T,E,lz)," ".join("lng%d=%.1f"%(i,lz+i*b+math.log(h[i]/n)) for i in range(15) if h[i]>20))
