/* engine.js — the two-dimensional rigorous integral of row F2X (F2X-reading.md §5, sealed by A2).

   ∫_{R³} W(r,|z|) q(y) e^{−(y1²+y2²) − 12 y3²} dy = Σ_{s=±1} ∫_0^∞∫_0^∞ W(r,u) · 2π·M(r, s·u) · e^{−r²} e^{−12u²} · r  du dr
   with M the exact circle mean of q (field.js) and u = |z|. The half-planes z > 0 (s = +1) and z < 0 (s = −1) are
   integrated separately; the plane z = 0 is the edge u = 0 of every cell that touches it.

   A cell is a dyadic rectangle [r0,r1]×[u0,u1] (edges and midpoint exact doubles). On it:
     midpoint:  A·f(c) + [−1,1]·(A/24)(h_r² sup|f_rr| + h_u² sup|f_uu|)     (iterated 1-D midpoint rule, Peano remainder)
     range:     A·f(cell)                                                   (any bounded measurable f)
   sup|f_rr| and sup|f_uu| come from instruments/interval/taylor2.js jets with one variable over the cell and the other
   an interval constant. Where both are available the result is their intersection (both contain the integral).
   Arithmetic: instruments/interval only (interval.js, taylor2.js, transcendental.js). MIT. */
'use strict';
const path = require('path');
const IV = path.join(__dirname, '..', '..', 'interval');
const I = require(path.join(IV, 'interval.js'));
const T2 = require(path.join(IV, 'taylor2.js'));
const TR = require(path.join(IV, 'transcendental.js'));
const { iv, nextUp, nextDown } = I;

const TWO_PI = TR.TWO_PI;

/* ---------- verified square root of a nonnegative interval: each end checked by interval.js mul ---------- */
function sqrtIv(X) {
  I.wf(X, 'sqrtIv');
  if (X[0] < 0) throw new Error('sqrtIv: negative lower end');
  let lo = Math.sqrt(X[0]), hi = Math.sqrt(X[1]);
  let k = 0;
  while (lo > 0 && !(I.mul(iv(lo), iv(lo))[1] <= X[0])) { lo = nextDown(lo); if (++k > 16) throw new Error('sqrtIv: lo'); }
  k = 0;
  while (!(I.mul(iv(hi), iv(hi))[0] >= X[1])) { hi = nextUp(hi); if (++k > 16) throw new Error('sqrtIv: hi'); }
  return [Math.max(0, lo), hi];
}
const TWO = iv(2), FOUR = iv(4);
function sqrtJet(s) {
  const rv = sqrtIv(s.v);
  if (!(rv[0] > 0)) throw new Error('sqrtJet: value interval reaches 0');
  const d1 = I.div(s.d1, I.mul(TWO, rv));
  const d2 = I.sub(I.div(s.d2, I.mul(TWO, rv)), I.div(I.sqr(s.d1), I.mul(FOUR, I.mul(rv, I.sqr(rv)))));
  return T2.jet(rv, d1, d2);
}

/* ---------- P(σ): the issue's C² step, as the hull of its three pieces over an interval of σ ---------- */
const S20 = I.div(iv(1), iv(20)), S10 = I.div(iv(1), iv(10));
const C20 = iv(20), C400 = iv(400);
function horner(cs, t) { let a = iv(cs[cs.length - 1]); for (let i = cs.length - 2; i >= 0; i--) a = I.add(I.mul(a, t), iv(cs[i])); return a; }
const sC = [0, 0, 0, 10, -15, 6], s1C = [0, 0, 30, -60, 30], s2C = [0, 60, -180, 120];
const hull = (a, b) => (a === null ? b : [Math.min(a[0], b[0]), Math.max(a[1], b[1])]);
/* returns [P, dP/dσ, d²P/dσ²] enclosures over the σ-interval Sg; `pl` (planted) multiplies nothing here */
function Pvals(Sg) {
  let P = null, P1 = null, P2 = null;
  if (Sg[0] <= S20[1]) { P = hull(P, iv(0)); P1 = hull(P1, iv(0)); P2 = hull(P2, iv(0)); }
  if (Sg[1] >= S10[0]) { P = hull(P, iv(1)); P1 = hull(P1, iv(0)); P2 = hull(P2, iv(0)); }
  if (Sg[1] >= S20[0] && Sg[0] <= S10[1]) {
    const lo = Math.max(Sg[0], S20[0]), hi = Math.min(Sg[1], S10[1]);
    const t = I.sub(I.mul(C20, iv(lo, hi)), iv(1));
    P = hull(P, horner(sC, t)); P1 = hull(P1, I.mul(C20, horner(s1C, t))); P2 = hull(P2, I.mul(C400, horner(s2C, t)));
  }
  return [P, P1, P2];
}
function Pjet(sj) {
  const [P, P1, P2] = Pvals(sj.v);
  return T2.jet(P, I.mul(P1, sj.d1), I.add(I.mul(P2, I.sqr(sj.d1)), I.mul(P1, sj.d2)));
}

