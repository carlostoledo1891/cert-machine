'use strict';
// W2 · exact rationals on BigInt. No library. Every value is a frozen {n, d} with d > 0 and gcd(|n|, d) = 1.

function gcd(a, b) {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) { const t = a % b; a = b; b = t; }
  return a;
}

function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) throw new Error('rational with zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d); // d != 0, so g >= 1
  return Object.freeze({ n: n / g, d: d / g });
}

const ZERO = Q(0n), ONE = Q(1n);
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => { if (b.n === 0n) throw new Error('division by zero'); return Q(a.n * b.d, a.d * b.n); };
const neg = (a) => Q(-a.n, a.d);
const sign = (a) => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
const cmp = (a, b) => sign(sub(a, b));
const isZero = (a) => a.n === 0n;
const str = (a) => (a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`);
const dot = (x, y) => x.reduce((s, xi, i) => add(s, mul(xi, y[i])), ZERO);

// Parse an exact rational: a string "p" or "p/q" (decimal integers, optional leading minus),
// or a JSON number that is a safe integer. Anything else (a float, "0.25", "1e3") is refused.
function parse(x) {
  if (typeof x === 'number') {
    if (!Number.isSafeInteger(x)) throw new Error(`not an exact rational (non-integer JSON number): ${x}`);
    return Q(BigInt(x));
  }
  if (typeof x !== 'string') throw new Error(`not an exact rational: ${JSON.stringify(x)}`);
  const m = /^(-?\d+)(?:\/(\d+))?$/.exec(x.trim());
  if (!m) throw new Error(`not an exact rational string: ${JSON.stringify(x)}`);
  return Q(BigInt(m[1]), m[2] === undefined ? 1n : BigInt(m[2]));
}

module.exports = { Q, ZERO, ONE, add, sub, mul, div, neg, sign, cmp, isZero, str, dot, parse };
