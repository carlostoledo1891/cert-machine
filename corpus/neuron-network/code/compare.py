"""(c) Evaluator A (defining formula, Fraction, recursive) against evaluator B (interval form N1, integer
pairs, layered), over every input of a grid of exact parameters that includes the boundary points.

Parts:
  1. the canonical gate G on a grid of rationals t, including t = 0 and t = 1 and points 10^-k away;
  2. the source-linked unit H on a grid of (b, d, g, theta, z) inside N1's domain (d > 0, g > 0),
     including theta = 0, theta = g, theta just below g, z = b, z = b + 10^-9, and z within 10^-k of the
     upper end u = b + d*log(g/theta) on both sides;
  3. equivalent parameterizations, A on one side and B on the other: H_{b,d,g,theta}(z) against
     H_{b,d,kg,k*theta}(z) (k > 0), H_{b+s,d,g,theta}(z+s) and H_{kb,kd,g,theta}(kz) (k > 0);
  4. random small circuits mixing G and H nodes, weights and biases drawn from a set that makes G's
     preactivation land exactly on 0 and on 1 often, on every Boolean input and on a rational input grid;
  5. outside N1's domain (g <= 0): A decides, B refuses by design; counted, not compared.

The grid's near-u points are PROPOSED with the decimal module (50 digits) and then used as exact
rationals; the proposal is not a decision, both evaluators decide every point exactly. The random module
proposes circuit shapes the same way.

Exit 0: no disagreement and nothing undecided. Exit 1 otherwise.
"""

import decimal
import json
import os
import random
import sys
from fractions import Fraction

import eval_a
import eval_b

HERE = os.path.dirname(os.path.abspath(__file__))


def s(x):
    return str(Fraction(x))


def tally(pairs):
    """pairs: list of (a, b, where). A disagreement or a one-sided undecided is a disagreement (I3)."""
    t = {"compared": 0, "agree": 0, "disagree": 0, "both_undecided": 0, "one_undecided": 0, "examples": [],
         "A_ones": 0}
    for a, b, where in pairs:
        t["compared"] += 1
        t["A_ones"] += a == 1
        if a is None and b is None:
            t["both_undecided"] += 1
        elif a is None or b is None:
            t["one_undecided"] += 1
        elif a == b:
            t["agree"] += 1
        else:
            t["disagree"] += 1
        if (a != b or a is None) and len(t["examples"]) < 5:
            t["examples"].append({"where": where, "A": a, "B": b})
    t["clean"] = t["agree"] == t["compared"]
    return t


# ---------------------------------------------------------------- 1. G

def g_grid():
    pts = {Fraction(0), Fraction(1), Fraction(1, 2), Fraction(-1), Fraction(2), Fraction(3, 2), Fraction(-1, 2)}
    for k in (1, 3, 6, 30):
        e = Fraction(1, 10 ** k)
        pts |= {e, -e, 1 - e, 1 + e}
    rnd = random.Random(20261210)
    for _ in range(200):
        pts.add(Fraction(rnd.randint(-40, 40), rnd.randint(1, 20)))
    return sorted(pts)


def part_g(gate_a=None, gate_b=None):
    ga = eval_a.G if gate_a is None else gate_a
    gb = eval_b.gate if gate_b is None else gate_b
    pairs = []
    for t in g_grid():
        pairs.append((ga(t), gb(eval_b.q_parse(s(t))), "G(%s)" % t))
    return pairs


# ---------------------------------------------------------------- 2. H

B_SET = ["-3", "0", "39", "77/2", "79/2"]
D_SET = ["1/10", "11", "117/10", "25/2"]
G_SET = ["1/2", "9/10", "1", "11/10", "3"]


def theta_set(g):
    g = Fraction(g)
    return [Fraction(-1), Fraction(0), Fraction(1, 1000), Fraction(9, 20), Fraction(1, 2), Fraction(11, 20),
            g - Fraction(1, 10 ** 6), g, g + 1, 2 * g]


def u_proposal(b, d, g, th):
    decimal.getcontext().prec = 50
    D = decimal.Decimal
    r = (D(g.numerator) / D(g.denominator)) / (D(th.numerator) / D(th.denominator))
    u = D(b.numerator) / D(b.denominator) + (D(d.numerator) / D(d.denominator)) * r.ln()
    return Fraction(u)


