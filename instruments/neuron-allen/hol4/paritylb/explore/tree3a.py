# Exploration only (rule I2): a refutation tree for the 64 ball corners at r = 1/4, for a kernel to replay.
# Each node takes one corner k and splits on the first gate's zone there (0: g <= 0, 1: 0 < g <= 1, 2: 1 < g);
# for an odd corner the zone fixes the output gate's two inequalities, for an even corner a second split
# takes the side of the window (lo: arg <= 0, hi: 1 < arg). A branch is closed by a core: a small set of
# the inequalities on the branch with no real solution (z3's unsat core, minimised). The corner split on
# next is the one with the fewest open branches. Atom ids: 12*k + type, types
# 0 g<=0, 1 0<g, 2 g<=1, 3 1<g, 4 0<s+d, 5 s+d<=1, 6 s+d<=0, 7 1<s+d, 8 0<s+v+d, 9 s+v+d<=1,
# 10 s+v+d<=0, 11 1<s+v+d   (g = a.y + c, s = u.y at corner k).
# Written 2026-12-11 by Claude (the AI model). MIT.
import subprocess, sys, json, itertools
from fractions import Fraction as F
P = json.load(open(sys.argv[1]))
pts = [(tuple(F(t) for t in p[:3]), int(p[3])) for p in P]
z = subprocess.Popen(["z3", "-in", "-smt2"], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
def send(s): z.stdin.write(s + "\n"); z.stdin.flush()
def q(x):
    return f"(/ {x.numerator} {x.denominator})" if x >= 0 else f"(- (/ {-x.numerator} {x.denominator}))"
send("(set-option :produce-unsat-cores true)")
for n in ["a1","a2","a3","c","u1","u2","u3","v","d"]: send(f"(declare-const {n} Real)")
def atom(i):
    k, ty = divmod(i, 12); p = pts[k][0]
    g = f"(+ (* a1 {q(p[0])}) (* a2 {q(p[1])}) (* a3 {q(p[2])}) c)"
    s = f"(+ (* u1 {q(p[0])}) (* u2 {q(p[1])}) (* u3 {q(p[2])}) d)"
    sv = f"(+ (* u1 {q(p[0])}) (* u2 {q(p[1])}) (* u3 {q(p[2])}) v d)"
    return [f"(<= {g} 0)", f"(< 0 {g})", f"(<= {g} 1)", f"(< 1 {g})",
            f"(< 0 {s})", f"(<= {s} 1)", f"(<= {s} 0)", f"(< 1 {s})",
            f"(< 0 {sv})", f"(<= {sv} 1)", f"(<= {sv} 0)", f"(< 1 {sv})"][ty]
def zone_atoms(k, zn):
    b = 12 * k
    za = [[b + 0], [b + 1, b + 2], [b + 3]][zn]
    if pts[k][1]: za += [b + 8, b + 9] if zn == 1 else [b + 4, b + 5]
    return za
def side_atoms(k, zn, side):
    b = 12 * k
    return [b + (10 if zn == 1 else 6)] if side == 0 else [b + (11 if zn == 1 else 7)]
def sat(atoms):
    send("(push 1)")
    for i in atoms: send(f"(assert {atom(i)})")
    send("(check-sat)"); r = z.stdout.readline().strip(); send("(pop 1)")
    return r == "sat"
calls = 0
def core(atoms):
    send("(push 1)")
    for i in atoms: send(f"(assert (! {atom(i)} :named x{i}))")
    send("(check-sat)"); r = z.stdout.readline().strip(); assert r == "unsat", r
    send("(get-unsat-core)"); c = [int(t[1:]) for t in z.stdout.readline().strip().strip("()").split()]
    send("(pop 1)")
    # minimise
    j = 0
    while j < len(c):
        if not sat(c[:j] + c[j+1:]): c = c[:j] + c[j+1:]
        else: j += 1
    return sorted(c)
def modes(k):
    if pts[k][1]: return [(zn, None) for zn in range(3)]
    return [(zn, sd) for zn in range(3) for sd in range(2)]
def mode_atoms(k, m):
    zn, sd = m
    return zone_atoms(k, zn) + ([] if sd is None else side_atoms(k, zn, sd))
cores = set(); nclose = 0
def build(path, done):
    global nclose
    best = None
    for k in range(len(pts)):
        if k in done: continue
        fm = [m for m in modes(k) if sat(path + mode_atoms(k, m))]
        if best is None or len(fm) < len(best[1]): best = (k, fm)
        if not fm: break
    if best is None: raise SystemExit("SAT")
    k, fm = best
    zs = []
    for zn in range(3):
        za = path + zone_atoms(k, zn)
        if not any(m[0] == zn for m in fm):
            if pts[k][1] or not sat(za):
                c = core(za); cores.add(tuple(c)); nclose += 1; zs.append({"close": c}); continue
            sides = []
            for sd in range(2):
                c = core(za + side_atoms(k, zn, sd)); cores.add(tuple(c)); nclose += 1; sides.append({"close": c})
            zs.append({"side": sides}); continue
        if pts[k][1]:
            zs.append(build(za, done | {k})); continue
        sides = []
        for sd in range(2):
            sa = za + side_atoms(k, zn, sd)
            if (zn, sd) in fm: sides.append(build(sa, done | {k}))
            else:
                c = core(sa); cores.add(tuple(c)); nclose += 1; sides.append({"close": c})
        zs.append({"side": sides})
    return {"pt": k, "zones": zs}
import os
allow = os.environ.get("ALLOW")
init = frozenset(k for k in range(len(pts)) if allow and str(k) not in allow.split(","))
t = build([], init)
json.dump(t, open(sys.argv[2], "w"))
print("closes", nclose, "unique cores", len(cores), "max core", max(len(c) for c in cores))
