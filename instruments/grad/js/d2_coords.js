#!/usr/bin/env node
/* D2 runner for instruments/grad/coords.json (A3 §2). Usage: node d2_coords.js FAMILY LABEL [--plant P11|P12] */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('./algebra.js');
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..', '..'), FORM = path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const [fam, label] = process.argv.slice(2);
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
const ins = [path.join(FORM, fam + '.json'), path.join(HERE, '..', 'coords.json'), path.join(HERE, 'algebra.js'), __filename];
const rec = { decider: 'D2', family: fam, point: label, plant, inputs_sha256: Object.fromEntries(ins.map((p) => [path.relative(ROOT, p), sha(p)])), started_utc: new Date().toISOString(), rows: {} };
const formula = JSON.parse(fs.readFileSync(path.join(FORM, fam + '.json')));
const C = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'coords.json')));
const P = C.points[fam].find((p) => p.label === label);
const t0 = Date.now();
const ctx = { pi: A.esym(A.symbol('pi', 'param')), z: A.esym(A.symbol('z', 'var')) };
for (const v of C.vars) ctx[v] = A.esym(A.symbol(v, 'var'));
for (const [k, v] of Object.entries(P.params)) ctx[k] = A.parse(v, ctx);
for (const [n, e0] of C.defs) ctx[n] = A.parse(n === 'nu' && fam === 'IS' ? C.nu_IS : e0, ctx);
const ov = Object.assign({}, C.override); if (plant === 'P11') ov.K = C.plant_P11_K;
ctx.x = A.parse(ov.x, ctx); ctx.y = A.parse(ov.y, ctx);
for (const d of formula.defs) {
  const ex = ov[d.name] !== undefined ? ov[d.name] : d.expr;
  if (Array.isArray(ex)) { const cs = ex.map((c) => A.parse(c, ctx)); ctx[d.name] = cs; ['x', 'y', 'z'].forEach((nm, i) => { ctx[d.name + '_' + nm] = cs[i]; }); }
  else ctx[d.name] = A.parse(ex, ctx);
}
function run(rid, claim, exprs) {
  const out = [];
  for (const ex of exprs) {
    const t1 = Date.now();
    try { const v = A.reduce(A.parse(ex, ctx)); out.push({ expr: ex, result: A.ez(v) ? 'zero' : 'nonzero', terms: A.nterms(v), seconds: (Date.now() - t1) / 1000 }); }
    catch (e) { if (!String(e.message).startsWith('Unsupported')) throw e; out.push({ expr: ex, result: 'unsupported', reason: e.message, seconds: (Date.now() - t1) / 1000 }); }
  }
  rec.rows[rid] = { claim, all_zero: out.every((o) => o.result === 'zero'), exprs: out };
}
for (const [bid, ex] of Object.entries(C.branch)) run(bid, 'branch fact: K is the principal root composed with the coordinates', [ex]);
rec.branch_ok = Object.keys(C.branch).every((b) => rec.rows[b].all_zero);
if (rec.branch_ok && plant !== 'P11') {
  for (const [n, e] of C.lets) ctx[n] = A.parse(e, ctx);
  let rows = C.rows; if (plant === 'P12') rows = { XELL: Object.assign({}, C.rows.XELL, { exprs: [C.plant_P12_XELL] }) };
  for (const [rid, r] of Object.entries(rows)) run(rid, r.claim, r.exprs);
}
rec.peak_rss_mb = Math.round(process.resourceUsage().maxRSS / 1024 * 10) / 10;
rec.seconds = (Date.now() - t0) / 1000; rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
