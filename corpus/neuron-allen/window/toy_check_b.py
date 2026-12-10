# toy_check_b.py -- outcome-blind preflight for PREREG-3.draft.md Part B (the branched unit). Exact Fractions,
# standard library only. Checks the claims before they are written as items; not a proof. MIT.
# Run: python3 -I toy_check_b.py
from fractions import Fraction as F
from itertools import product
import math, random

# ---------------------------------------------------------------- exact exp enclosure for rational x
def exp_enc(x, terms=60):
    """[lo, hi] with lo <= exp(x) <= hi, exact rationals. x rational."""
    if x < 0:
        lo, hi = exp_enc(-x, terms); return (1 / hi, 1 / lo)
    # reduce: exp(x) = exp(x/2^k)^(2^k) with x/2^k <= 1/2
    k = 0; y = x
    while y > F(1, 2): y /= 2; k += 1
    s = F(0); t = F(1)
    for i in range(terms):
        s += t; t = t * y / (i + 1)
    lo = s; hi = s + t * 2          # remainder <= t * 1/(1 - y/(terms+1)) <= 2t
    for _ in range(k): lo, hi = lo * lo, hi * hi
    return lo, hi

def D_enc(b, d, z):
    if z <= b: return (F(0), F(0))
    return exp_enc(-(z - b) / d)

# log 2 bounds: 0.6931471805599453 ; certify by exp
l2lo, l2hi = F(6931471805, 10**10), F(6931471806, 10**10)
assert exp_enc(l2lo)[1] < 2 < exp_enc(l2hi)[0]
b0, d0, g0, th0 = F(39), F(117, 10), F(1), F(1, 2)
u_lo, u_hi = b0 + d0 * l2lo, b0 + d0 * l2hi
print("nominal u in", float(u_lo), float(u_hi))

def H_dec(b, d, g, th, z):
    """exact decision of g*D(z) >= th when z rational; returns True/False or None if enclosure undecided"""
    lo, hi = D_enc(b, d, z)
    if g >= 0: glo, ghi = g * lo, g * hi
    else: glo, ghi = g * hi, g * lo
    if glo >= th: return True
    if ghi < th: return False
    return None

# ---------------------------------------------------------------- B1 core: Fourier-Motzkin, 16 side patterns
def fm_feasible(rows):
    """rows: list of (coeffs list, rhs) meaning sum coeffs*v <= rhs. Exact Fourier-Motzkin."""
    nv = len(rows[0][0])
    for v in range(nv):
        pos = [r for r in rows if r[0][v] > 0]; neg = [r for r in rows if r[0][v] < 0]
        zero = [r for r in rows if r[0][v] == 0]
        new = list(zero)
        for p in pos:
            for n in neg:
                a, b = p[0][v], -n[0][v]
                new.append(([b * pc + a * nc for pc, nc in zip(p[0], n[0])], b * p[1] + a * n[1]))
        # dedupe
        seen = set(); rows = []
        for r in new:
            key = (tuple(r[0]), r[1])
            if key not in seen: seen.add(key); rows.append(r)
        if not rows: return True
    return all(r[1] >= 0 for r in rows)

pts = list(product([0, 1], repeat=3))
def lrow(x, sign):  # sign * (w.x + c) as coefficients over (w1,w2,w3,c,alpha,beta)
    return [sign * x[0], sign * x[1], sign * x[2], sign * 1, 0, 0]
def b1_core(target_odd):
    feas = []
    tru = [x for x in pts if (sum(x) % 2 == 1) == target_odd]
    fal = [x for x in pts if x not in tru]
    for side in product([0, 1], repeat=len(fal)):
        rows = []
        for x in tru:   # alpha <= l(x) <= beta
            r = lrow(x, -1); r[4] = 1; rows.append((r, F(0)))
            r = lrow(x, 1); r[5] = -1; rows.append((r, F(0)))
        for x, s in zip(fal, side):
            if s == 0:  # l(x) <= alpha - 1
                r = lrow(x, 1); r[4] = -1; rows.append((r, F(-1)))
            else:       # l(x) >= beta + 1
                r = lrow(x, -1); r[5] = 1; rows.append((r, F(-1)))
        rows = [([F(c) for c in r], F(h)) for r, h in rows]
        feas.append(fm_feasible(rows))
    return feas
fo = b1_core(True); fe = b1_core(False)
print("B1 core, odd parity of 3 bits as the preimage of an interval: feasible patterns", sum(fo), "of", len(fo))
print("B1 core, even parity of 3 bits: feasible patterns", sum(fe), "of", len(fe))
# sanity of the FM code: XOR on 2 bits must be feasible
pts2 = list(product([0, 1], repeat=2))
def core2(f):
    tru = [x for x in pts2 if f(x)]; fal = [x for x in pts2 if not f(x)]; anyf = False
    for side in product([0, 1], repeat=len(fal)):
        rows = []
        for x in tru:
            rows.append(([F(-x[0]), F(-x[1]), F(-1), F(1), F(0)], F(0)))
            rows.append(([F(x[0]), F(x[1]), F(1), F(0), F(-1)], F(0)))
        for x, s in zip(fal, side):
            if s == 0: rows.append(([F(x[0]), F(x[1]), F(1), F(-1), F(0)], F(-1)))
            else: rows.append(([F(-x[0]), F(-x[1]), F(-1), F(0), F(1)], F(-1)))
        if not tru: return True
        anyf |= fm_feasible(rows)
    return anyf
