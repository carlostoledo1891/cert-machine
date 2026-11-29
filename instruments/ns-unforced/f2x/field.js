/* field.js — issue #2's v, built exactly, and every exact quantity row F2X needs.

   v = e^{−(y1²+y2²)/2 − 6y3²} (−2 y3 y2 C, 2 y3 y1 C, −S),   C + iS = (y1 + i y2)^6     (issue #2; F2X-reading §1)

   Returns the polynomial factors (of G, or of G² for products) and:
     - the P1 preconditions as exact identities (R12, R8, R18 of the reading);
     - the left side of (B.20) exactly as K·√3·π^{3/2}, from the definitions (R6) and from (7.43);
     - the circle means the 2D engine integrates against Z and |∇²Z|_op. MIT. */
'use strict';
const path = require('path');
const X = require('./poly.js');
const Q = X.Q;
const { P, add, sub, scale, mul, dG, Y } = X;
const R = (n, d) => Q.R(n, d);

function build() {
  /* (y1 + i y2)^6 */
  let re = X.cst(Q.ONE), im = new Map();
  for (let k = 0; k < 6; k++) {
    const nre = sub(mul(re, Y[0]), mul(im, Y[1]));
    const nim = add(mul(re, Y[1]), mul(im, Y[0]));
    re = nre; im = nim;
  }
  const C = re, S = im;
  const y3C = mul(Y[2], C);
  const p = [scale(mul(y3C, Y[1]), R(-2)), scale(mul(y3C, Y[0]), R(2)), scale(S, R(-1))];

  const J = [0, 1, 2].map(i => [0, 1, 2].map(k => dG(p[k], i)));         /* J[i][k] = ∂_i v_k / G */
  const H2 = [0, 1, 2].map(i => [0, 1, 2].map(j => [0, 1, 2].map(k => dG(J[j][k], i))));   /* ∂_i ∂_j v_k / G */
  const lap = [0, 1, 2].map(k => add(add(H2[0][0][k], H2[1][1][k]), H2[2][2][k]));
  const curl = [sub(J[1][2], J[2][1]), sub(J[2][0], J[0][2]), sub(J[0][1], J[1][0])];
  const gradCurl = [0, 1, 2].map(j => [0, 1, 2].map(k => dG(curl[k], j)));
  const dot = (a, b) => a.reduce((s, ai, i) => add(s, mul(ai, b[i])), new Map());
  const sq = a => dot(a, a);
  const sqM = M => M.reduce((s, row) => add(s, sq(row)), new Map());
  const sqT = T => T.reduce((s, M) => add(s, sqM(M)), new Map());

  const ydv = [0, 1, 2].map(k => add(add(mul(Y[0], J[0][k]), mul(Y[1], J[1][k])), mul(Y[2], J[2][k])));
  const half = R(1, 2);
  const Tv = [0, 1, 2].map(k => sub(add(scale(p[k], half), scale(ydv[k], half)), lap[k]));   /* T_S v / G (θ-independent) */

  const ints = {
    v2: sq(p), grad2: sqM(J), curl2: sq(curl), lap2: sq(lap), hess2: sqT(H2), gradCurl2: sqM(gradCurl),
    TvLap: dot(Tv, lap), div: add(add(J[0][0], J[1][1]), J[2][2]),
    cross: [0, 1, 2].reduce((s, i) => [0, 1, 2].reduce((t, j) => add(t, mul(J[i][j], J[j][i])), s), new Map())
  };
  return { C, S, p, J, H2, lap, curl, gradCurl, Tv, ints };
}

