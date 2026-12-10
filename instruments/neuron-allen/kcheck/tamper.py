# Red control for both kernels. In the export, the expression node that is the statement of
# Neuron.Xor.computesXor_40_half, `ComputesXor 40 1 (1/2)` (an app node whose arg is the node for (1/2 : ℝ)),
# gets as its arg the node for (2 : ℝ) (the denominator of 1/2, defined earlier in the file). The statement becomes
# `ComputesXor 40 1 2`, which is false (θ_s = 2 > 1 ≥ exp(−10/117), by computesXor_iff); every proof is kept.
# (A first choice, θ_s = 1, made a node equal to one defined later: nanoda refused at parse, 'duplicate Expr',
# before any type check, so it was replaced by θ_s = 2, an expression that occurs nowhere else.)
# Only one line changes, and it references only nodes defined before it.
import json, sys
src, dst = sys.argv[1], sys.argv[2]
names, exprs, thm = {}, {}, {}
lines = open(src).read().split('\n')
for n, line in enumerate(lines):
    if not line: continue
    o = json.loads(line)
    if 'in' in o and 'str' in o: names[o['in']] = (o['str']['pre'], o['str']['str'])
    elif 'ie' in o: exprs[o['ie']] = (n, o)
    elif 'thm' in o: thm[o['thm']['name']] = o['thm']
def full(i):
    parts = []
    while i and i in names:
        p, s = names[i]; parts.append(s); i = p
    return '.'.join(reversed(parts))
byname = {full(i): t for i, t in thm.items()}
T = byname['Neuron.Xor.computesXor_40_half']['type']
n, o = exprs[T]
half = o['app']['arg']
one = exprs[half][1]['app']['arg']                              # HDiv.hDiv ... 1 2 -> the node for (2 : ℝ)
assert one < T and exprs[one][0] < n
old = o['app']['arg']; o['app']['arg'] = one
lines[n] = json.dumps(o, separators=(',', ':'))
open(dst, 'w').write('\n'.join(lines))
print(f"line {n+1}: node {T} (statement of Neuron.Xor.computesXor_40_half) arg {old} (1/2 : R) -> {one} (2 : R, defined on line {exprs[one][0]+1})")
