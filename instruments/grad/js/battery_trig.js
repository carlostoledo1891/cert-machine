#!/usr/bin/env node
/* A3 §1 battery for the D2 arcsin/arctan enclosures (js/witness.js): known values, round trips at the same 200 seeded
   points as D1, and (iii) exact containment of D1's enclosures (A4). Under GRAD_MUTATE=asin_off it must go red, caught by (iii) (A5).
   Usage: node battery_trig.js POINTS_AND_D1_ENCLOSURES.json */
'use strict';
const fs = require('fs'), path = require('path');
const W = require('./witness.js');
const TR = require(path.join(__dirname, '..', '..', 'interval', 'transcendental.js'));
const IV = require(path.join(__dirname, '..', '..', 'interval', 'interval.js'));
const data = JSON.parse(fs.readFileSync(process.argv[2]));
const out = { decider: 'D2', mutation: process.env.GRAD_MUTATE || null, checks: {}, failures: [] };
const ov = (a, b) => a[0] <= b[1] && b[0] <= a[1];
const safe = (f) => { try { return f(); } catch (e) { return [NaN, NaN, e.message]; } };
const known = { 'arcsin(1/2) vs pi/6': [safe(() => W.asinI([0.5, 0.5])), IV.div(TR.PI, [6, 6])], 'arctan(1) vs pi/4': [safe(() => W.atanI([1, 1])), IV.div(TR.PI, [4, 4])],
  'arctan(sqrt 3) vs pi/3': [safe(() => W.atanI([IV.nextDown(Math.sqrt(3)), IV.nextUp(Math.sqrt(3))])), IV.div(TR.PI, [3, 3])] };
for (const [k, [a, b]] of Object.entries(known)) { if (!(a[0] <= a[1])) { out.checks[k] = { enclosure: a, pass: false }; out.failures.push(k); continue; } const ok = ov(a, b) && a[1] - a[0] < 1e-12; out.checks[k] = { enclosure: a, pass: ok }; if (!ok) out.failures.push(k); }
// rationals p/q as intervals
const ratI = (s) => { const [p, q] = s.split('/').map(Number); return IV.div([p, p], [q || 1, q || 1]); };
const big = (s) => { const [p, q] = s.split('/').map(BigInt); return [p, q || 1n]; };
// A4 (iii): exact containment. A double is an exact dyadic rational; compare it exactly with D1's 2^-200 bounds.
function dbl(x) { // exact [num, den] of a finite double
  if (x === 0) return [0n, 1n];
  const buf = new DataView(new ArrayBuffer(8)); buf.setFloat64(0, x);
  const hi = buf.getUint32(0), lo = buf.getUint32(4);
  const sign = hi >>> 31 ? -1n : 1n, ex = (hi >>> 20) & 0x7ff;
  let mant = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let e;
  if (ex === 0) e = -1074; else { mant |= 1n << 52n; e = ex - 1075; }
  return e >= 0 ? [sign * (mant << BigInt(e)), 1n] : [sign * mant, 1n << BigInt(-e)];
}
const leq = (a, b) => a[0] * b[1] <= b[0] * a[1];   // denominators positive
const contains = (enc, d1) => leq(dbl(enc[0]), big(d1[0])) && leq(big(d1[1]), dbl(enc[1]));
let rt = 0, xo = 0, order = 0; const errors = [];
// A5: every point's checks run inside try/catch; an exception or an enclosure with lo > hi is a failure of that
// point, recorded, never a crash; lo <= hi is asserted before any interval reaches transcendental.sin.
const okOrder = (a) => a[0] <= a[1];
data.points.x.forEach((xs, i) => {
  try {
    const x = ratI(xs); const a = W.asinI(x);
    if (!okOrder(a)) { order++; rt++; xo++; return; }
    const s = TR.sin(a);
    if (!(s[0] <= x[1] && x[0] <= s[1])) rt++;
    if (!contains(a, data.D1_enclosures.asin[i])) xo++;
  } catch (e) { if (String(e.message).startsWith('ORDER')) order++; rt++; xo++; errors.push(['asin', xs, e.message]); }
});
data.points.t.forEach((ts, i) => {
  try {
    const t = ratI(ts); const a = W.atanI(t);
    if (!okOrder(a)) { order++; rt++; xo++; return; }
    const q = IV.div(TR.sin(a), TR.cos(a));
    if (!(q[0] <= t[1] && t[0] <= q[1])) rt++;
    if (!contains(a, data.D1_enclosures.atan[i])) xo++;
  } catch (e) { if (String(e.message).startsWith('ORDER')) order++; rt++; xo++; errors.push(['atan', ts, e.message]); }
});
out.checks.enclosures_lo_gt_hi = { count: order, pass: order === 0 }; if (order) out.failures.push('enclosures with lo > hi');
out.errors = errors;
out.checks.round_trips_200 = { failures: rt, pass: rt === 0 }; if (rt) out.failures.push('round trips');
out.checks.exact_containment_of_D1_200 = { failures: xo, pass: xo === 0 }; if (xo) out.failures.push('exact containment of D1');
out.pass = out.failures.length === 0; out.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(out, null, 1) + '\n'); process.exit(out.pass ? 0 : 1);