print("FM sanity, 2-bit functions realizable as interval preimages:",
      sum(core2(lambda x, T=T: T[2 * x[0] + x[1]]) for T in product([0, 1], repeat=4)), "of 16")

# random search for a single unit on 3-bit parity, any signs (sanity, cannot prove)
rnd = random.Random(3); hits = 0
for _ in range(20000):
    w = [F(rnd.randint(-20, 20), rnd.randint(1, 4)) for _ in range(3)]; c = F(rnd.randint(-40, 40), rnd.randint(1, 4))
    b = F(rnd.randint(-20, 20)); d = F(rnd.randint(1, 30), rnd.randint(1, 5)); g = F(rnd.randint(-5, 5)); th = F(rnd.randint(-10, 10), 10)
    ok = True
    for x in pts:
        h = H_dec(b, d, g, th, sum(wi * xi for wi, xi in zip(w, x)) + c)
        if h is None or h != (sum(x) % 2 == 1): ok = False; break
    hits += ok
print("random single units computing 3-bit parity:", hits, "of 20000")

# ---------------------------------------------------------------- B2: all 16 two-input functions at the nominal point
# the pinned table: f(00), f(01), f(10), f(11) with x = (x1, x2) -> (w1, w2, c)
B2_TABLE = {
    (0, 0, 0, 0): (0, 0, 0),      (1, 1, 1, 1): (0, 0, 43),
    (0, 0, 1, 1): (43, 0, 0),     (0, 1, 0, 1): (0, 43, 0),
    (1, 1, 0, 0): (-43, 0, 43),   (1, 0, 1, 0): (0, -43, 43),
    (0, 0, 0, 1): (43, 43, -43),  (0, 1, 1, 0): (43, 43, 0),
    (1, 0, 0, 1): (-43, 43, 43),  (1, 0, 0, 0): (-43, -43, 43),
    (0, 0, 1, 0): (43, -43, 0),   (0, 1, 0, 0): (-43, 43, 0),
    (0, 1, 1, 1): (3, 3, 38),     (1, 1, 1, 0): (-3, -3, 44),
    (1, 0, 1, 1): (3, -3, 41),    (1, 1, 0, 1): (-3, 3, 41),
}
assert sorted(B2_TABLE) == sorted(product([0, 1], repeat=4))
tab = {T: (0,) + v for T, v in B2_TABLE.items()}
allz = set()
for T, v in sorted(tab.items()):
    _, w1, w2, c = v
    vals = [w1 * x[0] + w2 * x[1] + c for x in pts2]
    allz |= set(vals)
    dec = [H_dec(b0, d0, g0, th0, F(z)) for z in vals]
    assert dec == [bool(t) for t in T], (T, v, dec)
    print("  f(00,01,10,11) =", T, " w =", (w1, w2), " c =", c, " z =", vals)
print("B2 z values used:", sorted(allz))
# n = 1: all 4 functions
for T, (w, c) in {(0, 0): (0, 0), (1, 1): (0, 43), (0, 1): (43, 0), (1, 0): (-43, 43)}.items():
    assert [H_dec(b0, d0, g0, th0, F(w * x + c)) for x in (0, 1)] == [bool(t) for t in T]
print("B2(b): the 4 one-input functions realized and decided exactly")
print("B2: all 16 two-input functions realized and decided exactly")

# ---------------------------------------------------------------- B3/B4: B branches, parity of n <= 2B bits
def branched(B, x, a=F(43), shift=F(86)):
    s = sum(x); lo = F(0); hi = F(0)
    for j in range(1, B + 1):
        z = a * s - shift * (j - 1)
        l, h = D_enc(b0, d0, z); lo += l; hi += h
    return lo, hi
worst_odd, worst_even = F(10), F(0)
for B in range(1, 7):
    for n in range(0, 2 * B + 1):
        for s in range(0, n + 1):  # the unit depends on x only through s = sum x
            lo, hi = branched(B, [1] * s)
            if s % 2: assert lo >= th0, (B, n, s); worst_odd = min(worst_odd, lo)
            else: assert hi < th0, (B, n, s); worst_even = max(worst_even, hi)
print("B4: B = 1..6, n <= 2B, every s: odd sums >=", float(worst_odd), " even sums <=", float(worst_even))
# full enumeration for B = 2, n = 3, 4 (not only through s)
for n in (3, 4):
    for x in product([0, 1], repeat=n):
        lo, hi = branched(2, list(x))
        assert (lo >= th0) if sum(x) % 2 else (hi < th0)
