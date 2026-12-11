# Red control R7 of PREREG-6 for the two external kernels (nanoda, con-leche), Lean side.
# Usage: tamper6.py IN.ndjson OUT.ndjson. It changes the statement of Neuron.ParityLB.P2minus and keeps every proof.
# P2minus's statement is `Not X` with `X = ∃ a c u v d, ComputesPar (TwoGate a c u v d) (1/4)` (P2+); the script
# points the theorem's type at the node X, so the statement becomes P2+ (the negation of the proved one), and the
# proof of P2− is left in place. Only the theorem's `type` field changes: no expression node is edited, added or
# duplicated, so no other declaration is touched (the script prints the theorem and the two node ids). Both kernels
# must refuse the result.
import json, sys
src, dst = sys.argv[1], sys.argv[2]
names, exprs, thm_line = {}, {}, {}
lines = open(src).read().split('\n')
for n, line in enumerate(lines):
    if not line: continue
    o = json.loads(line)
    if 'in' in o and 'str' in o: names[o['in']] = (o['str']['pre'], o['str']['str'])
    elif 'ie' in o: exprs[o['ie']] = o
    elif 'thm' in o: thm_line[o['thm']['name']] = n
def full(i):
    parts = []
    while i and i in names:
        p, s = names[i]; parts.append(s); i = p
    return '.'.join(reversed(parts))
def cname(e):
    o = exprs[e]
    return full(o['const']['name']) if 'const' in o else None
def head(e):
    while 'app' in exprs[e]: e = exprs[e]['app']['fn']
    return cname(e)
item = 'Neuron.ParityLB.P2minus'
byname = {full(json.loads(lines[n])['thm']['name']): n for n in thm_line.values()}
n = byname[item]
o = json.loads(lines[n])
T = o['thm']['type']
assert 'app' in exprs[T] and cname(exprs[T]['app']['fn']) == 'Not', 'the statement of P2minus is not Not _'
X = exprs[T]['app']['arg']
assert head(X) == 'Exists', 'the argument of Not is not an existential'
o['thm']['type'] = X
lines[n] = json.dumps(o, separators=(',', ':'))
open(dst, 'w').write('\n'.join(lines))
print(f"line {n+1}: the type of {item} changed from node {T} (Not (Exists ...), P2-) to node {X} (Exists ..., P2+)")
