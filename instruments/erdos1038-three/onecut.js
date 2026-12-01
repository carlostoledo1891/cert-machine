/* onecut.js — the erdos1038-three lane's arithmetic for the one-cut system (D3bc, BUD-C).

   cert-machine's own code, written 2026-12-01 under corpus/erdos1038-three-proofs/A3-draft.md. Nothing of any
   claimant's code is used. Two interval backends with one interface:
     BD  outward-rounded doubles (instruments/interval: interval.js + transcendental.js)
     BH  BigInt fixed point at 10^-48 (hp.js: the layer lifted from verify.js, plus hExp)
   and forward-mode second-order jets in n variables over either backend. */
'use strict';
const path = require('path');
const IV = require(path.join(__dirname, '..', 'interval', 'interval.js'));
const TR = require(path.join(__dirname, '..', 'interval', 'transcendental.js'));
const RQ = require(path.join(__dirname, '..', 'interval', 'rational.js'));
const H = require(path.join(__dirname, 'hp.js'));

/* ---------------------------------------------------------------- backends */
function decToRatBounds(s) {      /* exact decimal string -> BigInt numerator/denominator */
  const m = String(s).match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!m) throw new Error('bad decimal ' + s);
  const fr = m[3] || '';
  let n = BigInt(m[2] + fr); if (m[1] === '-') n = -n;
  return { n, d: 10n ** BigInt(fr.length) };
}
const BD = {
  name: 'double',
  fromInt: n => IV.iv(n),
  fromDec: s => { const x = Number(s); return [IV.nextDown(x), IV.nextUp(x)]; },
  fromRat: (n, d) => IV.div(IV.iv(Number(n)), IV.iv(Number(d))),   /* exact only for |n|,|d| < 2^53 */
  add: IV.add, sub: IV.sub, mul: IV.mul, div: IV.div, neg: IV.neg,
  log: x => TR.log(x), exp: x => TR.exp(x),
  sqrt: x => { if (!(x[0] >= 0)) throw new Error('sqrt of a possibly negative interval'); return [IV.nextDown(Math.sqrt(x[0])), IV.nextUp(Math.sqrt(x[1]))]; },
  pos: x => x[0] > 0, negv: x => x[1] < 0,
  lo: x => x[0], hi: x => x[1],
  mid: x => IV.iv((x[0] + x[1]) / 2),
  hull: (a, b) => [Math.min(a[0], b[0]), Math.max(a[1], b[1])],
  make: (lo, hi) => [lo, hi],
  inter: (a, b) => { const lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]); if (lo > hi) throw new Error('empty intersection'); return [lo, hi]; },
  inside: (a, b) => a[0] > b[0] && a[1] < b[1],
  width: x => x[1] - x[0],
  num: x => (x[0] + x[1]) / 2,
  str: (x, d) => '[' + x[0].toPrecision(d || 17) + ', ' + x[1].toPrecision(d || 17) + ']',
};
const BHP = {
  name: 'bigint1e-48',
  fromInt: n => H.hp(BigInt(n) * H.S),
  fromDec: s => { const { n, d } = decToRatBounds(s); return H.hp(H.fdiv(n * H.S, d), H.cdiv(n * H.S, d)); },
  fromRat: (n, d) => H.hp(H.fdiv(BigInt(n) * H.S, BigInt(d)), H.cdiv(BigInt(n) * H.S, BigInt(d))),
  add: H.hAdd, sub: H.hSub, mul: H.hMul, div: H.hDiv, neg: H.hNeg,
  log: H.hLog, exp: H.hExp,
  pos: x => x.lo > 0n, negv: x => x.hi < 0n,
  lo: x => x.lo, hi: x => x.hi,
  mid: x => H.hp(H.fdiv(x.lo + x.hi, 2n)),
  hull: (a, b) => H.hp(a.lo < b.lo ? a.lo : b.lo, a.hi > b.hi ? a.hi : b.hi),
  make: (lo, hi) => H.hp(lo, hi),
  inter: (a, b) => H.hIntersect(a, b),
  inside: (a, b) => H.hInside(a, b),
  width: x => Number(x.hi - x.lo) / 1e48,
  num: x => Number(x.lo) / 1e48,
  str: (x, d) => '[' + H.hToStr(x, d || 45).replace(' .. ', ', ') + ']',
};

