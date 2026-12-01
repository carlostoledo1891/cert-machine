/* bud2/platform.js — the one-cut platform of Budala's quantile-adjoint module as functions of the parameter r, over
   either backend (BD doubles, BH 1e-48 fixed point), with first derivatives in r by our own jets.
   Definitions as the A4 inventory transcribes them (HT-TL-RU.md §0): T = tanh(r/2), A = (log2 + 2 log cosh(r/2))/r,
   k = A/(1-A), d0 = 2T^2, w(y) = k+1-2kT/y, G(r,z) = z - A log(sinh((r+z)/2)/|sinh((r-z)/2)|) with roots
   0 < u < r < v, x(r,z) = 1+T^2-(1-T^2)cosh z, beta = x(r,u), alpha = x(r,v), M0 = beta - alpha,
   zeta_c = 1/|W0'(c)|, R(c) = sqrt((d0-c)(2-c)), C = sum zeta_c R(c)/(d0-c), h(x) = C - sum zeta_c R(c)/(x-c),
   b = h/w, kappa = k+1-kT, c_- = (1-T^2)/2, L(C) = -(C/pi) Cl2(pi/C), Xi = log c_- + 2 L(kappa) - log(b_max/2).
   cert-machine's derivation (written 2026-12-01, not taken from his code): for x < d0,
     W0'(x) = k/x + int dRho(y)/(x-y) = -w(x)/sqrt((d0-x)(2-x))
   (arcsine Cauchy transform int dOmega(y)/(x-y) = -1/R(x), int dOmega(y)/y = 1/sqrt(2 d0) = 1/(2T), partial fractions),
   so zeta_c R(c) = (d0-c)(2-c)/|w(c)| =: m_c. Checked against his printed values before any decision (see ht_tl.js).
   Clausen Cl2(theta) = theta - theta log theta + sum_k |B_2k| theta^{2k+1}/(2k (2k+1)!) (0 < theta < 2pi), tail bounded
   with |B_2k| = 2(2k)! zeta(2k)/(2pi)^{2k} <= 2(2k)! zeta(2)/(2pi)^{2k}. */
'use strict';
const L = require('./lib.js');
const { O, BD, BH, H, TR } = L;