print("B3: B = 2, n = 3 and 4, all inputs: parity computed")
# the bounds the proof uses
e1 = exp_enc(F(-4) / d0); e2 = exp_enc(F(-47) / d0); e3 = exp_enc(F(-86) / d0)
print("exp(-4/11.7) >=", float(e1[0]), " exp(-47/11.7) <=", float(e2[1]), " exp(-86/11.7) <=", float(e3[1]))
assert e1[0] >= F(1, 2) and e2[1] < F(1, 4) and e3[1] <= F(1, 2)
# B = 2, n = 5: the same design fails (s = 5 has no branch); this does not show that no 2-branch unit exists
lo, hi = branched(2, [1] * 5); print("B = 2 design at s = 5: sum <=", float(hi), "(< 1/2: the design stops at 2B)")

# ---------------------------------------------------------------- B5: the enclosure
def aff_enc(w, c, box):
    lo = c + sum(wi * (l if wi >= 0 else h) for wi, (l, h) in zip(w, box))
    hi = c + sum(wi * (h if wi >= 0 else l) for wi, (l, h) in zip(w, box))
    return lo, hi
def D_box(b, d, zlo, zhi):
    """enclosure of D over [zlo, zhi], as (lo_point, hi_point) descriptors, then numeric with exp_enc"""
    if zhi <= b: return (F(0), F(0))
    if zlo > b: return (exp_enc(-(zhi - b) / d)[0], exp_enc(-(zlo - b) / d)[1])
    return (F(0), F(1))
def D_box_naive(b, d, zlo, zhi):   # red control: D treated as decreasing everywhere
    def Dx(z): return F(0) if z <= b else exp_enc(-(z - b) / d)[0]
    return (Dx(zhi), Dx(zlo))
rnd = random.Random(5); bad = 0; tested = 0; naive_bad = 0
for _ in range(4000):
    n = rnd.randint(1, 3); B = rnd.randint(1, 3)
    box = []
    for _ in range(n):
        l = F(rnd.randint(-20, 20), 4); box.append((l, l + F(rnd.randint(0, 20), 4)))
    br = [([F(rnd.randint(-8, 8), 2) for _ in range(n)], F(rnd.randint(-10, 10)), F(rnd.randint(-5, 5)),
           F(rnd.randint(1, 8), 2), F(rnd.randint(-3, 3))) for _ in range(B)]
    SLO = F(0); SHI = F(0); NLO = F(0); NHI = F(0)
    for w, c, b, d, g in br:
        zl, zh = aff_enc(w, c, box); dl, dh = D_box(b, d, zl, zh); nl, nh = D_box_naive(b, d, zl, zh)
        SLO += min(g * dl, g * dh); SHI += max(g * dl, g * dh)
        NLO += min(g * nl, g * nh); NHI += max(g * nl, g * nh)
    for _ in range(10):
        x = [l + (h - l) * F(rnd.randint(0, 16), 16) for l, h in box]
        tot_lo = F(0); tot_hi = F(0)
        for w, c, b, d, g in br:
            z = sum(wi * xi for wi, xi in zip(w, x)) + c; dl, dh = D_enc(b, d, z)
            tot_lo += min(g * dl, g * dh); tot_hi += max(g * dl, g * dh)
        tested += 1
        if not (SLO <= tot_lo and tot_hi <= SHI): bad += 1
        if not (NLO <= tot_lo and tot_hi <= NHI): naive_bad += 1
print("B5 enclosure: points tested", tested, "outside the enclosure", bad, "; naive (decreasing everywhere) outside", naive_bad)
# red-control witness: b = 0, d = 1, z in [-1, 1]: naive upper bound D(-1) = 0, but D(1/2) = exp(-1/2) > 0
print("naive witness: naive hi =", D_box_naive(F(0), F(1), F(-1), F(1))[1], " D(1/2) >=", float(exp_enc(F(-1, 2))[0]))
# overestimation example: x in [0,1]; branch 1 z = x, b = -1; branch 2 z = -x, b = -2; d = 1, g = 1; theta = 2/5
lo1, hi1 = D_box(F(-1), F(1), F(0), F(1)); lo2, hi2 = D_box(F(-2), F(1), F(-1), F(0))
print("overestimation: enclosure [", float(lo1 + lo2), ",", float(hi1 + hi2), "]; true min 2exp(-3/2) >=", float(2 * exp_enc(F(-3, 2))[0]))
assert lo1 + lo2 < F(2, 5) < hi1 + hi2 and 2 * exp_enc(F(-3, 2))[0] > F(2, 5)
for k in range(0, 101):
    x = F(k, 100); v = exp_enc(-(x + 1))[0] + exp_enc(-(2 - x))[0]
    assert v >= F(2, 5)
print("overestimation: sum >= 2/5 at 101 grid points of [0,1] (the minimum is at x = 1/2 by AM-GM)")
