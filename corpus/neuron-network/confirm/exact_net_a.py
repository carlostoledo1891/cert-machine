"""Exact evaluator A for an exported network (imports eval_a.py as sealed at corpus/neuron-network/code, unchanged): Fraction arithmetic, unit by unit.

Network JSON: {"layers": [{"W": [[ "p/q", ...], ...], "b": ["p/q", ...], "act": "G"|"STEP"|"RELU"|"LINEAR"}, ...]}.
The weights are the exact rationals of the exported float32 values. Class 1 iff the logit is > 0; a logit of exactly 0
counts as wrong (DEV-PROTOCOL.md section 4). G is code/eval_a.py's G (PREREG-2.md:16).
Returns per row: (correct: bool, hidden bits as a tuple, logit as Fraction).
"""
import os
import sys
from fractions import Fraction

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
import eval_a  # noqa: E402


def act(kind, t):
    if kind == "G":
        return Fraction(eval_a.G(t))
    if kind == "STEP":
        return Fraction(1) if t > 0 else Fraction(0)
    if kind == "RELU":
        return t if t > 0 else Fraction(0)
    if kind == "LINEAR":
        return t
    raise ValueError(kind)


def load(net):
    return [([[Fraction(w) for w in row] for row in L["W"]], [Fraction(b) for b in L["b"]], L["act"])
            for L in net["layers"]]


def run_row(layers, x, y):
    h = [Fraction(v) for v in x]
    hidden = []
    for W, b, kind in layers:
        out = []
        for i in range(len(W)):
            t = b[i]
            for wij, hj in zip(W[i], h):
                t += wij * hj
            out.append(act(kind, t))
        h = out
        if kind != "LINEAR":
            hidden.extend(1 if v > 0 else 0 for v in out)
    logit = h[0]
    correct = (logit > 0 and y == 1) or (logit < 0 and y == 0)
    return correct, tuple(hidden), logit


def evaluate(net, X, y, rows):
    layers = load(net)
    return {r: run_row(layers, X[r], y[r]) for r in rows}
