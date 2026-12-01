/* hp.js — the BigInt fixed-point interval layer of the erdos1038-three lane.

   LIFT (declared in corpus/erdos1038-three-proofs/A3-draft.md section 5): lines 140-254 of
   legacy/research/challenges/lane/laneb-lemniscate/verify.js (sha256 8a969d8c88f6af0de01c5dc96b828a4fa5f5e0f81433c1a7fe6969edeb4cb700),
   copied UNCHANGED between the two marker lines below. Everything after the second marker is new code of this lane
   (hExp and the exports), written 2026-12-01. */
'use strict';
// ---- BEGIN LIFT (verify.js lines 140-254, unchanged) ----
/* ================= backend 2: fixed-point BigInt intervals =================
   Value x is enclosed by {lo,hi} meaning lo/S <= x <= hi/S with S = 10^48.
   Directed rounding: floor toward -inf on lower ends, ceil toward +inf on upper.
   Fixed-point add/sub are EXACT; mul/div round outward by construction.        */
const FXD = 48n, S = 10n ** FXD;
function fdiv(n, d) {            /* floor(n/d), d != 0, sign-correct */
  if (d < 0n) { n = -n; d = -d; }
  return n >= 0n ? n / d : -((-n + d - 1n) / d);
}
function cdiv(n, d) { return -fdiv(-n, d); }   /* ceil(n/d) */
const hp = (lo, hi) => ({ lo, hi: hi === undefined ? lo : hi });
const H_ZERO = hp(0n), H_ONE = hp(S);
function hAdd(a, b) { return hp(a.lo + b.lo, a.hi + b.hi); }
function hSub(a, b) { return hp(a.lo - b.hi, a.hi - b.lo); }
function hNeg(a) { return hp(-a.hi, -a.lo); }
function hMul(a, b) {
  const p1 = a.lo * b.lo, p2 = a.lo * b.hi, p3 = a.hi * b.lo, p4 = a.hi * b.hi;
  let mn = p1, mx = p1;
  for (const p of [p2, p3, p4]) { if (p < mn) mn = p; if (p > mx) mx = p; }
  return hp(fdiv(mn, S), cdiv(mx, S));
}
function hDiv(a, b) {
  if (b.lo <= 0n && b.hi >= 0n) throw new Error('hp division by interval containing 0');
  const q = [fdiv(a.lo * S, b.lo), fdiv(a.lo * S, b.hi), fdiv(a.hi * S, b.lo), fdiv(a.hi * S, b.hi)];
  const c = [cdiv(a.lo * S, b.lo), cdiv(a.lo * S, b.hi), cdiv(a.hi * S, b.lo), cdiv(a.hi * S, b.hi)];
  return hp(q.reduce((m, x) => x < m ? x : m), c.reduce((m, x) => x > m ? x : m));
}
function hScaleInt(a, n) {       /* exact multiplication by a JS-integer BigInt */
  const p1 = a.lo * n, p2 = a.hi * n;
  return p1 <= p2 ? hp(p1, p2) : hp(p2, p1);
}
function hDivInt(a, n) {         /* outward division by a positive integer */
  return hp(fdiv(a.lo, n), cdiv(a.hi, n));
}
function hFromDec(s) {           /* exact terminating decimal (<= 48 dec) -> thin hp */
  const m = s.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!m) throw new Error('bad decimal ' + s);
  const frac = (m[3] || '');
  if (frac.length > 48) throw new Error('decimal too long for quantum: ' + s);
  let v = BigInt(m[2]) * S + BigInt(frac.padEnd(48, '0'));
  if (m[1] === '-') v = -v;
  return hp(v);
}
function hFromNumber(x) {        /* double -> hp, padded 1 quantum per side
                                    (toFixed(50) is correctly rounded, error 5e-51) */
  if (!Number.isFinite(x)) throw new Error('hpFromNumber: ' + x);
  const s = x.toFixed(50);
  const m = s.match(/^(-?)(\d+)\.(\d+)$/);
  const scaled = (m[1] === '-' ? -1n : 1n) * BigInt(m[2] + m[3]);   /* at 10^-50 */
  return hp(fdiv(scaled, 100n) - 1n, cdiv(scaled, 100n) + 1n);
}
function hIntersect(a, b) {
  const lo = a.lo > b.lo ? a.lo : b.lo, hi = a.hi < b.hi ? a.hi : b.hi;
  if (lo > hi) throw new Error('empty hp intersection');
  return hp(lo, hi);
}
const hWidth = a => a.hi - a.lo;                       /* in quanta of 1e-48 */
const hInside = (a, b) => a.lo > b.lo && a.hi < b.hi;  /* a ⊂ int b */
const hContains = (a, b) => a.lo <= b.lo && a.hi >= b.hi;
const hSignPos = a => a.lo > 0n, hSignNeg = a => a.hi < 0n;
const hExcludesZero = a => a.lo > 0n || a.hi < 0n;
function hToStr(a, dec) {        /* certified decimal rendering "lo .. hi" */
  const f = v => {
    const neg = v < 0n, m = neg ? -v : v;
    const t = m / 10n ** (FXD - BigInt(dec));
    const s = t.toString().padStart(dec + 1, '0');
    return (neg ? '-' : '') + s.slice(0, -dec) + '.' + s.slice(-dec);
  };
  return f(a.lo) + ' .. ' + f(a.hi);
}

