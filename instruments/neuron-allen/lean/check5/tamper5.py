# Red control 6 of PREREG-5 for the two external kernels (nanoda, con-leche), Lean side.
# Usage: tamper5.py IN.ndjson OUT.ndjson. It changes one node in the statement of Neuron.TwoGate.E1 and keeps every
# proof. E1's statement is `∀ r, 0 ≤ r → r < 1/2 → ∀ b₁ b₂ y, InBall r b₁ b₂ y → …`; the binder node of the hypothesis
# `r < 1/2` (the third `forallE` from the root) gets as its type the node `LE.le ℝ _ r (1 : ℝ)` (`r ≤ 1`, the bound
# variable at the same index), so the statement becomes E1 for every 0 ≤ r ≤ 1, false (red control 1: the vertex
# (1, 0), y = (1/2, 0), r = 1/2). The new type is a node defined earlier in the file, so the file stays well formed (no
# new or duplicate node). The export shares equal subterms between declarations; the script asserts that the changed
# node is reached by E1's statement alone, and prints that list. Both kernels must refuse the result.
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
def lit(e):
    o = exprs[e][1]
    return int(o['natVal']) if 'natVal' in o else None
def ofnat(e, ty):
    h, a = spine(e)
    if cname(h) == 'OfNat.ofNat' and len(a) == 3 and cname(a[0]) == ty: return lit(a[1])
    return None
def half(e):
    h, a = spine(e)
    return (cname(h) == 'HDiv.hDiv' and len(a) == 6 and all(cname(x) == 'Real' for x in a[:3])
            and ofnat(a[4], 'Real') == 1 and ofnat(a[5], 'Real') == 2)
def walk(T):
    seen, stack = set(), [T]
    while stack:
        e = stack.pop()
        if e in seen: continue
        seen.add(e); o = exprs[e][1]
        if 'app' in o: stack += [o['app']['fn'], o['app']['arg']]
        elif 'forallE' in o: stack += [o['forallE']['type'], o['forallE']['body']]
        elif 'lam' in o: stack += [o['lam']['type'], o['lam']['body']]
        elif 'letE' in o: stack += [o['letE']['type'], o['letE']['value'], o['letE']['body']]
        elif 'mdata' in o: stack += [o['mdata']['expr']]
    return seen
byname = {full(i): t for i, t in thm.items()}
item = 'Neuron.TwoGate.E1'
T = byname[item]['type']
F = T
for _ in range(2): F = exprs[F][1]['forallE']['body']
n, o = exprs[F]
old = o['forallE']['type']
h, a = spine(old)
assert cname(h) == 'LT.lt' and len(a) == 4 and cname(a[0]) == 'Real' and exprs[a[2]][1].get('bvar') == 1 \
    and half(a[3]), 'the third binder of E1 is not r < 1/2'
def is_new(e):
    if 'app' not in exprs[e][1]: return False
    h, a = spine(e)
    return (cname(h) == 'LE.le' and len(a) == 4 and cname(a[0]) == 'Real' and exprs[a[2]][1].get('bvar') == 1
            and ofnat(a[3], 'Real') == 1)
cands = [e for e in exprs if exprs[e][0] < n and is_new(e)]
assert len(cands) >= 1, 'no node r <= 1 before the target'
new = min(cands, key=lambda e: exprs[e][0])
touched = sorted(nm for nm, t in byname.items() if F in walk(t['type']))
assert touched == [item], touched
o['forallE']['type'] = new
lines[n] = json.dumps(o, separators=(',', ':'))
open(dst, 'w').write('\n'.join(lines))
print(f"line {n+1}: node {F} (the binder `r < 1/2` in the statement of {item}) type {old} (r < 1/2) -> {new} "
      f"(r <= 1, defined on line {exprs[new][0]+1})")
print("statements that reach the changed node: " + ', '.join(touched))
