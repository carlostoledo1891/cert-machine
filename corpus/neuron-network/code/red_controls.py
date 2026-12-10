"""(d) Red controls (rule I9). Each plants one defect and must FIRE: the check it targets must fail.

RC1a  G's lower end made non-strict (0 <= t <= 1) in evaluator A        -> compare.py part 1 and 4 disagree
RC1b  G's upper end made strict (0 < t < 1) in evaluator A              -> compare.py part 1 and 4 disagree
RC1c  H's lower end flipped in evaluator A (at z = b, D read as exp(0))  -> compare.py part 2 disagrees
RC1d  B's integer gate off by one (0 <= p instead of 0 < p)              -> compare.py part 1 disagrees
RC2a  a wrong wire: one leaf of the 8-bit parity tree reads x1, not x8   -> the CONSTRUCTED check fails
RC2b  a wrong wire: x3 and x5 swapped in the PROGRAM 7.2 mixed circuit   -> the CONSTRUCTED check fails
RC3a  the XOR gate's bias moved by +1 (-1/2 -> 1/2)                      -> the CONSTRUCTED check fails
RC3b  the XOR gate's bias moved by -1 (-1/2 -> -3/2)                     -> the CONSTRUCTED check fails
RC3c  N7's restoration bias moved by +1 (-1/2 -> 1/2)                    -> the CONSTRUCTED check fails
RC3d  N10's threshold moved by +1 (1/2 -> 3/2)                           -> the CONSTRUCTED check fails
RC3e  N10's threshold moved by -1 (1/2 -> -1/2)                          -> the CONSTRUCTED check fails
RC4a  N5 at r = 1/4: y = (3/4, -1/4) in the ball of (1,0) (PREREG-2 Amendment 1) -> one gate is wrong there
RC4b  N7 at r = 1/2: y = (1/2, 0) in the ball of (1,0)                   -> the restored circuit is wrong there
RC5   a float path: G decided on float(t) at t = 1 + 10^-20 and t = 10^-400 -> float and exact disagree
RC6   one planted disagreement in a copy of part 1's results            -> the tally reports exactly 1
RC7   an exhausted enclosure (cap at its minimum, z = u + 10^-20)        -> both units return UNDECIDED
RC8   a node named like an input (attempt 1's defect)                   -> both evaluators refuse the circuit

Not a control here, and why: H's UPPER end (z <= u against z < u) cannot be observed on rational inputs at
rational parameters, because u = b + d*log(g/theta) is irrational whenever g/theta is a rational other than 1
(theta < g makes it so), so no rational z equals u. That end is held by the kernels (PREREG-2 red control 1)
and, for the canonical gate, by RC1b at t = 1.

Exit 0: every control fired. Exit 1: some control did not fire.
"""

import copy
import json
import os
import sys
from fractions import Fraction

import check_constructed as cc
import compare as cmp
import eval_a
import eval_b

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name):
    with open(os.path.join(HERE, "circuits", name + ".json")) as f:
        return json.load(f)


def node(circ, nid):
    for nd in circ["nodes"]:
        if nd["id"] == nid:
            return nd
    raise KeyError(nid)


