#!/usr/bin/env node
/* battery.js — the gate on instruments/modular-bootstrap (A1 G2, G6 and the form checks of A1 §2).
   Every new interval function is checked for CONTAINMENT against an independent route: instruments/bigfloat at
   128 bits (exp, log, sqrt, pi — a different code path), or an inverse-function identity through
   instruments/interval/transcendental.js, or the closed form where it is stable. Red controls must FIRE.
   Run: nice -n 19 node instruments/modular-bootstrap/battery.js            MIT licensed. */
'use strict';
const I = require('#instruments/interval/interval.js');
const T = require('#instruments/interval/transcendental.js');
const B = require('#instruments/bigfloat/bigfloat.js');
const BF = require('#instruments/bigfloat/functions.js');
const X = require('./ivx.js');
const F = require('./fns.js');
const { iv, add, sub, mul, div, sqr, ONE } = I;

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL  ' + m); } };
const P = 128;
const bfx = (x) => B.I(B.fromDoubleExact(x));
const toD = (Z) => [B.toNumberDown(Z.lo), B.toNumberUp(Z.hi)];
const meets = (a, b) => a[0] <= b[1] && b[0] <= a[1];
const within = (a, b) => b[0] <= a[0] && a[1] <= b[1];  /* a subset of b */

/* bigfloat references */
const bExp = (x) => BF.exp(bfx(x), P);
const bSinh = (x) => toD(B.div(B.sub(bExp(x), bExp(-x), P), B.fromInt(2), P));
const bCosh = (x) => toD(B.div(B.add(bExp(x), bExp(-x), P), B.fromInt(2), P));
const bSqrt = (x) => toD(BF.sqrt(bfx(x), P));
const bLog = (Z) => BF.log(Z, P);

const pts = []; for (let i = 1; i <= 40; i++) pts.push(i / 16);          /* dyadic 1/16 .. 2.5 */
/* B1 sqrt */
for (const x of pts.concat([1e-6, 3, 7.5])) ok(meets(X.sqrt(iv(x)), bSqrt(x)), 'sqrt ' + x);
/* B2 sinh / cosh (series below 1/2, exp above) */
for (const x of pts.concat([-0.375, -1.25, 6.5])) { ok(meets(X.sinh(iv(x)), bSinh(x)), 'sinh ' + x); ok(meets(X.cosh(iv(x)), bCosh(x)), 'cosh ' + x); }
/* B3 arcsinh / arccosh against bigfloat log(y + sqrt(y^2 +- 1)) */
for (const y of pts) {
  const yb = bfx(y);
  const as = toD(bLog(B.add(yb, BF.sqrt(B.add(B.mul(yb, yb, P), B.IONE, P), P), P)));
  ok(meets(X.arcsinh(iv(y)), as), 'arcsinh ' + y);
  if (y > 1) {
    const ac = toD(bLog(B.add(yb, BF.sqrt(B.sub(B.mul(yb, yb, P), B.IONE, P), P), P)));
    ok(meets(X.arccosh(iv(y)), ac), 'arccosh ' + y);
  }
  ok(I.contains(X.sinh(X.arcsinh(iv(y))), y) || meets(X.sinh(X.arcsinh(iv(y))), iv(y)), 'sinh(arcsinh) ' + y);
}
/* B4 arcsin through sin (transcendental.js) */
for (let i = 0; i <= 32; i++) { const y = i / 32; const A = X.arcsin(iv(y)); ok(meets(T.sin(A), iv(y)), 'sin(arcsin) ' + y); }
/* B5 fractional powers: (x^{2/3})^3 contains x^2; (x^{13/4})^4 contains x^13 */
for (const x of pts) { ok(meets(I.pow(X.powPos(iv(x), 2, 3), 3), sqr(iv(x))), 'pow 2/3 ' + x); ok(meets(I.pow(X.powPos(iv(x), 13, 4), 4), I.pow(iv(x), 13)), 'pow 13/4 ' + x); }
/* B6 series vs closed forms */
for (const z of [0.5, 0.75, 1, 1.5, 2, 2.5, 3]) ok(meets(X.shc(iv(z)), div(X.sinh(iv(z)), iv(z))), 'shc ' + z);
for (const z of [0.25, 0.5, 1, 1.25, 1.5]) ok(meets(X.sinc(iv(z)), div(T.sin(iv(z)), iv(z))), 'sinc ' + z);
for (const v of [0.0625, 0.125, 0.1875, 0.25]) {
  const s = X.sqrt(iv(v)), cf = div(X.arcsinh(s), s);
  ok(meets(X.phiS(iv(v)), cf), 'phiS ' + v);
  ok(meets(X.phi1S(iv(v)), div(sub(ONE, cf), iv(v))), 'phi1S ' + v);
}
/* B7 FN-1 regular form vs printed form, 20 dyadic points in [0.3, 3] */
for (let i = 0; i < 20; i++) { const x = 0.3125 + i * 0.125; ok(meets(F.varpiRegular(iv(x)), F.varpiPrinted(iv(x))), 'varpi forms ' + x); }
/* B8 I(u) = -2[F(u+1/2) - F(u-3/2)] at 20 points */
for (let i = 0; i <= 19; i++) { const u = i / 19 * 0.96875 + 0.015625; const U = iv(u);
  ok(meets(F.Ifun(U), mul(iv(-2), sub(F.Fp(add(U, iv(0.5))), F.Fn(sub(U, iv(1.5)))))), 'I(u) ' + u); }
