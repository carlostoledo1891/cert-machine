/* fns.js — the functions of the sealed formula sheet (corpus/modular-bootstrap/AMENDMENTS.md A1 §2), as interval
   maps cell -> enclosure. Each function cites its A1 subsection. Nothing here decides; cover.js decides.
   MIT licensed. Part of cert-machine. */
'use strict';
const I = require('#instruments/interval/interval.js');
const T = require('#instruments/interval/transcendental.js');
const X = require('./ivx.js');
const { iv, add, sub, mul, div, sqr, neg, ONE, ZERO } = I;
const { PI, SQRT2, U1, XSTAR } = X;

const lg = T.log, ex = T.exp;
const two = iv(2), half = iv(0.5), quarter = iv(0.25);

/* F(t) = t log|t| - t, F(0) = 0 (A1 G1). Requires the interval not to straddle 0 unless it is handled. */
function Fp(Tt) { /* t > 0 */ if (!(Tt[0] > 0)) throw new Error('Fp: t>0 only'); return sub(mul(Tt, lg(Tt)), Tt); }
function Fn(Tt) { /* t < 0 */ if (!(Tt[1] < 0)) throw new Error('Fn: t<0 only'); return sub(mul(Tt, lg(neg(Tt))), Tt); }

/* ---------- FN-1/2: the amplitude ratio (A1 §2, regular form) ---------- */
function varpiRegular(Xc) {
  const PX = mul(PI, Xc);
  const s = X.sinh(PX), C = X.cosh(PX);
  const s2m1 = X.clampLo(sub(sqr(s), ONE), 0);            /* domain fact: x >= x* => sinh(pi x) >= 1 */
  const v0 = div(X.arccosh(X.clampLo(s, 1)), PI);
  const b0 = X.sqrt(add(sqr(v0), quarter));
  const f1 = X.sqrt(div(mul(b0, C), Xc));
  const f2 = X.coth(div(PX, two));
  const f3 = X.powPos(s2m1, 13, 4);
  const f4 = I.pow(add(C, SQRT2), -7);
  return mul(mul(mul(half, f1), mul(f2, f3)), f4);
}
/* the printed form (for the battery only): 1/2 (|b0|/(x F'))^{1/2} coth(pi x/2) |T|^{7/2} */
function varpiPrinted(Xc) {
  const PX = mul(PI, Xc);
  const s = X.sinh(PX), C = X.cosh(PX);
  const s2m1 = sub(sqr(s), ONE);
  const v0 = div(X.arccosh(s), PI);
  const b0 = X.sqrt(add(sqr(v0), quarter));
  const Fp_ = div(X.sqrt(s2m1), C);
  const Tm = div(sub(C, SQRT2), add(C, SQRT2));
  return mul(mul(mul(half, X.sqrt(div(b0, mul(Xc, Fp_)))), X.coth(div(PX, two))), X.powPos(Tm, 7, 2));
}

