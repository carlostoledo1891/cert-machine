"""Evaluator A: the hard dendritic unit by its DEFINING formula, over fractions.Fraction.

The definition is used exactly as written in corpus/neuron-allen/PREREG-2.md
(sha256 6942d8ea658695d46ab6f17411c67c653419bfdda9913c13d17b3acaf8871cc6):

  PREREG-2.md:16  the canonical hard neuron  G(t) = 1 iff 0 < t <= 1
  PREREG-2.md:17  D_{b,d}(z) = 0 if z <= b,  exp(-(z - b)/d) if z > b      (b real, d > 0)
  PREREG-2.md:18  H_{b,d,g,theta}(z) = 1 iff g * D_{b,d}(z) >= theta

and in Lean: instruments/neuron-allen/lean/Neuron/Gate/Interval.lean:27 (D), :30 (H), :33 (G).
G and H take the values 0 and 1 (PREREG-2.md:114, Amendment 1), so a gate's output feeds the next gate.

No float anywhere in a decision path. exp is enclosed between two rationals (Taylor partial sum and a
proved remainder bound); when the enclosure cannot settle the comparison within the term cap the unit
returns None, which the callers treat as UNDECIDED (a refusal), never as a guess.

Circuits are evaluated RECURSIVELY from the output nodes (memoised), with Fraction arithmetic.
Evaluator B (eval_b.py) shares no code with this file.
"""

from fractions import Fraction

DEFAULT_CAP = 4096  # largest Taylor order tried before returning None


def G(t):
    """PREREG-2.md:16. 1 iff 0 < t <= 1, else 0."""
    t = Fraction(t)
    return 1 if (0 < t and t <= 1) else 0


def _exp_pos_bounds(y, n):
    """For a rational y >= 0 and order n >= 1: (lo, hi) with lo <= exp(y) <= hi.

    lo is the Taylor partial sum S_n (every term is >= 0). The tail sum_{k>n} y^k/k! is at most
    t_{n+1} / (1 - y/(n+2)) when y < n + 2 (geometric bound on the ratio of consecutive terms);
    if y >= n + 2 no upper bound is returned (hi is None).
    """
    term = Fraction(1)
    s = Fraction(1)
    for k in range(1, n + 1):
        term = term * y / k
        s += term
    nxt = term * y / (n + 1)
    if y < n + 2:
        hi = s + nxt / (1 - y / Fraction(n + 2))
    else:
        hi = None
    return s, hi


def H(b, d, g, theta, z, cap=DEFAULT_CAP):
    """PREREG-2.md:17-18, the defining formula. Returns 1, 0, or None (UNDECIDED within cap)."""
    b, d, g, theta, z = (Fraction(v) for v in (b, d, g, theta, z))
    if not d > 0:
        raise ValueError("D_{b,d} is defined for d > 0 (PREREG-2.md:17)")
    if z <= b:
        # D = 0, so g*D = 0 exactly.
        return 1 if 0 >= theta else 0
    y = (z - b) / d  # > 0; D = exp(-y) = 1/exp(y)
    n = 8
    while n <= cap:
        lo_e, hi_e = _exp_pos_bounds(y, n)
        d_hi = 1 / lo_e
        d_lo = Fraction(0) if hi_e is None else 1 / hi_e  # D > 0, so 0 is always a lower bound
        if g >= 0:
            p_lo, p_hi = g * d_lo, g * d_hi
        else:
            p_lo, p_hi = g * d_hi, g * d_lo
        if p_lo >= theta:
            return 1
        if p_hi < theta:
            return 0
        n *= 2
    return None


def eval_circuit(circ, inputs, gate=None, cap=DEFAULT_CAP):
    """Evaluate a circuit (see build_circuits.py for the format) on one input assignment.

    inputs: dict name -> rational string or Fraction. Returns a list of output values in the order of
    circ["outputs"]; an output is None if any H node it depends on was UNDECIDED.
    gate: optional replacement for G (used only by the red controls, to plant a mutant).
    """
    g_fn = G if gate is None else gate
    nodes = {nd["id"]: nd for nd in circ["nodes"]}
    if len(nodes) != len(circ["nodes"]) or set(nodes) & set(circ["inputs"]):
        raise ValueError("a node id repeats or names an input")
    vals = {}
    for name in circ["inputs"]:
        vals[name] = Fraction(inputs[name])
    memo = {}

    def val(name):
        if name in vals:
            return vals[name]
        if name in memo:
            return memo[name]
        nd = nodes[name]
        acc = Fraction(nd.get("c", "0"))
        undecided = False
        for src, w in nd["in"]:
            v = val(src)
            if v is None:
                undecided = True
                break
            acc += Fraction(w) * v
        if undecided:
            out = None
        elif nd["kind"] == "G":
            out = g_fn(acc)
        elif nd["kind"] == "H":
            p = nd["params"]
            out = H(p["b"], p["d"], p["g"], p["theta"], acc, cap=cap)
        else:
            raise ValueError("unknown node kind " + repr(nd["kind"]))
        memo[name] = None if out is None else Fraction(out)
        return memo[name]

    res = []
    for o in circ["outputs"]:
        v = val(o)
        res.append(None if v is None else int(v))
    return res
