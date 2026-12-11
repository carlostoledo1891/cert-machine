'use strict';
// W2 · an exact rational two-phase simplex on Lemma S's slack program, with Bland's rule.
//
// Lemma S (PREREG-6): the system { p_k(y) >= 0, k in N;  s_m(y) > 0, m in S } is feasible iff the LP
//     maximize t  subject to  p_k(y) >= 0,  s_m(y) >= t,  t <= 1      (y in R^L and t free)
// is feasible with optimum > 0.  The LP is bounded (t <= 1), so it is infeasible or has an optimum.
//
// Standard form used here: every free variable is split, y_i = y_i+ - y_i-, t = t+ - t-, all >= 0.
// Rows, in "A x <= b" form, one per inequality and one for t <= 1:
//     non-strict  coef·y + c0 >= 0      ->   -coef·y       <= c0
//     strict      coef·y + c0 >  0      ->   -coef·y + t   <= c0
//     t <= 1                            ->               t <= 1
// A slack per row. A row with b < 0 is multiplied by -1 and gets an artificial variable (phase 1 maximizes
// minus the sum of the artificials). Phase 2 maximizes t. Anti-cycling: Bland's rule in both phases (entering
// variable = the lowest-indexed column with a positive reduced cost; leaving row = minimum ratio, ties broken
// by the lowest-indexed basic variable). Bland's rule guarantees termination; a hard iteration cap is a guard.
//
// The simplex decides. Its answer is then re-checked by plain arithmetic that does not trust the simplex:
//   feasible   -> the point y is substituted into every inequality (strict ones strictly);
//   infeasible -> the row multipliers w read from the final tableau (the LP dual) must form a Motzkin
//                 certificate: w >= 0, sum_k w_k coef_k = 0, C = sum_k w_k c0_k, and C < 0, or C <= 0 with
//                 w_k > 0 on some strict row. (Any feasible y would give 0 <= sum w_k q_k(y) = C, with > 0
//                 when a strict row has weight: a contradiction.)

const R = require('./rat');
const { Q, ZERO, ONE, add, sub, mul, div, neg, sign, isZero, dot } = R;

const MAX_ITERS = 100000;

