/* ball.js — the correction Q_ball of amendment A3.2 for row F2X: ∫ (W − W∞) q e^{…} dy over the ball ρ ≤ 1/9, outside
   which W − W∞ ≡ 0 (P ≡ 1 for σ ≥ 1/10 ⟺ ρ ≥ 1/9). Integrated on the square r ∈ [0, 1/8], u = |z| ∈ [0, 1/8] (it contains
   the ball), both half-planes, with the sealed cell rule of F2X-reading §5 (engine.js): the iterated midpoint rule with its
   remainder [−1,1]·(A/24)(h_r² sup|f_rr| + h_u² sup|f_uu|) where the integrand is C², intersected with the range bound
   A·f(cell); the range bound alone elsewhere. Root mesh 2^-8, split into four while a cell's width exceeds its share of
   the target, down to floor 4 (2^-12).

     'b'  : W − W∞ = (P(σ) − 1)·u/ρ          (C² off the origin; midpoint rule)
     'c'  : |∇²Z|_op − |∇²Z∞|_op              (range bound)
     'r2' : (H_φφ − H∞_φφ, H_uu − H∞_uu) against the means of v_φ², v_z²   (range bound)
   The cell at the origin lies inside ρ < 1/19, where Z ≡ 0, and is bounded explicitly: |(P − 1)u/ρ| ≤ 1 there, and
   |∇²Z∞|_op ≤ 8/ρ² (at ρ = 1: |H_φφ| ≤ 1, |H_rr| ≤ 4, |H_ru| ≤ 4, |H_uu| ≤ 3, so the norm is ≤ √57 < 8); with r^a|z|^b ≤ ρ^{a+b}
   and r ≤ ρ the integrand is at most 2π·8·Σ|c_ab|·ρ^{a+b−1} (Gaussian ≤ 1). MIT. */
'use strict';
const path = require('path');
const IV = path.join(__dirname, '..', '..', 'interval');
const I = require(path.join(IV, 'interval.js'));
const T2 = require(path.join(IV, 'taylor2.js'));
const E = require('./engine.js');
const { iv } = I;
const TWO_PI = E.TWO_PI;
const R19SQ = I.div(iv(1), iv(361)), R9SQ = I.div(iv(1), iv(81));

function hessInf(R, U) {                       /* the Hessian of Z∞ = u/ρ at (r, 0, ±u), value intervals */
  const rho = E.sqrtIv(I.add(I.sqr(R), I.sqr(U)));
  const ir = I.div(iv(1), rho), ir3 = I.pow(ir, 3), ir5 = I.pow(ir, 5);
  const pp = I.neg(I.mul(U, ir3));
  return { pp, rr: I.add(pp, I.mul(iv(3), I.mul(I.mul(U, I.sqr(R)), ir5))),
           ru: I.add(I.neg(I.mul(R, ir3)), I.mul(iv(3), I.mul(I.mul(I.sqr(U), R), ir5))),
           uu: I.mul(iv(-3), I.mul(I.mul(I.sqr(R), U), ir5)) };
}
/* √ of a nonnegative interval; an upper end below 1e-300 (subnormal products) is bounded by 1e-150, a true bound */
const safeSqrt = X => (X[1] < 1e-300 ? [0, 1e-150] : E.sqrtIv([Math.max(0, X[0]), X[1]]));
function opOf(H) {                              /* |H|_op = max(H_φφ, −H_φφ, λ₊, −λ₋), as engine.opCandidatesIv, with safeSqrt */
  const m = I.div(I.add(H.rr, H.uu), iv(2)), dd = I.div(I.sub(H.rr, H.uu), iv(2));
  const sq = safeSqrt(I.add(I.sqr(dd), I.sqr(H.ru)));
  const c = [H.pp, I.neg(H.pp), I.add(m, sq), I.sub(sq, m)];
  return [Math.max(0, Math.max(...c.map(x => x[0]))), Math.max(...c.map(x => x[1]))];
}