/* ---------- the Gaussian factors, from node caches (monotone in r ≥ 0 and in u ≥ 0) ---------- */
const cacheR = new Map(), cacheU = new Map();
function eR(x) { let e = cacheR.get(x); if (!e) { e = TR.exp(I.neg(I.sqr(iv(x)))); cacheR.set(x, e); } return e; }
function eU(x) { let e = cacheU.get(x); if (!e) { e = TR.exp(I.neg(I.mul(iv(12), I.sqr(iv(x))))); cacheU.set(x, e); } return e; }
const ER = (a, b) => [eR(b)[0], eR(a)[1]];               /* e^{−r²} over [a,b], 0 ≤ a ≤ b */
const EU = (a, b) => [eU(b)[0], eU(a)[1]];
function ERjet(R) { const v = ER(R[0], R[1]); return T2.jet(v, I.mul(I.mul(iv(-2), R), v), I.mul(I.sub(I.mul(FOUR, I.sqr(R)), TWO), v)); }
function EUjet(U) { const v = EU(U[0], U[1]); return T2.jet(v, I.mul(I.mul(iv(-24), U), v), I.mul(I.sub(I.mul(iv(576), I.sqr(U)), iv(24)), v)); }

/* ---------- polynomials in (r, z) with interval coefficients, z = s·u ---------- */
/* terms: [[j, k, double-interval coefficient]] already multiplied by s^k */
function polyJet(terms, rj, uj) {
  let acc = T2.cst(iv(0));
  const rp = [T2.cst(iv(1))], up = [T2.cst(iv(1))];
  for (const [j, k, c] of terms) {
    while (rp.length <= j) rp.push(T2.mul(rp[rp.length - 1], rj));
    while (up.length <= k) up.push(T2.mul(up[up.length - 1], uj));
    acc = T2.add(acc, T2.scale(T2.mul(rp[j], up[k]), c));
  }
  return acc;
}
function polyIv(terms, R, U) {
  let acc = iv(0);
  for (const [j, k, c] of terms) acc = I.add(acc, I.mul(c, I.mul(I.pow(R, j), I.pow(U, k))));
  return acc;
}
const absTerms = terms => terms.map(([j, k, c]) => [j, k, iv(0, I.mag(c))]);

/* ---------- the weights ---------- */
const R19SQ = I.div(iv(1), iv(361)), R9SQ = I.div(iv(1), iv(81));
/* Z/c = P(σ)·u/ρ (jets; C² everywhere off the origin ball, where it vanishes) */
function Zjet(rj, uj) {
  const rho = sqrtJet(T2.add(T2.sqr(rj), T2.sqr(uj)));
  const sig = T2.div(rho, T2.add(T2.cst(iv(1)), rho));
  return T2.mul(Pjet(sig), T2.div(uj, rho));
}
/* Hessian of Z/c at (r, 0, ±u) in the frame (e_r, e_φ, e_z), with u = |z|. General P (value intervals only):
   Z/c = h(ρ) u, h = k/ρ, k = P(σ(ρ)); A = h″/ρ² − h′/ρ³, B = h′/ρ;
   H_rr = A u r² + B u, H_φφ = B u, H_uu = A u³ + 3 B u, H_ru = A u² r + B r. */
