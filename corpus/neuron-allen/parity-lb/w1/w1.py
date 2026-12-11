#!/usr/bin/env python3
"""W1, exact checker 1 for PREREG-6 (corpus/neuron-allen/PREREG-6.md).

Python 3 standard library only; every number is a fractions.Fraction.

A candidate is (a, c, u, v, d, r) with a, u in Q^L (L = 3, or L = 2 for the
calibration's two-input mode) and c, v, d, r in Q.  The circuit is

    TwoGate(a, c, u, v, d)(y) = G(u.y + v*G(a.y + c) + d),   G(t) = 1 iff 0 < t <= 1.

W1 builds the systems of Lemma R itself from the candidate (6 per odd ball,
3 per even ball) and decides each one over the reals by Fourier-Motzkin
elimination that keeps strictness: a positive combination that uses a strict
inequality is strict.

ACCEPT  every system is infeasible.  For each system W1 also keeps the
        nonnegative multipliers that FM used to reach the contradiction and
        re-checks them directly against the original system (a Motzkin
        certificate: the variables cancel and the constant is < 0, or = 0
        with a strict inequality used).  An unverified certificate is an
        internal error, never an accept.
REJECT  some system is feasible.  W1 names the first feasible system (in the
        fixed order below), recovers an exact point inside it by
        back-substitution, checks that the point satisfies every inequality
        of the system, and checks by direct evaluation of the circuit that
        the point lies in the ball B_r(b) and that the output there differs
        from par(b).  If either check fails W1 stops with an internal error.

Order: balls b in lexicographic order of {0,1}^L; within a ball the first
gate's three regions in the order on (0 < g <= 1), off-low (g <= 0),
off-high (g > 1); within a region the output conditions in the order
out<=0, out>1 (p = 1) or the single 0<out<=1 (p = 0).

Usage:  python3 -I w1.py CANDIDATE.json [--all]
        exit 0 accept, 10 reject, 1 error.  The verdict JSON goes to stdout.
CANDIDATE.json: {"L": 3, "a": ["1","1","0"], "c": "-1/2", "u": [...], "v": "1",
                 "d": "-1/2", "r": "1/5"}   (numbers as strings or integers)
"""

import itertools
import json
import sys
from fractions import Fraction as F


# ---------------------------------------------------------------- parsing

def q(x):
    """A rational from an int or a decimal/fraction string; floats refused."""
    if isinstance(x, bool):
        raise ValueError("boolean where a rational is expected")
    if isinstance(x, int):
        return F(x)
    if isinstance(x, str):
        return F(x.strip())
    if isinstance(x, F):
        return x
    raise ValueError("not an exact rational (give a string or an int): %r" % (x,))


def parse_candidate(obj):
    L = int(obj.get("L", 3))
    if L not in (2, 3):
        raise ValueError("L must be 2 or 3")
    a = [q(t) for t in obj["a"]]
    u = [q(t) for t in obj["u"]]
    if len(a) != L or len(u) != L:
        raise ValueError("a and u must have L entries")
    c, v, d, r = q(obj["c"]), q(obj["v"]), q(obj["d"]), q(obj["r"])
    if r < 0:
        raise ValueError("r must be >= 0")
    return {"L": L, "a": a, "c": c, "u": u, "v": v, "d": d, "r": r}


def fs(x):
    return str(x)


# ---------------------------------------------------------------- the circuit, evaluated directly

def G(t):
    return F(1) if (t > 0 and t <= 1) else F(0)


def circuit(cand, y):
    g = sum(ai * yi for ai, yi in zip(cand["a"], y)) + cand["c"]
    h = G(g)
    ell = sum(ui * yi for ui, yi in zip(cand["u"], y)) + cand["v"] * h + cand["d"]
    return G(ell), h, g, ell


def in_ball(b, r, y):
    return all(abs(yi - bi) <= r for yi, bi in zip(y, b))


# ---------------------------------------------------------------- inequalities
# An inequality is (coef, const, strict): coef . y + const > 0 (strict) or >= 0.

def ineq(coef, const, strict):
    return (tuple(F(x) for x in coef), F(const), bool(strict))


