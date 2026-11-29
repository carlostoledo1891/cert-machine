/* polar.js — the polar route of amendment A3.2 for row F2X (corpus/ns-unforced-check/A3, F2X-reading.md §5 as amended).

   Meridian polar coordinates r = ρ sin ψ, z = ρ cos ψ (ψ ∈ [0, π], dr dz = ρ dρ dψ), w(ψ) = 1 + 11 cos²ψ (= sin²ψ + 12 cos²ψ).
   For a weight homogeneous of degree −m in y, W = ρ^{−m} W̃(ψ), and a circle mean M = Σ c_ab r^a z^b, the ρ-integral is exact:
     ∫_0^∞ ρ^{a+b+2−m} e^{−ρ² w} dρ = Γ((a+b+3−m)/2) / (2 w^{(a+b+3−m)/2}),
   so ∫_{R³} W q e^{−(y1²+y2²) − 12 y3²} dy = ∫_0^π Φ(ψ) dψ,
     Φ(ψ) = 2π W̃(ψ) Σ c_ab sin^{a+1}ψ cos^bψ Γ((a+b+3−m)/2) / (2 w(ψ)^{(a+b+3−m)/2}).
   ψ = π s, s ∈ [0, 1]; dψ = π ds; the plane z = 0 is the dyadic node s = ½, and every cell lies on one side of it.

   The weights at ρ = 1 (Z∞ = |cos ψ|, u = |cos ψ|, r = sin ψ; from Z/c = u/ρ, F2X-reading R10, engine.hessJet at ρ = 1):
     H_φφ = −u,  H_rr = −u + 3u r²,  H_ru = −r + 3u² r,  H_uu = −3 r² u,
     |∇²Z∞|_op = max(H_φφ, −H_φφ, λ₊, −λ₋),  λ± = (H_rr + H_uu)/2 ± √(((H_rr − H_uu)/2)² + H_ru²).

   The 1D rule is quadrature.js's: K = 2^p dyadic cells of [0, 1], every node and midpoint an exact double,
     ∫_cell f ∈ h·f(c) + [−1, 1]·(h³/24)·sup_cell|f″|,
   intersected with the range bound h·f(cell); for |∇²Z∞|_op a cell where no branch dominates (or the discriminant
   reaches 0) is split down to width 2^-24 and then takes the range bound. Several outputs share one evaluation of the
   trigonometric factors. makePhi/integrate (quadrature.js itself) are kept for the calibration and its red controls.
   Arithmetic: instruments/interval only. MIT. */
'use strict';
const path = require('path');
const IV = path.join(__dirname, '..', '..', 'interval');
const I = require(path.join(IV, 'interval.js'));
const T2 = require(path.join(IV, 'taylor2.js'));
const TR = require(path.join(IV, 'transcendental.js'));
const QD = require(path.join(IV, 'quadrature.js'));
const E = require('./engine.js');
const { iv } = I;
const SCALE = I.mul(TR.TWO_PI, TR.PI);                           /* 2π, and dψ = π ds */

/* Γ(n/2) for a positive integer n, as an interval (√π from engine.SQRT_PI) */
function gammaHalf(n) {
  if (n % 2 === 0) { let g = iv(1); for (let i = 2; i < n / 2; i++) g = I.mul(g, iv(i)); return g; }
  let g = E.SQRT_PI; for (let k = 1; k <= (n - 1) / 2; k++) g = I.mul(g, iv((2 * k - 1) / 2)); return g;
}
/* terms [[a, b, c]] -> [[a, b, c·Γ(n/2)/2, n]] with n = a + b + 3 − m */
function prep(terms, m) {
  return terms.map(([a, b, c]) => { const n = a + b + 3 - m; if (n <= 0) throw new Error('polar: divergent ρ-integral'); return [a, b, I.div(I.mul(c, gammaHalf(n)), iv(2)), n]; });
}