function hessGeneral(R, U) {
  const rho = sqrtIv(I.add(I.sqr(R), I.sqr(U)));
  if (!(rho[0] > 0)) throw new Error('hessGeneral: cell reaches the origin');
  const op1 = I.add(iv(1), rho);
  const Sg = I.div(rho, op1);
  const [k, P1, P2] = Pvals(Sg);
  const sp = I.div(iv(1), I.sqr(op1)), spp = I.div(iv(-2), I.mul(op1, I.sqr(op1)));
  const k1 = I.mul(P1, sp), k2 = I.add(I.mul(P2, I.sqr(sp)), I.mul(P1, spp));
  const ir = I.div(iv(1), rho), ir2 = I.sqr(ir), ir3 = I.mul(ir, ir2);
  const h1 = I.sub(I.mul(k1, ir), I.mul(k, ir2));
  const h2 = I.add(I.sub(I.mul(k2, ir), I.mul(I.mul(TWO, k1), ir2)), I.mul(I.mul(TWO, k), ir3));
  const A = I.sub(I.mul(h2, ir2), I.mul(h1, ir3)), Bc = I.mul(h1, ir);
  return {
    rr: I.add(I.mul(A, I.mul(U, I.sqr(R))), I.mul(Bc, U)),
    pp: I.mul(Bc, U),
    uu: I.add(I.mul(A, I.pow(U, 3)), I.mul(iv(3), I.mul(Bc, U))),
    ru: I.add(I.mul(A, I.mul(I.sqr(U), R)), I.mul(Bc, R))
  };
}
/* the same where P ≡ 1 (ρ > 1/9): Z/c = u/ρ, closed form, as jets */
function hessJet(rj, uj, plantFlip) {
  const rho2 = T2.add(T2.sqr(rj), T2.sqr(uj));
  const ir = T2.inv(sqrtJet(rho2)), ir2 = T2.sqr(ir), ir3 = T2.mul(ir, ir2), ir5 = T2.mul(ir3, ir2);
  const r2 = T2.sqr(rj), u2 = T2.sqr(uj);
  const pp = T2.neg(T2.mul(uj, ir3));
  const rr = T2.add(pp, T2.scale(T2.mul(T2.mul(uj, r2), ir5), iv(3)));
  let ru = T2.add(T2.neg(T2.mul(rj, ir3)), T2.scale(T2.mul(T2.mul(u2, rj), ir5), iv(3)));
  if (plantFlip) ru = T2.neg(T2.add(ru, T2.scale(T2.mul(rj, ir3), iv(2))));   /* red control only: a planted transcription error */
  const uu = T2.scale(T2.mul(T2.mul(r2, uj), ir5), iv(-3));
  return { rr, pp, uu, ru };
}
/* the four expressions whose maximum is |∇²Z|_op: H_φφ, −H_φφ, λ₊, −λ₋ (values) */
function opCandidatesIv(H) {
  const m = I.div(I.add(H.rr, H.uu), TWO), dd = I.div(I.sub(H.rr, H.uu), TWO);
  const sq = sqrtIv(nonneg(I.add(I.sqr(dd), I.sqr(H.ru))));   /* a sum of squares: 0 is a true lower bound */
  return [H.pp, I.neg(H.pp), I.add(m, sq), I.sub(sq, m)];
}
function opCandidateJet(H, k) {
  if (k === 0) return H.pp;
  if (k === 1) return T2.neg(H.pp);
  const m = T2.scale(T2.add(H.rr, H.uu), iv(0.5)), dd = T2.scale(T2.sub(H.rr, H.uu), iv(0.5));
  const sq = sqrtJet(T2.add(T2.sqr(dd), T2.sqr(H.ru)));
  return k === 2 ? T2.add(m, sq) : T2.sub(sq, m);
}
const nonneg = a => [Math.max(0, a[0]), a[1]];
const maxIv = xs => [Math.max(...xs.map(x => x[0])), Math.max(...xs.map(x => x[1]))];