def lemma_r_systems(cand):
    """The systems of Lemma R, built from the candidate, in W1's fixed order."""
    L, a, c, u, v, d, r = (cand[k] for k in ("L", "a", "c", "u", "v", "d", "r"))
    zero = [F(0)] * L
    systems = []
    for b in itertools.product((0, 1), repeat=L):
        p = sum(b) % 2
        box = []
        for i in range(L):
            e = list(zero)
            e[i] = F(1)
            box.append(ineq(e, -(b[i] - r), False))          # y_i - (b_i - r) >= 0
            e2 = list(zero)
            e2[i] = F(-1)
            box.append(ineq(e2, b[i] + r, False))            # (b_i + r) - y_i >= 0
        neg_a = [-x for x in a]
        regions = [
            ("on(0<g<=1)", 1, [ineq(a, c, True), ineq(neg_a, 1 - c, False)]),   # g > 0, 1 - g >= 0
            ("off(g<=0)", 0, [ineq(neg_a, -c, False)]),                          # -g >= 0
            ("off(g>1)", 0, [ineq(a, c - 1, True)]),                             # g - 1 > 0
        ]
        for rname, h, rineqs in regions:
            k = v * h + d                     # ell_h(y) = u.y + k
            neg_u = [-x for x in u]
            if p == 1:
                outs = [
                    ("out<=0", [ineq(neg_u, -k, False)]),          # -ell >= 0
                    ("out>1", [ineq(u, k - 1, True)]),             # ell - 1 > 0
                ]
            else:
                outs = [
                    ("0<out<=1", [ineq(u, k, True), ineq(neg_u, 1 - k, False)]),  # ell > 0, 1 - ell >= 0
                ]
            for oname, oineqs in outs:
                name = "b=%s p=%d h=%d %s %s" % ("".join(map(str, b)), p, h, rname, oname)
                systems.append({"name": name, "b": b, "p": p, "h": h,
                                "ineqs": box + rineqs + oineqs})
    return systems


# ---------------------------------------------------------------- Fourier-Motzkin with strictness and multipliers
# A tracked inequality is (coef, const, strict, mult), mult a dict {index of the
# original inequality: positive Fraction} with  sum mult_k * orig_k == this one.

def normalise(t, var):
    """Scale by 1/|coef[var]| when that is nonzero (keeps sign and strictness)."""
    coef, const, strict, mult = t
    s = abs(coef[var])
    if s == 0 or s == 1:
        return t
    return (tuple(x / s for x in coef), const / s, strict, {k: m / s for k, m in mult.items()})


def combine(pos, neg, var):
    """pos has coef[var] = +1, neg has coef[var] = -1 after normalisation; add them."""
    coef = tuple(x + y for x, y in zip(pos[0], neg[0]))
    assert coef[var] == 0
    const = pos[1] + neg[1]
    strict = pos[2] or neg[2]
    mult = dict(pos[3])
    for k, m in neg[3].items():
        mult[k] = mult.get(k, F(0)) + m
    return (coef, const, strict, mult)


def canon_key(coef):
    """Direction key: coef scaled so its first nonzero entry has |.| = 1."""
    for x in coef:
        if x != 0:
            s = abs(x)
            return tuple(y / s for y in coef), s
    return tuple(coef), F(1)


def prune(rows):
    """Drop exact duplicates of direction keeping the tightest; detect constant
    contradictions.  Returns (rows, contradiction or None)."""
    best = {}
    for t in rows:
        coef, const, strict, mult = t
        if all(x == 0 for x in coef):
            if const < 0 or (const == 0 and strict):
                return rows, t
            continue                                  # 0 >= c or 0 > c with it true: drop
        key, s = canon_key(coef)
        cn = const / s                                 # key . y + cn (>|>=) 0
        if key not in best:
            best[key] = (cn, strict, t)
        else:
            cn0, st0, _ = best[key]
            # tighter: smaller constant; at equal constants strict is tighter
            if cn < cn0 or (cn == cn0 and strict and not st0):
                best[key] = (cn, strict, t)
    return [v[2] for v in best.values()], None


def fm_decide(ineqs, nvars):
    """Decide feasibility over R^nvars.

    Returns ("infeasible", certificate_mult) or ("feasible", point)."""
    rows = [(c, k, s, {i: F(1)}) for i, (c, k, s) in enumerate(ineqs)]
    rows, bad = prune(rows)
    if bad is not None:
        return "infeasible", bad[3]
    stages = [rows]                       # stages[j]: rows after eliminating vars 0..j-1
    for var in range(nvars):
        cur = stages[-1]
        pos, neg, rest = [], [], []
        for t in cur:
            if t[0][var] > 0:
                pos.append(normalise(t, var))
            elif t[0][var] < 0:
                neg.append(normalise(t, var))
            else:
                rest.append(t)
        new = list(rest)
        for P in pos:
            for N in neg:
                new.append(combine(P, N, var))
        new, bad = prune(new)
        if bad is not None:
            return "infeasible", bad[3]
        stages.append(new)
    # every variable eliminated and no constant contradiction: feasible.
    assert all(all(x == 0 for x in t[0]) for t in stages[-1])
    point = [None] * nvars
    for var in reversed(range(nvars)):
        rows_v = stages[var]              # involve vars var..nvars-1 only
        lo, lo_strict, hi, hi_strict = None, False, None, False
        for coef, const, strict, _ in rows_v:
            rhs = const + sum(coef[j] * point[j] for j in range(var + 1, nvars))
            cv = coef[var]
            if cv == 0:
                ok = rhs > 0 if strict else rhs >= 0
                if not ok:
                    raise RuntimeError("back-substitution: a fixed row fails")
                continue
            bound = -rhs / cv             # cv*x + rhs (>|>=) 0
            if cv > 0:                    # x > bound or x >= bound
                if lo is None or bound > lo or (bound == lo and strict):
                    lo, lo_strict = bound, (strict if (lo is None or bound > lo) else (lo_strict or strict))
            else:                         # x < bound or x <= bound
                if hi is None or bound < hi or (bound == hi and strict):
                    hi, hi_strict = bound, (strict if (hi is None or bound < hi) else (hi_strict or strict))
        if lo is None and hi is None:
            x = F(0)
        elif hi is None:
            x = lo + 1 if lo_strict else lo
        elif lo is None:
            x = hi - 1 if hi_strict else hi
        else:
            if lo > hi or (lo == hi and (lo_strict or hi_strict)):
                raise RuntimeError("back-substitution: empty interval (FM bug)")
            if lo == hi:
                x = lo
            elif not lo_strict:
                x = lo
            elif not hi_strict:
                x = hi
            else:
                x = (lo + hi) / 2
        point[var] = x
    return "feasible", point


