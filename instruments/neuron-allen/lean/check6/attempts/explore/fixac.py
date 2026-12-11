import sys
from fractions import Fraction as F
import numpy as np
sys.argv=['x','1/4']
exec(open('maxr.py').read().split('if __name__')[0])
for r in (0.26,0.3,0.4):
    ok,x=feasible(np.array([1.,1,0]),-0.5,r); print(r,ok,x)
