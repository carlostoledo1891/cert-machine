import sys, numpy as np
sys.argv=['x',sys.argv[1],'0','0']
exec(open('search.py').read())
print(solve(np.array([1.,1,0]),-0.5))