def check_certificate(ineqs, mult, nvars):
    """Motzkin certificate: mult >= 0, sum mult*coef = 0, and sum mult*const < 0,
    or = 0 with a strict inequality carrying positive weight."""
    if not mult:
        return False
    if any(m < 0 for m in mult.values()):
        return False
    tot = [F(0)] * nvars
    const = F(0)
    used_strict = False
    for k, m in mult.items():
        if m == 0:
            continue
        coef, c0, strict = ineqs[k]
        for j in range(nvars):
            tot[j] += m * coef[j]
        const += m * c0
        used_strict = used_strict or strict
    if any(x != 0 for x in tot):
        return False
    return const < 0 or (const == 0 and used_strict)


def satisfies(ineqs, y):
    for coef, const, strict in ineqs:
        val = sum(cj * yj for cj, yj in zip(coef, y)) + const
        if not (val > 0 if strict else val >= 0):
            return False
    return True


# ---------------------------------------------------------------- the decision

def decide(cand, want_all=False):
    L = cand["L"]
    systems = lemma_r_systems(cand)
    expected = (6 + 3) * (2 ** (L - 1))
    if len(systems) != expected:
        raise RuntimeError("system count %d, expected %d" % (len(systems), expected))
    feasible = []
    certs = 0
    first = None
    for sysd in systems:
        status, data = fm_decide(sysd["ineqs"], L)
        if status == "infeasible":
            if not check_certificate(sysd["ineqs"], data, L):
                raise RuntimeError("unverified infeasibility certificate in " + sysd["name"])
            certs += 1
            continue
        y = data
        if not satisfies(sysd["ineqs"], y):
            raise RuntimeError("recovered point does not satisfy " + sysd["name"])
        out, h, g, ell = circuit(cand, y)
        if not in_ball(sysd["b"], cand["r"], y):
            raise RuntimeError("recovered point outside the ball in " + sysd["name"])
        if h != sysd["h"] or out == sysd["p"]:
            raise RuntimeError("direct evaluation disagrees with the system " + sysd["name"])
        rec = {"system": sysd["name"], "ball": "".join(map(str, sysd["b"])),
               "parity": sysd["p"], "y": [fs(t) for t in y], "g": fs(g), "h": int(h),
               "ell": fs(ell), "output": int(out),
               "evaluated": "y in B_r(b): yes; output %d != par(b) = %d" % (out, sysd["p"])}
        feasible.append(rec)
        if first is None:
            first = rec
            if not want_all:
                break
    res = {"checker": "W1", "L": L,
           "candidate": {"a": [fs(t) for t in cand["a"]], "c": fs(cand["c"]),
                         "u": [fs(t) for t in cand["u"]], "v": fs(cand["v"]),
                         "d": fs(cand["d"]), "r": fs(cand["r"])},
           "systems": len(systems)}
    if first is None:
        res.update({"verdict": "accept", "infeasible_with_verified_certificate": certs})
    else:
        res.update({"verdict": "reject", "failing_system": first})
        if want_all:
            res["feasible_systems"] = feasible
            res["infeasible_with_verified_certificate"] = certs
    return res


def main(argv):
    if len(argv) < 2:
        sys.stderr.write(__doc__)
        return 1
    with open(argv[1]) as fh:
        obj = json.load(fh)
    try:
        cand = parse_candidate(obj)
        res = decide(cand, want_all=("--all" in argv[2:]))
    except Exception as e:  # an error is never a verdict
        sys.stdout.write(json.dumps({"checker": "W1", "verdict": "error", "error": str(e)}) + "\n")
        return 1
    sys.stdout.write(json.dumps(res, indent=1) + "\n")
    return 0 if res["verdict"] == "accept" else 10


if __name__ == "__main__":
    sys.exit(main(sys.argv))