def main():
    out = {}

    # RC1: endpoint strictness
    g_lo = lambda t: 1 if (0 <= Fraction(t) <= 1) else 0
    g_hi = lambda t: 1 if (0 < Fraction(t) < 1) else 0
    for key, mut in (("RC1a", g_lo), ("RC1b", g_hi)):
        t1 = cmp.tally(cmp.part_g(gate_a=mut))
        t4 = cmp.tally(cmp.part_circuits(n_circuits=20, gate_a=mut)[0])
        out[key] = {"part1_disagree": t1["disagree"], "part4_disagree": t4["disagree"],
                    "fired": t1["disagree"] > 0 and t4["disagree"] > 0}

    def h_lo_flipped(b, d, g, theta, z, cap=eval_a.DEFAULT_CAP):
        if Fraction(z) == Fraction(b):
            return 1 if Fraction(g) * 1 >= Fraction(theta) else 0  # D read as exp(-0) = 1 at z = b
        return eval_a.H(b, d, g, theta, z, cap)

    t2 = cmp.tally(cmp.part_h(h_a=h_lo_flipped))
    out["RC1c"] = {"part2_disagree": t2["disagree"], "fired": t2["disagree"] > 0}

    b_off = lambda t: 1 if (t[0] >= 0 and t[0] <= t[1]) else 0
    t1 = cmp.tally(cmp.part_g(gate_b=b_off))
    out["RC1d"] = {"part1_disagree": t1["disagree"], "fired": t1["disagree"] > 0}

    # RC2: wrong wires
    c = load("parity8_balanced")
    for nd in c["nodes"]:
        for e in nd["in"]:
            if e[0] == "x8":
                e[0] = "x1"
    r = cc.check(c)
    out["RC2a"] = {"rows": r["rows"], "A_wrong": r["rows"] - r["a_ok"], "B_wrong": r["rows"] - r["b_ok"],
                   "fired": not r["ok"] and r["a_ok"] < r["rows"] and r["b_ok"] < r["rows"]}
    c = load("mixed8_program72")
    for nd in c["nodes"]:
        for e in nd["in"]:
            e[0] = {"x3": "x5", "x5": "x3"}.get(e[0], e[0])
    r = cc.check(c)
    out["RC2b"] = {"rows": r["rows"], "A_wrong": r["rows"] - r["a_ok"], "B_wrong": r["rows"] - r["b_ok"],
                   "fired": not r["ok"] and r["a_ok"] < r["rows"] and r["b_ok"] < r["rows"]}

    # RC3: thresholds moved by one
    def moved(name, nid, field, value, key):
        c = load(name)
        nd = node(c, nid)
        if field == "c":
            nd["c"] = value
        else:
            nd["params"] = dict(nd["params"], **{field: value})
        r = cc.check(c)
        out[key] = {"circuit": name, "change": "%s.%s -> %s" % (nid, field, value), "rows": r["rows"],
                    "A_wrong": r["rows"] - r["a_ok"], "B_wrong": r["rows"] - r["b_ok"],
                    "fired": r["a_ok"] < r["rows"] and r["b_ok"] < r["rows"]}

    moved("xor1", "o", "c", "1/2", "RC3a")
    moved("xor1", "o", "c", "-3/2", "RC3b")
    moved("xor_restored_N7", "q1", "c", "1/2", "RC3c")
    moved("nominal_H_N10", "o", "theta", "3/2", "RC3d")
    moved("nominal_H_N10", "o", "theta", "-1/2", "RC3e")

    # RC4: noise at the limits PREREG-2 names
    c = load("xor1")
    va = eval_a.eval_circuit(c, {"x1": "3/4", "x2": "-1/4"})
    vb = eval_b.eval_circuit(c, {"x1": "3/4", "x2": "-1/4"})
    out["RC4a"] = {"input": "(3/4, -1/4), vertex (1,0)", "want": [1], "A": va, "B": vb,
                   "fired": va != [1] and vb != [1]}
    c = load("xor_restored_N7")
    va = eval_a.eval_circuit(c, {"x1": "1/2", "x2": "0"})
    vb = eval_b.eval_circuit(c, {"x1": "1/2", "x2": "0"})
    out["RC4b"] = {"input": "(1/2, 0), vertex (1,0)", "want": [1], "A": va, "B": vb,
                   "fired": va != [1] and vb != [1]}

    # RC5: a float path
    float_g = lambda t: 1 if (0.0 < float(t) <= 1.0) else 0
    pts = [Fraction(1) + Fraction(1, 10 ** 20), Fraction(1, 10 ** 400)]
    diffs = [(str(float(p)), float_g(p), eval_a.G(p)) for p in pts]
    out["RC5"] = {"float_vs_exact": diffs, "fired": all(f != e for _, f, e in diffs)}

    # RC6: a planted disagreement
    pairs = cmp.part_g()
    a0, b0, w0 = pairs[0]
    pairs[0] = (a0, 1 - b0, w0 + " (planted)")
    t = cmp.tally(pairs)
    out["RC6"] = {"disagree": t["disagree"], "fired": t["disagree"] == 1}

    # RC7: an exhausted enclosure must refuse, not guess
    b, d, g, th = Fraction(39), Fraction(117, 10), Fraction(1), Fraction(1, 2)
    z = cmp.u_proposal(b, d, g, th) + Fraction(1, 10 ** 20)
    ra = eval_a.H(b, d, g, th, z, cap=8)
    rb = eval_b.H("39", "117/10", "1", "1/2", str(z), cap=4)
    full_a = eval_a.H(b, d, g, th, z)
    full_b = eval_b.H("39", "117/10", "1", "1/2", str(z))
    out["RC7"] = {"A_at_cap_8": ra, "B_at_cap_4": rb, "A_full": full_a, "B_full": full_b,
                  "fired": ra is None and rb is None and full_a == full_b == 0}

    # RC8: a node named like an input
    c = load("xor1")
    c["nodes"][0]["id"] = "x1"
    c["outputs"] = ["x1"]
    refused = []
    for ev in (lambda: eval_a.eval_circuit(c, {"x1": "0", "x2": "1"}),
               lambda: eval_b.eval_circuit(c, {"x1": "0", "x2": "1"})):
        try:
            ev()
            refused.append(False)
        except ValueError:
            refused.append(True)
    out["RC8"] = {"A_refused": refused[0], "B_refused": refused[1], "fired": all(refused)}

    all_fired = all(v["fired"] for v in out.values())
    for k in sorted(out):
        v = out[k]
        print("%-5s %s  %s" % (k, "FIRED" if v["fired"] else "DID NOT FIRE",
                               {x: y for x, y in v.items() if x != "fired"}))
    with open(os.path.join(HERE, "out", "red_controls.json"), "w") as f:
        json.dump({"controls": out, "all_fired": all_fired}, f, indent=1, sort_keys=True, default=str)
        f.write("\n")
    print("red controls: %d of %d fired" % (sum(v["fired"] for v in out.values()), len(out)))
    return 0 if all_fired else 1


if __name__ == "__main__":
    sys.exit(main())