/* ---------------------------------------------------------------- jets (order 2, n variables) */
function J(B, n) {
  const Z = B.fromInt(0);
  const zeros = () => Array.from({ length: n }, () => Z);
  const zeros2 = () => Array.from({ length: n }, () => zeros());
  const c = v => ({ v, g: zeros(), h: zeros2() });
  const vari = (v, i) => { const g = zeros(); g[i] = B.fromInt(1); return { v, g, h: zeros2() }; };
  const add = (a, b) => ({ v: B.add(a.v, b.v), g: a.g.map((x, i) => B.add(x, b.g[i])), h: a.h.map((r, i) => r.map((x, j) => B.add(x, b.h[i][j]))) });
  const sub = (a, b) => ({ v: B.sub(a.v, b.v), g: a.g.map((x, i) => B.sub(x, b.g[i])), h: a.h.map((r, i) => r.map((x, j) => B.sub(x, b.h[i][j]))) });
  const neg = a => ({ v: B.neg(a.v), g: a.g.map(B.neg), h: a.h.map(r => r.map(B.neg)) });
  const mul = (a, b) => ({
    v: B.mul(a.v, b.v),
    g: a.g.map((x, i) => B.add(B.mul(x, b.v), B.mul(a.v, b.g[i]))),
    h: a.h.map((r, i) => r.map((x, j) => B.add(B.add(B.mul(x, b.v), B.mul(a.v, b.h[i][j])),
      B.add(B.mul(a.g[i], b.g[j]), B.mul(a.g[j], b.g[i]))))),
  });
  const unary = (a, f0, f1, f2) => ({
    v: f0, g: a.g.map(x => B.mul(f1, x)),
    h: a.h.map((r, i) => r.map((x, j) => B.add(B.mul(f2, B.mul(a.g[i], a.g[j])), B.mul(f1, x)))),
  });
  const recip = a => { const r = B.div(B.fromInt(1), a.v); const r2 = B.mul(r, r); return unary(a, r, B.neg(r2), B.mul(B.fromInt(2), B.mul(r2, r))); };
  const div = (a, b) => mul(a, recip(b));
  const log = a => { const r = B.div(B.fromInt(1), a.v); return unary(a, B.log(a.v), r, B.neg(B.mul(r, r))); };
  const exp = a => { const e = B.exp(a.v); return unary(a, e, e, e); };
  const scal = (a, k) => mul(a, c(k));
  return { c, vari, add, sub, neg, mul, div, recip, log, exp, scal, n };
}

/* ---------------------------------------------------------------- the one-cut system in q (Wang = Budala (2.1)-(2.6))
   F(q,u) = A(q) [log(u-q) - log|1-qu|] - log u,  A = log H / log q,  H = 2q/(1+q)^2.
   branch '+': 1 < u < 1/q (|1-qu| = 1-qu);  branch '-': u > 1/q (|1-qu| = qu-1).  Jet variables (q, u). */
function Fq(B, q, u, br, k2) {   /* k2: the constant 2 of H, a decimal string (default '2'; changed only by control c2) */
  const T = J(B, 2), one = T.c(B.fromInt(1)), two = T.c(B.fromDec(k2 || '2'));
  const qq = T.vari(q, 0), uu = T.vari(u, 1);
  const opq = T.add(one, qq);
  const Hq = T.div(T.mul(two, qq), T.mul(opq, opq));
  const A = T.div(T.log(Hq), T.log(qq));
  const qu = T.mul(qq, uu);
  const absPart = br === '+' ? T.sub(one, qu) : T.sub(qu, one);
  const R = T.sub(T.log(T.sub(uu, qq)), T.log(absPart));
  return T.sub(T.mul(A, R), T.log(uu));          /* .v = F, .g = [F_q, F_u], .h = second partials */
}
/* parametric interval Newton for the root of F(q, .) on the box X; q may be an interval. Returns the contracted box
   or throws (no certified unique root). The first step must map X strictly inside X. */