/* B9 G_L' against difference quotients (mean value theorem: DQ lies in G_L'([u, u+h])) */
for (let i = 0; i < 16; i++) { const u = i / 32, h = 1 / 1024;
  const dq = div(sub(F.GL(iv(u + h)), F.GL(iv(u))), iv(h));
  ok(meets(dq, F.GLprime([u, u + h])), "GL' " + u); }
/* B10 Q_a both forms vs a direct enclosure of -3 int_0^A s^{1/2} log|th - s| ds */
function Qdirect(th, a, n) {
  const A = F.hat(a); const hiA = A[1];
  let lo = 0, up = 0;  /* integrate over [0, A.hi] and [0, A.lo] to bracket the upper limit */
  const integ = (end) => {
    const xs = []; for (let i = 0; i <= n; i++) xs.push(i === n ? end : end * i / n);
    let L = iv(0), U = iv(0);
    for (let i = 0; i < n; i++) {
      const c = xs[i], d = xs[i + 1], h = sub(iv(d), iv(c));
      const g = X.sqrt(iv(c, d));
      if (c <= th && th <= d) {           /* singular cell: log|th-s| <= 0 when d - c < 1; int log exact */
        const Il = sub(F.Fp(iv(th - c === 0 ? Number.MIN_VALUE : th - c)), th - d === 0 ? iv(0) : F.Fn(iv(th - d)));
        /* int_c^d log|th - s| ds = F(th - c) - F(th - d); F(0) = 0 */
        const Ilog = (th - c === 0 ? sub(iv(0), F.Fn(iv(th - d))) : th - d === 0 ? F.Fp(iv(th - c)) : Il);
        const pr = [Math.min(g[0] * Ilog[0], g[1] * Ilog[0]), Math.max(g[0] * Ilog[1], g[1] * Ilog[1])];
        L = add(L, iv(I.nextDown(pr[0]))); U = add(U, iv(I.nextUp(pr[1])));
      } else {
        const lgv = T.log(th > d ? sub(iv(th), iv(c, d)) : sub(iv(c, d), iv(th)));
        const E = mul(g, lgv);
        L = add(L, mul(h, iv(E[0]))); U = add(U, mul(h, iv(E[1])));
      }
    }
    return [L[0], U[1]];
  };
  const r1 = integ(A[0]), r2 = integ(hiA);
  const lo3 = Math.min(r1[0], r2[0]), hi3 = Math.max(r1[1], r2[1]);
  return mul(iv(-3), [lo3, hi3]);
}
for (const a of [2, 6.5]) for (const th of [0.25, 0.5, 1, 1.375, 1.4375, 1.5, 2, 3.375, 3.4375, 4]) {
  const q = F.Q(iv(th), a), d = Qdirect(th, a, 4096);
  ok(meets(q, d), 'Q_' + a + '(' + th + ') ' + JSON.stringify(q) + ' vs ' + JSON.stringify(d));
}
/* B11 e1 regular vs direct (the sealed FN-10a guard is re-run in the row) */
for (let i = 0; i < 8; i++) { const d = 0.25 + i * 0.25; ok(meets(F.e1reg(iv(d)), F.e1direct(iv(d))), 'e1 forms ' + d); }
/* B12 row-9 regular form vs direct at r >= 0.18 */
for (const r of [0.1875, 0.25, 0.5, 0.625]) { const D = mul(X.PI, iv(r));
  ok(meets(F.row9reg(D), mul(iv(r), F.dlogrho(add(X.XSTAR, iv(r))))), 'row9 forms ' + r); }
/* B13 k0hat exact vs float */
for (const th of [3, 3.94, 3.95, 10, 37.5, 71.25]) {
  let k = 3; while (Math.pow(k - 0.75, 2) < Math.pow(1.02 * th / 2.3, 3)) k++;
  ok(F.k0hat(th, 51, 115) === k, 'k0hat ' + th);
}

/* ---- red controls: must FIRE ---- */
/* R1 shc without its tail, truncated at K = 2, at z = 2.5: must miss the reference */
{ const z = 2.5, Z2 = sqr(iv(z)); let s = I.ZERO, pw = ONE; for (let k = 0; k <= 2; k++) { s = add(s, div(pw, X.FACT[2 * k + 1])); pw = mul(pw, Z2); }
  ok(!meets(s, div(X.sinh(iv(z)), iv(z))), 'RED R1 truncated shc must miss'); }
/* R2 a forged arcsin (+1e-12) must fail the sin consistency */
{ const y = 0.7, A = add(X.arcsin(iv(y)), iv(1e-12)); ok(!meets(T.sin(A), iv(y)), 'RED R2 forged arcsin must be caught'); }
/* R3 Q with A^{3/2} = a (not a - 1/4) must fail against the direct integral */
{ const th = 0.5, a = 2; const A32bad = iv(a); const Ttrue = F.Q(iv(th), a);
  const shifted = add(Ttrue, mul(iv(-2), mul(iv(0.25), T.log(sub(F.hat(a), iv(th)))))); /* the -2A^{3/2} log|A-th| term moved by -2(1/4)log */
  ok(!meets(shifted, Qdirect(th, a, 4096)), 'RED R3 forged Q must miss'); }
/* R4 printed varpi with the exponent 2n1 = 7/2 replaced by 3 must miss the regular form at x = 1 */
{ const x = iv(1), PX = mul(X.PI, x), C = X.cosh(PX), Tm = div(sub(C, X.SQRT2), add(C, X.SQRT2));
  const bad = mul(div(F.varpiRegular(x), X.powPos(Tm, 7, 2)), I.pow(Tm, 3));
  ok(!meets(bad, F.varpiRegular(x)), 'RED R4 forged exponent must miss'); }

console.log(`battery: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
