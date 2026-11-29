/* poly.js — exact polynomials in (y1, y2, y3) with rational coefficients, for row F2X of
   corpus/ns-unforced-check (issue #2's construction, read in F2X-reading.md, sealed by A2).

   Only bookkeeping lives here: every coefficient is an exact BigInt fraction from
   instruments/interval/rational.js. A polynomial is a Map from an exponent key to a rational.
   The Gaussian moments and the circle means are exact rationals; π and √3 enter only at the
   very end, as enclosures from instruments/interval.

   Fields of the construction are (polynomial) · G with G = exp(g), g = −(y1²+y2²)/2 − 6 y3²,
   so ∂_i (p G) = (∂_i p + p ∂_i g) G with ∂g = (−y1, −y2, −12 y3), and every product of two such
   fields is (polynomial) · e^{−(y1²+y2²) − 12 y3²}. MIT. */
'use strict';
const path = require('path');
const Q = require(path.join(__dirname, '..', '..', 'interval', 'rational.js'));

const B = 64;                                   /* degree bound per variable */
const key = (a, b, c) => a + B * b + B * B * c;
const unkey = k => [k % B, Math.floor(k / B) % B, Math.floor(k / (B * B))];

function P(entries) { const m = new Map(); for (const [a, b, c, q] of entries || []) addTerm(m, key(a, b, c), q); return m; }
function addTerm(m, k, q) {
  if (Q.isZero(q)) return;
  const o = m.get(k);
  if (o === undefined) { m.set(k, q); return; }
  const s = Q.add(o, q);
  if (Q.isZero(s)) m.delete(k); else m.set(k, s);
}
function add(p, q) { const m = new Map(p); for (const [k, v] of q) addTerm(m, k, v); return m; }
function sub(p, q) { const m = new Map(p); for (const [k, v] of q) addTerm(m, k, Q.neg(v)); return m; }
function scale(p, s) { const m = new Map(); if (Q.isZero(s)) return m; for (const [k, v] of p) m.set(k, Q.mul(v, s)); return m; }
function mul(p, q) {
  const m = new Map();
  for (const [k1, v1] of p) {
    const [a1, b1, c1] = unkey(k1);
    for (const [k2, v2] of q) {
      const [a2, b2, c2] = unkey(k2);
      if (a1 + a2 >= B || b1 + b2 >= B || c1 + c2 >= B) throw new Error('poly: degree bound');
      addTerm(m, key(a1 + a2, b1 + b2, c1 + c2), Q.mul(v1, v2));
    }
  }
  return m;
}
function d(p, i) {                                 /* ∂/∂y_i, i ∈ {0,1,2} */
  const m = new Map();
  for (const [k, v] of p) {
    const e = unkey(k);
    if (e[i] === 0) continue;
    const n = e[i]; e[i] -= 1;
    addTerm(m, key(e[0], e[1], e[2]), Q.mul(v, Q.R(n)));
  }
  return m;
}
const isZero = p => p.size === 0;
const equal = (p, q) => isZero(sub(p, q));
const Y = [P([[1, 0, 0, Q.ONE]]), P([[0, 1, 0, Q.ONE]]), P([[0, 0, 1, Q.ONE]])];
const cst = q => P([[0, 0, 0, q]]);
const DG = [scale(Y[0], Q.R(-1)), scale(Y[1], Q.R(-1)), scale(Y[2], Q.R(-12))];   /* ∂g */

/* the derivative of the field p·G, returned as the polynomial factor of G */
const dG = (p, i) => add(d(p, i), mul(p, DG[i]));

/* substitution y -> (s0 y1, s1 y2, s2 y3) with signs s ∈ {±1} */
function flip(p, s) {
  const m = new Map();
  for (const [k, v] of p) { const e = unkey(k); let q = v; for (let i = 0; i < 3; i++) if (s[i] < 0 && (e[i] & 1)) q = Q.neg(q); addTerm(m, k, q); }
  return m;
}

function dfact(n) { let r = 1n; for (let k = n; k > 1; k -= 2) r *= BigInt(k); return r; }   /* n!!, (−1)!! = 0!! = 1 */

/* ∫_{R³} p · e^{−(y1²+y2²) − 12 y3²} dy = K · √3 · π^{3/2}, K exact.
   ∫ x^{2k} e^{−x²} = (2k−1)!!/2^k · √π;  ∫ x^{2k} e^{−12x²} = (2k−1)!!/24^k · √(π/12) = (2k−1)!!/24^k · √3·√π/6 */
function gaussK(p) {
  let K = Q.ZERO;
  for (const [k, v] of p) {
    const [a, b, c] = unkey(k);
    if ((a & 1) || (b & 1) || (c & 1)) continue;
    const num = dfact(a - 1) * dfact(b - 1) * dfact(c - 1);
    const den = (2n ** BigInt(a / 2)) * (2n ** BigInt(b / 2)) * (24n ** BigInt(c / 2)) * 6n;
    K = Q.add(K, Q.mul(v, Q.R(num, den)));
  }
  return K;
}

/* the circle mean: (1/2π)∫_0^{2π} p(r cos φ, r sin φ, z) dφ, as a polynomial in (r, z) stored
   with r in slot 0 and z in slot 2. mean cos^a sin^b = (a−1)!!(b−1)!!/(a+b)!! for a, b even, else 0. */
function circleMean(p) {
  const m = new Map();
  for (const [k, v] of p) {
    const [a, b, c] = unkey(k);
    if ((a & 1) || (b & 1)) continue;
    addTerm(m, key(a + b, 0, c), Q.mul(v, Q.R(dfact(a - 1) * dfact(b - 1), dfact(a + b))));
  }
  return m;
}
/* exact division by r² = y1² + y2² (refuses a nonzero remainder) */
function divR2(p) {
  /* long division in y1: p = q·(y1² + y2²) + rem with rem of degree < 2 in y1 */
  let rem = new Map(p); const q = new Map();
  const R2 = add(mul(Y[0], Y[0]), mul(Y[1], Y[1]));
  for (let guard = 0; guard < 100000; guard++) {
    let best = null;
    for (const [k] of rem) { const e = unkey(k); if (e[0] >= 2 && (best === null || e[0] > unkey(best)[0] || (e[0] === unkey(best)[0] && k > best))) best = k; }
    if (best === null) break;
    const e = unkey(best), t = P([[e[0] - 2, e[1], e[2], rem.get(best)]]);
    addTerm(q, key(e[0] - 2, e[1], e[2]), rem.get(best));
    rem = sub(rem, mul(t, R2));
  }
  if (!isZero(rem)) throw new Error('poly.divR2: not divisible by r²');
  return q;
}
/* 2-variable view (r, z) of a circle mean, as an array of [j, k, rational] (r^j z^k) */
const terms2 = p => [...p].map(([k, v]) => { const [a, , c] = unkey(k); return [a, c, v]; });
const maxDeg = p => { let m = [0, 0, 0]; for (const [k] of p) { const e = unkey(k); for (let i = 0; i < 3; i++) m[i] = Math.max(m[i], e[i]); } return m; };

module.exports = { P, add, sub, scale, mul, d, dG, flip, isZero, equal, Y, cst, gaussK, circleMean, divR2, terms2, unkey, maxDeg, Q };
