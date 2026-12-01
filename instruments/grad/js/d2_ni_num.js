#!/usr/bin/env node
/* D2: LS-NI / IS-NI and LS-NUM (A3 §3, §4) with D2's algebra and instruments/interval (quadrature.midpoint01). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('./algebra.js');
const IV = require(path.join(__dirname, '..', '..', 'interval', 'interval.js'));
const TR = require(path.join(__dirname, '..', '..', 'interval', 'transcendental.js'));
const QD = require(path.join(__dirname, '..', '..', 'interval', 'quadrature.js'));
const ROOT = path.resolve(__dirname, '..', '..', '..');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const rec = { decider: 'D2', inputs_sha256: Object.fromEntries([path.join(__dirname, 'algebra.js'), path.join(__dirname, '..', '..', 'interval', 'quadrature.js'), __filename].map((p) => [path.relative(ROOT, p), sha(p)])), rows: {} };
const ctx = { pi: A.esym(A.symbol('pi', 'param')), eps: A.esym(A.symbol('eps', 'var')), S: A.esym(A.symbol('S', 'param')) };
ctx.h0 = A.parse('sqrt(4*S^2 + eps^2)', ctx);
const v = A.reduce(A.parse('d((h0 - eps)/(h0 + eps), eps) + 8*S^2/(h0*(h0 + eps)^2)', ctx));
rec.rows['NI-derivative'] = { result: A.ez(v) ? 'zero' : 'nonzero' };
const sq = (a) => [IV.nextDown(Math.sqrt(a[0])), IV.nextUp(Math.sqrt(a[1]))];
const ratio2 = (e, S) => { const h0 = sq(IV.add(IV.mul([4, 4], IV.mul(S, S)), IV.mul(e, e))); return IV.div(IV.sub(h0, e), IV.add(h0, e)); };
const S75 = IV.div([7, 7], [5, 5]);
const r1 = ratio2(IV.div([6, 6], [5, 5]), S75), r2 = ratio2([1, 1], S75);
rec.rows['IS-NI values'] = { 'eps=6/5': r1, 'eps=1': r2, separated: r1[1] < r2[0] || r2[1] < r1[0] };
// LS-NUM: int_0^1 g(2 pi x) dx, g(zeta) = sech(sin 2 zeta) (eps = 2); f'' = 4 pi^2 g''(zeta)
const TWO_PI = IV.mul(TR.PI, [2, 2]);
const sech = (u) => IV.div([1, 1], IV.mul(IV.add(TR.exp(u), TR.exp(IV.neg(u))), [0.5, 0.5]));
const tanh = (u) => TR.tanh(u);
const g = (z) => sech(TR.sin(IV.mul(z, [2, 2])));
const g2 = (z) => { const u = TR.sin(IV.mul(z, [2, 2])), c = TR.cos(IV.mul(z, [2, 2])), se = sech(u), th = tanh(u);
  const a = IV.mul(IV.sub(IV.mul(se, IV.mul(th, th)), IV.mul(se, IV.mul(se, se))), IV.mul([4, 4], IV.mul(c, c)));
  return IV.add(a, IV.mul([4, 4], IV.mul(IV.mul(se, th), u))); };
const t0 = Date.now();
const I01 = QD.midpoint01({ K: 4096, fAt: (c) => g(IV.mul(TWO_PI, [c, c])), f2On: (X) => IV.mul(IV.mul(TWO_PI, TWO_PI), g2(IV.mul(TWO_PI, X))) });
const iota = IV.mul(sq([8, 8]), I01);
rec.rows['LS-NUM iota(0) at D'] = { enclosure: iota, printed: '2.28690', inside_printed_rounding: iota[0] >= 2.286895 && iota[1] <= 2.286905, seconds: (Date.now() - t0) / 1000 };
rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