function decide(ineqs, L) {
  const nx = 2 * L + 2;            // y_1+, y_1-, ..., y_L+, y_L-, t+, t-
  const TP = 2 * L, TM = 2 * L + 1;
  const m = ineqs.length + 1;      // + the row t <= 1
  const A = [], b = [];
  for (const q of ineqs) {
    const row = new Array(nx).fill(ZERO);
    for (let i = 0; i < L; i++) { row[2 * i] = neg(q.coef[i]); row[2 * i + 1] = q.coef[i]; }
    if (q.strict) { row[TP] = ONE; row[TM] = neg(ONE); }
    A.push(row); b.push(q.c0);
  }
  { const row = new Array(nx).fill(ZERO); row[TP] = ONE; row[TM] = neg(ONE); A.push(row); b.push(ONE); }

  const nart = b.filter((x) => sign(x) < 0).length;
  const ncols = nx + m + nart, RHS = ncols;
  const T = [], basis = [];
  let k = 0;
  for (let i = 0; i < m; i++) {
    const s = sign(b[i]) < 0 ? -1n : 1n;
    const row = new Array(ncols + 1).fill(ZERO);
    for (let j = 0; j < nx; j++) row[j] = mul(A[i][j], Q(s));
    row[nx + i] = Q(s);
    row[RHS] = mul(b[i], Q(s));
    if (s < 0n) { row[nx + m + k] = ONE; basis.push(nx + m + k); k++; } else basis.push(nx + i);
    T.push(row);
  }

  const pivot = (r, j) => {
    const p = T[r][j];
    T[r] = T[r].map((x) => div(x, p));
    for (let i = 0; i < T.length; i++) {
      if (i === r || isZero(T[i][j])) continue;
      const f = T[i][j];
      T[i] = T[i].map((x, jj) => sub(x, mul(f, T[r][jj])));
    }
    basis[r] = j;
  };
  const value = (cost) => T.reduce((s, row, i) => add(s, mul(cost[basis[i]], row[RHS])), ZERO);
  const reduced = (cost, j) => sub(cost[j], T.reduce((s, row, i) => add(s, mul(cost[basis[i]], row[j])), ZERO));
  const multipliers = (cost) => {
    const w = [];
    for (let j = 0; j < m; j++) w.push(T.reduce((s, row, i) => add(s, mul(cost[basis[i]], row[nx + j])), ZERO));
    return w;
  };
  const run = (cost, allowedCols) => {
    let iters = 0;
    for (;;) {
      if (++iters > MAX_ITERS) throw new Error('simplex iteration cap reached (should not happen under Bland)');
      let enter = -1;
      for (let j = 0; j < allowedCols; j++) {
        if (basis.includes(j)) continue;
        if (sign(reduced(cost, j)) > 0) { enter = j; break; } // Bland: lowest index
      }
      if (enter < 0) return { status: 'optimal', iters: iters - 1 };
      let leave = -1, best = null;
      for (let i = 0; i < T.length; i++) {
        if (sign(T[i][enter]) <= 0) continue;
        const ratio = div(T[i][RHS], T[i][enter]);
        const c = best === null ? -1 : R.cmp(ratio, best);
        if (c < 0 || (c === 0 && basis[i] < basis[leave])) { leave = i; best = ratio; } // Bland: lowest basic index on ties
      }
      if (leave < 0) return { status: 'unbounded', iters };
      pivot(leave, enter);
    }
  };

  const result = { rows: m, artificials: nart, phase1Iters: 0, phase2Iters: 0 };

  // Phase 1.
  if (nart > 0) {
    const c1 = new Array(ncols).fill(ZERO);
    for (let j = nx + m; j < ncols; j++) c1[j] = neg(ONE);
    const r1 = run(c1, ncols);
    result.phase1Iters = r1.iters;
    if (r1.status !== 'optimal') throw new Error('phase 1 unbounded (impossible: its objective is <= 0)');
    const w1 = value(c1);
    if (sign(w1) < 0) {
      const w = multipliers(c1);
      return { ...result, feasible: false, reason: 'phase 1: slack program infeasible', phase1Value: w1, w };
    }
    // Drive basic artificials (at level 0) out of the basis.
    for (let i = 0; i < T.length; i++) {
      if (basis[i] < nx + m) continue;
      let j = 0;
      while (j < nx + m && isZero(T[i][j])) j++;
      if (j === nx + m) throw new Error('redundant row (impossible: each row has its own slack)');
      pivot(i, j);
    }
  }

  // Phase 2: maximize t = t+ - t-; artificial columns never enter.
  const c2 = new Array(ncols).fill(ZERO);
  c2[TP] = ONE; c2[TM] = neg(ONE);
  const r2 = run(c2, nx + m);
  result.phase2Iters = r2.iters;
  if (r2.status !== 'optimal') throw new Error('phase 2 unbounded (impossible: t <= 1)');
  const tStar = value(c2);
  result.tStar = tStar;
  if (sign(tStar) > 0) {
    const x = new Array(ncols).fill(ZERO);
    basis.forEach((j, i) => { x[j] = T[i][RHS]; });
    const y = [];
    for (let i = 0; i < L; i++) y.push(sub(x[2 * i], x[2 * i + 1]));
    return { ...result, feasible: true, reason: 'phase 2: optimum t* > 0', y };
  }
  return { ...result, feasible: false, reason: 'phase 2: optimum t* <= 0', w: multipliers(c2) };
}

// Plain-arithmetic re-checks, independent of the simplex.
function checkPoint(ineqs, y) {
  return ineqs.every((q) => { const s = sign(add(dot(q.coef, y), q.c0)); return q.strict ? s > 0 : s >= 0; });
}

function checkCertificate(ineqs, L, w) {
  // w has one entry per inequality, then one for the row t <= 1 (not part of the Motzkin certificate).
  if (w.length !== ineqs.length + 1) return { ok: false, why: 'wrong length' };
  const lam = w.slice(0, ineqs.length);
  if (lam.some((x) => sign(x) < 0)) return { ok: false, why: 'a negative multiplier' };
  for (let i = 0; i < L; i++) {
    const s = ineqs.reduce((acc, q, k) => add(acc, mul(lam[k], q.coef[i])), ZERO);
    if (!isZero(s)) return { ok: false, why: `y${i + 1} does not cancel` };
  }
  const C = ineqs.reduce((acc, q, k) => add(acc, mul(lam[k], q.c0)), ZERO);
  const strictUsed = ineqs.some((q, k) => q.strict && sign(lam[k]) > 0);
  if (sign(C) < 0) return { ok: true, C, kind: 'C < 0' };
  if (sign(C) === 0 && strictUsed) return { ok: true, C, kind: 'C = 0 with a strict row weighted' };
  return { ok: false, why: `constant ${R.str(C)} does not contradict`, C };
}

module.exports = { decide, checkPoint, checkCertificate };
