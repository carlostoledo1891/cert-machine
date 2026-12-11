'use strict';
// Exact rationals over BigInt, checker B's own (no library). A value is a frozen
// object {n, d} with d > 0 and gcd(|n|, d) = 1. No float is ever produced.

class Reject extends Error {}

function babs(x) { return x < 0n ? -x : x; }
function gcd(a, b) {
  a = babs(a); b = babs(b);
  while (b !== 0n) { const t = a % b; a = b; b = t; }
  return a;
}

function mk(n, d) {
  if (d === 0n) throw new Error('rational with zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d);
  if (g > 1n) { n /= g; d /= g; }
  return Object.freeze({ n, d });
}

const ZERO = mk(0n, 1n);
const ONE = mk(1n, 1n);
const TWO = mk(2n, 1n);
const HALF = mk(1n, 2n);

function int(k) { return mk(BigInt(k), 1n); }
function add(a, b) {
  if (a.d === b.d) return mk(a.n + b.n, a.d);
  return mk(a.n * b.d + b.n * a.d, a.d * b.d);
}
function sub(a, b) { return add(a, neg(b)); }
function neg(a) { return Object.freeze({ n: -a.n, d: a.d }); }
function mul(a, b) { return mk(a.n * b.n, a.d * b.d); }
function div(a, b) {
  if (b.n === 0n) throw new Error('rational division by zero');
  return mk(a.n * b.d, a.d * b.n);
}
function cmp(a, b) {
  const l = a.n * b.d, r = b.n * a.d;
  return l < r ? -1 : (l > r ? 1 : 0);
}
function eq(a, b) { return a.n === b.n && a.d === b.d; }
function lt(a, b) { return cmp(a, b) < 0; }
function le(a, b) { return cmp(a, b) <= 0; }
function gt(a, b) { return cmp(a, b) > 0; }
function ge(a, b) { return cmp(a, b) >= 0; }
function sign(a) { return a.n < 0n ? -1 : (a.n > 0n ? 1 : 0); }
function isZero(a) { return a.n === 0n; }
function min(a, b) { return cmp(a, b) <= 0 ? a : b; }
function max(a, b) { return cmp(a, b) >= 0 ? a : b; }
function str(a) { return a.d === 1n ? a.n.toString() : a.n.toString() + '/' + a.d.toString(); }

// CERT-FORMAT section 1: "p" or "p/q", p decimal with optional leading '-', q >= 2,
// lowest terms, zero is "0". Anything else is rejected. Leading zeros are not
// canonical decimal integers and are rejected ("-0" too).
const CANON = /^(-?)(0|[1-9][0-9]*)(?:\/([1-9][0-9]*))?$/;
function parse(s, what) {
  if (typeof s !== 'string') throw new Reject(`${what}: number is not a JSON string`);
  const m = CANON.exec(s);
  if (!m) throw new Reject(`${what}: not a canonical rational string: ${JSON.stringify(s)}`);
  if (m[1] === '-' && m[2] === '0') throw new Reject(`${what}: "-0" is not canonical`);
  let n = BigInt(m[2]);
  if (m[1] === '-') n = -n;
  if (m[3] === undefined) return mk(n, 1n);
  const d = BigInt(m[3]);
  if (d < 2n) throw new Reject(`${what}: denominator must be >= 2: ${s}`);
  if (gcd(n, d) !== 1n) throw new Reject(`${what}: not in lowest terms: ${s}`);
  return mk(n, d);
}

module.exports = {
  Reject, mk, ZERO, ONE, TWO, HALF, int, add, sub, neg, mul, div, cmp, eq, lt, le, gt, ge,
  sign, isZero, min, max, str, parse, gcd,
};
