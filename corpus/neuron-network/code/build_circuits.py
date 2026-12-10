"""Write the hand-wired circuits as JSON data under circuits/. Every circuit is CONSTRUCTED: wired by hand,
not trained, and nothing here is a learning result.

Circuit format (data, read by both evaluators, each with its own parser):
  {"name", "label": "CONSTRUCTED", "source", "kernel": what is proved about it in Lean/HOL4 (or "none"),
   "inputs": [names], "nodes": [{"id", "kind": "G"|"H", "in": [[src, "p/q"], ...], "c": "p/q",
   "params": {"b","d","g","theta"} for H}], "outputs": [ids],
   "spec": Boolean expression the outputs must equal on every Boolean input,
   "expect_gates": the gate count the source states (or null), "noise": radii and grid kind (or null)}

Spec expressions: a variable name, or {"op": "xor"|"and"|"or"|"not", "args": [...]}.
"""

import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "circuits")

XOR_GATE = {"w": ["1", "1"], "c": "-1/2"}    # PREREG-2.md:52, :58; Circuits.lean:18 (G_xor)
AND_GATE = {"w": ["1", "1"], "c": "-3/2"}    # PROGRAM.md section 5.2 table
OR_GATE = {"w": ["1/2", "1/2"], "c": "-1/4"}  # PROGRAM.md section 5.2 table
RESTORE = {"w": ["1"], "c": "-1/2"}          # q(s) = G(s - 1/2), PREREG-2.md:51; Circuits.lean:51


def node(nid, srcs, g):
    return {"id": nid, "kind": "G", "in": [[s, w] for s, w in zip(srcs, g["w"])], "c": g["c"]}


def parity_spec(names):
    if len(names) == 1:
        return names[0]
    return {"op": "xor", "args": list(names)}


def tree(leaves, restored, shape):
    """A parity tree over the leaf list (N9). shape: 'balanced' or 'chain' (left-deep)."""
    nodes = []
    counter = [0]

    def fresh(prefix):
        counter[0] += 1
        return "%s%d" % (prefix, counter[0])

    def leaf(name):
        if not restored:
            return name
        nid = fresh("r")
        nodes.append(node(nid, [name], RESTORE))
        return nid

    def build(ls):
        if len(ls) == 1:
            return leaf(ls[0])
        if shape == "balanced":
            k = (len(ls) + 1) // 2
            left, right = build(ls[:k]), build(ls[k:])
        else:
            left, right = build(ls[:-1]), leaf(ls[-1])
        nid = fresh("g")
        nodes.append(node(nid, [left, right], XOR_GATE))
        return nid

    out = build(list(leaves))
    return nodes, out