/* ---------- FN-3 / FN-6 / FN-7 / FN-8: hole functions (A1 §2) ---------- */
/* h^-_j(u; eta) = sum_{i=-j+1}^{j} log((u-i)^2 + eta^2) - 2[F(u+j-1/2) - F(u-j-1/2)],  u in [0,1] */
function hminus(U, j, eta2) {
  let s = ZERO;
  for (let i = -j + 1; i <= j; i++) s = add(s, lg(add(sqr(sub(U, iv(i))), eta2)));
  return sub(s, mul(two, sub(Fp(add(U, iv(j - 0.5))), Fn(sub(U, iv(j + 0.5))))));
}
/* S(u) = sin(pi u)/(pi u (1-u)), with S(u) = S(1-u) (A1 FN-6) */
function Sreg(U) {
  const one = (V) => div(X.sinc(mul(PI, V)), sub(ONE, V));     /* V within [0, 1/2] */
  if (U[1] <= 0.5) return one(U);
  const mirror = (W) => { const V = sub(ONE, W); return [Math.max(0, V[0]), Math.min(0.5, V[1])]; };  /* 1-u in [0,1/2] for u in [1/2,1] */
  if (U[0] >= 0.5) return one(mirror(U));
  return X.hull(one([U[0], 0.5]), one(mirror([0.5, U[1]])));
}
const LOG2PI = lg(mul(two, PI));
/* h^+_j(u) - log(4 sin^2 pi u) and h^-_j(u;0) - log(4 sin^2 pi u), regularized */
function row6plus(U, j) {
  let s = add(lg(add(U, iv(j))), lg(sub(iv(j + 1), U)));
  for (let i = -j + 1; i <= j; i++) { if (i === 0 || i === 1) continue; s = add(s, mul(two, lg(I.abs(sub(U, iv(i)))))); }
  s = sub(s, mul(two, sub(Fp(add(U, iv(j))), Fn(sub(U, iv(j + 1))))));
  return sub(sub(s, mul(two, LOG2PI)), mul(two, lg(Sreg(U))));
}
function row6minus(U, j) {
  let s = ZERO;
  for (let i = -j + 1; i <= j; i++) { if (i === 0 || i === 1) continue; s = add(s, mul(two, lg(I.abs(sub(U, iv(i)))))); }
  s = sub(s, mul(two, sub(Fp(add(U, iv(j - 0.5))), Fn(sub(U, iv(j + 0.5))))));
  return sub(sub(s, mul(two, LOG2PI)), mul(two, lg(Sreg(U))));
}
/* h^+_1(u) itself (FN-7 supporting covering): finite on (0,1) */
function hplus1(U) {
  let s = add(lg(add(U, ONE)), lg(sub(iv(2), U)));
  s = add(s, mul(two, add(lg(U), lg(sub(ONE, U)))));
  return sub(s, mul(two, sub(Fp(add(U, ONE)), Fn(sub(U, iv(2))))));
}
/* I(u) = 4 - 2(u+1/2)log(u+1/2) - 2(3/2-u)log(3/2-u) */
function Ifun(U) {
  const a = add(U, half), b = sub(iv(1.5), U);
  return sub(sub(iv(4), mul(two, mul(a, lg(a)))), mul(two, mul(b, lg(b))));
}
const I0 = Ifun(iv(0));
function GL(U) { return add(add(lg(add(ONE, div(sqr(U), div(iv(9), iv(100))))), mul(two, lg(sub(ONE, U)))), sub(Ifun(U), I0)); }
function GLprime(U) {
  return add(sub(div(mul(two, U), add(div(iv(9), iv(100)), sqr(U))), div(two, sub(ONE, U))), mul(two, lg(div(sub(iv(1.5), U), add(U, half)))));
}

/* ---------- FN-9 / FN-10: tip expansions (A1 §2) ---------- */
/* shc1(z) = (shc(z) - 1)/z = sum_{k>=1} z^{2k-1}/(2k+1)!, z >= 0, positive series, tail <= 2*next (|z|<=4) */
function shc1(Z) {
  const m = Math.max(Math.abs(Z[0]), Math.abs(Z[1]));
  if (!(m <= 4) || Z[0] < 0) throw new Error('shc1 domain');
  const Z2 = sqr(Z); let pw = Z, s = ZERO;
  for (let k = 1; k <= 30; k++) { s = add(s, div(pw, X.FACT[2 * k + 1])); pw = mul(pw, Z2); }
  const t = mul(two, div(I.pow(iv(m), 61), X.FACT[63]))[1];
  return add(s, iv(0, t));
}
function tipParts(D) {             /* D = delta interval, delta >= 0 */
  const sD = mul(D, X.shc(D));                              /* sinh delta */
  const h = div(D, two), sh = mul(h, X.shc(h));             /* sinh(delta/2) */
  const t = X.clampLo(add(mul(two, sqr(sh)), mul(SQRT2, sD)), 0);   /* domain fact: delta >= 0 => t >= 0 */
  const q = add(mul(SQRT2, X.shc(D)), mul(h, sqr(X.shc(h))));
  return { t, q, h };
}
/* r (log rho_U)'(x* + r) in the regular form, delta = pi r */
function row9reg(D) {
  const { t, q } = tipParts(D);
  const num = X.cosh(add(U1, D));
  const den = mul(mul(mul(SQRT2, q), X.sqrt(add(two, t))), X.phi(X.clampLo(div(t, two), 0)));
  return div(num, den);
}
/* (log rho_U)'(x) direct, x = x* + r, r >= 0.18 */
function dlogrho(Xc) {
  const PX = mul(PI, Xc);
  const s = X.sinh(PX), C = X.cosh(PX);
  return div(mul(PI, C), mul(X.sqrt(X.clampLo(sub(sqr(s), ONE), 0)), X.arccosh(X.clampLo(s, 1))));
}
/* e1(delta) by the regular form */
function e1reg(D) {
  const { t, q, h } = tipParts(D);
  const q1 = add(shc1(D), div(sqr(X.shc(h)), mul(two, SQRT2)));
  const b = X.sqrt(div(q, SQRT2));
  return sub(div(q1, add(b, ONE)), mul(div(mul(b, q), two), X.phi1(X.clampLo(div(t, two), 0))));
}
const TWO34 = X.powPos(iv(2), 3, 4);
function e1direct(D) {            /* delta >= 1/4 */
  const A = X.arccosh(X.sinh(add(U1, D)));
  return div(sub(div(A, mul(TWO34, X.sqrt(D))), ONE), D);
}