/* ---- the calibration path (quadrature.js itself), tested before A3 was sealed ---- */
function makePhi(terms, m, wtilde) {
  const pre = prep(terms, m);
  return (sj) => {
    const psi = T2.scale(sj, TR.PI);
    const S = T2.sin(psi), C = T2.cos(psi);
    const w = T2.add(T2.cst(iv(1)), T2.scale(T2.sqr(C), iv(11)));   /* = sin² + 12 cos², and ≥ 1 by its form */
    const sw = E.sqrtJet(w);
    let acc = T2.cst(iv(0));
    for (const [a, b, k, n] of pre) {
      let t = T2.cst(k);
      for (let i = 0; i <= a; i++) t = T2.mul(t, S);             /* sin^{a+1} */
      for (let i = 0; i < b; i++) t = T2.mul(t, C);
      let wp = (n % 2 === 1) ? sw : T2.cst(iv(1));               /* w^{n/2} */
      for (let i = 0; i < Math.floor(n / 2); i++) wp = T2.mul(wp, w);
      acc = T2.add(acc, T2.div(t, wp));
    }
    if (wtilde) acc = T2.mul(acc, wtilde(S, C));
    return T2.scale(acc, SCALE);
  };
}
function integrate(phi, K, remainder) {
  return QD.midpoint01({ K, fAt: c => phi(T2.variable(iv(c))).v, f2On: X => phi(T2.variable(X)).d2, remainder });
}

/* ---- the run-2 route ---- */
/* the trigonometric factors of one evaluation point/cell (a jet in s), shared by every output */
function trig(sj, side, maxA, maxB, maxN) {
  const psi = T2.scale(sj, TR.PI);
  const S = T2.sin(psi), C = T2.cos(psi);
  const w = T2.add(T2.cst(iv(1)), T2.scale(T2.sqr(C), iv(11)));
  const sw = E.sqrtJet(w);
  const Sp = [T2.cst(iv(1))], Cp = [T2.cst(iv(1))], Wp = [T2.cst(iv(1))];
  while (Sp.length <= maxA + 1) Sp.push(T2.mul(Sp[Sp.length - 1], S));
  while (Cp.length <= maxB) Cp.push(T2.mul(Cp[Cp.length - 1], C));
  while (Wp.length <= Math.floor(maxN / 2)) Wp.push(T2.mul(Wp[Wp.length - 1], w));
  const wHalf = n => (n % 2 === 1 ? T2.mul(sw, Wp[(n - 1) / 2]) : Wp[n / 2]);
  const u = side > 0 ? C : T2.neg(C);                            /* u = |cos ψ| on this side of the plane */
  return { S, C, u, Sp, Cp, wHalf };
}
function series(pre, t) {
  let acc = T2.cst(iv(0));
  for (const [a, b, k, n] of pre) acc = T2.add(acc, T2.div(T2.scale(T2.mul(t.Sp[a + 1], t.Cp[b]), k), t.wHalf(n)));
  return acc;
}
/* the weights at ρ = 1 */
function hess1(t) {
  const u = t.u, r = t.S, r2 = T2.sqr(r);
  const pp = T2.neg(u);
  const rr = T2.add(pp, T2.scale(T2.mul(u, r2), iv(3)));
  const ru = T2.add(T2.neg(r), T2.scale(T2.mul(T2.sqr(u), r), iv(3)));
  const uu = T2.scale(T2.mul(r2, u), iv(-3));
  return { pp, rr, ru, uu };
}
const nonneg = a => [Math.max(0, a[0]), a[1]];
function candidates(H) {             /* values of H_φφ, −H_φφ, λ₊, −λ₋ */
  const m = I.div(I.add(H.rr.v, H.uu.v), iv(2)), dd = I.div(I.sub(H.rr.v, H.uu.v), iv(2));
  const disc = nonneg(I.add(I.sqr(dd), I.sqr(H.ru.v)));
  const sq = disc[1] < 1e-300 ? [0, 1e-150] : E.sqrtIv(disc);   /* a subnormal upper end is bounded by 1e-150, a true bound */
  return { vals: [H.pp.v, I.neg(H.pp.v), I.add(m, sq), I.sub(sq, m)], disc };
}
function branchJet(H, k) {
  if (k === 0) return H.pp;
  if (k === 1) return T2.neg(H.pp);
  const m = T2.scale(T2.add(H.rr, H.uu), iv(0.5)), dd = T2.scale(T2.sub(H.rr, H.uu), iv(0.5));
  const sq = E.sqrtJet(T2.add(T2.sqr(dd), T2.sqr(H.ru)));
  return k === 2 ? T2.add(m, sq) : T2.sub(sq, m);
}

