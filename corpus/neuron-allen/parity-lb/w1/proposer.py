#!/usr/bin/env python3
"""The proposer for PREREG-6 (rule I2: it proposes, it never admits).

Every candidate it makes is sent to W1 (w1.decide, imported from w1.py beside
this file) and logged, one JSON line per candidate, with W1's verdict and, for
a reject, W1's failing system and exact point.  Duplicates (the same exact
rationals) are logged as duplicates of the first occurrence and not re-sent.
Nothing the proposer computes in floating point is a verdict: its numbers only
choose which exact rationals W1 is asked about.

Modes (PREREG-6, "The proposer"):
  hand   (iii) candidates written by hand, read from a JSON file.
  grid   (i)   first gate (a, c) on a fixed rational grid; for each, the exact
               region vertices of every ball on each side of the first gate,
               and the output gate's (u, v, d) by a MILP over the region
               vertices with binaries only for the side (<= 0 or > 1) of each
               even-ball region; strict conditions carry a fixed margin
               DELTA, every condition a common slack s, and the program
               minimizes s (score -s).  For a fixed (a, c), score 0 means a
               solution with margin DELTA at the bound M (float tolerance).
  cegis  (ii)  a MILP over all five parameters with big-M constraints at a
               finite set of points (the eight ball centres at the start);
               each solution is rationalized and sent to W1; W1's failing
               points are added to the set (counterexample-guided).  The
               PREREG's plan named the balls' vertices; starting from all 64
               vertices made a single MILP run past 2 minutes, so the vertices
               enter only as W1 returns them.
               Its (a, c) is also re-solved by the region program.
  local  (i')  hill-climbing over rational (a, c) on the region program's
               score, from the best grid points or random starts.

Usage:
  proposer.py --r 1/4 --modes hand,grid,cegis,local --budget-seconds 6900 \
              --log search-r1_4.jsonl --accepted accepted.json [--stop-on-accept] \
              [--hand hand-r1_4.json] [--seed 1]
"""

import argparse
import hashlib
import itertools
import json
import os
import random
import subprocess
import sys
import time
from fractions import Fraction as F

import numpy as np
from scipy.optimize import LinearConstraint, milp, linprog, Bounds

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import w1  # noqa: E402  (the checker; the proposer calls it, it does not change it)

HOME = os.path.expanduser("~")


def utc():
    return subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True,
                          text=True, check=True).stdout.strip()


def tilde(s):
    return s.replace(HOME, "~")