/* P1 — exact preconditions. Each entry: { id, what, ok, detail } */
function preconditions(F) {
  const out = [];
  const t = (id, what, ok, detail) => out.push({ id, what, ok: !!ok, detail: detail || '' });
  const { p, C, S, ints } = F;
  t('P1.div', 'div v ≡ 0 (polynomial factor of G is the zero polynomial)', X.isZero(ints.div), 'terms ' + ints.div.size);
  /* R_*: v(R_* y) = R_* v(y), R_* y = (y1, −y2, −y3); g is even in y2, y3 by its form */
  const s = [1, -1, -1];
  const okStar = [0, 1, 2].every(k => X.equal(X.flip(p[k], s), s[k] > 0 ? p[k] : scale(p[k], R(-1))));
  t('P1.Rstar', 'v(R_* y) = R_* v(y) for R_* y = (y1, −y2, −y3)', okStar);
  /* frame form: v·e_r·r = y1 v1 + y2 v2 ≡ 0; v·e_φ·r = −y2 v1 + y1 v2 = 2 y3 C r²; v_z = −S */
  const vr = add(mul(Y[0], p[0]), mul(Y[1], p[1]));
  const vphi = add(scale(mul(Y[1], p[0]), R(-1)), mul(Y[0], p[1]));
  const r2 = add(mul(Y[0], Y[0]), mul(Y[1], Y[1]));
  t('P1.vr', 'v·e_r ≡ 0', X.isZero(vr));
  t('P1.vphi', 'v·e_φ = 2 y3 r C (r times the frame component equals 2 y3 C r²)', X.equal(vphi, scale(mul(mul(Y[2], C), r2), R(2))));
  t('P1.vz', 'v·e_z = −S', X.equal(p[2], scale(S, R(-1))));
  /* C = r^6 cos 6φ, S = r^6 sin 6φ (de Moivre, exact): checked as C² + S² = r^12 and the two lowest coefficients */
  const r12 = [0, 1, 2, 3, 4, 5].reduce(acc => mul(acc, r2), X.cst(Q.ONE));
  t('P1.CS', 'C² + S² = r^12 (C + iS = (y1+iy2)^6, so C = r^6 cos 6φ, S = r^6 sin 6φ)', X.equal(add(mul(C, C), mul(S, S)), r12));
  /* the two Z-free identities the reduction uses (R14) */
  t('P1.hess=lap', '∫|∇²v|² = ∫|Δv|² (exact Gaussian moments)', Q.cmp(X.gaussK(ints.hess2), X.gaussK(ints.lap2)) === 0,
    Q.toString(X.gaussK(ints.hess2)) + ' vs ' + Q.toString(X.gaussK(ints.lap2)));
  const lhs743 = Q.neg(X.gaussK(ints.TvLap));
  const rhs743 = Q.add(X.gaussK(ints.lap2), Q.mul(R(1, 4), X.gaussK(ints.grad2)));
  t('P1.7.43', '(7.43): −⟨T_S v, Δv⟩ = ‖Δv‖² + ¼‖∇v‖² (exact)', Q.cmp(lhs743, rhs743) === 0, Q.toString(lhs743) + ' vs ' + Q.toString(rhs743));
  t('P1.gradcurl', '∫|∇curl v|² = ∫|Δv|² for divergence-free v (exact)', Q.cmp(X.gaussK(ints.gradCurl2), X.gaussK(ints.lap2)) === 0);
  t('P1.grad=curl', '∫|∇v|² = ∫|curl v|² (exact), so Z ≡ 1 integrates |∇v|² − |curl v|² to 0', Q.cmp(X.gaussK(ints.grad2), X.gaussK(ints.curl2)) === 0);
  t('P1.cross', '|∇v|² − |curl v|² = Σ ∂_i v_j ∂_j v_i pointwise (polynomial identity)', X.equal(sub(ints.grad2, ints.curl2), ints.cross));
  return out;
}

