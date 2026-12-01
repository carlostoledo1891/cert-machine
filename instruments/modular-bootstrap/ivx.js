/* ivx.js — interval functions for the modular-bootstrap lane (A1 §1 G2, G6), built ON TOP of
   instruments/interval/ (outward-rounded doubles; exp, log, sin, cos, tanh with proved tails).
   Nothing here is Arb, FLINT, MPFI or mpmath. Every function returns an interval that CONTAINS the
   true value for every point of the argument, or throws (a refusal, never a decision).

   Constructions (A1 G2):
     sqrt        Math.sqrt is correctly rounded (IEEE-754) -> widen one ulp each side; lo clamped at 0.
     sinh        monotone: endpoint values; |x| <= 1/2 by the odd series with a geometric tail, else (e^x-e^-x)/2.
     cosh        even, increasing on [0,inf): endpoint values of |x|; contains 0 -> lower end 1.
     coth        on x > 0, decreasing: cosh/sinh at the endpoints.
     arcsinh     y >= 0, increasing: log(y + sqrt(y^2+1)) at the endpoints.
     arccosh     y >= 1, increasing: log(y + sqrt(y^2-1)) at the endpoints.
     arcsin      y in [0,1]: natural extension of the series for y <= 1/2; arcsin y = pi/2 - 2 arcsin(sqrt((1-y)/2)) above.
     powPos      x >= 0, p > 0 given as num/den: exp(p log x); x = 0 gives 0 (monotone increasing).
   Series at an INTERVAL argument (G6): partial sum with interval terms + a tail proved for every point:
     shc(z)  = sinh z / z = sum z^{2k}/(2k+1)!        positive, |z| <= 2: tail <= 2 |next term|
     sinc(z) = sin z / z  = sum (-1)^k z^{2k}/(2k+1)!  alternating decreasing for |z| <= pi/2: tail <= next term
     phiS(v) = arcsinh(sqrt v)/sqrt v = sum (-1)^k c_k v^k, c_k = (2k)!/(4^k k!^2 (2k+1))   (0 <= v <= 1/4)
     phi1S(v)= (1 - phi(v))/v = sum_{k>=1} (-1)^{k+1} c_k v^{k-1}                            (0 <= v <= 1/4)
   MIT licensed. Part of cert-machine. */
'use strict';
const I = require('#instruments/interval/interval.js');
const T = require('#instruments/interval/transcendental.js');
const { iv, add, sub, mul, div, sqr, neg, nextUp, nextDown, ONE, ZERO } = I;

const hull = (a, b) => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];
/* intersect with a PROVEN domain fact (A1 G2): caller names the fact */
function clampLo(a, lo) { return [Math.max(a[0], lo), Math.max(a[1], lo)]; }
function clampHi(a, hi) { return [Math.min(a[0], hi), Math.min(a[1], hi)]; }

function sqrt(X) {
  if (!(X[1] >= 0)) throw new Error('ivx.sqrt: negative interval ' + X);
  if (X[0] < 0) throw new Error('ivx.sqrt: interval reaches below 0 — intersect with the domain first ' + X);
  const lo = X[0] === 0 ? 0 : Math.max(0, nextDown(Math.sqrt(X[0])));
  return [lo, nextUp(Math.sqrt(X[1]))];
}

const FACT = (() => { const f = [ONE]; for (let n = 1; n <= 200; n++) f.push(mul(f[n - 1], iv(n))); return f; })();

/* sinh at a point, |x| <= 1/2: x * shc(x) */
function sinhPoint(x) {
  if (x === 0) return ZERO;
  if (Math.abs(x) <= 0.5) return mul(iv(x), shc(iv(x)));
  const E = T.exp(iv(x)), Em = T.exp(iv(-x));
  return div(sub(E, Em), iv(2));
}
function sinh(X) { return [sinhPoint(X[0])[0], sinhPoint(X[1])[1]]; }
function coshPoint(x) { const E = T.exp(iv(x)), Em = T.exp(iv(-x)); return div(add(E, Em), iv(2)); }
function cosh(X) {
  if (X[0] >= 0) return [coshPoint(X[0])[0], coshPoint(X[1])[1]];
  if (X[1] <= 0) return [coshPoint(-X[1])[0], coshPoint(-X[0])[1]];
  const m = Math.max(-X[0], X[1]);
  return [1, coshPoint(m)[1]];
}
function cothPoint(x) { if (!(x > 0)) throw new Error('ivx.coth: need x > 0'); return div(coshPoint(x), sinhPoint(x)); }
function coth(X) { if (!(X[0] > 0)) throw new Error('ivx.coth: need X > 0'); return [cothPoint(X[1])[0], cothPoint(X[0])[1]]; }