/* spec: { kind: 'one'|'b'|'r2'|'c', outs: [{ terms, m }] }  ('r2': outs = [pp vs M_φφ, uu vs M_zz], summed to one output)
   evaluate at a jet sj on side ±1; mode 'jet' returns jets (for 'c' with branch k), mode 'range' returns value intervals */
function makeSpec(kind, outs) {
  const pres = outs.map(o => prep(o.terms, o.m));
  let maxA = 0, maxB = 0, maxN = 0;
  for (const p of pres) for (const [a, b, , n] of p) { maxA = Math.max(maxA, a); maxB = Math.max(maxB, b); maxN = Math.max(maxN, n); }
  const nOut = kind === 'r2' ? 1 : outs.length;
  function evalJ(sj, side, branch) {
    const t = trig(sj, side, maxA, maxB, maxN);
    const sc = j => T2.scale(j, SCALE);
    if (kind === 'one') return pres.map(p => sc(series(p, t)));
    if (kind === 'b') return pres.map(p => sc(T2.mul(t.u, series(p, t))));
    const H = hess1(t);
    if (kind === 'r2') return [sc(T2.add(T2.mul(H.pp, series(pres[0], t)), T2.mul(H.uu, series(pres[1], t))))];
    if (kind === 'c') {
      const ser = series(pres[0], t);
      if (branch === undefined) {           /* range: |∇²Z∞|_op as the max of the candidate values */
        const c = candidates(H); const g = nonneg([Math.max(...c.vals.map(x => x[0])), Math.max(...c.vals.map(x => x[1]))]);
        return [T2.scale(T2.jet(I.mul(g, ser.v), iv(0), iv(0)), SCALE)];
      }
      return [sc(T2.mul(branchJet(H, branch), ser))];
    }
    throw new Error('polar: unknown kind ' + kind);
  }
  return { kind, nOut, evalJ, branchOf(sj, side) {
    const t = trig(sj, side, 0, 0, 0); const H = hess1(t); const c = candidates(H);
    for (let i = 0; i < 4; i++) if (c.vals.every((x, j) => j === i || c.vals[i][0] > x[1])) return (i < 2 || c.disc[0] > 0) ? i : -1;
    return -1;
  } };
}

const MIN_W = 1 / 16777216;                                      /* 2^-24 */
/* one dyadic cell [x0, x1] ⊂ [0,1/2] or [1/2,1]: returns enclosures (one per output) and the cell mode counts */
function cell1(spec, x0, x1, opts, stats) {
  const side = x1 <= 0.5 ? 1 : -1;
  const h = x1 - x0, H = iv(h), c = 0.5 * (x0 + x1);
  const X = iv(x0, x1);
  let branch;
  if (spec.kind === 'c') {
    branch = spec.branchOf(T2.variable(X), side);
    if (branch < 0) {
      if (h > MIN_W) { const a = cell1(spec, x0, c, opts, stats), b = cell1(spec, c, x1, opts, stats); return a.map((e, i) => I.add(e, b[i])); }
      stats.range++;
      return spec.evalJ(T2.variable(X), side).map(f => I.mul(H, f.v));
    }
  }
  let fc, fm;
  try { fc = spec.evalJ(T2.variable(X), side, branch); fm = spec.evalJ(T2.variable(iv(c)), side, branch); }
  catch (e) {
    if (h > MIN_W) { const a = cell1(spec, x0, c, opts, stats), b = cell1(spec, c, x1, opts, stats); return a.map((e2, i) => I.add(e2, b[i])); }
    if (spec.kind === 'c') { stats.range++; return spec.evalJ(T2.variable(X), side).map(f => I.mul(H, f.v)); }
    throw e;
  }
  stats.mid++;
  return fm.map((f, i) => {
    const mid = I.mul(H, f.v);
    if (opts.noRemainder) return mid;
    const R = I.mul(I.div(I.pow(H, 3), iv(24)), iv(I.mag(fc[i].d2)));
    const m = I.add(mid, [-R[1], R[1]]);
    const range = I.mul(H, fc[i].v);
    const lo = Math.max(m[0], range[0]), hi = Math.min(m[1], range[1]);
    if (!(lo <= hi)) throw new Error('polar: midpoint and range enclosures are disjoint — instrument broken (SX-3)');
    return [lo, hi];
  });
}
function run1D(spec, K, opts) {
  if (!QD.isPow2(K) || K < 2) throw new Error('polar.run1D: K must be a power of two ≥ 2');
  opts = opts || {};
  const stats = { mid: 0, range: 0 };
  let sum = Array.from({ length: spec.nOut }, () => iv(0));
  for (let k = 0; k < K; k++) {
    const enc = cell1(spec, k / K, (k + 1) / K, opts, stats);
    sum = sum.map((s, i) => I.add(s, enc[i]));
  }
  return { sum, stats };
}