function ERj(R) { const v = E.ER(R[0], R[1]); return T2.jet(v, I.mul(I.mul(iv(-2), R), v), I.mul(I.sub(I.mul(iv(4), I.sqr(R)), iv(2)), v)); }
function EUj(U) { const v = E.EU(U[0], U[1]); return T2.jet(v, I.mul(I.mul(iv(-24), U), v), I.mul(I.sub(I.mul(iv(576), I.sqr(U)), iv(24)), v)); }
function polyJet(terms, rj, uj) {
  let acc = T2.cst(iv(0));
  for (const [j, k, c] of terms) { let t = T2.cst(c); for (let i = 0; i < j; i++) t = T2.mul(t, rj); for (let i = 0; i < k; i++) t = T2.mul(t, uj); acc = T2.add(acc, t); }
  return acc;
}
const absSumPow = (terms, rhoMax, shift) => terms.reduce((s, [j, k, c]) => I.add(s, I.mul(iv(I.mag(c)), I.pow(iv(rhoMax), j + k + shift))), iv(0));

/* polys: for 'b' and 'c' one terms-list per output; for 'r2' [M_φφ, M_zz] (one output). terms [[j, k, interval]] with z = s·u */
function cellBall(type, polys, r0, r1, u0, u1) {
  const R = iv(r0, r1), U = iv(u0, u1), hr = r1 - r0, hu = u1 - u0, A = iv(hr * hu);
  const nOut = type === 'r2' ? 1 : polys.length;
  const r2raw = I.add(I.sqr(R), I.sqr(U)), rho2 = [Math.max(0, r2raw[0]), r2raw[1]];   /* a sum of squares: 0 is a true lower bound */
  if (rho2[0] > R9SQ[1]) return { enc: new Array(nOut).fill(iv(0)), mode: 'zero' };
  const Er = E.ER(r0, r1), Eu = E.EU(u0, u1);
  const g = (W, M) => I.mul(I.mul(I.mul(W, M), I.mul(Er, Eu)), I.mul(R, TWO_PI));
  if (rho2[0] <= 0) {                                   /* the origin cell */
    if (!(rho2[1] < R19SQ[0])) throw new Error('ball: the origin cell must lie inside ρ < 1/19');
    const rhoMax = E.sqrtIv(rho2)[1];
    if (type === 'b') return { enc: polys.map(t => I.mul(A, g(iv(-1, 0), E.polyIv(t, R, U)))), mode: 'origin' };
    const terms = type === 'r2' ? polys[0].concat(polys[1]) : polys[0];
    const B = I.mul(I.mul(iv(8), TWO_PI), absSumPow(terms, rhoMax, -1))[1];
    return { enc: [I.mul(A, iv(-B, B))], mode: 'origin' };
  }
  /* range */
  let rangeVals;
  if (type === 'b') {
    const rho = E.sqrtIv(rho2), Sg = I.div(rho, I.add(iv(1), rho));
    const W = I.mul(I.sub(E.Pvals(Sg)[0], iv(1)), I.div(U, rho));
    rangeVals = polys.map(t => g(W, E.polyIv(t, R, U)));
  } else {
    /* inside ρ < 1/19 the weight Z vanishes on a neighbourhood, so its Hessian is exactly 0 there */
    const Z4 = { pp: iv(0), rr: iv(0), ru: iv(0), uu: iv(0) };
    const Ht = rho2[1] < R19SQ[0] ? Z4 : E.hessGeneral(R, U), Hi = hessInf(R, U);
    if (type === 'c') rangeVals = [g(I.sub(opOf(Ht), opOf(Hi)), E.polyIv(polys[0], R, U))];
    else rangeVals = [I.add(g(I.sub(Ht.pp, Hi.pp), E.polyIv(polys[0], R, U)), g(I.sub(Ht.uu, Hi.uu), E.polyIv(polys[1], R, U)))];
  }
  const range = rangeVals.map(v => I.mul(A, v));
  if (type !== 'b') return { enc: range, mode: 'range' };
  /* midpoint for 'b' */
  const W = (rj, uj) => {
    const rho = E.sqrtJet(T2.add(T2.sqr(rj), T2.sqr(uj)));
    const sig = T2.div(rho, T2.add(T2.cst(iv(1)), rho));
    return T2.mul(T2.sub(E.Pjet(sig), T2.cst(iv(1))), T2.div(uj, rho));
  };
  const f = (rj, uj, Er_, Eu_) => { const w = W(rj, uj); return polys.map(t => T2.scale(T2.mul(T2.mul(w, polyJet(t, rj, uj)), T2.mul(T2.mul(Er_, Eu_), rj)), TWO_PI)); };
  try {
    const rm = 0.5 * (r0 + r1), um = 0.5 * (u0 + u1);
    const fm = f(T2.variable(iv(rm)), T2.variable(iv(um)), T2.cst(E.ER(rm, rm)), T2.cst(E.EU(um, um)));
    const fr = f(T2.variable(R), T2.cst(U), ERj(R), T2.cst(Eu));
    const fu = f(T2.cst(R), T2.variable(U), T2.cst(Er), EUj(U));
    const enc = fm.map((m, i) => {
      const rem = I.mul(I.div(A, iv(24)), I.add(I.mul(iv(hr * hr), iv(I.mag(fr[i].d2))), I.mul(iv(hu * hu), iv(I.mag(fu[i].d2)))));
      const e = I.add(I.mul(A, m.v), [-rem[1], rem[1]]);
      const lo = Math.max(e[0], range[i][0]), hi = Math.min(e[1], range[i][1]);
      if (!(lo <= hi)) throw new Error('ball: midpoint and range enclosures are disjoint — instrument broken (SX-3)');
      return [lo, hi];
    });
    return { enc, mode: 'mid' };
  } catch (e) {
    if (/instrument broken/.test(e.message)) throw e;
    return { enc: range, mode: 'range' };
  }
}
function integrateBall(type, polys, r0, r1, u0, u1, depth, o, stats) {
  const res = cellBall(type, polys, r0, r1, u0, u1);
  const A = (r1 - r0) * (u1 - u0);
  if (res.enc[0][1] - res.enc[0][0] <= o.target * A / o.areaBox || depth >= o.floor) {
    stats.cells++; stats[res.mode] = (stats[res.mode] || 0) + 1; return res.enc;
  }
  const rm = 0.5 * (r0 + r1), um = 0.5 * (u0 + u1);
  const parts = [integrateBall(type, polys, r0, rm, u0, um, depth + 1, o, stats), integrateBall(type, polys, rm, r1, u0, um, depth + 1, o, stats),
                 integrateBall(type, polys, r0, rm, um, u1, depth + 1, o, stats), integrateBall(type, polys, rm, r1, um, u1, depth + 1, o, stats)];
  return parts[0].map((_, i) => parts.reduce((s, p) => I.add(s, p[i]), iv(0)));
}
/* polysBySign: { '1': polys, '-1': polys } (coefficients × s^k); returns the sum over both halves */
function ball(type, polysBySign, opts) {
  const o = Object.assign({ side: 1 / 8, h0: 1 / 256, floor: 4, target: 1e-9 }, opts || {});
  o.areaBox = 2 * o.side * o.side;
  const n = Math.round(o.side / o.h0), stats = { cells: 0 };
  const nOut = type === 'r2' ? 1 : polysBySign['1'].length;
  let sum = Array.from({ length: nOut }, () => iv(0));
  for (const s of ['1', '-1']) for (let iu = 0; iu < n; iu++) for (let ir = 0; ir < n; ir++) {
    const enc = integrateBall(type, polysBySign[s], ir * o.h0, (ir + 1) * o.h0, iu * o.h0, (iu + 1) * o.h0, 0, o, stats);
    sum = sum.map((a, i) => I.add(a, enc[i]));
  }
  return { sum, stats };
}
module.exports = { ball, cellBall, hessInf };
