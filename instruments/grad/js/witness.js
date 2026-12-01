/* D2 witness evaluator: complex rectangles over instruments/interval (outward-rounded doubles) and
   instruments/interval/transcendental.js (exp, sin, cos). sqrt is added here under the same rigor model:
   Math.sqrt is correctly rounded (IEEE-754), so widening by one ulp each side encloses the exact root.
   Shares no code with D1's witness.py. */
'use strict';
const path = require('path');
const IV = require(path.join(__dirname, '..', '..', 'interval', 'interval.js'));
const TR = require(path.join(__dirname, '..', '..', 'interval', 'transcendental.js'));
const { iv, add, sub, mul, div, neg, nextUp, nextDown } = IV;

function sqrtI(a) { if (a[0] < 0) throw new Error('sqrt below 0'); return [a[0] === 0 ? 0 : nextDown(Math.sqrt(a[0])), nextUp(Math.sqrt(a[1]))]; }
const R = (re, im = iv(0)) => ({ re, im });
const Z = (x) => x[0] === 0 && x[1] === 0;
const cadd = (a, b) => R(add(a.re, b.re), Z(a.im) && Z(b.im) ? iv(0) : add(a.im, b.im));
const csub = (a, b) => R(sub(a.re, b.re), Z(a.im) && Z(b.im) ? iv(0) : sub(a.im, b.im));
const cneg = (a) => R(neg(a.re), neg(a.im));
const cmul = (a, b) => (Z(a.im) && Z(b.im) ? R(mul(a.re, b.re)) : R(sub(mul(a.re, b.re), mul(a.im, b.im)), add(mul(a.re, b.im), mul(a.im, b.re))));
function cinv(a) { if (Z(a.im)) { if (a.re[0] <= 0 && a.re[1] >= 0) throw new Error('division by an interval containing 0'); return R(div(iv(1), a.re)); } const d = add(mul(a.re, a.re), mul(a.im, a.im)); if (d[0] <= 0) throw new Error('division by an interval containing 0'); const di = div(iv(1), d); return R(mul(a.re, di), neg(mul(a.im, di))); }
const cdiv = (a, b) => cmul(a, cinv(b));
const cconj = (a) => R(a.re, neg(a.im));
const isReal = (a) => a.im[0] === 0 && a.im[1] === 0;
const HALF = iv(0.5);
function cexp(a) { if (Z(a.im)) return R(TR.exp(a.re)); const m = TR.exp(a.re); return R(mul(m, TR.cos(a.im)), mul(m, TR.sin(a.im))); }
function chsh(y) { const ep = TR.exp(y), em = TR.exp(neg(y)); return [mul(add(ep, em), HALF), mul(sub(ep, em), HALF)]; }
function csin(a) { if (Z(a.im)) return R(TR.sin(a.re)); const [ch, sh] = chsh(a.im); return R(mul(TR.sin(a.re), ch), mul(TR.cos(a.re), sh)); }
function ccos(a) { if (Z(a.im)) return R(TR.cos(a.re)); const [ch, sh] = chsh(a.im); return R(mul(TR.cos(a.re), ch), neg(mul(TR.sin(a.re), sh))); }
const csinh = (a) => cmul(csub(cexp(a), cexp(cneg(a))), R(HALF));
const ccosh = (a) => cmul(cadd(cexp(a), cexp(cneg(a))), R(HALF));
function csqrt(a) {
  if (isReal(a)) return R(sqrtI(a.re));
  if (a.re[0] <= 0) throw new Error('complex sqrt near the cut');
  const mod = sqrtI(add(mul(a.re, a.re), mul(a.im, a.im)));
  const re = sqrtI(mul(add(mod, a.re), HALF));
  return R(re, div(a.im, mul(re, iv(2))));
}
function cpow(a, n) { if (n < 0) return cpow(cinv(a), -n); let r = R(iv(1)), b = a; while (n > 0) { if (n & 1) r = cmul(r, b); n >>= 1; if (n) b = cmul(b, b); } return r; }
// ---- arcsin / arctan (A3 §1): bisection on [-pi/2, pi/2] with certified comparisons of transcendental.sin
const MUT = process.env.GRAD_MUTATE;   // 'asin_off' only for the battery's planted control P14 (A5)
function asinPoint(x) { // x: interval inside (-1, 1); returns [a, b] with sin(a) < x.lo and sin(b) > x.hi certified
  if (x[0] <= -1 || x[1] >= 1) throw new Error('arcsin argument must lie in (-1, 1)');
  let a = TR.HALF_PI[1] * -1, b = TR.HALF_PI[1];
  a = nextDown(a); b = nextUp(b);           // sin(-pi/2 - ) < -1 < x.lo ; sin(pi/2 +) > x.hi certified below
  if (!(TR.sin([a, a])[1] < x[0])) throw new Error('arcsin: lower start not certified');
  if (!(TR.sin([b, b])[0] > x[1])) throw new Error('arcsin: upper start not certified');
  // two monotone bisections: the largest certified lower end, the smallest certified upper end
  let lo = a, hiL = b;
  for (let k = 0; k < 60; k++) { const m = (lo + hiL) / 2; if (m <= lo || m >= hiL) break; if (TR.sin([m, m])[1] < x[0]) lo = m; else hiL = m; }
  let up = b, loU = a;
  for (let k = 0; k < 60; k++) { const m = (loU + up) / 2; if (m <= loU || m >= up) break; if (TR.sin([m, m])[0] > x[1]) up = m; else loU = m; }
  a = lo; b = up;
  if (MUT === 'asin_off') { a += 1e-9; b += 1e-9; }   // A5: the planted unsound mutation (the bracket shifted off the truth)
  if (!(a <= b)) throw new Error('ORDER: arcsin enclosure lo > hi');
  return [a, b];
}
function atanI(t) { // arctan(t) = arcsin(t / sqrt(1 + t^2)) on an interval, increasing
  const lo = asinPoint(div([t[0], t[0]], sqrtI(add(mul([t[0], t[0]], [t[0], t[0]]), iv(1)))))[0];
  const hi = asinPoint(div([t[1], t[1]], sqrtI(add(mul([t[1], t[1]], [t[1], t[1]]), iv(1)))))[1];
  if (!(lo <= hi)) throw new Error('ORDER: arctan enclosure lo > hi');   // A5 condition (a)
  return [lo, hi];
}
function asinI(x) { const r = [asinPoint([x[0], x[0]])[0], asinPoint([x[1], x[1]])[1]]; if (!(r[0] <= r[1])) throw new Error('ORDER: arcsin enclosure lo > hi'); return r; }
const realOnly = (f) => (a) => { if (!isReal(a)) throw new Error('real argument required'); return R(f(a.re)); };
const FUN = { arcsin: realOnly(asinI), arctan: realOnly(atanI), tanh: realOnly((a) => TR.tanh(a)), sqrt: csqrt, exp: cexp, sin: csin, cos: ccos, sinh: csinh, cosh: ccosh, Re: (a) => R(a.re), Im: (a) => R(a.im), conj: cconj };

