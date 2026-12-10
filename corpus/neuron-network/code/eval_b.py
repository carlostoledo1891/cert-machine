"""Evaluator B: the hard dendritic unit by its INTERVAL form (PREREG-2 N1), over integer pairs.

Written as a second implementation that shares no decision code with eval_a.py (rule D3):
  - its own rational arithmetic on (numerator, denominator) integer pairs; it does not import fractions;
  - the source-linked unit H is decided through the interval form of PREREG-2.md:25-28 (N1), proved in
    instruments/neuron-allen/lean/Neuron/Gate/Interval.lean:66 (N1a), :79 (N1b), :95 (N1c):
        (a) 0 < theta < g:  H(z) <-> b < z  and  z <= b + d*log(g/theta)
        (b) theta >= g:     not H(z)
        (c) theta <= 0:     H(z)
    with log enclosed by the atanh series after a reduction by powers of two (eval_a.py encloses exp by
    its Taylor series instead);
  - the canonical gate G(t) = 1 iff 0 < t <= 1 (PREREG-2.md:16) is decided on the integer pair t = p/q
    (q > 0) as  0 < p  and  p <= q;
  - circuits are evaluated LAYER BY LAYER after a topological sort (Kahn), not recursively.

N1 holds for d > 0 and g > 0 only; outside that domain this evaluator raises OutsideN1 instead of
answering (the comparison in compare.py counts those cases apart and does not compare them).
A comparison the enclosure cannot settle within the cap returns None (UNDECIDED).
"""

import math

DEFAULT_CAP = 4096


class OutsideN1(Exception):
    pass


# ---------------------------------------------------------------- integer-pair rationals