function rootU(B, q, X, br, iters, k2) {
  let first = true;
  for (let k = 0; k < (iters || 60); k++) {
    const m = B.mid(X);
    const Fm = Fq(B, q, m, br, k2).v;
    const Fu = Fq(B, q, X, br, k2).g[1];
    if (B.pos(Fu) === false && B.negv(Fu) === false) throw new Error('F_u over the box contains 0');
    const N = B.sub(m, B.div(Fm, Fu));
    if (first) { if (!B.inside(N, X)) throw new Error('Newton image not inside the box: ' + B.str(N, 20) + ' vs ' + B.str(X, 20)); first = false; }
    const X2 = B.inter(N, X);
    if (B.width(X2) >= B.width(X) * 0.999 && k > 3) return X2;
    X = X2;
  }
  return X;
}
/* Lambda and its total derivative G = Lambda'(q) from enclosures of u+ and u- (q may be an interval) */
function lambdaG(B, q, Up, Um, k2) {
  const one = B.fromInt(1), two = B.fromDec(k2 || '2');
  const opq = B.add(one, q);
  const Hq = B.div(B.mul(two, q), B.mul(opq, opq));
  const Hp = B.div(B.mul(two, B.sub(one, q)), B.mul(opq, B.mul(opq, opq)));
  const K = B.sub(B.add(Um, B.div(one, Um)), B.add(Up, B.div(one, Up)));
  const jp = Fq(B, q, Up, '+', k2), jm = Fq(B, q, Um, '-', k2);
  const dUp = B.neg(B.div(jp.g[0], jp.g[1])), dUm = B.neg(B.div(jm.g[0], jm.g[1]));
  const fac = u => B.sub(one, B.div(one, B.mul(u, u)));
  const G = B.add(B.mul(Hp, K), B.mul(Hq, B.sub(B.mul(fac(Um), dUm), B.mul(fac(Up), dUp))));
  return { L: B.mul(Hq, K), G, H: Hq };
}

/* ---------------------------------------------------------------- the one-cut system in u (Budala, interval_cert.md)
   q = e^{-u}; A = (u - log 2 + 2 log(1+q))/u; H(u,w) = log(2w/(1+q)^2) + A log(|w-1|/(w-q^2)).
   branch 'R': q < w < 1 (|w-1| = 1-w);  branch 'L': w > 1.  Jet variables (u, w). */
