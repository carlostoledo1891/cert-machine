"""Exact evaluator B for an exported network (imports eval_b.py as sealed at corpus/neuron-network/code, unchanged), written apart from exact_net_a.py:
each layer is brought to ONE integer matrix over a common denominator, and a whole layer is computed in integers;
no fractions module. The hidden gate G is code/eval_b.py's gate on an integer pair (0 < p and p <= q, q > 0).
Returns per row: (correct: bool, hidden bits as a tuple, logit as an integer pair).
"""
import math
import os
import sys

def _sealed(start):
    d = start
    while True:
        c = os.path.join(d, "corpus", "neuron-network", "code")
        if os.path.exists(os.path.join(c, "eval_a.py")):
            return c
        if os.path.dirname(d) == d:
            raise SystemExit("the sealed evaluators were not found")
        d = os.path.dirname(d)


SEALED = _sealed(os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True  # write nothing into the sealed folder
sys.path.insert(0, SEALED)  # the evaluators as sealed in commit 608e32c0, unchanged
import eval_b  # noqa: E402


def lcm(a, b):
    return a * b // math.gcd(a, b)


def to_int_layer(L):
    """W and b over one common denominator D: returns (Wn, bn, D)."""
    ws = [eval_b.q_parse(w) for row in L["W"] for w in row]
    bs = [eval_b.q_parse(v) for v in L["b"]]
    D = 1
    for p, q in ws + bs:
        D = lcm(D, q)
    Wn = [[eval_b.q_parse(w)[0] * (D // eval_b.q_parse(w)[1]) for w in row] for row in L["W"]]
    bn = [p * (D // q) for p, q in bs]
    return Wn, bn, D


def evaluate(net, X, y, rows):
    layers = [(to_int_layer(L), L["act"]) for L in net["layers"]]
    res = {}
    for r in rows:
        num, den = list(X[r]), 1  # the vector is num/den, den > 0
        hidden = []
        for (Wn, bn, D), kind in layers:
            # t_i = (sum_j Wn_ij num_j + bn_i den) / (D den)
            T = D * den
            z = [sum(wij * nj for wij, nj in zip(row, num)) + bi * den for row, bi in zip(Wn, bn)]
            if kind == "G":
                out, oden = [eval_b.gate((zi, T)) for zi in z], 1
            elif kind == "STEP":
                out, oden = [1 if zi > 0 else 0 for zi in z], 1
            elif kind == "RELU":
                out, oden = [zi if zi > 0 else 0 for zi in z], T
            elif kind == "LINEAR":
                out, oden = z, T
            else:
                raise ValueError(kind)
            if kind != "LINEAR":
                hidden.extend(1 if v > 0 else 0 for v in out)
            num, den = out, oden
        p = num[0]  # den > 0, so the sign of the logit is the sign of p
        correct = (p > 0 and y[r] == 1) or (p < 0 and y[r] == 0)
        res[r] = (correct, tuple(hidden), (p, den))
    return res