function arcsinhPoint(y) {
  if (y < 0) throw new Error('ivx.arcsinh: y >= 0 only');
  if (y === 0) return ZERO;
  const Y = iv(y);
  return T.log(add(Y, sqrt(add(sqr(Y), ONE))));
}
function arcsinh(X) { return [arcsinhPoint(X[0])[0], arcsinhPoint(X[1])[1]]; }
function arccoshPoint(y) {
  if (y < 1) throw new Error('ivx.arccosh: y >= 1 only (intersect with the domain first)');
  if (y === 1) return ZERO;
  const Y = iv(y);
  const r = clampLo(sub(sqr(Y), ONE), 0);           /* y >= 1 => y^2 - 1 >= 0 */
  return clampLo(T.log(add(Y, sqrt(r))), 0);       /* arccosh >= 0 on [1, inf) */
}
function arccosh(X) { return [arccoshPoint(X[0])[0], arccoshPoint(X[1])[1]]; }

/* arcsin series sum c_k y^{2k+1}, c_k = (2k)!/(4^k k!^2 (2k+1)), y in [0, 1/2]; ratio of terms <= y^2 <= 1/4 */
const ASIN_K = 40;
function arcsinSmall(Y) {
  if (!(Y[0] >= 0 && Y[1] <= 0.5)) throw new Error('ivx.arcsinSmall: need [0,1/2]');
  const Y2 = sqr(Y);
  let a = ONE;                                  /* a_k = (2k)!/(4^k k!^2) */
  let pw = Y, sum = ZERO;
  for (let k = 0; k <= ASIN_K; k++) {
    sum = add(sum, div(mul(a, pw), iv(2 * k + 1)));
    a = div(mul(a, iv(2 * k + 1)), iv(2 * k + 2));
    pw = mul(pw, Y2);
  }
  /* next term <= a_{K+1} y^{2K+3}/(2K+3) <= y^{2K+3}; geometric ratio <= 1/4 => tail <= (4/3) y^{2K+3} */
  const t = mul(iv(4 / 3 * 1.0000001), I.pow(iv(Y[1]), 2 * ASIN_K + 3))[1];
  return add(sum, iv(0, t));
}
/* natural interval extension (no monotonicity fact used): series on [0,1/2]; above, the exact identity
   arcsin y = pi/2 - 2 arcsin(sqrt((1-y)/2)) with the series at an interval argument */
function arcsinHigh(Y) {
  const w = sqrt(clampLo(div(sub(ONE, Y), iv(2)), 0));
  return sub(T.HALF_PI, mul(iv(2), arcsinSmall([Math.max(0, w[0]), Math.min(0.5, w[1])])));
}
function arcsin(X) {
  if (X[0] < 0 || X[1] > 1) throw new Error('ivx.arcsin: [0,1] only (intersect with the domain first)');
  if (X[1] <= 0.5) return arcsinSmall(X);
  if (X[0] >= 0.5) return arcsinHigh(X);
  return hull(arcsinSmall([X[0], 0.5]), arcsinHigh([0.5, X[1]]));
}

/* x^(num/den) for x >= 0, num/den > 0 (increasing) */
function powPos(X, num, den) {
  if (X[0] < 0) throw new Error('ivx.powPos: need X >= 0');
  const p = div(iv(num), iv(den));
  const at = (x) => (x === 0 ? ZERO : T.exp(mul(p, T.log(iv(x)))));
  return [at(X[0])[0], at(X[1])[1]];
}

