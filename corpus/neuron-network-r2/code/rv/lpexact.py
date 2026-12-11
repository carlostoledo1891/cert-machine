"""The exact LP engine of DEV-PROTOCOL-R2 section 4.6.

A bounded-variable primal simplex over flint fmpq, with Bland's rule under one fixed variable order (the first
eligible variable in that order enters; among the tied ratios the first in that order leaves), two phases (artificial
variables only on rows the starting point violates), no float anywhere and no float warm start. The box bounds are
variable bounds, so the basis is only as large as the number of general rows.

Versions, all on 2026-12-11 and before the freeze, for speed after the timing smoke on untrained networks (section 4.5
allows it before the freeze; README.md and calib/out/smoke-784/smoke.log keep the attempts): v1 calibrated in
attempts 1-4; v2 the cost-sign start, cheap bound flips, one phase 1 per system; v3 incremental duals and basic
values, checked against a full recomputation at every optimum; v4 Bland's order puts the free variables first; v5
the leaving row times G is summed over the nonzero entries of that row only.

Problem:  minimize c.x  subject to  G x <= b (row by row),  lo_j <= x_j <= up_j  (None = no bound).

Result (LPResult):
  status 'optimal': x (exact), value = c.x, lam (one per row, >= 0) with
      c + lam^T G = d (the reduced costs), d_j >= 0 where x_j is at its lower bound, <= 0 at its upper bound,
      0 for a free or basic variable; so value = min over the bounds of d.x - lam.b (weak duality, tight).
  status 'infeasible': lam (one per row, >= 0) with rho = lam^T G zero on every free variable and
      min over the bounds of rho.x > lam.b (a Farkas certificate of an empty system).
  status 'unbounded'.
The caller checks every certificate it writes against its own rows; the engine asserts the signs it promises.
"""

from flint import fmpq, fmpq_mat

ZERO = fmpq(0)
ONE = fmpq(1)


class LPResult:
    __slots__ = ("status", "x", "value", "lam", "pivots")

    def __init__(self, status, x=None, value=None, lam=None, pivots=0):
        self.status, self.x, self.value, self.lam, self.pivots = status, x, value, lam, pivots


class EngineError(Exception):
    """A promise of the engine failed (a bug): the caller refuses for control."""


def _no_rows(c, lo, up):
    x = []
    for j, cj in enumerate(c):
        if cj > 0:
            if lo[j] is None:
                return LPResult("unbounded")
            x.append(lo[j])
        elif cj < 0:
            if up[j] is None:
                return LPResult("unbounded")
            x.append(up[j])
        else:
            x.append(lo[j] if lo[j] is not None else (up[j] if up[j] is not None else ZERO))
    for j in range(len(c)):
        if lo[j] is not None and up[j] is not None and lo[j] > up[j]:
            raise EngineError("empty variable bounds")
    return LPResult("optimal", x, sum((cj * xj for cj, xj in zip(c, x)), ZERO), [], 0)


def solve(c, G, b, lo, up, tick=None):
    """c: list of N fmpq; G: fmpq_mat r x N; b: list of r fmpq; lo, up: lists of N (fmpq or None).
    tick(): called once per pivot (it may raise to stop the solve, for a cap)."""
    if len(b) == 0:
        return _no_rows(c, lo, up)
    lp = ExactLP(G, b, lo, up, tick, start_cost=c)
    infeasible = lp.phase1()
    if infeasible is not None:
        return infeasible
    res = lp.minimize(c)
    res.pivots = lp.pivots   # both phases (v5: before, a feasible solve reported its phase-2 pivots only)
    return res