def z_set(b, d, g, th):
    zs = {b - 1, b - Fraction(1, 10 ** 9), b, b + Fraction(1, 10 ** 9), b + Fraction(1, 2), b + 1000}
    if 0 < th < g:
        u = u_proposal(b, d, g, th)
        for k in (3, 9, 20):
            zs |= {u - Fraction(1, 10 ** k), u + Fraction(1, 10 ** k)}
        zs |= {u - 1, u + 1}
    return sorted(zs)


def h_cases():
    for bs in B_SET:
        for ds in D_SET:
            for gs in G_SET:
                b, d, g = Fraction(bs), Fraction(ds), Fraction(gs)
                for th in theta_set(g):
                    for z in z_set(b, d, g, th):
                        yield b, d, g, th, z


def part_h(h_a=None):
    ha = eval_a.H if h_a is None else h_a
    pairs = []
    for b, d, g, th, z in h_cases():
        a = ha(b, d, g, th, z)
        bb = eval_b.H(s(b), s(d), s(g), s(th), s(z))
        pairs.append((a, bb, "H b=%s d=%s g=%s theta=%s z=%s" % (b, d, g, th, z)))
    return pairs


def part_straddle():
    """The near-u points really straddle u: at z = u -/+ 10^-k (k = 3, 9, 20) A says 1 then 0, and so does B.
    (The proposal of u comes from the decimal module; the sides are decided exactly by A and by B.)
    Only pairs whose lower point lies above b count: when u - b < 10^-k (theta = g - 10^-6, k = 3) the
    lower point is below b and H is 0 there by N1(a). The first run of this fact counted those 100 pairs
    and failed on that (out/attempt1-straddle-compare.log); they are counted apart below."""
    n = ok = short = 0
    for bs in B_SET:
        for ds in D_SET:
            for gs in G_SET:
                b, d, g = Fraction(bs), Fraction(ds), Fraction(gs)
                for th in theta_set(g):
                    if not 0 < th < g:
                        continue
                    u = u_proposal(b, d, g, th)
                    for k in (3, 9, 20):
                        e = Fraction(1, 10 ** k)
                        if u - e <= b:
                            short += 1
                            continue
                        below = (eval_a.H(b, d, g, th, u - e), eval_b.H(s(b), s(d), s(g), s(th), s(u - e)))
                        above = (eval_a.H(b, d, g, th, u + e), eval_b.H(s(b), s(d), s(g), s(th), s(u + e)))
                        n += 1
                        ok += below == (1, 1) and above == (0, 0)
    return {"pairs": n, "straddle_ok": ok, "skipped_interval_shorter_than_offset": short,
            "clean": n == ok and n > 0}


# ---------------------------------------------------------------- 3. equivalent parameterizations

def part_equiv():
    pairs = []
    ks = [Fraction(1, 3), Fraction(2), Fraction(7, 5)]
    shifts = [Fraction(-5), Fraction(1, 7)]
    for i, (b, d, g, th, z) in enumerate(h_cases()):
        if i % 7:  # a deterministic seventh of the H grid
            continue
        a = eval_a.H(b, d, g, th, z)
        for k in ks:
            pairs.append((a, eval_b.H(s(b), s(d), s(k * g), s(k * th), s(z)), "gain/threshold scale k=%s" % k))
            pairs.append((a, eval_b.H(s(k * b), s(k * d), s(g), s(th), s(k * z)), "input scale k=%s" % k))
        for sh in shifts:
            pairs.append((a, eval_b.H(s(b + sh), s(d), s(g), s(th), s(z + sh)), "shift s=%s" % sh))
    return pairs


# ---------------------------------------------------------------- 4. random circuits

W_SET = ["-3/2", "-1", "-1/2", "0", "1/2", "1", "3/2", "2"]
C_SET = ["-2", "-3/2", "-1", "-1/2", "0", "1/2", "1"]
H_PARAMS = [{"b": "0", "d": "1", "g": "1", "theta": "1/2"}, {"b": "1/2", "d": "1/3", "g": "2", "theta": "1/5"},
            {"b": "0", "d": "1", "g": "1", "theta": "2"}, {"b": "-1", "d": "2", "g": "1", "theta": "0"}]
RATIONAL_INPUTS = ["-1/2", "0", "1/3", "1/2", "1", "3/2"]


