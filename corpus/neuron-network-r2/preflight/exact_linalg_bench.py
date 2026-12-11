import random, time
from fractions import Fraction
import flint
random.seed(1)
import struct
def f32(x): return struct.unpack('f',struct.pack('f',x))[0]
n=784
def Q(v):
    F=Fraction(v); return flint.fmpq(F.numerator,F.denominator)
for m in (10,30,60):
    A=flint.fmpq_mat(m,n,[Q(f32(random.gauss(0,0.05))) for _ in range(m*n)])
    x=flint.fmpq_mat(n,1,[flint.fmpq(random.randint(0,255),255) for _ in range(n)])
    t=time.process_time()
    for _ in range(10): y=A*x
    t1=(time.process_time()-t)/10
    B=flint.fmpq_mat(m,m,[Q(f32(random.gauss(0,0.05))) for _ in range(m*m)])
    t=time.process_time(); s=B.solve(flint.fmpq_mat(m,1,[1]*m)); t2=time.process_time()-t
    bits=max(int(v.q).bit_length() for v in s.entries())
    # pure Fraction matvec for comparison
    Af=[[Fraction(f32(random.gauss(0,0.05))) for _ in range(n)] for _ in range(m)]
    xf=[Fraction(random.randint(0,255),255) for _ in range(n)]
    t=time.process_time(); yf=[sum(a*b for a,b in zip(r,xf)) for r in Af]; t3=time.process_time()-t
    print(f"m={m}: flint matvec {t1*1e3:.1f} ms, flint solve {m}x{m} {t2*1e3:.1f} ms (denominator {bits} bits), Fraction matvec {t3*1e3:.0f} ms")