/* P(σ): exact checks of R18 — C² at 1/20 and 1/10, P ≡ 0 on [0,1/20], monotone, σ ≥ 1/10 ⟺ |y| ≥ 1/9 */
function pChecks() {
  /* s(t) = 6t^5 − 15t^4 + 10t^3, t = 20σ − 1; d/dσ = 20 d/dt */
  const s = [0, 0, 0, 10, -15, 6].map(c => R(c));
  const ev = (cs, t) => cs.reduceRight((acc, c) => Q.add(Q.mul(acc, t), c), Q.ZERO);
  const der = cs => cs.slice(1).map((c, i) => Q.mul(c, R(i + 1)));
  const s1 = der(s), s2 = der(s1);
  const at = t => [ev(s, t), Q.mul(R(20), ev(s1, t)), Q.mul(R(400), ev(s2, t))];
  const a0 = at(Q.ZERO), a1 = at(Q.ONE);
  const eq = (u, w) => u.every((x, i) => Q.cmp(x, w[i]) === 0);
  const res = [];
  res.push({ id: 'P1.P0', what: 'P, P′, P″ = 0, 0, 0 at σ = 1/20 from both sides', ok: eq(a0, [Q.ZERO, Q.ZERO, Q.ZERO]) });
  res.push({ id: 'P1.P1', what: 'P, P′, P″ = 1, 0, 0 at σ = 1/10 from both sides', ok: eq(a1, [Q.ONE, Q.ZERO, Q.ZERO]) });
  /* s′(t) = 30 t²(1−t)² ≥ 0: coefficient identity */
  const m = [0, 0, 30, -60, 30].map(c => R(c));
  res.push({ id: 'P1.Pmono', what: 's′(t) = 30 t²(1 − t)² (so 0 ≤ P ≤ 1, P nondecreasing)', ok: s1.length === m.length && s1.every((c, i) => Q.cmp(c, m[i]) === 0) });
  /* σ = ρ/(1+ρ) ≥ 1/10 ⟺ 10ρ ≥ 1 + ρ ⟺ ρ ≥ 1/9; σ ≤ 1/20 ⟺ ρ ≤ 1/19 */
  res.push({ id: 'P1.radii', what: 'σ(1/9) = 1/10 and σ(1/19) = 1/20 exactly', ok: Q.cmp(Q.div(R(1, 9), R(10, 9)), R(1, 10)) === 0 && Q.cmp(Q.div(R(1, 19), R(20, 19)), R(1, 20)) === 0 });
  return { res, s, s1, s2 };
}

/* the left side of (B.20) (R6): ⟨T_S v, −Δv⟩_H − (3/50)(‖Δv‖² + w‖∇v‖²), as K·√3·π^{3/2}, w a rational */
function lhsK(F, w) {
  const a = Q.neg(X.gaussK(F.ints.TvLap));
  const n = Q.add(X.gaussK(F.ints.lap2), Q.mul(w, X.gaussK(F.ints.grad2)));
  return Q.sub(a, Q.mul(R(3, 50), n));
}
function lhsK743(F, w) {
  const a = Q.add(X.gaussK(F.ints.lap2), Q.mul(R(1, 4), X.gaussK(F.ints.grad2)));
  const n = Q.add(X.gaussK(F.ints.lap2), Q.mul(w, X.gaussK(F.ints.grad2)));
  return Q.sub(a, Q.mul(R(3, 50), n));
}

/* circle means (polynomials in r, z) the engine integrates: ∫_{R³} f(r,z) q(y) e^{…} dy = ∫∫ f · 2π·mean(q) · e^{−r²−12z²} r dr dz */
function means(F) {
  const { p, ints } = F;
  const vphiR = add(scale(mul(Y[1], p[0]), R(-1)), mul(Y[0], p[1]));
  return {
    v2: X.circleMean(ints.v2),
    grad2: X.circleMean(ints.grad2),
    curl2: X.circleMean(ints.curl2),
    b: X.circleMean(sub(ints.grad2, ints.curl2)),
    phiphi: X.circleMean(X.divR2(mul(vphiR, vphiR))),       /* mean of v_φ² */
    zz: X.circleMean(mul(p[2], p[2]))                        /* mean of v_z²; v_r ≡ 0 by P1.vr */
  };
}

module.exports = { build, preconditions, pChecks, lhsK, lhsK743, means };