/* ---------- Airy-window objects: nominal sites, Q_a (A1 FN-4, FN-11) ---------- */
const hatCache = new Map();
function hat(a) {                 /* theta_hat_a = (a - 1/4)^{2/3}; a - 1/4 is an exact double here */
  if (hatCache.has(a)) return hatCache.get(a);
  const v = X.powPos(iv(a - 0.25), 2, 3); hatCache.set(a, v); return v;
}
const sqrtHatCache = new Map();
function sqrtHat(a) { if (!sqrtHatCache.has(a)) sqrtHatCache.set(a, X.powPos(iv(a - 0.25), 1, 3)); return sqrtHatCache.get(a); }
/* Q_a(theta), closed form (F-Q) away from A, regular form within 1/8 of A. A^{3/2} = a - 1/4 exactly. */
function Q(Th, a) {
  const A = hat(a), sA = sqrtHat(a), A32 = iv(a - 0.25);
  if (Th[0] < 0) throw new Error('Q: theta >= 0 only');
  const sT = X.sqrt(Th);
  const T32 = mul(Th, sT);
  const dist = Math.max(A[0] - Th[1], Th[0] - A[1]);       /* > 0 means separated */
  /* (4/3) A^{3/2}: 4/3 is not a double; enclose it */
  const fourThirds = div(iv(4), iv(3));
  const common = add(mul(fourThirds, A32), mul(mul(iv(4), Th), sA));
  if (dist > 0.125) {
    const absAT = Th[1] < A[0] ? sub(A, Th) : sub(Th, A);
    const r = div(Th[1] < A[0] ? sub(sA, sT) : sub(sT, sA), add(sA, sT));
    return add(add(mul(mul(iv(-2), A32), lg(absAT)), common), mul(mul(two, T32), lg(r)));
  }
  /* regular form: 2(th^{3/2}-A^{3/2}) log|sqrtA - sqrt th| - 2(A^{3/2}+th^{3/2}) log(sqrtA + sqrt th) + common
     first term = 2 (th + sqrt(A th) + A) * y log|y|, y = sqrt th - sqrtA; |y log|y|| <= m(1/e + log(1/m)), m = max|y| <= 1 */
  const Y = sub(sT, sA);
  let ylog;
  if (Y[0] > 0 || Y[1] < 0) ylog = mul(Y, lg(I.abs(Y)));
  else {
    const m = Math.max(-Y[0], Y[1]);
    if (!(m <= 1)) throw new Error('Q regular: |y| > 1');
    const b = m === 0 ? 0 : add(mul(iv(m), div(ONE, ex(ONE))), mul(iv(m), lg(div(ONE, iv(m)))))[1];
    ylog = iv(-b, b);
  }
  const fac = add(add(Th, X.sqrt(mul(Th, A))), A);
  const first = mul(mul(two, fac), ylog);
  return add(sub(first, mul(mul(two, add(A32, T32)), lg(add(sA, sT)))), common);
}

/* FN-4: H_n(theta) and the cell-2 slope quotient G2 */
function etaHat2(k) { const d = sub(hat(k + 1), hat(k)); return sqr(mul(quarter, d)); }
function Hn(Th, n) {
  let s = lg(I.abs(sub(Th, hat(2))));
  for (let k = 3; k <= n + 4; k++) s = add(s, lg(add(sqr(sub(Th, hat(k))), etaHat2(k))));
  return add(s, sub(Q(Th, n + 4.5), Q(Th, 2)));
}
function quarterExpHn(Th, n) { return mul(quarter, ex(Hn(Th, n))); }
function G2(Th) {
  let s = ZERO;
  for (let k = 3; k <= 6; k++) s = add(s, lg(add(sqr(sub(Th, hat(k))), etaHat2(k))));
  s = add(s, sub(Q(Th, 6.5), Q(Th, 2)));
  return mul(mul(quarter, sub(hat(3), hat(2))), ex(s));
}