/* ---------- one cell ---------- */
/* Q = { type: 'one'|'b'|'c'|'r2', polys: [terms per output, already ×s^k], noRemainder } ; returns [enclosures] */
function cell(Q, r0, r1, u0, u1) {
  const R = iv(r0, r1), U = iv(u0, u1);
  const hr = r1 - r0, hu = u1 - u0, A = iv(hr * hu);       /* exact: dyadic */
  const nOut = Q.type === 'r2' ? 1 : Q.polys.length;
  const rho2 = I.add(I.sqr(R), I.sqr(U));
  if (Q.type !== 'one' && rho2[1] < R19SQ[0]) return { enc: new Array(nOut).fill(iv(0)), mode: 'zero' };
  if (rho2[0] <= 0 && Q.type !== 'one') throw new Error('cell touches the origin outside the zero ball');
  const rm = 0.5 * (r0 + r1), um = 0.5 * (u0 + u1);         /* exact */
  const smoothP1 = rho2[0] > R9SQ[1];                       /* the whole cell has ρ > 1/9: P ≡ 1 */
  const rangeOnly = (vals) => ({ enc: vals.map(v => I.mul(A, v)), mode: 'range' });
  const gauss = (W, M, Er, Eu, r) => I.mul(I.mul(I.mul(W, M), I.mul(Er, Eu)), I.mul(r, TWO_PI));
  const gaussJ = (W, M, Er, Eu, r) => T2.scale(T2.mul(T2.mul(W, M), T2.mul(T2.mul(Er, Eu), r)), TWO_PI);

  /* RANGE (always): the weight as a value interval over the whole cell */
  const Er = ER(r0, r1), Eu = EU(u0, u1);
  let Wv;
  if (Q.type === 'one') Wv = iv(1);
  else if (Q.type === 'b') {
    const rho = sqrtIv(rho2), Sg = I.div(rho, I.add(iv(1), rho));
    Wv = I.mul(Pvals(Sg)[0], I.div(U, rho));
  } else {
    const H = hessGeneral(R, U);
    if (Q.type === 'c') { const v = maxIv(opCandidatesIv(H)); Wv = [Math.max(0, v[0]), v[1]]; Q._vals = opCandidatesIv(H); Q._H = H; }
    else Wv = [H.pp, H.uu];
  }
  const rangeVals = Q.type === 'r2'
    ? [I.add(gauss(Wv[0], polyIv(Q.polys[0], R, U), Er, Eu, R), gauss(Wv[1], polyIv(Q.polys[1], R, U), Er, Eu, R))]
    : Q.polys.map(t => gauss(Wv, polyIv(t, R, U), Er, Eu, R));
  const range = rangeOnly(rangeVals);

  /* MIDPOINT where the integrand is C² on the cell (F2X-reading §5) */
  let Wjet = null;
  if (Q.type === 'one') Wjet = () => T2.cst(iv(1));
  else if (Q.type === 'b') Wjet = Zjet;                                    /* P ∈ C²: C² on each half */
  else if (smoothP1 && Q.type === 'r2') Wjet = (rj, uj) => { const H = hessJet(rj, uj); return [H.pp, H.uu]; };
  else if (smoothP1 && Q.type === 'c') {
    const vals = Q._vals, H = Q._H;
    let k = -1;
    for (let i = 0; i < 4; i++) if (vals.every((x, j) => j === i || vals[i][0] > x[1])) k = i;
    const disc = I.add(I.sqr(I.div(I.sub(H.rr, H.uu), TWO)), I.sqr(H.ru));
    if (k >= 0 && (k < 2 || disc[0] > 0)) Wjet = (rj, uj) => opCandidateJet(hessJet(rj, uj), k);
  }
  if (!Wjet) return range;
  let res;
  try {
    if (Q.type === 'r2') {
      const f = (rj, uj) => { const [hp, hz] = Wjet(rj, uj); const Ej = Ejets(rj, uj);
        return T2.add(gaussJ(hp, polyJet(Q.polys[0], rj, uj), Ej[0], Ej[1], rj), gaussJ(hz, polyJet(Q.polys[1], rj, uj), Ej[0], Ej[1], rj)); };
      res = midpointCell(Q, [f], R, U, rm, um, A, hr, hu);
    } else {
      const fs = Q.polys.map(t => (rj, uj, W, Ej) => gaussJ(W, polyJet(t, rj, uj), Ej[0], Ej[1], rj));
      res = midpointCell(Q, fs, R, U, rm, um, A, hr, hu, Wjet);
    }
  } catch (e) {
    if (/instrument broken/.test(e.message)) throw e;
    return range;                                   /* a jet refused: the range bound (F2X-reading §5) */
  }
  if (Q.noRemainder) return res;
  const enc = res.enc.map((m, i) => {
    const lo = Math.max(m[0], range.enc[i][0]), hi = Math.min(m[1], range.enc[i][1]);
    if (!(lo <= hi)) throw new Error('midpoint and range enclosures are disjoint — instrument broken (SX-3)');
    return [lo, hi];
  });
  return { enc, mode: 'mid' };
}