/* ---- series at interval arguments ---- */
const SHC_K = 30;
function shc(Z) {
  const m = Math.max(Math.abs(Z[0]), Math.abs(Z[1]));
  if (!(m <= 4)) throw new Error("ivx.shc: |z| <= 4 only");
  const Z2 = sqr(Z);
  let sum = ZERO, pw = ONE;
  for (let k = 0; k <= SHC_K; k++) { sum = add(sum, div(pw, FACT[2 * k + 1])); pw = mul(pw, Z2); }
  /* next term m^{2K+2}/(2K+3)!, later ratios <= 16/((2K+4)(2K+5)) < 1/2 (m <= 4) => tail <= 2 * next */
  const t = mul(iv(2), div(I.pow(iv(m), 2 * SHC_K + 2), FACT[2 * SHC_K + 3]))[1];
  return add(sum, iv(0, t));
}
const SINC_K = 30;
function sinc(Z) {
  const m = Math.max(Math.abs(Z[0]), Math.abs(Z[1]));
  if (!(m <= 1.5708)) throw new Error('ivx.sinc: |z| <= pi/2 only');
  const Z2 = sqr(Z);
  let sum = ZERO, pw = ONE;
  for (let k = 0; k <= SINC_K; k++) {
    const term = div(pw, FACT[2 * k + 1]);
    sum = (k % 2 === 0) ? add(sum, term) : sub(sum, term);
    pw = mul(pw, Z2);
  }
  const t = div(I.pow(iv(m), 2 * SINC_K + 2), FACT[2 * SINC_K + 3])[1];
  return add(sum, iv(-t, t));
}
const C = (() => { const c = [ONE]; for (let k = 0; k < 80; k++) c.push(div(mul(c[k], sqr(iv(2 * k + 1))), mul(iv(2 * k + 2), iv(2 * k + 3)))); return c; })();
const PHI_K = 40;
function phiS(V) {
  if (!(V[0] >= 0 && V[1] <= 0.25)) throw new Error('ivx.phiS: need [0,1/4]');
  let sum = ZERO, pw = ONE;
  for (let k = 0; k <= PHI_K; k++) {
    const term = mul(C[k], pw);
    sum = (k % 2 === 0) ? add(sum, term) : sub(sum, term);
    pw = mul(pw, V);
  }
  const t = mul(C[PHI_K + 1], I.pow(iv(V[1]), PHI_K + 1))[1];
  return add(sum, iv(-t, t));
}
function phi1S(V) {
  if (!(V[0] >= 0 && V[1] <= 0.25)) throw new Error('ivx.phi1S: need [0,1/4]');
  let sum = ZERO, pw = ONE;
  for (let k = 1; k <= PHI_K; k++) {
    const term = mul(C[k], pw);
    sum = (k % 2 === 1) ? add(sum, term) : sub(sum, term);
    pw = mul(pw, V);
  }
  const t = mul(C[PHI_K + 1], I.pow(iv(V[1]), PHI_K))[1];
  return add(sum, iv(-t, t));
}
/* phi and phi1 on any V >= 0: series below 1/4, closed form above (split at 1/4) */
function phi(V) {
  if (V[1] <= 0.25) return phiS(V);
  if (V[0] >= 0.25) { const s = sqrt(V); return div(arcsinh(s), s); }
  return hull(phiS([V[0], 0.25]), phi([0.25, V[1]]));
}
function phi1(V) {
  if (V[1] <= 0.25) return phi1S(V);
  if (V[0] >= 0.25) return div(sub(ONE, phi(V)), V);
  return hull(phi1S([V[0], 0.25]), phi1([0.25, V[1]]));
}

/* constants */
const PI = T.PI;
const SQRT2 = sqrt(iv(2));
const U1 = T.log(add(ONE, SQRT2));                    /* arcsinh 1 */
const XSTAR = div(U1, PI);

module.exports = { hull, clampLo, clampHi, sqrt, sinh, cosh, coth, arcsinh, arccosh, arcsin, powPos,
  shc, sinc, phi, phi1, phiS, phi1S, PI, SQRT2, U1, XSTAR, FACT, C };