/* exact Bernoulli numbers B_0..B_n (Akiyama-Tanigawa), as [num, den] BigInt */
function bernoulli(n) {
  const g = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
  const red = ([p, q]) => { if (q < 0n) { p = -p; q = -q; } const d = g(p, q) || 1n; return [p / d, q / d]; };
  const out = []; const A = [];
  for (let m = 0; m <= n; m++) {
    A[m] = [1n, BigInt(m + 1)];
    for (let j = m; j >= 1; j--) { const [p1, q1] = A[j - 1], [p2, q2] = A[j]; A[j - 1] = red([BigInt(j) * (p1 * q2 - p2 * q1), q1 * q2]); }
    out.push(A[0]);
  }
  out[1] = [-1n, 2n];            /* convention B_1 = -1/2 (unused) */
  return out;
}
const BERN = bernoulli(130);
const ratDec = ([p, q], digits) => { const neg = p < 0n; const a = neg ? -p : p; const s = (a * 10n ** BigInt(digits) / q).toString().padStart(digits + 1, '0'); return (neg ? '-' : '') + s.slice(0, -digits) + '.' + s.slice(-digits); };
function clausenCoeffs(B, K) {   /* c_k = |B_2k| / (2k (2k+1)!) as enclosures */
  const cs = []; let fact = 1n;
  for (let k = 1; k <= K; k++) {
    fact = 1n; for (let i = 2n; i <= BigInt(2 * k + 1); i++) fact *= i;
    const [p, q] = BERN[2 * k]; const num = p < 0n ? -p : p, den = q * BigInt(2 * k) * fact;
    if (B === BH) cs.push({ num, den });   /* kept exact: c_k is far below the 1e-48 quantum for large k */
    else { const s = ratDec([num, den], 60); const x = Number(s); cs.push([L.IV.nextDown(L.IV.nextDown(x)), L.IV.nextUp(L.IV.nextUp(x))]); }
  }
  return cs;
}
const CC = { double: clausenCoeffs(BD, 40), hp: clausenCoeffs(BH, 64) };
let PI_H = null;
function piH() {               /* Machin, alternating atan series with the next term as the bound */
  if (PI_H) return PI_H;
  const atanInv = (n, N) => { let s = BH.fromInt(0); const x = BH.fromRat(1, n); let pw = x; const x2 = BH.mul(x, x);
    for (let j = 0; j < N; j++) { const t = BH.div(pw, BH.fromInt(2 * j + 1)); s = j % 2 ? BH.sub(s, t) : BH.add(s, t); pw = BH.mul(pw, x2); }
    const nxt = BH.div(pw, BH.fromInt(2 * N + 1)); return BH.add(s, H.hp(-(nxt.hi + 1n), nxt.hi + 1n)); };
  PI_H = BH.sub(BH.mul(BH.fromInt(16), atanInv(5, 40)), BH.mul(BH.fromInt(4), atanInv(239, 20)));
  return PI_H;
}
const PI = B => B === BH ? piH() : TR.PI;
function cl2(B, th) {          /* value enclosure, 0 < th < 2pi */
  const cs = B === BH ? CC.hp : CC.double, K = cs.length;
  let s = B.sub(th, B.mul(th, B.log(th)));
  const t2 = B.mul(th, th); let pw = th;
  for (let k = 0; k < K; k++) {
    pw = B.mul(pw, t2);
    if (B === BH) { if (pw.lo < 0n) throw new Error('Clausen: negative power'); s = B.add(s, H.hp(H.fdiv(cs[k].num * pw.lo, cs[k].den), H.cdiv(cs[k].num * pw.hi, cs[k].den))); }
    else s = B.add(s, B.mul(cs[k], pw));
  }
  /* tail <= 2 zeta(2) th rho^{K+1} / ((2K+2)(2K+3)(1-rho)), rho = (th/2pi)^2, zeta(2) < 1.645 */
  const rho = B.div(t2, B.mul(B.mul(B.fromInt(4), PI(B)), PI(B)));
  if (!(B.hi(rho) < (B === BH ? H.S / 2n : 0.5))) throw new Error('Clausen: theta too large');
  let rp = B.fromInt(1); for (let k = 0; k <= K; k++) rp = B.mul(rp, rho);
  const tail = B.div(B.mul(B.mul(B.fromDec('3.29'), B.make(B.hi(th), B.hi(th))), B.make(B.hi(rp), B.hi(rp))),
    B.mul(B.fromInt((2 * K + 2) * (2 * K + 3)), B.sub(B.fromInt(1), B.make(B.hi(rho), B.hi(rho)))));
  return B.add(s, B.make(B.lo(B.neg(tail)), B.hi(tail)));
}
/* Cl2 as a 1-variable jet op: Cl2' = -log(2 sin(th/2)) */
function cl2J(B, T1, a) {
  const v = cl2(B, a.v);
  if (B === BH) return { v, g: [B.fromInt(0)], h: [[B.fromInt(0)]] };
  const d1 = B.neg(B.log(B.mul(B.fromInt(2), TR.sin(B.div(a.v, B.fromInt(2))))));
  return { v, g: [B.mul(d1, a.g[0])], h: [[B.fromInt(0)]] };
}