/* E jets: which of r, u is the variable decides which Gaussian is a jet and which a constant */
function Ejets(rj, uj) {
  const rIsVar = !(rj.d1[0] === 0 && rj.d1[1] === 0), uIsVar = !(uj.d1[0] === 0 && uj.d1[1] === 0);
  return [rIsVar ? ERjet(rj.v) : T2.cst(ER(rj.v[0], rj.v[1])), uIsVar ? EUjet(uj.v) : T2.cst(EU(uj.v[0], uj.v[1]))];
}

function midpointCell(Q, fs, R, U, rm, um, A, hr, hu, Wjet) {
  const evalAll = (rj, uj) => {
    if (Wjet) { const W = Wjet(rj, uj), Ej = Ejets(rj, uj); return fs.map(f => f(rj, uj, W, Ej)); }
    return fs.map(f => f(rj, uj));
  };
  /* midpoint value: the jets at a thin point (their d1, d2 are not used) */
  const fm = evalAll(T2.variable(iv(rm)), T2.variable(iv(um)));
  const fr = evalAll(T2.variable(R), T2.cst(U));
  const fu = evalAll(T2.cst(R), T2.variable(U));
  const enc = fs.map((_, i) => {
    const mid = I.mul(A, fm[i].v);
    const range = I.mul(A, fr[i].v);
    if (Q.noRemainder) return mid;
    let m;
    if (Q.remainderMode === 'mv') {
      /* NOT SEALED (A3 draft only; never set by run.js under A2): the Peano kernel of the midpoint rule is ≥ 0, so the
         remainder is (A/24)(h_r² f_rr(ξ) + h_u² f_uu(η)) for some ξ, η in the cell — an interval, not ±sup|f″| */
      m = I.add(mid, I.mul(I.div(A, iv(24)), I.add(I.mul(iv(hr * hr), fr[i].d2), I.mul(iv(hu * hu), fu[i].d2))));
    } else {
      /* SEALED (F2X-reading §5): A·f(c) + [−1,1]·(A/24)(h_r² sup|f_rr| + h_u² sup|f_uu|) */
      const rem = I.mul(I.div(A, iv(24)), I.add(I.mul(iv(hr * hr), iv(I.mag(fr[i].d2))), I.mul(iv(hu * hu), iv(I.mag(fu[i].d2)))));
      m = I.add(mid, [-rem[1], rem[1]]);
    }
    const lo = Math.max(m[0], range[0]), hi = Math.min(m[1], range[1]);
    if (!(lo <= hi)) throw new Error('midpoint and range enclosures are disjoint — instrument broken (SX-3)');
    return [lo, hi];
  });
  return { enc, mode: 'mid' };
}