function Hu(B, u, w, br) {
  const T = J(B, 2), one = T.c(B.fromInt(1)), two = T.c(B.fromInt(2));
  const uu = T.vari(u, 0), ww = T.vari(w, 1);
  const q = T.exp(T.neg(uu));
  const opq = T.add(one, q);
  const A = T.div(T.add(T.sub(uu, T.c(B.log(B.fromInt(2)))), T.mul(two, T.log(opq))), uu);
  const q2 = T.mul(q, q);
  const absPart = br === 'R' ? T.sub(one, ww) : T.sub(ww, one);
  const first = T.sub(T.add(T.c(B.log(B.fromInt(2))), T.log(ww)), T.mul(two, T.log(opq)));
  return T.add(first, T.mul(A, T.sub(T.log(absPart), T.log(T.sub(ww, q2)))));   /* .g = [H_u, H_w] */
}
function rootW(B, u, X, br, iters) {
  let first = true;
  for (let k = 0; k < (iters || 60); k++) {
    const m = B.mid(X);
    /* centred form in u when u is an interval: H(U,m) ⊂ H(um,m) + H_u(U,m)(U - um) (mean value theorem) */
    const um = B.mid(u);
    const Hm = B.add(Hu(B, um, m, br).v, B.mul(Hu(B, u, m, br).g[0], B.sub(u, um)));
    const Hw = Hu(B, u, X, br).g[1];
    if (!B.pos(Hw) && !B.negv(Hw)) throw new Error('H_w over the box contains 0');
    const N = B.sub(m, B.div(Hm, Hw));
    if (first) { if (!B.inside(N, X)) throw new Error('Newton image not inside the box'); first = false; }
    const X2 = B.inter(N, X);
    if (B.width(X2) >= B.width(X) * 0.999 && k > 3) return X2;
    X = X2;
  }
  return X;
}
/* ell(u) with its first two u-derivatives, from root enclosures WR, WL valid over the u-interval U */
function ellJet(B, U, WR, WL) {
  const derivs = (W, br) => {
    const j = Hu(B, U, W, br);
    const Hu_ = j.g[0], Hw = j.g[1], Huu = j.h[0][0], Huw = j.h[0][1], Hww = j.h[1][1];
    const w1 = B.neg(B.div(Hu_, Hw));
    const w2 = B.neg(B.div(B.add(B.add(Huu, B.mul(B.mul(B.fromInt(2), Huw), w1)), B.mul(Hww, B.mul(w1, w1))), Hw));
    return [w1, w2];
  };
  const T = J(B, 1), one = T.c(B.fromInt(1)), two = T.c(B.fromInt(2));
  const lift = (v, d1, d2) => ({ v, g: [d1], h: [[d2]] });
  const [r1, r2] = derivs(WR, 'R'), [l1, l2] = derivs(WL, 'L');
  const uu = T.vari(U, 0);
  const q = T.exp(T.neg(uu));
  const wR = lift(WR, r1, r2), wL = lift(WL, l1, l2);
  const q2 = T.mul(q, q);
  const Jv = T.add(T.sub(wL, wR), T.mul(q2, T.sub(T.recip(wL), T.recip(wR))));
  const opq = T.add(one, q);
  const ell = T.div(T.mul(two, Jv), T.mul(opq, opq));
  return { ell: ell.v, d1: ell.g[0], d2: ell.h[0][0] };
}

/* ---------------------------------------------------------------- plain-float proposals (never part of a proof) */
function propU(q, br) {
  const A = Math.log(2 * q / (1 + q) ** 2) / Math.log(q);
  const F = u => A * (Math.log(u - q) - Math.log(Math.abs(1 - q * u))) - Math.log(u);
  let a, b;
  if (br === '+') { a = 1 + 1e-9; b = 1 / q - 1e-9; /* F > 0 just above the trivial root? scan */ }
  else { a = 1 / q + 1e-9; b = 1e6; }
  /* scan for a sign change away from the trivial root u = 1 */
  const N = 4000; let prev = null, lo = null, hi = null;
  for (let i = 0; i <= N; i++) {
    const x = br === '+' ? a + (b - a) * i / N : a * Math.pow(b / a, i / N);
    const f = F(x);
    if (prev !== null && Math.sign(f) !== Math.sign(prev.f) && i > 1) { lo = prev.x; hi = x; }
    prev = { x, f };
  }
  if (lo === null) throw new Error('no proposal for branch ' + br);
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Math.sign(F(m)) === Math.sign(F(lo))) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
function propW(u, br) {
  const q = Math.exp(-u), A = (u - Math.log(2) + 2 * Math.log(1 + q)) / u;
  const Hf = w => Math.log(2 * w / (1 + q) ** 2) + A * Math.log(Math.abs(w - 1) / (w - q * q));
  let lo, hi;
  if (br === 'R') {
    /* H > 0 on (q, w_R), < 0 on (w_R, 1): bisect on (w_c-ish, 1) by scanning down from 1 */
    lo = q * (1 + 1e-6); hi = 1 - 1e-12;
    const N = 4000; let last = null;
    for (let i = 1; i < N; i++) { const x = q + (1 - q) * i / N; if (Hf(x) > 0) last = x; }
    lo = last; hi = last + (1 - q) / N;
  } else { lo = 1 + 1e-12; hi = 100; }
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Hf(m) > 0 === (br === 'R')) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

module.exports = { BD, BHP, H, IV, TR, RQ, J, Fq, rootU, lambdaG, Hu, rootW, ellJet, propU, propW, decToRatBounds };