/* hp natural log: normalise by an exact power of two so the mantissa midpoint
   lies in [1,2), then log m = 2 atanh((m-1)/(m+1)) by series with the explicit
   tail |atanh y - S_N(y)| <= |y|^(2N+1) / ((2N+1)(1-y^2));  |y| <= ~0.35 here,
   so N = 64 leaves a tail below 10^-58. ln 2 enters as 2 atanh(1/3).          */
const LOG_N = 64;
function atanhSeries(y) {        /* y an hp interval, |y| < 1/2 required */
  const yA = (y.lo < 0n ? -y.lo : y.lo) > (y.hi < 0n ? -y.hi : y.hi)
    ? (y.lo < 0n ? -y.lo : y.lo) : (y.hi < 0n ? -y.hi : y.hi);
  if (yA * 2n >= S) throw new Error('atanh series: |y| >= 1/2');
  const y2 = hMul(y, y);
  let term = y, sum = y;
  for (let j = 1; j < LOG_N; j++) {
    term = hMul(term, y2);
    sum = hAdd(sum, hDivInt(term, BigInt(2 * j + 1)));
  }
  /* tail bound, computed with outward interval ops on the magnitude point */
  const ya = hp(yA);
  let pw = ya;
  const ya2 = hMul(ya, ya);
  for (let j = 0; j < LOG_N; j++) pw = hMul(pw, ya2);       /* yA^(2N+1) */
  const tail = hDiv(pw, hScaleInt(hSub(H_ONE, ya2), BigInt(2 * LOG_N + 1)));
  return hAdd(sum, hp(-(tail.hi + 1n), tail.hi + 1n));
}
const H_LN2 = (() => {
  const third = hp(fdiv(S, 3n), cdiv(S, 3n));
  return hScaleInt(atanhSeries(third), 2n);
})();
function hLog(a) {
  if (a.lo <= 0n) throw new Error('hp log: need positive interval');
  let lo = a.lo, hi = a.hi, k = 0n;
  let mid = (lo + hi) / 2n;
  while (mid >= 2n * S) { lo = fdiv(lo, 2n); hi = cdiv(hi, 2n); mid = (lo + hi) / 2n; k++; }
  while (mid < S) { lo *= 2n; hi *= 2n; mid = (lo + hi) / 2n; k--; }
  const m = hp(lo, hi);
  const y = hDiv(hSub(m, H_ONE), hAdd(m, H_ONE));
  const lg = hScaleInt(atanhSeries(y), 2n);
  return k === 0n ? lg : hAdd(lg, hScaleInt(H_LN2, k));
}
const BH = {
  fromInt: n => hp(BigInt(n) * S),
  fromDec: hFromDec,
  add: hAdd, sub: hSub, mul: hMul, div: hDiv, neg: hNeg,
  log: hLog,
};
// ---- END LIFT ----

/* NEW (2026-12-01): outward exp. exp is increasing, so the lower end is a lower bound of exp(lo) and the upper end
   an upper bound of exp(hi). For a thin point x: y = x / 2^k with |y| <= 1/64 (outward division), Taylor to N terms
   with the remainder |R| <= |y|^(N+1)/(N+1)! * e^|y| <= 2 |y|^(N+1)/(N+1)!, then k outward squarings. */
const EXP_N = 24;
function hExpPoint(x) {          /* x: BigInt in quanta; returns hp enclosing exp(x / S) */
  let k = 0n, ax = x < 0n ? -x : x;
  while (ax * 64n > S) { ax /= 2n; k++; }
  ax = x < 0n ? -x : x;
  const p2 = 2n ** k;
  const y = hp(fdiv(x, p2), cdiv(x, p2));
  let term = H_ONE, sum = H_ONE;
  for (let j = 1; j <= EXP_N; j++) { term = hDivInt(hMul(term, y), BigInt(j)); sum = hAdd(sum, term); }
  const ya = hp(cdiv(ax, p2));   /* |y| upper bound, thin */
  let pw = H_ONE, fact = 1n;
  for (let j = 1; j <= EXP_N + 1; j++) { pw = hMul(pw, ya); fact *= BigInt(j); }
  const rem = hDivInt(hScaleInt(pw, 2n), fact);
  let e = hAdd(sum, hp(-(rem.hi + 1n), rem.hi + 1n));
  if (e.lo <= 0n) throw new Error('hExp: nonpositive enclosure');
  for (let i = 0n; i < k; i++) e = hMul(e, e);
  return e;
}
function hExp(a) { return hp(hExpPoint(a.lo).lo, hExpPoint(a.hi).hi); }

module.exports = { FXD, S, fdiv, cdiv, hp, H_ZERO, H_ONE, hAdd, hSub, hNeg, hMul, hDiv, hScaleInt, hDivInt, hFromDec,
  hFromNumber, hIntersect, hWidth, hInside, hContains, hSignPos, hSignNeg, hExcludesZero, hToStr, hLog, hExp, H_LN2, BH };