class ExactLP:
    """One system G x <= b, lo <= x <= up, solved for feasibility once (phase 1) and then minimized for any number of
    objectives in turn (phase 2), each starting from the previous optimal basis (an exact warm start; no float).

    Starting point: each structural variable is nonbasic at a finite bound; with start_cost given, at the bound its
    cost favours (lower if the cost is >= 0, upper if < 0), else at its lower bound; a free variable starts at 0.
    A bound flip of the entering variable leaves the basis unchanged: the duals and reduced costs are kept, the basic
    values are updated exactly by the step, and the Bland scan resumes after the flipped variable (the variables before
    it in Bland's order are still ineligible), so the pivot sequence is the one a full recomputation would give. After a basis change the
    duals and reduced costs are updated exactly by the leaving row of the old basis inverse. Every optimum is checked
    against a full recomputation. The pivot rule is Bland's throughout, under the order: free structural variables,
    other structural variables, slacks, artificials (each group in index order).
    """

    def __init__(self, G, b, lo, up, tick=None, start_cost=None):
        N = G.ncols()
        r = len(b)
        for j in range(N):
            if lo[j] is not None and up[j] is not None and lo[j] > up[j]:
                raise EngineError("empty variable bounds")
        self.N, self.r, self.G, self.tick = N, r, G, tick
        self.Grows = G.tolist()
        self.Growm = [fmpq_mat(1, N, row) for row in self.Grows]   # rows of G, for the sparse leaving-row product
        lo_all = list(lo) + [ZERO] * r
        up_all = list(up) + [None] * r
        x = []
        for j in range(N):
            cj = ZERO if start_cost is None else start_cost[j]
            if cj < 0 and up[j] is not None:
                x.append(up[j])
            elif lo[j] is not None:
                x.append(lo[j])
            elif up[j] is not None:
                x.append(up[j])
            else:
                x.append(ZERO)
        x += [ZERO] * r
        resid = (fmpq_mat(r, 1, list(b)) - G * fmpq_mat(N, 1, x[:N])).entries()
        basis = []
        art_row = {}
        diag = []
        for i in range(r):
            if resid[i] >= 0:
                basis.append(N + i)
                x[N + i] = resid[i]
                diag.append(ONE)
            else:
                a = N + r + len(art_row)
                art_row[a] = i
                basis.append(a)
                lo_all.append(ZERO)
                up_all.append(None)
                x.append(-resid[i])
                diag.append(-ONE)
        self.lo_all, self.up_all, self.x, self.basis, self.art_row = lo_all, up_all, x, basis, art_row
        self.nvar = len(x)
        # Bland's order (version 4): the free structural variables first, then the other structural variables, then
        # the slacks, then the artificials, each group in index order. Any fixed order keeps Bland's guarantee; free
        # variables first lets them enter the basis before the box variables (they never leave it: no bound blocks).
        free = [j for j in range(N) if lo[j] is None and up[j] is None]
        boxed = [j for j in range(N) if lo[j] is not None or up[j] is not None]
        self.order = free + boxed + list(range(N, self.nvar))
        self.rank = [0] * self.nvar
        for pos, j in enumerate(self.order):
            self.rank[j] = pos
        self.Binv = fmpq_mat(r, r, [diag[i] if i == j else ZERO for i in range(r) for j in range(r)])
        self.isbasic = [False] * self.nvar
        for v in basis:
            self.isbasic[v] = True
        self.bmat = fmpq_mat(r, 1, list(b))
        self.pivots = 0
        self.feasible = None

    def _column(self, q):
        N, r = self.N, self.r
        if q < N:
            return fmpq_mat(r, 1, [row[q] for row in self.Grows])
        if q < N + r:
            return fmpq_mat(r, 1, [ONE if i == q - N else ZERO for i in range(r)])
        i = self.art_row[q]
        return fmpq_mat(r, 1, [-ONE if k == i else ZERO for k in range(r)])

    def _recompute(self, cost):
        N, r, x = self.N, self.r, self.x
        isbasic = self.isbasic
        xn = fmpq_mat(N, 1, [ZERO if isbasic[j] else x[j] for j in range(N)])
        xb = (self.Binv * (self.bmat - self.G * xn)).entries()
        for i, v in enumerate(self.basis):
            x[v] = xb[i]
        cb = fmpq_mat(1, r, [cost[v] for v in self.basis])
        pi = cb * self.Binv
        piv = pi.entries()
        dstruct = (fmpq_mat(1, N, cost[:N]) - pi * self.G).entries()
        d = list(dstruct)
        for i in range(r):
            d.append(cost[N + i] - piv[i])
        for a in range(N + r, self.nvar):
            d.append(cost[a] + piv[self.art_row[a]])
        return piv, d

    def _run(self, cost):
        """Simplex iterations from the current basis: returns ('optimal' | 'unbounded', pi).

        Bland's rule throughout. Basic values, duals and reduced costs are updated exactly after each step (a bound
        flip changes only x; a pivot updates pi and d by the leaving row of the basis inverse). At an optimum, a full
        recomputation must give the same values, or the engine raises (a bug, refused for control)."""
        x, lo_all, up_all = self.x, self.lo_all, self.up_all
        N, r = self.N, self.r
        piv, d = self._recompute(cost)
        scan = 0
        while True:
            isbasic, basis = self.isbasic, self.basis
            q = -1
            direction = 0
            order, rank = self.order, self.rank
            for pos in range(scan, self.nvar):
                j = order[pos]
                if isbasic[j]:
                    continue
                lj, uj = lo_all[j], up_all[j]
                if lj is not None and uj is not None and lj == uj:
                    continue
                dj = d[j]
                if dj < 0 and (uj is None or x[j] < uj):
                    q, direction = j, 1
                    break
                if dj > 0 and (lj is None or x[j] > lj):
                    q, direction = j, -1
                    break
            if q < 0:
                piv2, d2 = self._recompute(cost)
                if piv2 != piv or d2 != d:
                    raise EngineError("incremental duals differ from a full recomputation")
                return "optimal", piv
            if self.tick is not None:
                self.tick()
            alpha = (self.Binv * self._column(q)).entries()
            best = None  # (theta, variable index, row or -1, bound value)
            if direction > 0 and up_all[q] is not None:
                best = (up_all[q] - x[q], q, -1, up_all[q])
            if direction < 0 and lo_all[q] is not None:
                best = (x[q] - lo_all[q], q, -1, lo_all[q])
            for i, v in enumerate(basis):
                rate = -alpha[i] if direction > 0 else alpha[i]
                if rate < 0 and lo_all[v] is not None:
                    cand = ((x[v] - lo_all[v]) / (-rate), v, i, lo_all[v])
                elif rate > 0 and up_all[v] is not None:
                    cand = ((up_all[v] - x[v]) / rate, v, i, up_all[v])
                else:
                    continue
                if best is None or cand[0] < best[0] or (cand[0] == best[0] and rank[cand[1]] < rank[best[1]]):
                    best = cand
            if best is None:
                return "unbounded", piv
            self.pivots += 1
            theta, v, p, bound = best
            step = theta if direction > 0 else -theta
            if p < 0:
                # bound flip: basis, duals and reduced costs unchanged; variables before q in Bland's order stay
                # ineligible
                x[q] = bound
                for i, bv in enumerate(basis):
                    x[bv] = x[bv] - step * alpha[i]
                scan = rank[q] + 1
                continue
            for i, bv in enumerate(basis):
                x[bv] = x[bv] - step * alpha[i]
            x[q] = x[q] + step
            x[v] = bound
            ap = alpha[p]
            ep = fmpq_mat(1, r, [ONE if k == p else ZERO for k in range(r)])
            rho = ep * self.Binv                        # leaving row of the old basis inverse
            f = d[q] / ap
            rhol = rho.entries()
            rGm = None                                  # rho * G over the nonzero entries of rho only (v5)
            for i, rv in enumerate(rhol):
                if rv != 0:
                    term = self.Growm[i] * rv
                    rGm = term if rGm is None else rGm + term
            if rGm is None:
                raise EngineError("a zero row of the basis inverse")
            rG = rGm.entries()
            piv = [pv + f * rv for pv, rv in zip(piv, rhol)]
            for j in range(N):
                d[j] = d[j] - f * rG[j]
            for i in range(r):
                d[N + i] = d[N + i] - f * rhol[i]
            for a in range(N + r, self.nvar):
                d[a] = d[a] + f * rhol[self.art_row[a]]
            self.isbasic[v] = False
            self.isbasic[q] = True
            basis[p] = q
            rowp = rho * (ONE / ap)
            col = fmpq_mat(r, 1, [alpha[k] - (ONE if k == p else ZERO) for k in range(r)])
            self.Binv = self.Binv - col * rowp
            scan = 0

    def phase1(self):
        """None if the system is feasible (the basis is then feasible), else an 'infeasible' LPResult (Farkas)."""
        if self.art_row:
            cost1 = [ZERO] * self.nvar
            for a in self.art_row:
                cost1[a] = ONE
            status, piv = self._run(cost1)
            if status != "optimal":
                raise EngineError("phase 1 reported unbounded")
            w = sum((self.x[a] for a in self.art_row), ZERO)
            if w > 0:
                lam = [-p for p in piv]
                if any(l < 0 for l in lam):
                    raise EngineError("phase 1 multipliers with a negative entry")
                self.feasible = False
                return LPResult("infeasible", lam=lam, pivots=self.pivots)
            for a in self.art_row:
                self.up_all[a] = ZERO  # artificials are fixed at 0 from now on: they never enter again
        self.feasible = True
        return None

    def minimize(self, c):
        """Phase 2 for the objective c (list of N), from the current basis. Returns an LPResult; its pivots field is
        the number of pivots of this call."""
        if self.feasible is not True:
            raise EngineError("minimize before a feasible phase 1")
        before = self.pivots
        cost2 = list(c) + [ZERO] * (self.nvar - self.N)
        status, piv = self._run(cost2)
        if status == "unbounded":
            return LPResult("unbounded", pivots=self.pivots - before)
        lam = [-p for p in piv]
        if any(l < 0 for l in lam):
            raise EngineError("phase 2 multipliers with a negative entry")
        xs = self.x[:self.N]
        value = sum((cj * xj for cj, xj in zip(c, xs)), ZERO)
        return LPResult("optimal", list(xs), value, lam, self.pivots - before)
