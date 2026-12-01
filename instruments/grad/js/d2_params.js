#!/usr/bin/env node
/* D2: the parameter-level checks of d1_params.py, re-done with BigInt rationals and instruments/interval sin/PI. */
'use strict';
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const TR = require(path.join(__dirname, '..', '..', 'interval', 'transcendental.js'));
const ROOT = path.resolve(__dirname, '..', '..', '..');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const rec = { decider: 'D2', inputs_sha256: { [path.relative(ROOT, __filename)]: sha(__filename) }, started_utc: new Date().toISOString(), rows: {} };
// rationals as [n, d] BigInt
const R = (n, d = 1n) => { const g = (a, b) => (b ? g(b, a % b) : a < 0n ? -a : a); const s = d < 0n ? -1n : 1n; const k = g(n, d) || 1n; return [s * n / k, s * d / k]; };
const add = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub = (a, b) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), mul = (a, b) => R(a[0] * b[0], a[1] * b[1]), dv = (a, b) => R(a[0] * b[1], a[1] * b[0]);
const lt = (a, b) => a[0] * b[1] < b[0] * a[1];
const str = (a) => `${a[0]}/${a[1]}`;
const ONE = R(1n), Z = R(0n);
const L2pts = [['eps=1/4', R(1n, 4n), R(1n, 64n)], ['eps=1/2', R(1n, 2n), R(1n, 64n)], ['eps=7/10', R(7n, 10n), R(1n, 64n)]];
const p6eps = R(1n, 2n); const p6 = add(dv(mul(sub(ONE, p6eps), sub(ONE, p6eps)), R(4n)), R(1n, 100n));
const sm = {};
for (const [lab, e, d] of L2pts.concat([['P6: eps=1/2, delta=(1-eps)^2/4+1/100', p6eps, p6]])) { const b = dv(mul(sub(ONE, e), sub(ONE, e)), R(4n)); sm[lab] = { delta: str(d), bound: str(b), holds: lt(Z, e) && lt(e, ONE) && lt(Z, d) && lt(d, b) }; }
rec.rows['L2-SM-param'] = sm;
const i2 = {};
for (const t of [R(1n, 2n), R(-1n, 2n), R(0n)]) { const e = R(1n, 2n), d = R(1n, 64n); const O2 = sub(ONE, mul(t, t)); const m = sub(ONE, mul(O2, e)); const b = dv(mul(m, m), R(4n)); i2['tau0=' + str(t)] = { bound: str(b), holds: lt(Z, m) && lt(d, b) }; }
rec.rows['I2-SM-param'] = i2;
const ls = {};
for (const [lab, S, d] of [['A', 3, R(49n, 200n)], ['B', 3.5, R(49n, 200n)], ['C', 4, R(8n, 25n)], ['D', 1, R(1n, 200n)]]) {
  const kb2 = mul(R(2n), d); const big = S > TR.HALF_PI[1]; const sinS = TR.sin([S, S]);
  const kb2f = Number(kb2[0]) / Number(kb2[1]);
  // kb2 < sin(S)^2 checked against the LOWER end of the sin enclosure; the double kb2f is exact here (denominators 100, 25)
  ls[lab] = { 'kb^2': str(kb2), S_above_pi_2: big, sinS_lo: sinS[0], holds: lt(kb2, ONE) && (big || (sinS[0] > 0 && kb2f < sinS[0] * sinS[0] * (1 - 1e-15))) };
}
rec.rows['LS-SM-param'] = ls;
{ const sinS = TR.sin([1.4, 1.4]); // 7/5 is not a double: enclose it
  const s7 = TR.sin([7 / 5 - 1e-15, 7 / 5 + 1e-15]);
  rec.rows['IS-SM-param'] = { 'S<pi/2': 1.4 + 1e-15 < TR.HALF_PI[0], half_sin2_lo: s7[0] * s7[0] / 2, delta: '7/50', holds: 1.4 + 1e-15 < TR.HALF_PI[0] && 0.14 * (1 + 1e-15) < s7[0] * s7[0] / 2 * (1 - 1e-15) }; }
const Sg = [[1, 1, 1], [-1, 1, -1], [-1, -1, 1], [1, -1, -1]];
const D = [1, 2, 3].map((i) => [0, 1, 2].map((k) => Sg[i][k] - Sg[0][k]));
const dsg = D[0][0] * (D[1][1] * D[2][2] - D[1][2] * D[2][1]) - D[0][1] * (D[1][0] * D[2][2] - D[1][2] * D[2][0]) + D[0][2] * (D[1][0] * D[2][1] - D[1][1] * D[2][0]);
const np = {};
for (const [lab, e] of [['eps=1/4', R(1n, 4n)], ['eps=1/2', R(1n, 2n)], ['eps=7/10', R(7n, 10n)], ['P8: eps=0', R(0n)]]) { const w2 = dv(sub(ONE, mul(e, e)), R(2n)); const det = mul(mul(w2, dv(e, R(2n))), R(BigInt(dsg))); np[lab] = { det: str(det), nonplanar: det[0] !== 0n, Bsq_on_axis_constant: e[0] === 0n }; }
rec.rows['L2-AX-nonplanar'] = np;
rec.rows['L2-NI-invariant'] = Object.fromEntries(L2pts.map(([lab, e]) => [lab, str(dv(ONE, sub(ONE, mul(e, e))))]));
rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
