"""(b) Check every CONSTRUCTED circuit under circuits/ exactly, with both evaluators.

For each circuit: the gate count against the count its source states (N9b: leaves - 1; N9c: 2*leaves - 1);
every Boolean input row, decided by evaluator A and by evaluator B, each held to the spec; then, where the
circuit declares a noise set, rational inputs in the closed infinity-norm ball around every vertex
(PREREG-2.md:20-21), each held to the spec at its vertex.

The spec (a Boolean expression in the circuit file) is the statement both evaluators are held to; it is a
shared statement translation in the sense of rule D4 and is challenged by red controls 2 and 3
(red_controls.py: a wrong wire and a moved threshold must make the check fail).

A noise grid is a finite sample of the ball, so it checks the evaluators' conformance with the kernel-proved
statements (N5, N7, N9c, N10); it is not itself a proof of them. The proofs are the kernels'.

Exit 0: every fact holds. Exit 1: some fact failed.
"""

import itertools
import json
import os
import sys
from fractions import Fraction

import eval_a
import eval_b

HERE = os.path.dirname(os.path.abspath(__file__))


def eval_spec(expr, bits):
    if isinstance(expr, str):
        return bits[expr]
    args = [eval_spec(a, bits) for a in expr["args"]]
    op = expr["op"]
    if op == "xor":
        r = False
        for a in args:
            r = r != a
        return r
    if op == "and":
        return all(args)
    if op == "or":
        return any(args)
    if op == "not":
        return not args[0]
    raise ValueError(op)


def spec_values(circ, bits):
    sp = circ["spec"]
    sps = sp if isinstance(sp, list) else [sp]
    return [1 if eval_spec(s, bits) else 0 for s in sps]


def offsets(r, grid, n, vertex):
    """Offset vectors for one vertex. full5: every coordinate in {-r, -r/2, 0, r/2, r};
    worst2: every coordinate pushed by r toward the other Boolean value, and every one pushed away."""
    if r == 0:
        return [tuple([Fraction(0)] * n)]
    if grid == "full5":
        one = [-r, -r / 2, Fraction(0), r / 2, r]
        return list(itertools.product(one, repeat=n))
    if grid == "worst2":
        toward = tuple(r if v == 0 else -r for v in vertex)
        away = tuple(-t for t in toward)
        return [toward, away]
    raise ValueError(grid)


def rows(circ, with_noise=True):
    """Yield (input dict of 'p/q' strings, bits at the vertex, kind)."""
    names = circ["inputs"]
    n = len(names)
    for vertex in itertools.product((0, 1), repeat=n):
        bits = {nm: bool(v) for nm, v in zip(names, vertex)}
        yield {nm: str(v) for nm, v in zip(names, vertex)}, bits, "boolean"
    nz = circ.get("noise")
    if not (with_noise and nz):
        return
    for rs in nz["radii"]:
        r = Fraction(rs)
        if r == 0:
            continue  # the Boolean rows above are the r = 0 ball
        for vertex in itertools.product((0, 1), repeat=n):
            bits = {nm: bool(v) for nm, v in zip(names, vertex)}
            for off in offsets(r, nz["grid"], n, vertex):
                y = {nm: str(Fraction(v) + o) for nm, v, o in zip(names, vertex, off)}
                yield y, bits, "noise r=" + rs


def check(circ, gate_a=None, gate_b=None, with_noise=True):
    c = {"rows": 0, "boolean_rows": 0, "noise_rows": 0, "a_ok": 0, "b_ok": 0, "a_eq_b": 0,
         "undecided_a": 0, "undecided_b": 0, "first_failures": []}
    for inp, bits, kind in rows(circ, with_noise):
        want = spec_values(circ, bits)
        va = eval_a.eval_circuit(circ, inp, gate=gate_a)
        vb = eval_b.eval_circuit(circ, inp, gate_fn=gate_b)
        c["rows"] += 1
        c["boolean_rows" if kind == "boolean" else "noise_rows"] += 1
        c["undecided_a"] += any(v is None for v in va)
        c["undecided_b"] += any(v is None for v in vb)
        c["a_ok"] += va == want
        c["b_ok"] += vb == want
        c["a_eq_b"] += va == vb
        if (va != want or vb != want) and len(c["first_failures"]) < 3:
            c["first_failures"].append({"input": inp, "kind": kind, "want": want, "A": va, "B": vb})
    c["gates"] = len(circ["nodes"])
    c["expect_gates"] = circ.get("expect_gates")
    c["gates_ok"] = c["expect_gates"] is None or c["gates"] == c["expect_gates"]
    c["ok"] = (c["a_ok"] == c["rows"] and c["b_ok"] == c["rows"] and c["a_eq_b"] == c["rows"]
               and c["undecided_a"] == 0 and c["undecided_b"] == 0 and c["gates_ok"])
    return c


def load_all():
    d = os.path.join(HERE, "circuits")
    out = []
    for fn in sorted(os.listdir(d)):
        if fn.endswith(".json"):
            with open(os.path.join(d, fn)) as f:
                out.append(json.load(f))
    return out


def main():
    results = {}
    all_ok = True
    for circ in load_all():
        if circ.get("label") != "CONSTRUCTED":
            print("FAIL %s: not labelled CONSTRUCTED" % circ["name"])
            all_ok = False
            continue
        c = check(circ)
        results[circ["name"]] = {"source": circ["source"], "kernel": circ["kernel"], **c}
        all_ok &= c["ok"]
        print("%-22s %s  gates %d/%s  rows %d (boolean %d, noise %d)  A=spec %d  B=spec %d  A=B %d  "
              "undecided A %d B %d" % (circ["name"], "ok  " if c["ok"] else "FAIL", c["gates"],
                                       c["expect_gates"], c["rows"], c["boolean_rows"], c["noise_rows"],
                                       c["a_ok"], c["b_ok"], c["a_eq_b"], c["undecided_a"], c["undecided_b"]))
        for f in c["first_failures"]:
            print("    failure:", f)
    with open(os.path.join(HERE, "out", "constructed.json"), "w") as f:
        json.dump({"label": "CONSTRUCTED circuits, hand-wired, not trained", "circuits": results,
                   "all_ok": all_ok}, f, indent=1, sort_keys=True)
        f.write("\n")
    print("constructed: %s" % ("all facts hold" if all_ok else "A FACT FAILED"))
    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