def sha256(path):
    with open(path, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()


# ------------------------------------------------------------------ geometry, exact

def balls(L):
    return [(b, sum(b) % 2) for b in itertools.product((0, 1), repeat=L)]


def gval(a, c, y):
    return sum(ai * yi for ai, yi in zip(a, y)) + c


def box_points(b, r, L, a, c):
    """Corners of the box and the points where its edges cross g = 0 and g = 1."""
    lo = [F(bi) - r for bi in b]
    hi = [F(bi) + r for bi in b]
    pts = set()
    for corner in itertools.product(*[(lo[i], hi[i]) for i in range(L)]):
        pts.add(tuple(corner))
    for j in range(L):
        if a[j] == 0 or lo[j] == hi[j]:
            continue
        others = [i for i in range(L) if i != j]
        for fixed in itertools.product(*[(lo[i], hi[i]) for i in others]):
            base = c + sum(a[i] * v for i, v in zip(others, fixed))
            for level in (F(0), F(1)):
                yj = (level - base) / a[j]
                if lo[j] <= yj <= hi[j]:
                    y = [None] * L
                    for i, v in zip(others, fixed):
                        y[i] = v
                    y[j] = yj
                    pts.add(tuple(y))
    return sorted(pts)


def regions(a, c, r, L):
    """Each ball's nonempty regions: dict(b, p, h, kind, pts=[(y, included)])."""
    out = []
    for b, p in balls(L):
        pts = box_points(b, r, L, a, c)
        gs = [gval(a, c, y) for y in pts]
        gmin, gmax = min(gs), max(gs)
        if gmax > 0 and gmin <= 1:      # on: 0 < g <= 1
            rp = [(y, g > 0) for y, g in zip(pts, gs) if 0 <= g <= 1]
            out.append(dict(b=b, p=p, h=1, kind="on", pts=rp))
        if gmin <= 0:                   # off-low: g <= 0
            rp = [(y, True) for y, g in zip(pts, gs) if g <= 0]
            out.append(dict(b=b, p=p, h=0, kind="low", pts=rp))
        if gmax > 1:                    # off-high: g > 1
            rp = [(y, g > 1) for y, g in zip(pts, gs) if g >= 1]
            out.append(dict(b=b, p=p, h=0, kind="high", pts=rp))
    return out


# ------------------------------------------------------------------ the region program (fixed a, c)
# Every condition is written with one slack s >= 0, and strict conditions with a
# fixed margin DELTA:  strict  X > 0  becomes  X >= DELTA - s,  non-strict
# X >= 0 becomes X >= -s.  The program minimizes s; the score is -s.  Score 0
# (to 1e-9) means the program found (u, v, d) meeting every condition at the
# region vertices with margin DELTA on the strict ones.  ell = 0 everywhere
# always gives s = DELTA, so the score lies in [-DELTA, 0] and is graded.
# A score is the program's suggestion, nothing more: W1 decides.
DELTA = 1e-3


def score_of(s):
    return -float(s)


def region_program(regs, L, r, M=64.0, time_limit=10.0, delta=DELTA, l1=False):
    """MILP in (u, v, d, s, z).  Returns dict(t, u, v, d, z, zs) or None.
    With l1=True every row gets its own slack and the sum is minimized (a
    graded guidance score for the local search; the shared s is fixed to 0)."""
    zs = [i for i, R in enumerate(regs) if R["p"] == 0]
    zidx = {i: k for k, i in enumerate(zs)}
    nx = L + 3 + len(zs)            # u[0..L-1], v, d, s, z...
    iv, idd, isl = L, L + 1, L + 2
    BM = M * (L * (1 + float(r)) + 2) + 10.0
    rows, lb, ub = [], [], []

    for i, R in enumerate(regs):
        h = R["h"]
        for y, inc in R["pts"]:
            base = np.zeros(nx)
            base[:L] = [float(t) for t in y]
            base[iv] = h
            base[idd] = 1.0             # base . x = ell
            if R["p"] == 1:
                e = base.copy(); e[isl] = 1.0                  # ell + s >= delta (inc) / 0
                rows.append(e); lb.append(delta if inc else 0.0); ub.append(np.inf)
                e = -base.copy(); e[isl] = 1.0                 # 1 - ell + s >= 0
                rows.append(e); lb.append(-1.0); ub.append(np.inf)
            else:
                zk = L + 3 + zidx[i]
                e = -base.copy(); e[isl] = 1.0; e[zk] = BM     # z = 0: -ell + s >= 0
                rows.append(e); lb.append(0.0); ub.append(np.inf)
                e = base.copy(); e[isl] = 1.0; e[zk] = -BM     # z = 1: ell - 1 + s >= delta (inc) / 0
                rows.append(e); lb.append(1.0 + (delta if inc else 0.0) - BM); ub.append(np.inf)
    A = np.array(rows)
    cvec = np.zeros(nx); cvec[isl] = 1.0
    lo = np.array([-M] * (L + 2) + [0.0] + [0.0] * len(zs))
    hi = np.array([M] * (L + 2) + [np.inf] + [1.0] * len(zs))
    integ = np.array([0] * (L + 3) + [1] * len(zs))
    if l1:
        nr = A.shape[0]
        A = np.hstack([A, np.eye(nr)])
        A[:, isl] = 0.0
        hi = hi.copy(); hi[isl] = 0.0
        cvec = np.concatenate([np.zeros(nx), np.ones(nr)])
        lo = np.concatenate([lo, np.zeros(nr)])
        hi = np.concatenate([hi, np.full(nr, np.inf)])
        integ = np.concatenate([integ, np.zeros(nr, dtype=int)])
    res = milp(cvec, integrality=integ, bounds=Bounds(lo, hi),
               constraints=LinearConstraint(A, lb, ub),
               options={"time_limit": time_limit, "disp": False})
    if res.x is None:
        return None
    x = res.x
    sc = -float(res.fun) if l1 else score_of(x[isl])
    return dict(t=sc, u=list(x[:L]), v=float(x[iv]), d=float(x[idd]),
                z=[int(round(x[L + 3 + k])) for k in range(len(zs))], zs=zs)



def snap_exact(x0, rows_exact):
    """Project rational x0 onto {row . x = rhs} for the given exact rows
    (least-norm correction, exact).  rows_exact: list of (coef list, rhs)."""
    # keep an independent subset
    basis, keep = [], []
    for coef, rhs in rows_exact:
        v = list(coef)
        for bv, piv in basis:
            if v[piv] != 0:
                f = v[piv] / bv[piv]
                v = [vi - f * bi for vi, bi in zip(v, bv)]
        nz = [k for k, t in enumerate(v) if t != 0]
        if nz:
            basis.append((v, nz[0]))
            keep.append((coef, rhs))
    if not keep:
        return x0
    m = len(keep)
    A = [list(cf) for cf, _ in keep]
    res = [sum(ai * xi for ai, xi in zip(A[i], x0)) - keep[i][1] for i in range(m)]
    AAt = [[sum(A[i][k] * A[j][k] for k in range(len(x0))) for j in range(m)] for i in range(m)]
    lam = solve_exact(AAt, res)
    if lam is None:
        return None
    return [x0[k] - sum(A[i][k] * lam[i] for i in range(m)) for k in range(len(x0))]


def solve_exact(Amat, bvec):
    n = len(Amat)
    M = [row[:] + [bvec[i]] for i, row in enumerate(Amat)]
    for col in range(n):
        piv = next((i for i in range(col, n) if M[i][col] != 0), None)
        if piv is None:
            return None
        M[col], M[piv] = M[piv], M[col]
        for i in range(n):
            if i != col and M[i][col] != 0:
                f = M[i][col] / M[col][col]
                M[i] = [a - f * b for a, b in zip(M[i], M[col])]
    return [M[i][n] / M[i][i] for i in range(n)]


def uvd_proposals(regs, L, sol, dens=(16, 1000, 10 ** 6)):
    """Exact (u, v, d) proposals from a region-program solution: rounded at
    several denominators, and the same snapped onto the active rows."""
    x = sol["u"] + [sol["v"], sol["d"]]
    out = []
    for D in dens:
        out.append([F(xi).limit_denominator(D) for xi in x])
    # snap: rows of the program in (u, v, d) only, active at the float point
    exact_rows = []
    zmap = dict(zip(sol["zs"], sol["z"]))
    for i, R in enumerate(regs):
        h = R["h"]
        for y, inc in R["pts"]:
            coef = list(y) + [F(h), F(1)]
            ell = sum(float(cf) * xi for cf, xi in zip(coef, x))
            cands = []
            if R["p"] == 1:
                if not inc:
                    cands.append((ell, F(0)))       # ell >= 0 tight
                cands.append((ell, F(1)))           # ell <= 1 tight
            else:
                if zmap[i] == 0:
                    cands.append((ell, F(0)))       # ell <= 0 tight
                elif not inc:
                    cands.append((ell, F(1)))       # ell >= 1 tight (excluded vertex)
            for val, rhs in cands:
                if abs(val - float(rhs)) < 1e-7:
                    exact_rows.append((coef, rhs))
    for D in (1000, 10 ** 6):
        x0 = [F(xi).limit_denominator(D) for xi in x]
        s = snap_exact(x0, exact_rows)
        if s is not None:
            out.append(s)
    return out


# ------------------------------------------------------------------ the CEGIS program (all five parameters)

def cegis_program(points, L, r, M=8.0, time_limit=60.0, delta=DELTA):
    """points: list of (y floats, p).  Variables a, c, u, v, d, s, then per
    point h, k (off side), o (output side, even balls), w = v*h.  Same slack
    scheme as the region program; minimizes s."""
    na = L + 1 + L + 2           # a, c, u, v, d
    ia, ic, iu, iv, idd = 0, L, L + 1, 2 * L + 1, 2 * L + 2
    isl = na
    per = 4                      # h, k, o, w
    nx = na + 1 + per * len(points)
    BG = M * (L * (1 + float(r)) + 1) + 2 * M + 10.0
    rows, lb, ub = [], [], []
    for s_, (y, p) in enumerate(points):
        ih, ik, io, iw = (na + 1 + per * s_ + j for j in range(4))

        def g_row():
            e = np.zeros(nx); e[ia:ia + L] = y; e[ic] = 1.0; return e

        def l_row():
            e = np.zeros(nx); e[iu:iu + L] = y; e[iw] = 1.0; e[idd] = 1.0; return e
        # h = 1:  g + s >= delta ;  1 - g + s >= 0
        e = g_row(); e[isl] = 1; e[ih] -= BG; rows.append(e); lb.append(delta - BG); ub.append(np.inf)
        e = -g_row(); e[isl] = 1; e[ih] -= BG; rows.append(e); lb.append(-1 - BG); ub.append(np.inf)
        # h = 0, k = 0:  -g + s >= 0
        e = -g_row(); e[isl] = 1; e[ih] += BG; e[ik] += BG; rows.append(e); lb.append(0.0); ub.append(np.inf)
        # h = 0, k = 1:  g - 1 + s >= delta
        e = g_row(); e[isl] = 1; e[ih] += BG; e[ik] -= BG; rows.append(e); lb.append(1 + delta - BG); ub.append(np.inf)
        # k + h <= 1
        e = np.zeros(nx); e[ih] = 1; e[ik] = 1; rows.append(e); lb.append(-np.inf); ub.append(1.0)
        # w = v h
        e = np.zeros(nx); e[iw] = 1; e[ih] = -M; rows.append(e); lb.append(-np.inf); ub.append(0.0)
        e = np.zeros(nx); e[iw] = 1; e[ih] = M; rows.append(e); lb.append(0.0); ub.append(np.inf)
        e = np.zeros(nx); e[iw] = 1; e[iv] = -1; e[ih] = M; rows.append(e); lb.append(-np.inf); ub.append(M)
        e = np.zeros(nx); e[iw] = 1; e[iv] = -1; e[ih] = -M; rows.append(e); lb.append(-M); ub.append(np.inf)
        if p == 1:
            e = l_row(); e[isl] = 1; rows.append(e); lb.append(delta); ub.append(np.inf)
            e = -l_row(); e[isl] = 1; rows.append(e); lb.append(-1.0); ub.append(np.inf)
        else:
            e = -l_row(); e[isl] = 1; e[io] = BG; rows.append(e); lb.append(0.0); ub.append(np.inf)
            e = l_row(); e[isl] = 1; e[io] = -BG; rows.append(e); lb.append(1 + delta - BG); ub.append(np.inf)
    A = np.array(rows)
    cvec = np.zeros(nx); cvec[isl] = 1.0
    lo = [-M] * na + [0.0]
    hi = [M] * na + [np.inf]
    integ = [0] * (na + 1)
    for _ in points:
        lo += [0, 0, 0, -M]; hi += [1, 1, 1, M]; integ += [1, 1, 1, 0]
    res = milp(cvec, integrality=np.array(integ), bounds=Bounds(np.array(lo), np.array(hi)),
               constraints=LinearConstraint(A, lb, ub),
               options={"time_limit": time_limit, "disp": False})
    if res.x is None:
        return None
    x = res.x
    return dict(t=score_of(x[isl]), a=list(x[ia:ia + L]), c=float(x[ic]), u=list(x[iu:iu + L]),
                v=float(x[iv]), d=float(x[idd]), status=int(res.status))



# ------------------------------------------------------------------ the log and W1

class Search:
    def __init__(self, L, r, log_path, accepted_path, stop_on_accept, deadline):
        self.L, self.r = L, r
        self.log = open(log_path, "a")
        self.accepted_path = accepted_path
        self.stop_on_accept = stop_on_accept
        self.deadline = deadline
        self.t0 = time.monotonic()
        self.seen = {}
        self.n = 0
        self.counts = {"candidates": 0, "sent_to_w1": 0, "accept": 0, "reject": 0,
                       "duplicate": 0, "w1_error": 0}
        self.by_method = {}
        self.fail_hist = {}
        self.accepted = None
        self.best_t = None

    def time_left(self):
        return self.deadline - time.monotonic()

    def done(self):
        return (self.accepted is not None and self.stop_on_accept) or self.time_left() <= 0

    def propose(self, method, a, c, u, v, d, note=None):
        """Send one exact candidate to W1 and log it.  Returns W1's result or None."""
        self.n += 1
        self.counts["candidates"] += 1
        bm = self.by_method.setdefault(method, {"candidates": 0, "accept": 0, "reject": 0, "duplicate": 0})
        bm["candidates"] += 1
        key = tuple(a) + (c,) + tuple(u) + (v, d, self.r)
        rec = {"id": self.n, "method": method, "t_s": round(time.monotonic() - self.t0, 3),
               "a": [str(x) for x in a], "c": str(c), "u": [str(x) for x in u], "v": str(v),
               "d": str(d), "r": str(self.r)}
        if note is not None:
            rec["note"] = note
        if key in self.seen:
            first = self.seen[key]
            rec["status"] = "duplicate"
            rec["duplicate_of"] = first[0]
            rec["w1_verdict_of_first"] = first[1]
            self.counts["duplicate"] += 1
            bm["duplicate"] += 1
            self.log.write(json.dumps(rec, separators=(",", ":")) + "\n")
            return None
        cand = {"L": self.L, "a": list(a), "c": c, "u": list(u), "v": v, "d": d, "r": self.r}
        self.counts["sent_to_w1"] += 1
        try:
            res = w1.decide(cand)
        except Exception as e:  # an error is logged, never a verdict
            rec["status"] = "w1_error"
            rec["w1_error"] = str(e)
            self.counts["w1_error"] += 1
            self.seen[key] = (self.n, "error")
            self.log.write(json.dumps(rec, separators=(",", ":")) + "\n")
            return None
        rec["status"] = "checked"
        rec["w1_verdict"] = res["verdict"]
        self.seen[key] = (self.n, res["verdict"])
        if res["verdict"] == "accept":
            self.counts["accept"] += 1
            bm["accept"] += 1
            rec["w1_infeasible_with_verified_certificate"] = res["infeasible_with_verified_certificate"]
            if self.accepted is None:
                self.accepted = dict(id=self.n, method=method, candidate=res["candidate"], L=self.L)
                with open(self.accepted_path, "w") as fh:
                    json.dump({"L": self.L, **res["candidate"],
                               "found_by": method, "log_id": self.n,
                               "w1": "accept (all %d systems infeasible, certificates verified)"
                                     % res["systems"],
                               "standing": "PROPOSED ONLY: not a result until W2 and both kernels accept"},
                              fh, indent=1)
                    fh.write("\n")
        else:
            self.counts["reject"] += 1
            bm["reject"] += 1
            fsys = res["failing_system"]
            rec["w1_failing_system"] = fsys["system"]
            rec["w1_point"] = fsys["y"]
            name = fsys["system"]
            self.fail_hist[name] = self.fail_hist.get(name, 0) + 1
        self.log.write(json.dumps(rec, separators=(",", ":")) + "\n")
        return res

    def event(self, **kw):
        kw["event"] = kw.pop("kind")
        kw["t_s"] = round(time.monotonic() - self.t0, 3)
        self.log.write(json.dumps(kw, separators=(",", ":")) + "\n")
        self.log.flush()


# ------------------------------------------------------------------ modes

def q(x):
    return F(x) if not isinstance(x, float) else F(x).limit_denominator(10 ** 6)


def mode_hand(S, path):
    with open(path) as fh:
        hand = json.load(fh)
    for h in hand["candidates"]:
        if S.done():
            return
        S.propose("hand", [F(x) for x in h["a"]], F(h["c"]), [F(x) for x in h["u"]],
                  F(h["v"]), F(h["d"]), note=h.get("why"))


GUIDE_DELTA = 0.05


def eval_ac(S, a, c, method, M=64.0, guide=False):
    """Region program at exact (a, c); every (u, v, d) proposal goes to W1.
    Returns the max-slack score, or with guide=True the L1 guidance score."""
    regs = regions(a, c, S.r, S.L)
    sols = [("max", region_program(regs, S.L, S.r, M=M))]
    if guide:
        sols.append(("l1", region_program(regs, S.L, S.r, M=M, delta=GUIDE_DELTA, l1=True)))
    out = None
    for kind, sol in sols:
        if sol is None:
            S.event(kind="region_program_failed", a=[str(x) for x in a], c=str(c), method=method,
                    program=kind)
            continue
        for prop in uvd_proposals(regs, S.L, sol):
            if S.done():
                break
            u, v, d = prop[:S.L], prop[S.L], prop[S.L + 1]
            S.propose(method, a, c, u, v, d, note="region %s score=%.4g" % (kind, sol["t"]))
        if kind == "max" and (S.best_t is None or sol["t"] > S.best_t[0]):
            S.best_t = (sol["t"], [str(x) for x in a], str(c), method)
        if (kind == "l1") == guide:
            out = sol["t"]
    return out


def grid_points(L, r):
    """The fixed grid, reduced by two symmetries of the problem (a proposer's
    reduction; W1 sees every candidate in full):
      - permuting the inputs permutes a and u;
      - reflecting two inputs, y_i -> 1 - y_i and y_j -> 1 - y_j, maps each
        ball onto a ball of the same parity and the circuit onto a TwoGate
        with a_i, a_j, u_i, u_j negated, c + a_i + a_j and d + u_i + u_j.
    So every a is equivalent to one with entries sorted in decreasing order
    and at most one negative entry, placed last.  Entries of a: 0 to 2 in
    steps of 1/4 (and -1/4 to -2 for the last); c: every multiple of 1/8 for
    which g = a.y + c takes values both in (0, 1] and outside it on the cube
    [-r, 1 + r]^L.  The u, v, d come from the region program (any reals
    within the bound M), so the reduction loses nothing for them."""
    pos = [F(k, 4) for k in range(0, 9)]
    neg = [F(-k, 4) for k in range(1, 9)]
    dirs = []
    for comb in itertools.combinations_with_replacement(sorted(pos, reverse=True), L):
        a = sorted(comb, reverse=True)
        if any(x != 0 for x in a):
            dirs.append(a)
    for comb in itertools.combinations_with_replacement(sorted(pos, reverse=True), L - 1):
        head = sorted(comb, reverse=True)
        for n in neg:
            dirs.append(head + [n])
    dirs.sort(key=lambda a: (max(abs(x) for x in a), sum(abs(x) for x in a), [-x for x in a]))
    out = []
    for a in dirs:
        lo = sum(x * (-r if x > 0 else 1 + r) for x in a)     # min of a.y on the cube
        hi = sum(x * (1 + r if x > 0 else -r) for x in a)     # max
        # c such that g = a.y + c, whose range on the cube is [lo + c, hi + c],
        # is on (0 < g <= 1) somewhere and off somewhere on the cube
        k0 = int((-hi) * 8) - 2
        k1 = int((1 - lo) * 8) + 2
        for k in range(k0, k1 + 1):
            c = F(k, 8)
            on = hi + c > 0 and lo + c <= 1
            off = lo + c <= 0 or hi + c > 1
            if on and off:
                out.append((list(a), c))
    return out, len(dirs)


def mode_grid(S, scores):
    pts, ndirs = grid_points(S.L, S.r)
    S.event(kind="grid_start", grid_points=len(pts), directions=ndirs,
            grid="a canonical up to input permutation and paired reflection: entries 0..2 step 1/4, "
                 "the last may be -1/4..-2; c every multiple of 1/8 where the first gate can switch "
                 "on the cube [-r, 1+r]^L")
    k = 0
    for a, c in pts:
        if S.done():
            break
        t = eval_ac(S, a, c, "grid")
        k += 1
        if t is not None:
            scores.append((t, a, c))
    S.event(kind="grid_end", grid_points_evaluated=k, grid_points=len(pts))


def mode_cegis(S, rng, M=8.0, max_iter=10 ** 6, restarts_seed=0):
    L, r = S.L, S.r
    base = []
    for b, p in balls(L):                      # the ball centres only; W1 adds the rest
        base.append(([float(bi) for bi in b], p))
    pts = list(base)
    keyset = set(tuple(round(t, 12) for t in y) + (p,) for y, p in pts)
    it = 0
    S.event(kind="cegis_start", initial_points=len(pts), M=M)
    while not S.done() and it < max_iter:
        it += 1
        tl = max(1.0, min(60.0, S.time_left()))
        sol = cegis_program(pts, L, r, M=M, time_limit=tl)
        if sol is None:
            S.event(kind="cegis_no_solution", iteration=it, points=len(pts))
            return
        S.event(kind="cegis_iter", iteration=it, points=len(pts), t=sol["t"], status=sol["status"])
        if sol["t"] < -1e-7 and sol["status"] == 0:
            S.event(kind="cegis_no_margin_solution", iteration=it, points=len(pts), score=sol["t"],
                    note="the point MILP has optimum slack > 0 at this M and margin; stopping CEGIS")
            return
        new_pts = []
        for D in (8, 100, 10 ** 4):
            a = [F(x).limit_denominator(D) for x in sol["a"]]
            c = F(sol["c"]).limit_denominator(D)
            u = [F(x).limit_denominator(D) for x in sol["u"]]
            v = F(sol["v"]).limit_denominator(D)
            d = F(sol["d"]).limit_denominator(D)
            if S.done():
                break
            res = S.propose("cegis", a, c, u, v, d, note="iter %d score=%.3g D=%d" % (it, sol["t"], D))
            if res is not None and res["verdict"] == "reject":
                fsys = res["failing_system"]
                new_pts.append(([float(F(t)) for t in fsys["y"]], fsys["parity"]))
            if any(x != 0 for x in a) and not S.done():
                eval_ac(S, a, c, "cegis+region")
        # every feasible system's point at the D = 10^4 rounding
        a = [F(x).limit_denominator(10 ** 4) for x in sol["a"]]
        c = F(sol["c"]).limit_denominator(10 ** 4)
        u = [F(x).limit_denominator(10 ** 4) for x in sol["u"]]
        cand = {"L": L, "a": a, "c": c, "u": u, "v": F(sol["v"]).limit_denominator(10 ** 4),
                "d": F(sol["d"]).limit_denominator(10 ** 4), "r": r}
        try:
            full = w1.decide(cand, want_all=True)
            fl = full.get("feasible_systems", [])
            for fsys in fl[:: max(1, len(fl) // 3)][:3]:     # at most 3 more, spread over the list
                new_pts.append(([float(F(t)) for t in fsys["y"]], fsys["parity"]))
        except Exception:
            pass
        added = 0
        for y, p in new_pts:
            kk = tuple(round(t, 12) for t in y) + (p,)
            if kk not in keyset:
                keyset.add(kk)
                pts.append((y, p))
                added += 1
        if added == 0 and not S.done():
            # no new counterexample from W1 (all already in the set): perturb
            y = [float(rng.uniform(-float(r), float(r))) + bi for bi in balls(L)[it % (2 ** L)][0]]
            pts.append((y, balls(L)[it % (2 ** L)][1]))
            S.event(kind="cegis_random_point", iteration=it)


def random_start(rng, L):
    a = [F(rng.randint(-8, 8), 4) for _ in range(L)]
    if all(x == 0 for x in a):
        a[0] = F(1)
    return (None, a, F(rng.randint(-12, 4), 4))


def mode_local(S, rng, starts, steps_per_start=300):
    """Hill-climb the L1 guidance score over rational (a, c): from the given
    starts, then from random starts until the deadline."""
    S.event(kind="local_start", starts=len(starts))
    si = -1
    while not S.done():
        si += 1
        if si < len(starts):
            _, a0, c0 = starts[si]
        else:
            _, a0, c0 = random_start(rng, S.L)
        a, c = list(a0), c0
        t = eval_ac(S, a, c, "local", guide=True)
        if t is None:
            t = -1e9
        step = 0.25
        for k in range(steps_per_start):
            if S.done():
                return
            a2 = [(x + F(rng.gauss(0, step)).limit_denominator(64)).limit_denominator(256) for x in a]
            c2 = (c + F(rng.gauss(0, step)).limit_denominator(64)).limit_denominator(256)
            if all(x == 0 for x in a2):
                continue
            t2 = eval_ac(S, a2, c2, "local", guide=True)
            if t2 is not None and t2 > t:
                a, c, t = a2, c2, t2
            elif k % 50 == 49:
                step = max(step / 2, 1 / 64)
        S.event(kind="local_end", start=si, best_t=t, a=[str(x) for x in a], c=str(c))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--r", required=True)
    ap.add_argument("--L", type=int, default=3)
    ap.add_argument("--modes", default="hand,grid,cegis,local")
    ap.add_argument("--budget-seconds", type=float, required=True)
    ap.add_argument("--log", required=True)
    ap.add_argument("--accepted", required=True)
    ap.add_argument("--hand", default=None)
    ap.add_argument("--stop-on-accept", action="store_true")
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--cegis-seconds", type=float, default=1800.0)
    args = ap.parse_args()
    r = F(args.r)
    start_utc = utc()
    deadline = time.monotonic() + args.budget_seconds
    S = Search(args.L, r, args.log, args.accepted, args.stop_on_accept, deadline)
    rng = random.Random(args.seed)
    import scipy
    S.event(kind="start", started_utc=start_utc, r=str(r), L=args.L, modes=args.modes,
            budget_seconds=args.budget_seconds, seed=args.seed,
            w1_sha256=sha256(os.path.join(HERE, "w1.py")),
            proposer_sha256=sha256(os.path.abspath(__file__)),
            python=sys.version.split()[0], numpy=np.__version__, scipy=scipy.__version__,
            argv=[tilde(x) for x in sys.argv])
    modes = args.modes.split(",")
    scores = []
    for m in modes:
        if S.done():
            break
        S.event(kind="mode_start", mode=m, utc_note="elapsed only; wall clock at start/end lines")
        if m == "hand":
            mode_hand(S, args.hand)
        elif m == "grid":
            mode_grid(S, scores)
        elif m == "cegis":
            saved = S.deadline
            S.deadline = min(saved, time.monotonic() + args.cegis_seconds)
            mode_cegis(S, rng)
            S.deadline = saved
        elif m == "local":
            scores.sort(key=lambda z: -z[0])
            starts = scores[:40]
            mode_local(S, rng, starts)
        S.event(kind="mode_end", mode=m, counts=dict(S.counts))
    end_utc = utc()
    summary = {"event": "end", "started_utc": start_utc, "finished_utc": end_utc,
               "wall_seconds": round(time.monotonic() - S.t0, 1), "r": str(r), "L": args.L,
               "counts": S.counts, "by_method": S.by_method,
               "w1_failing_system_histogram": dict(sorted(S.fail_hist.items(), key=lambda z: -z[1])),
               "best_region_margin": S.best_t,
               "accepted": S.accepted,
               "standing": "a proposer's count, not a result about any item (PREREG-6)"}
    S.log.write(json.dumps(summary) + "\n")
    S.log.close()
    print(json.dumps(summary, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
