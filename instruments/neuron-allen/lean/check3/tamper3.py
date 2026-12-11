# Red controls RC8 (Part A) and RB10 (Part B) of PREREG-3 for the two external kernels (nanoda, con-leche), Lean
# side. Usage: tamper3.py a|b IN.ndjson OUT.ndjson. Each changes one node in the statement of one item and keeps every
# proof; the new argument is a node defined earlier in the file, so the file stays well formed. Both kernels must
# refuse the result.
#   a (RC8): in the statement of Neuron.Window.G3b, `R p 1 = θ·C/dt`, the argument `(1 : ℕ)` of `R` is replaced by
#      the node for `(2 : ℕ)`: the statement becomes `R p 2 = θ·C/dt`, false (toy parameters: R_2 = 2/3, θC/dt = 1).
#   b (RB10): in the statement of Neuron.Branch.B3, the soma threshold `θ = 1/2` (the last argument of `branched`
#      before the input, `HDiv.hDiv ℝ ℝ ℝ _ 1 2`) is replaced by the node for `(1 : ℝ)`: the statement becomes B3 with
#      `θ = 1`, false (every `D < 1`, so at one true input the soma sum `D(43) + 0 < 1` does not fire, while parity is
#      true). (A first version replaced `−86` by `−43`; the node `−43` already exists in the file, and nanoda refused
#      the duplicate node before type checking, so that tamper tested the file format, not the statement.)
import json, sys
mode, src, dst = sys.argv[1], sys.argv[2], sys.argv[3]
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
    # (k : ty) as OfNat.ofNat ty k _ ; returns k or None
    h, a = spine(e)
    if cname(h) == 'OfNat.ofNat' and len(a) == 3 and cname(a[0]) == ty: return lit(a[1])
    return None
def walk(T):
    seen, stack, out = set(), [T], []
    while stack:
        e = stack.pop()
        if e in seen: continue
        seen.add(e); o = exprs[e][1]; out.append(e)
        if 'app' in o: stack += [o['app']['fn'], o['app']['arg']]
        elif 'forallE' in o: stack += [o['forallE']['type'], o['forallE']['body']]
        elif 'lam' in o: stack += [o['lam']['type'], o['lam']['body']]
        elif 'letE' in o: stack += [o['letE']['type'], o['letE']['value'], o['letE']['body']]
        elif 'mdata' in o: stack += [o['mdata']['expr']]
    return out
byname = {full(i): t for i, t in thm.items()}
if mode == 'a':
    item, ty, old_k, new_k = 'Neuron.Window.G3b', 'Nat', 1, 2
    def is_target(e):
        h, a = spine(e)
        return cname(h) == 'Neuron.Window.R' and a and ofnat(a[-1], ty) == old_k
elif mode == 'b':
    item, ty, old_k, new_k = 'Neuron.Branch.B3', 'Real', '1/2', 1
    def half(e):
        h, a = spine(e)
        return (cname(h) == 'HDiv.hDiv' and len(a) == 6 and all(cname(x) == 'Real' for x in a[:3])
                and ofnat(a[4], 'Real') == 1 and ofnat(a[5], 'Real') == 2)
    def is_target(e):
        h, a = spine(e)
        return cname(h) == 'Neuron.Branch.branched' and len(a) == 8 and half(a[7])
    old_arg_check = half
else:
    sys.exit("mode a or b")
T = byname[item]['type']
targets = [e for e in walk(T) if 'app' in exprs[e][1] and is_target(e)]
assert len(targets) == 1, targets
L = targets[0]
n, o = exprs[L]
old = o['app']['arg']
cands = [e for e in exprs if ofnat(e, ty) == new_k and exprs[e][0] < n]
assert len(cands) >= 1, cands
new = min(cands, key=lambda e: exprs[e][0])
o['app']['arg'] = new
lines[n] = json.dumps(o, separators=(',', ':'))
open(dst, 'w').write('\n'.join(lines))
print(f"mode {mode}: line {n+1}: node {L} (in the statement of {item}) arg {old} ({old_k} : {ty}) -> {new} "
      f"({new_k} : {ty}, defined on line {exprs[new][0]+1})")