/* the SX-3 control of A3.2: the closed-form weights at ρ = 1 against taylor2 AD of the literal Z∞ = y3/|y|, on ψ-cells */
function hessCheck1(nCells, plant) {
  const K = 1 << 14;
  let seed = 20261129;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const ks = [];
  for (let i = 0; i < nCells; i++) ks.push(Math.floor(rnd() * K));
  for (let i = 0; i < 64; i++) ks.push(i, K - 1 - i, K / 2 - 1 - i, K / 2 + i);   /* the axis, and both sides of the plane */
  const Z0 = iv(0);
  const Zlit = (y1, y2, y3) => T2.div(y3, E.sqrtJet(T2.add(T2.add(T2.sqr(y1), T2.sqr(y2)), T2.sqr(y3))));
  const meet = (a, b) => a[0] <= b[1] && b[0] <= a[1];
  let n = 0, bad = 0, caught = 0;
  for (const k of ks) {
    const x0 = k / K, x1 = (k + 1) / K, side = x1 <= 0.5 ? 1 : -1;
    const t = trig(T2.cst(iv(x0, x1)), side, 0, 0, 0);
    const Hj = hess1(t);
    const H = { pp: Hj.pp.v, rr: Hj.rr.v, ru: Hj.ru.v, uu: Hj.uu.v };
    const R = t.S.v, U = t.u.v;                       /* the box of points (sin ψ, 0, |cos ψ|) of the cell */
    if (!(U[0] > 0 || R[0] > 0)) continue;
    n++;
    const ad = {
      rr: Zlit(T2.variable(R), T2.cst(Z0), T2.cst(U)).d2,
      pp: Zlit(T2.cst(R), T2.variable(Z0), T2.cst(U)).d2,
      uu: Zlit(T2.cst(R), T2.cst(Z0), T2.variable(U)).d2,
      diag: Zlit(T2.add(T2.cst(R), T2.variable(Z0)), T2.cst(Z0), T2.add(T2.cst(U), T2.variable(Z0))).d2
    };
    const cmp = G => !(meet(ad.rr, G.rr) && meet(ad.pp, G.pp) && meet(ad.uu, G.uu) && meet(ad.diag, I.add(I.add(G.rr, I.mul(iv(2), G.ru)), G.uu)));
    if (cmp(H)) bad++;
    const Hp = Object.assign({}, H, { ru: I.neg(I.add(H.ru, I.mul(iv(2), R))) });   /* planted: H_ru ↦ −H_ru − 2r */
    if (cmp(Hp)) caught++;
  }
  return { cells: n, cellSize: 'ψ-cells of π·2^-14', disjoint: bad, plantCaught: caught };
}

module.exports = { gammaHalf, makePhi, integrate, makeSpec, run1D, cell1, hessCheck1, prep };
