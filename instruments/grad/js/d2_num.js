#!/usr/bin/env node
/* D2: A3 §3 B2AVG rows (L2-NUM, I2-NI), exact J / beta with BigInt rationals, P15. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..', '..'), FORM = path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const NUM = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'num.json')));
const rec = { decider: 'D2', inputs_sha256: Object.fromEntries([path.join(HERE, '..', 'num.json'), path.join(FORM, 'L2.json'), path.join(FORM, 'I2.json'), path.join(HERE, 'algebra.js'), __filename].map((p) => [path.relative(ROOT, p), sha(p)])), rows: {}, exact: {} };
for (const fam of ['L2', 'I2']) {
  const spec = NUM[fam]; const formula = JSON.parse(fs.readFileSync(path.join(FORM, fam + '.json')));
  for (const P of spec.points) {
    delete require.cache[require.resolve('./algebra.js')]; const A = require('./algebra.js'); const t0 = Date.now();
    const ctx = A.buildContext(JSON.parse(JSON.stringify(formula)), {}, P.params);
    const m = Object.assign({}, ctx); const mp = spec.map;
    for (const v of mp.vars) m[v] = A.esym(A.symbol(v, 'var'));
    const defs = (mp.defs || []).map(([n, e]) => ({ name: n, expr: e })).concat(formula[mp.defs_from].defs.filter((d) => !(mp.skip || []).includes(d.name)));
    for (const d of defs) { if (Array.isArray(d.expr)) { const cs = d.expr.map((c) => A.parse(c, m)); m[d.name] = cs; ['x', 'y', 'z'].forEach((nm, i) => { m[d.name + '_' + nm] = cs[i]; }); } else m[d.name] = A.parse(d.expr, m); }
    const res = [];
    for (const ex of spec.rows.B2AVG) { try { const v = A.reduce(A.parse(ex, m)); res.push({ expr: ex, result: A.ez(v) ? 'zero' : 'nonzero', terms: A.nterms(v) }); } catch (e) { if (!String(e.message).startsWith('Unsupported')) throw e; res.push({ expr: ex, result: 'unsupported', reason: e.message }); } }
    rec.rows[`${fam} B2AVG ${P.label}`] = { all_zero: res.every((r) => r.result === 'zero'), exprs: res, seconds: (Date.now() - t0) / 1000 };
  }
}
const g = (a, b) => (b ? g(b, a % b) : a < 0n ? -a : a);
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const k = g(n, d) || 1n; return [n / k, d / k]; };
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), dv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const s = (a) => a[1] === 1n ? `${a[0]}` : `${a[0]}/${a[1]}`;
const d = Q(1n, 64n), e = Q(1n, 2n), ONE = Q(1n);
rec.exact['L2 beta_V (eps=1/2, delta=1/64, p_a=2 delta)'] = s(dv(mul(Q(2n), d), add(sub(ONE, dv(mul(e, e), Q(2n))), d)));
const J = {};
for (const t of [Q(1n, 2n), Q(-1n, 2n), Q(0n)]) { const O2 = sub(ONE, mul(t, t)); const dO = dv(d, O2); J[s(t)] = dv(mul(Q(2n), dO), add(sub(ONE, dv(mul(O2, mul(e, e)), Q(2n))), dO)); rec.exact['I2 J tau0=' + s(t)] = s(J[s(t)]); }
rec.exact['I2-NI: J(1/2) != J(0)'] = s(J['1/2']) !== s(J['0']);
rec.exact['P15: J(1/2) - J(-1/2)'] = s(sub(J['1/2'], J['-1/2']));
rec.exact['P15: separated from 0 (must be False)'] = s(J['1/2']) !== s(J['-1/2']);
rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