def main():
    os.makedirs(OUT, exist_ok=True)
    circs = []

    circs.append({
        "name": "xor1",
        "source": "one gate G(x1 + x2 - 1/2): PREREG-2.md:45-46 (N5), the node of N7 and N9; "
                  "Circuits.lean:18 (G_xor), :23 (N5)",
        "kernel": "N5 CERTIFIED (certs/neuron-allen-3.json): XOR on the closed ball of every radius r < 1/4",
        "inputs": ["x1", "x2"],
        "nodes": [node("o", ["x1", "x2"], XOR_GATE)],
        "outputs": ["o"],
        "spec": parity_spec(["x1", "x2"]),
        "expect_gates": 1,
        "noise": {"radii": ["0", "1/8", "249/1000"], "grid": "full5"},
    })

    circs.append({
        "name": "xor_restored_N7",
        "source": "PREREG-2.md:51-52 (N7): G(q(y1) + q(y2) - 1/2) with q(s) = G(s - 1/2); Circuits.lean:63",
        "kernel": "N7 CERTIFIED (certs/neuron-allen-3.json): XOR on the closed ball of every radius r < 1/2",
        "inputs": ["x1", "x2"],
        "nodes": [node("q1", ["x1"], RESTORE), node("q2", ["x2"], RESTORE), node("o", ["q1", "q2"], XOR_GATE)],
        "outputs": ["o"],
        "spec": parity_spec(["x1", "x2"]),
        "expect_gates": 3,
        "noise": {"radii": ["0", "1/4", "49/100", "499/1000"], "grid": "full5"},
    })

    for n in (2, 4, 8, 12, 16):
        names = ["x%d" % i for i in range(1, n + 1)]
        nodes, out = tree(names, False, "balanced")
        circs.append({
            "name": "parity%d_balanced" % n,
            "source": "PREREG-2.md:57-60 (N9a, N9b): a balanced binary tree of XOR gates; Circuits.lean:130, :139",
            "kernel": "N9a, N9b CERTIFIED (certs/neuron-allen-3.json): every tree computes the XOR of its leaves "
                      "on every Boolean input; internal nodes = leaves - 1",
            "inputs": names, "nodes": nodes, "outputs": [out],
            "spec": parity_spec(names), "expect_gates": n - 1, "noise": None,
        })

    names = ["x%d" % i for i in range(1, 9)]
    nodes, out = tree(names, False, "chain")
    circs.append({
        "name": "parity8_chain",
        "source": "PREREG-2.md:57-60 (N9a, N9b): a left-deep chain of XOR gates (same function, depth 7)",
        "kernel": "N9a, N9b CERTIFIED (certs/neuron-allen-3.json)",
        "inputs": names, "nodes": nodes, "outputs": [out],
        "spec": parity_spec(names), "expect_gates": 7, "noise": None,
    })

    for n, grid in ((4, "full5"), (8, "worst2")):
        names = ["x%d" % i for i in range(1, n + 1)]
        nodes, out = tree(names, True, "balanced")
        circs.append({
            "name": "parity%d_restored" % n,
            "source": "PREREG-2.md:61-62 (N9c): the balanced tree with each leaf read through q; Circuits.lean:154",
            "kernel": "N9c CERTIFIED (certs/neuron-allen-3.json): XOR within r < 1/2 of a Boolean input; "
                      "gate count 2*leaves - 1",
            "inputs": names, "nodes": nodes, "outputs": [out],
            "spec": parity_spec(names), "expect_gates": 2 * n - 1,
            "noise": {"radii": ["0", "49/100"], "grid": grid},
        })

    circs.append({
        "name": "and_or_not_program52",
        "source": "PROGRAM.md section 5.2 table: AND = G(x1 + x2 - 3/2), OR = G((x1 + x2)/2 - 1/4), NOT = G(1/2 - x)",
        "kernel": "none: these three gates are not items of PREREG-2 and no kernel has checked them",
        "inputs": ["x1", "x2"],
        "nodes": [node("and", ["x1", "x2"], AND_GATE), node("or", ["x1", "x2"], OR_GATE),
                  {"id": "not", "kind": "G", "in": [["x1", "-1"]], "c": "1/2"}],
        "outputs": ["and", "or", "not"],
        "spec": [{"op": "and", "args": ["x1", "x2"]}, {"op": "or", "args": ["x1", "x2"]},
                 {"op": "not", "args": ["x1"]}],
        "expect_gates": 3, "noise": None,
    })

    m = ["x%d" % i for i in range(1, 9)]
    circs.append({
        "name": "mixed8_program72",
        "source": "PROGRAM.md section 7.2: ((x1 xor x2) and (x3 or x4)) xor ((x5 and x6) or (x7 and x8)), "
                  "wired from the section 5.2 gates",
        "kernel": "none: not an item of PREREG-2; checked here on its 256 rows only",
        "inputs": m,
        "nodes": [node("a", ["x1", "x2"], XOR_GATE), node("b", ["x3", "x4"], OR_GATE),
                  node("c", ["a", "b"], AND_GATE), node("d", ["x5", "x6"], AND_GATE),
                  node("e", ["x7", "x8"], AND_GATE), node("f", ["d", "e"], OR_GATE),
                  node("o", ["c", "f"], XOR_GATE)],
        "outputs": ["o"],
        "spec": {"op": "xor", "args": [
            {"op": "and", "args": [{"op": "xor", "args": ["x1", "x2"]}, {"op": "or", "args": ["x3", "x4"]}]},
            {"op": "or", "args": [{"op": "and", "args": ["x5", "x6"]}, {"op": "and", "args": ["x7", "x8"]}]}]},
        "expect_gates": 7, "noise": None,
    })

    circs.append({
        "name": "nominal_H_N10",
        "source": "PREREG-2.md:64-65 (N10): y -> H(43*(y1 + y2)) at b = 39, d = 117/10, g = 1, theta = 1/2; "
                  "Robust.lean:163",
        "kernel": "N10 CERTIFIED (certs/neuron-allen-3.json): XOR on the closed ball of radius 9/200",
        "inputs": ["x1", "x2"],
        "nodes": [{"id": "o", "kind": "H", "in": [["x1", "43"], ["x2", "43"]], "c": "0",
                   "params": {"b": "39", "d": "117/10", "g": "1", "theta": "1/2"}}],
        "outputs": ["o"],
        "spec": parity_spec(["x1", "x2"]),
        "expect_gates": 1,
        "noise": {"radii": ["0", "9/200"], "grid": "full5"},
    })

    for c in circs:
        c["label"] = "CONSTRUCTED"
        with open(os.path.join(OUT, c["name"] + ".json"), "w") as f:
            json.dump(c, f, indent=1, sort_keys=True)
            f.write("\n")
    print("wrote %d circuits to circuits/" % len(circs))
    return 0


if __name__ == "__main__":
    sys.exit(main())