/* ---------- refinement: split into four while the cell's width exceeds its share, down to the floor ---------- */
function integrateCell(Q, r0, r1, u0, u1, depth, stats) {
  let res;
  try { res = cell(Q, r0, r1, u0, u1); }
  catch (e) {
    if (/instrument broken/.test(e.message)) throw e;
    if (depth < Q.floor) res = null;           /* a jet refused: split */
    else throw e;                              /* at the floor a refusal escapes: SX-5 */
  }
  const A = (r1 - r0) * (u1 - u0);
  if (res) {
    const w = res.enc[0][1] - res.enc[0][0];
    if (w <= Q.target * A / Q.areaBox || depth >= Q.floor) {
      stats.cells++; stats[res.mode] = (stats[res.mode] || 0) + 1; if (depth > stats.maxDepth) stats.maxDepth = depth;
      return res.enc;
    }
  }
  const rm = 0.5 * (r0 + r1), um = 0.5 * (u0 + u1);
  const parts = [integrateCell(Q, r0, rm, u0, um, depth + 1, stats), integrateCell(Q, rm, r1, u0, um, depth + 1, stats),
                 integrateCell(Q, r0, rm, um, u1, depth + 1, stats), integrateCell(Q, rm, r1, um, u1, depth + 1, stats)];
  return parts[0].map((_, i) => parts.reduce((s, p) => I.add(s, p[i]), iv(0)));
}

/* ---------- the tail outside [0, Rb]×[−Ub, Ub]: monomial by monomial (lemma in the record) ----------
   T(a,R,k) = ∫_R^∞ t^k e^{−a t²} dt ≤ R^{k−1} e^{−aR²} / (2a (1 − (k−1)/(2aR²)))  (k ≥ 1, 2aR² > k − 1);  T(a,R,0) ≤ T(a,R,1)/R
   F(a,k)   = ∫_0^∞ t^k e^{−a t²} dt = Γ((k+1)/2) / (2 a^{(k+1)/2}) */
const SQRT_PI = sqrtIv(TR.PI);
function Fint(a, k) {
  /* Γ((k+1)/2): k odd -> ((k−1)/2)!, k even -> (k−1)!!/2^{k/2} √π */
  let g;
  if (k & 1) { g = iv(1); for (let i = 2; i <= (k - 1) / 2; i++) g = I.mul(g, iv(i)); }
  else { g = SQRT_PI; for (let i = k - 1; i > 1; i -= 2) g = I.mul(g, iv(i)); g = I.div(g, I.pow(iv(2), k / 2)); }
  const ap = I.mul(I.pow(iv(a), Math.floor((k + 1) / 2)), (k + 1) & 1 ? sqrtIv(iv(a)) : iv(1));
  return I.div(g, I.mul(TWO, ap));
}
function Tint(a, Rb, k) {
  if (k === 0) return I.div(Tint(a, Rb, 1), iv(Rb));
  const q = I.div(iv(k - 1), iv(2 * a * Rb * Rb));
  if (!(q[1] < 1)) throw new Error('tail lemma: 2aR² ≤ k − 1');
  const e = TR.exp(iv(-a * Rb * Rb));
  return I.div(I.mul(I.pow(iv(Rb), k - 1), e), I.mul(iv(2 * a), I.sub(iv(1), q)));
}
/* upper bound of ∫ outside the box of Wmax·2π·|M(r,z)|·e^{−r²−12z²}·r, both half-planes; terms = [[j,k,c]] in (r, z) */
function tail2(terms, Wmax, Rb, Ub) {
  let t = iv(0);
  for (const [j, k, c] of absTerms(terms)) {
    const a = I.mul(Tint(1, Rb, j + 1), I.mul(TWO, Fint(12, k)));
    const b = I.mul(Fint(1, j + 1), I.mul(TWO, Tint(12, Ub, k)));
    t = I.add(t, I.mul(c, I.add(a, b)));
  }
  return I.mul(I.mul(t, iv(Wmax)), TWO_PI)[1];
}

module.exports = { sqrtIv, sqrtJet, Pvals, Pjet, Zjet, hessGeneral, hessJet, opCandidatesIv, cell, integrateCell, tail2, Tint, Fint, ER, EU, polyIv, SQRT_PI, TWO_PI };