def random_circuit(rnd, idx):
    inputs = ["x1", "x2", "x3"]
    nodes = []
    prev = list(inputs)
    for layer, width in ((1, 3), (2, 2)):
        cur = []
        for j in range(width):
            nid = "n%d_%d" % (layer, j)
            fan = rnd.sample(prev, min(len(prev), rnd.randint(1, 3)))
            nd = {"id": nid, "kind": "G", "in": [[src, rnd.choice(W_SET)] for src in fan], "c": rnd.choice(C_SET)}
            if rnd.random() < 0.25:
                nd["kind"] = "H"
                nd["params"] = rnd.choice(H_PARAMS)
            nodes.append(nd)
            cur.append(nid)
        prev = cur + ([rnd.choice(inputs)] if layer == 1 else [])  # one skip wire into layer 2
    return {"name": "random%d" % idx, "label": "RANDOM (comparison only)", "inputs": inputs, "nodes": nodes,
            "outputs": prev[:2]}


def all_inputs():
    out = []
    for i in range(8):
        out.append({"x1": str(i & 1), "x2": str((i >> 1) & 1), "x3": str((i >> 2) & 1)})
    for a in RATIONAL_INPUTS:
        for b in RATIONAL_INPUTS:
            for c in RATIONAL_INPUTS:
                out.append({"x1": a, "x2": b, "x3": c})
    return out


def part_circuits(n_circuits=100, gate_a=None, gate_b=None):
    rnd = random.Random(1210)
    hits = {"t=0": 0, "t=1": 0, "gate evaluations": 0}

    base_a = eval_a.G if gate_a is None else gate_a

    def counting_g(t):
        hits["gate evaluations"] += 1
        if t == 0:
            hits["t=0"] += 1
        elif t == 1:
            hits["t=1"] += 1
        return base_a(t)

    pairs = []
    ins = all_inputs()
    for k in range(n_circuits):
        circ = random_circuit(rnd, k)
        for inp in ins:
            va = eval_a.eval_circuit(circ, inp, gate=counting_g)
            vb = eval_b.eval_circuit(circ, inp, gate_fn=gate_b)
            for o, (a, b) in enumerate(zip(va, vb)):
                pairs.append((a, b, "%s output %d input %s" % (circ["name"], o, inp)))
    return pairs, hits


# ---------------------------------------------------------------- 5. outside N1

def part_outside():
    n_a_decided = 0
    n_b_refused = 0
    n = 0
    for g in (Fraction(0), Fraction(-1)):
        for b in (Fraction(0), Fraction(39)):
            for th in (Fraction(-1), Fraction(0), Fraction(1, 2)):
                for z in (b - 1, b, b + 1):
                    n += 1
                    n_a_decided += eval_a.H(b, Fraction(117, 10), g, th, z) is not None
                    try:
                        eval_b.H(s(b), "117/10", s(g), s(th), s(z))
                    except eval_b.OutsideN1:
                        n_b_refused += 1
    return {"cases": n, "A_decided": n_a_decided, "B_refused_outside_N1": n_b_refused}


def main():
    res = {}
    res["1_G"] = tally(part_g())
    res["2_H"] = tally(part_h())
    res["2b_upper_end_straddle"] = part_straddle()
    res["3_equivalent_parameterizations"] = tally(part_equiv())
    cp, hits = part_circuits()
    res["4_random_circuits"] = tally(cp)
    res["4_random_circuits"]["boundary_hits_in_A"] = hits
    res["5_outside_N1"] = part_outside()
    ok = all(res[k]["clean"] for k in res if k[0] in "1234")  # includes 2b
    ok = ok and res["5_outside_N1"]["B_refused_outside_N1"] == res["5_outside_N1"]["cases"]
    for k in sorted(res):
        v = res[k]
        if "compared" in v:
            print("%-34s compared %6d  agree %6d  disagree %d  undecided both %d one %d  (A says 1 on %d)" % (
                k, v["compared"], v["agree"], v["disagree"], v["both_undecided"], v["one_undecided"], v["A_ones"]))
        else:
            print("%-34s %s" % (k, v))
    print("boundary hits in the random circuits (A's gate):", hits)
    res["all_clean"] = ok
    with open(os.path.join(HERE, "out", "compare.json"), "w") as f:
        json.dump(res, f, indent=1, sort_keys=True, default=str)
        f.write("\n")
    print("compare: %s" % ("A and B agree everywhere" if ok else "DISAGREEMENT OR UNDECIDED"))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
