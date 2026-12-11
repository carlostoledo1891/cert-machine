#!/usr/bin/env python3
"""An extra check of W1, beyond PREREG-6's calibration (not one of its lines).

For random candidates near the calibration circuits (L = 2 and 3, r in
{0, 1/10, 1/5, 1/4, 1/3}), W1's verdict is compared with an exact probe written
here: the circuit evaluated at every box corner and at every point where a box
edge crosses g = 0, g = 1, ell_0 = 0, ell_0 = 1, ell_1 = 0, ell_1 = 1, and at
random rational points.  The probe can catch a wrong ACCEPT (a probe point that
fails); a REJECT is already checked by W1 itself (its point is evaluated).  The
probe is incomplete (a failing point may lie inside a face), so a probe that
finds nothing says nothing.  Exit 0 if no ACCEPT is contradicted.
"""

import itertools
import json
import os
import random
import sys
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import w1  # noqa: E402


def win(t):
    return 1 if 0 < t <= 1 else 0


def out(c, y):
    h = win(sum(x * z for x, z in zip(c["a"], y)) + c["c"])
    return win(sum(x * z for x, z in zip(c["u"], y)) + c["v"] * h + c["d"])


def probe(c, rng):
    L, r = c["L"], c["r"]
    for b in itertools.product((0, 1), repeat=L):
        p = sum(b) % 2
        lo = [bi - r for bi in b]
        hi = [bi + r for bi in b]
        pts = [list(t) for t in itertools.product(*zip(lo, hi))]
        forms = [(c["a"], c["c"]), (c["a"], c["c"] - 1),
                 (c["u"], c["d"]), (c["u"], c["d"] - 1),
                 (c["u"], c["d"] + c["v"]), (c["u"], c["d"] + c["v"] - 1)]
        for j in range(L):
            others = [i for i in range(L) if i != j]
            for fixed in itertools.product(*[(lo[i], hi[i]) for i in others]):
                for coef, k in forms:
                    if coef[j] == 0:
                        continue
                    base = k + sum(coef[i] * v for i, v in zip(others, fixed))
                    yj = -base / coef[j]
                    if lo[j] <= yj <= hi[j]:
                        y = [None] * L
                        for i, v in zip(others, fixed):
                            y[i] = v
                        y[j] = yj
                        pts.append(y)
        for _ in range(30):
            pts.append([F(rng.randint(-1000, 1000), 1000) * r + bi for bi in b])
        for y in pts:
            if out(c, y) != p:
                return y, b
    return None


BASES = [
    (3, dict(a=[1, 1, 0], c=F(-1, 2), u=[0, 0, 1], v=1, d=F(-1, 2))),
    (3, dict(a=[F(1, 2)] * 3, c=F(-3, 4), u=[1, 1, 1], v=-2, d=F(-1, 2))),
    (2, dict(a=[1, 0], c=F(-1, 2), u=[0, 1], v=1, d=F(-1, 2))),
    (2, dict(a=[1, 0], c=F(-1, 2), u=[0, 1], v=1, d=F(-1, 4))),
]


def main():
    rng = random.Random(20261211)
    n = acc = rej = bad = 0
    for _ in range(3000):
        L, base = rng.choice(BASES)
        c = {"L": L, "r": rng.choice([F(0), F(1, 10), F(1, 5), F(1, 4), F(1, 3)])}
        for k in ("a", "u"):
            c[k] = [F(x) + (F(rng.randint(-2, 2), 16) if rng.random() < 0.4 else 0) for x in base[k]]
        for k in ("c", "v", "d"):
            c[k] = F(base[k]) + (F(rng.randint(-2, 2), 16) if rng.random() < 0.4 else 0)
        res = w1.decide(c)
        n += 1
        if res["verdict"] == "accept":
            acc += 1
            hit = probe(c, rng)
            if hit is not None:
                bad += 1
                print("CONTRADICTED ACCEPT", res["candidate"], "at", [str(t) for t in hit[0]], hit[1])
        else:
            rej += 1
    print(json.dumps({"candidates": n, "accept": acc, "reject": rej, "accept_contradicted_by_probe": bad}))
    return 0 if bad == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