def q_norm(p, q):
    if q == 0:
        raise ZeroDivisionError("zero denominator")
    if q < 0:
        p, q = -p, -q
    g = math.gcd(p, q)
    return (p // g, q // g)


def q_parse(s):
    """'p/q', 'p' or an int."""
    if isinstance(s, int):
        return (s, 1)
    if not isinstance(s, str):
        raise TypeError("evaluator B reads rationals as 'p/q' strings, got " + repr(type(s)))
    s = s.strip()
    if "/" in s:
        a, b = s.split("/")
        return q_norm(int(a), int(b))
    return (int(s), 1)


def q_add(x, y):
    return q_norm(x[0] * y[1] + y[0] * x[1], x[1] * y[1])


def q_sub(x, y):
    return q_norm(x[0] * y[1] - y[0] * x[1], x[1] * y[1])


def q_mul(x, y):
    return q_norm(x[0] * y[0], x[1] * y[1])


def q_div(x, y):
    return q_norm(x[0] * y[1], x[1] * y[0])


def q_lt(x, y):  # denominators are kept positive
    return x[0] * y[1] < y[0] * x[1]


def q_le(x, y):
    return x[0] * y[1] <= y[0] * x[1]


ZERO = (0, 1)
ONE = (1, 1)


# ---------------------------------------------------------------- the canonical gate

def gate(t):
    """G(t) on t = (p, q), q > 0: 1 iff 0 < p and p <= q."""
    p, q = t
    return 1 if (p > 0 and p <= q) else 0


# ---------------------------------------------------------------- log enclosure (atanh series)

def _atanh_series(s, n):
    """For a rational s = (p, q) with 0 <= s < 1: (lo, hi) enclosing 2*atanh(s) = log((1+s)/(1-s)).

    lo = 2 * sum_{k=0..n} s^(2k+1)/(2k+1); tail <= 2 s^(2n+3) / ((2n+3)(1 - s^2)).
    """
    lo = ZERO
    pw = s
    s2 = q_mul(s, s)
    for k in range(n + 1):
        lo = q_add(lo, q_div(pw, (2 * k + 1, 1)))
        pw = q_mul(pw, s2)
    lo = q_mul((2, 1), lo)
    tail = q_div(q_mul((2, 1), pw), q_mul((2 * n + 3, 1), q_sub(ONE, s2)))
    return lo, q_add(lo, tail)


def _log_bounds(r, n):
    """For a rational r > 1: (lo, hi) enclosing log r.  r = 2^m * r', 1 <= r' < 2."""
    p, q = r
    m = 0
    # largest m with 2^m * q <= p
    while (q << (m + 1)) <= p:
        m += 1
    rp = q_norm(p, q << m)  # in [1, 2)
    s_r = q_div(q_sub(rp, ONE), q_add(rp, ONE))  # in [0, 1/3)
    lo_r, hi_r = _atanh_series(s_r, n)
    if m == 0:
        return lo_r, hi_r
    lo_2, hi_2 = _atanh_series((1, 3), n)  # log 2 = 2 atanh(1/3)
    return q_add(q_mul((m, 1), lo_2), lo_r), q_add(q_mul((m, 1), hi_2), hi_r)


# ---------------------------------------------------------------- the source-linked unit, by N1

def H(b, d, g, theta, z, cap=DEFAULT_CAP):
    """Decide H_{b,d,g,theta}(z) through N1. Arguments are 'p/q' strings or integer pairs."""
    b, d, g, theta, z = (x if isinstance(x, tuple) else q_parse(x) for x in (b, d, g, theta, z))
    if not (q_lt(ZERO, d) and q_lt(ZERO, g)):
        raise OutsideN1("N1 is stated for d > 0 and g > 0 (PREREG-2.md:25)")
    if q_le(theta, ZERO):
        return 1  # N1(c)
    if q_le(g, theta):
        return 0  # N1(b)
    # N1(a): b < z and (z - b)/d <= log(g/theta)
    if not q_lt(b, z):
        return 0
    w = q_div(q_sub(z, b), d)
    r = q_div(g, theta)  # > 1
    n = 4
    while n <= cap:
        lo, hi = _log_bounds(r, n)
        if q_le(w, lo):
            return 1
        if q_lt(hi, w):
            return 0
        n *= 2
    return None


# ---------------------------------------------------------------- circuits, layer by layer

def _layers(circ):
    """Kahn's algorithm: lists of node ids, each list depending only on inputs and earlier lists."""
    ids = [nd["id"] for nd in circ["nodes"]]
    known = set(circ["inputs"])
    for i in ids:
        if i in known or ids.count(i) > 1:
            raise ValueError("wire name clash: " + i)
    deps = {nd["id"]: set(src for src, _ in nd["in"]) for nd in circ["nodes"]}
    layers = []
    remaining = list(ids)
    while remaining:
        ready = [i for i in remaining if deps[i] <= known]
        if not ready:
            raise ValueError("circuit has a cycle or a dangling wire")
        layers.append(ready)
        known |= set(ready)
        remaining = [i for i in remaining if i not in ready]
    return layers


def eval_circuit(circ, inputs, gate_fn=None, cap=DEFAULT_CAP):
    """Same contract as eval_a.eval_circuit; inputs are 'p/q' strings."""
    gf = gate if gate_fn is None else gate_fn
    byid = {nd["id"]: nd for nd in circ["nodes"]}
    val = {}
    for name in circ["inputs"]:
        val[name] = q_parse(inputs[name])
    for layer in _layers(circ):
        for i in layer:
            nd = byid[i]
            acc = q_parse(nd.get("c", "0"))
            dead = False
            for src, w in nd["in"]:
                v = val[src]
                if v is None:
                    dead = True
                    break
                acc = q_add(acc, q_mul(q_parse(w), v))
            if dead:
                val[i] = None
                continue
            if nd["kind"] == "G":
                out = gf(acc)
            elif nd["kind"] == "H":
                pr = nd["params"]
                out = H(pr["b"], pr["d"], pr["g"], pr["theta"], acc, cap=cap)
            else:
                raise ValueError("unknown node kind " + repr(nd["kind"]))
            val[i] = None if out is None else (out, 1)
    return [None if val[o] is None else val[o][0] for o in circ["outputs"]]
