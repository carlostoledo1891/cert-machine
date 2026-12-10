# Red control for the two external kernels (nanoda, con-leche), PREREG-2 Lean side.
# In the export, the statement of Neuron.Gate.N5 (`∀ r, 0 ≤ r → r < 1/4 → …`) has the node `r < 1/4`
# (LT.lt ℝ _ r (1/4)); its argument (1/4 : ℝ) is replaced by the node for (9/20 : ℝ), which N4's statement
# defines earlier in the file. The statement becomes N5 with r < 9/20, which is false (red control (2): at
# r = 1/4 the vertex (1,0) ball holds y = (3/4, −1/4), where G(0) = 0); every proof is kept.
# Only one line changes, and it references only nodes defined before it. Both kernels must refuse.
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
def spine(e):
    args = []
    while 'app' in exprs[e][1]:
        args.append(exprs[e][1]['app']['arg']); e = exprs[e][1]['app']['fn']
    return e, list(reversed(args))
def cname(e):
    o = exprs[e][1]
    return full(o['const']['name']) if 'const' in o else None
def num(e):
    # (n : ℝ) as OfNat.ofNat ℝ n _ ; returns n or None
    h, a = spine(e)
    if cname(h) == 'OfNat.ofNat' and len(a) == 3 and cname(a[0]) == 'Real' and 'natVal' in exprs[a[1]][1]:
        return int(exprs[a[1]][1]['natVal'])
    return None
def ratio(e):
    # (p / q : ℝ) as HDiv.hDiv ℝ ℝ ℝ _ p q ; returns (p, q) or None
    h, a = spine(e)
    if cname(h) == 'HDiv.hDiv' and len(a) == 6 and all(cname(x) == 'Real' for x in a[:3]):
        p, q = num(a[4]), num(a[5])
        if p is not None and q is not None: return (p, q)
    return None
byname = {full(i): t for i, t in thm.items()}
T = byname['Neuron.Gate.N5']['type']
# walk N5's statement, find the LT.lt ℝ _ _ (1/4) node
seen, stack, targets = set(), [T], []
while stack:
    e = stack.pop()
    if e in seen: continue
    seen.add(e); o = exprs[e][1]
    if 'app' in o:
        h, a = spine(e)
        if cname(h) == 'LT.lt' and len(a) == 4 and cname(a[0]) == 'Real' and ratio(a[3]) == (1, 4):
            targets.append(e)
        stack += [o['app']['fn'], o['app']['arg']]
    elif 'forallE' in o: stack += [o['forallE']['type'], o['forallE']['body']]
    elif 'lam' in o: stack += [o['lam']['type'], o['lam']['body']]
assert len(targets) == 1, targets
L = targets[0]
n, o = exprs[L]
quarter = o['app']['arg']
inst = spine(quarter)[1][3]                     # the HDiv instance of (1/4 : ℝ); the new node must share it
cands = [e for e in exprs if ratio(e) == (9, 20) and spine(e)[1][3] == inst]
assert len(cands) == 1, cands
new = cands[0]
assert exprs[new][0] < n, (exprs[new][0], n)
o['app']['arg'] = new
lines[n] = json.dumps(o, separators=(',', ':'))
open(dst, 'w').write('\n'.join(lines))
print(f"line {n+1}: node {L} (r < 1/4 in the statement of Neuron.Gate.N5) arg {quarter} (1/4 : R) -> {new} (9/20 : R, defined on line {exprs[new][0]+1})")