/* ---------------------------------------------------------------- the platform at r (thin or interval), with d/dr */
const props = {};
function proposeUV(rf) {       /* float proposals, never a decision */
  const T = Math.tanh(rf / 2), A = (rf - Math.log(2) + 2 * Math.log(1 + Math.exp(-rf))) / rf;
  const G = z => z - A * Math.log(Math.sinh((rf + z) / 2) / Math.abs(Math.sinh((rf - z) / 2)));
  const bis = (a, b) => { let fa = G(a); for (let i = 0; i < 200; i++) { const m = (a + b) / 2, fm = G(m); if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
  let u = null, prev = G(rf * 1e-6); const N = 4000;
  for (let i = 2; i < N && u === null; i++) { const z = rf * i / N, g = G(z); if (Math.sign(g) !== Math.sign(prev)) u = bis(rf * (i - 1) / N, z); prev = g; }
  let v = null, pv = G(rf * (1 + 1e-9));
  for (let i = 1; i < 200000 && v === null; i++) { const z = rf + i * 1e-3, g = G(z); if (Math.sign(g) !== Math.sign(pv)) v = bis(z - 1e-3, z); pv = g; }
  return { u, v };
}
function Gjet(B, R, Z) {       /* 2-variable jet of G in (r, z) */
  const J = O.J(B, 2), one = J.c(B.fromInt(1)), half = J.c(B.fromDec('0.5'));
  const r = J.vari(R, 0), z = J.vari(Z, 1);
  const A = J.div(J.add(J.sub(r, J.c(B.log(B.fromInt(2)))), J.mul(J.c(B.fromInt(2)), J.log(J.add(one, J.exp(J.neg(r)))))), r);
  const sh = t => J.mul(half, J.sub(J.exp(t), J.exp(J.neg(t))));
  const p = J.mul(half, J.add(r, z)), m = J.mul(half, J.sub(z, r));   /* |sinh((r-z)/2)| = sinh((z-r)/2) for z > r, else sinh((r-z)/2) */
  const den = B.pos(B.sub(Z, R)) ? sh(m) : sh(J.neg(m));
  return J.sub(z, J.mul(A, J.sub(J.log(sh(p)), J.log(den))));
}
function rootZ(B, R, Z0, rad) {   /* parametric interval Newton in z, centred form in r */
  let X = B.make(B.lo(B.fromDec(String(Z0 - rad))), B.hi(B.fromDec(String(Z0 + rad))));
  const rm = B.mid(R); let first = true;
  for (let it = 0; it < 80; it++) {
    const m = B.mid(X);
    const gm = B.add(Gjet(B, rm, m).v, B.mul(Gjet(B, R, m).g[0], B.sub(R, rm)));
    const gz = Gjet(B, R, X).g[1];
    if (!B.pos(gz) && !B.negv(gz)) throw new Error('G_z contains 0');
    const N = B.sub(m, B.div(gm, gz));
    if (first) { if (!B.inside(N, X)) throw new Error('root box not contracted'); first = false; }
    const X2 = B.inter(N, X); if (B.width(X2) >= B.width(X) * 0.999 && it > 3) return X2; X = X2;
  }
  return X;
}
function platform(B, R, opts) {
  opts = opts || {};
  const isH = B === BH;
  const rlo = isH ? B.num(R) : R[0], rhi = isH ? B.num(R) : R[1];
  const pl = proposeUV(rlo), ph = proposeUV(rhi);
  const rad = c => Math.abs(pl[c] - ph[c]) + (isH ? 1e-9 : 1e-12);
  const U = rootZ(B, R, (pl.u + ph.u) / 2, rad('u')), V = rootZ(B, R, (pl.v + ph.v) / 2, rad('v'));
  const gu = Gjet(B, R, U), gv = Gjet(B, R, V);
  const J = O.J(B, 1), one = J.c(B.fromInt(1)), two = J.c(B.fromInt(2)), r = J.vari(R, 0);
  const lift = (v, d) => ({ v, g: [d], h: [[B.fromInt(0)]] });
  const u = lift(U, B.neg(B.div(gu.g[0], gu.g[1]))), v = lift(V, B.neg(B.div(gv.g[0], gv.g[1])));
  const em = J.exp(J.neg(r));
  const T = J.div(J.sub(one, em), J.add(one, em));
  const A = J.div(J.add(J.sub(r, J.c(B.log(B.fromInt(2)))), J.mul(two, J.log(J.add(one, em)))), r);
  const k = J.div(A, J.sub(one, A)), T2 = J.mul(T, T), d0 = J.mul(two, T2);
  const ch = z => J.mul(J.c(B.fromDec('0.5')), J.add(J.exp(z), J.exp(J.neg(z))));
  const x = z => J.sub(J.add(one, T2), J.mul(J.sub(one, T2), ch(z)));
  const beta = x(u), alpha = x(v), M0 = J.sub(beta, alpha);
  const w = y => J.sub(J.add(k, one), J.div(J.mul(two, J.mul(k, T)), y));
  const wa = w(alpha), wb = w(beta);
  const absJ = a => (B.pos(a.v) ? a : B.negv(a.v) ? J.neg(a) : (() => { throw new Error('w sign undecided'); })());
  const mC = (c, wc) => J.div(J.mul(J.sub(d0, c), J.sub(two, c)), absJ(wc));
  const ma = mC(alpha, wa), mb = mC(beta, wb);
  const Cc = J.add(J.div(ma, J.sub(d0, alpha)), J.div(mb, J.sub(d0, beta)));
  const hx = X => J.sub(J.sub(Cc, J.div(ma, J.sub(X, alpha))), J.div(mb, J.sub(X, beta)));
  const h2 = hx(two), w2 = w(two), wd0 = w(d0);
  const out = { R, U, V, T, A, k, d0, alpha, beta, M0, wa, wb, ma, mb, C: Cc, h2, w2, wd0, gzu: gu.g[1], gzv: gv.g[1] };
  if (opts.xi) {
    const kap = J.sub(J.add(k, one), J.mul(k, T)), cm = J.div(J.sub(one, T2), two);
    const piJ = J.c(PI(B)), th = J.div(piJ, kap);
    const Lk = J.neg(J.mul(J.div(kap, piJ), cl2J(B, J, th)));
    const bmax = J.div(h2, w2);
    out.kap = kap; out.bmax = bmax;
    out.Xi = J.sub(J.add(J.log(cm), J.mul(two, Lk)), J.log(J.div(bmax, two)));
  }
  out.hx = hx; out.w = w;
  return out;
}
module.exports = { platform, cl2, piH, PI, bernoulli, BERN, proposeUV };