function evaluate(src, env) {
  const T = []; let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9]/.test(ch)) { let j = i; while (j < src.length && /[0-9]/.test(src[j])) j++; T.push(['n', Number(src.slice(i, j))]); i = j; continue; }
    if (/[A-Za-z_]/.test(ch)) { let j = i; while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++; T.push(['id', src.slice(i, j)]); i = j; continue; }
    T.push(['op', ch]); i++;
  }
  T.push(['end']); let k = 0;
  const is = (v) => T[k][0] === 'op' && T[k][1] === v;
  function S() { let e = P(); for (;;) { if (is('+')) { k++; e = cadd(e, P()); } else if (is('-')) { k++; e = csub(e, P()); } else return e; } }
  function P() { let e = U(); for (;;) { if (is('*')) { k++; e = cmul(e, U()); } else if (is('/')) { k++; e = cdiv(e, U()); } else return e; } }
  function U() { if (is('-')) { k++; return cneg(U()); } if (is('+')) { k++; return U(); } return W(); }
  function W() {
    const b = A();
    if (is('^')) { k++; let s = 1; if (is('-')) { k++; s = -1; } let n; if (T[k][0] === 'n') { n = T[k][1]; k++; } else { k++; let s2 = 1; if (is('-')) { k++; s2 = -1; } n = s2 * T[k][1]; k++; k++; } return cpow(b, s * n); }
    return b;
  }
  function A() {
    const t = T[k++];
    if (t[0] === 'n') { if (!Number.isSafeInteger(t[1])) throw new Error('integer too large'); return R(iv(t[1])); }
    if (t[0] === 'op' && t[1] === '(') { const e = S(); k++; return e; }
    if (t[0] === 'id') {
      if (is('(')) { k++; const a = S(); k++; if (!FUN[t[1]]) throw new Error('fn ' + t[1]); return FUN[t[1]](a); }
      if (t[1] === 'I') return R(iv(0), iv(1));
      if (t[1] === 'pi') return R(TR.PI);
      if (env[t[1]] !== undefined) return env[t[1]];
      throw new Error('unknown name ' + t[1]);
    }
    throw new Error('bad token');
  }
  const e = S(); if (T[k][0] !== 'end') throw new Error('trailing'); return e;
}
function context(formula, params, point, extra = {}) {
  const env = {};
  for (const [k, v] of Object.entries(params)) env[k] = evaluate(v, env);
  for (const [k, v] of Object.entries(point)) env[k] = typeof v === 'string' ? evaluate(v, env) : v;
  for (const [k, v] of Object.entries(extra)) env[k] = evaluate(v, env);
  for (const d of formula.defs) {
    if (Array.isArray(d.expr)) { const cs = d.expr.map((c) => evaluate(c, env)); env[d.name] = cs; ['x', 'y', 'z'].forEach((n, j) => { env[d.name + '_' + n] = cs[j]; }); }
    else env[d.name] = evaluate(d.expr, env);
  }
  return env;
}
const excludes0 = (c) => c.re[0] > 0 || c.re[1] < 0 || c.im[0] > 0 || c.im[1] < 0;
const fl = (c) => [c.re[0], c.re[1], c.im[0], c.im[1]];
module.exports = { asinI, atanI, evaluate, context, excludes0, fl, cadd, csub, cmul, R, iv };