/* FN-5: e_L hat (A1 §2) */
/* k0hat(theta) exactly: min k >= 3 with (k - 3/4)^2 >= (51 theta / 115)^3, theta a double (exact rational) */
const Qr = require('#instruments/interval/rational.js');
function k0hat(theta, factorNum, factorDen) {
  const th = Qr.fromDouble(theta);
  const c = Qr.div(Qr.mul(Qr.R(BigInt(factorNum)), th), Qr.R(BigInt(factorDen)));   /* factor*theta/2.3 as num/den */
  const rhs = Qr.mul(Qr.mul(c, c), c);
  for (let k = 3; k < 100000; k++) {
    const l = Qr.R(BigInt(4 * k - 3), 4n);
    if (Qr.cmp(Qr.mul(l, l), rhs) >= 0) return k;
  }
  throw new Error('k0hat overflow');
}
/* |phi''_theta(a)| = (2/9) |theta - 3t| t^{-2} (theta - t)^{-2}, t = hat(a) */
function phi2abs(Th, a) {
  const t = hat(a);
  const dd = sub(Th, t);
  if (!(dd[0] > 0)) throw new Error('phi2: theta - t not > 0');
  return mul(div(iv(2), iv(9)), div(I.abs(sub(Th, mul(iv(3), t))), mul(sqr(t), sqr(dd))));
}
/* enclosure of e_L hat on a cell [ta, tb]: lower with k0(ta), upper with k0(tb) (k0 non-decreasing, terms >= 0) */
function eLhat(cell, fn, fd) {
  const Th = cell;
  const kLo = k0hat(cell[0], fn, fd), kHi = k0hat(cell[1], fn, fd);
  let lo = 0, up = ZERO;
  const term = (k) => { const A = phi2abs(Th, k - 0.5), B = phi2abs(Th, k + 0.5); return [Math.max(A[0], B[0]), Math.max(A[1], B[1])]; };
  let sLo = ZERO;
  for (let k = 3; k <= kHi - 1; k++) {
    const tk = term(k);
    up = add(up, iv(tk[1]));
    if (k <= kLo - 1) sLo = add(sLo, iv(tk[0]));
  }
  const d24 = iv(24);
  return [div(sLo, d24)[0], div(up, d24)[1]];
}

/* FN-11: scaled comb (A1 §2) */
function SL(Th) { return mul(I.abs(sub(Th, hat(2))), ex(Q(Th, 2.5))); }
/* the log of S_B,n without its first factor |theta - hat_2| (which vanishes at hat_2 on cell 2) */
function logSBnear(Th, n, M) {
  let s = ZERO;
  for (let k = 3; k <= n + 1; k++) s = add(s, lg(add(sqr(sub(Th, hat(k))), etaHat2(k))));
  s = add(s, lg(I.abs(sub(Th, hat(n + 2)))));
  for (let k = n + 2; k <= n + M - 1; k++) s = add(s, lg(add(ONE, div(etaHat2(k), sqr(sub(hat(k), Th))))));
  return add(s, Q(Th, n + 2));
}
/* far factors k = n+M .. n+3001 enclosed once over the whole cell (log-sum), plus the tail [0, U_n] */
function logFar(cellTh, n, M, Kexp) {
  let s = ZERO;
  for (let k = n + M; k <= n + Kexp; k++) s = add(s, lg(add(ONE, div(etaHat2(k), sqr(sub(hat(k), cellTh))))));
  const K = n + Kexp;
  /* U_n = (2/3) eta0^2 hat_K^{-1/2} (hat_K - hat_{n+1})^{-1}, eta0^2 = 1/16 */
  const Un = div(mul(div(iv(2), iv(3)), iv(1 / 16)), mul(X.sqrt(hat(K)), sub(hat(K), hat(n + 1))));
  return { s, Un };
}

module.exports = { Fp, Fn, varpiRegular, varpiPrinted, hminus, Sreg, row6plus, row6minus, hplus1, Ifun, I0, GL, GLprime,
  shc1, tipParts, row9reg, dlogrho, e1reg, e1direct, TWO34, hat, sqrtHat, Q, etaHat2, Hn, quarterExpHn, G2,
  k0hat, phi2abs, eLhat, SL, logSBnear, logFar };
