#!/usr/bin/env node
/* D2 runner for instruments/grad/subrows.json. Usage: node d2_subrows.js FAMILY */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('./algebra.js');
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..', '..'), FORM = path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const fam = process.argv[2];
const ins = [path.join(FORM, fam + '.json'), path.join(HERE, '..', 'subrows.json'), path.join(HERE, 'algebra.js'), __filename];
const rec = { decider: 'D2', family: fam, inputs_sha256: Object.fromEntries(ins.map((p) => [path.relative(ROOT, p), sha(p)])), started_utc: new Date().toISOString(), rows: {} };
const formula = JSON.parse(fs.readFileSync(path.join(FORM, fam + '.json')));
const spec = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'subrows.json')))[fam];
const t0 = Date.now();
const pv = process.argv.includes('--params') ? JSON.parse(process.argv[process.argv.indexOf('--params') + 1]) : {};
rec.param_values = pv;
const ctx = A.buildContext(formula, {}, pv);
const M = {};
const Fgen = ctx.F ? A.terms(ctx.F.n)[0][0][0][0] : null;
for (const [mn, mp] of Object.entries(spec.maps)) {
  const m = Object.assign({}, ctx);
  for (const v of mp.vars) m[v] = A.esym(A.symbol(v, 'var'));
  let defs = (mp.defs || []).map(([n, e]) => ({ name: n, expr: e }));
  if (mp.defs_from) {
    let src = formula[mp.defs_from].defs.filter((d) => !(mp.skip || []).includes(d.name));
    if (mp.only) src = src.filter((d) => mp.only.includes(d.name));
    defs = mp.only ? src.concat(defs) : defs.concat(src);
  }
  for (const d of defs) {
    if (Array.isArray(d.expr)) { const cs = d.expr.map((c) => A.parse(c, m)); m[d.name] = cs; ['x', 'y', 'z'].forEach((nm, i) => { m[d.name + '_' + nm] = cs[i]; }); }
    else m[d.name] = A.parse(d.expr, m);
  }
  const img = mp.image.map((n) => m[n]);
  const sub = new Map([[A.BYNAME.get('x'), img[0]], [A.BYNAME.get('y'), img[1]], [A.BYNAME.get('z'), img[2]]]);
  m['FRAD_at_' + mn] = A.esubst(A.SY[Fgen].rad, sub);
  let gensub = new Map();
  if (mp.branch) {
    let ok = true;
    for (const [bid, ex] of Object.entries(mp.branch)) {
      const v = A.reduce(A.parse(ex, m));
      rec.rows[bid + '@' + mn] = { claim: 'branch fact for the override', all_zero: A.ez(v), exprs: [{ expr: ex, result: A.ez(v) ? 'zero' : 'nonzero', terms: A.nterms(v) }] };
      ok = ok && A.ez(v);
    }
    if (ok && mp.gen_override) gensub = new Map([[Fgen, A.parse(mp.gen_override, m)]]);
    (rec.overrides = rec.overrides || {})[mn] = gensub.size ? mp.gen_override : null;
  }
  for (const N of spec.pull) m[N + '_at_' + mn] = A.esubst(ctx[N], sub, gensub);
  M[mn] = m;
}
rec.context_seconds = (Date.now() - t0) / 1000;
function run(rid, row, post) {
  const out = [];
  for (const ex of row.exprs) {
    const t1 = Date.now();
    try { let v = A.parse(ex, M[row.map]); if (post) v = post(v); v = A.reduce(v); out.push({ expr: ex, result: A.ez(v) ? 'zero' : 'nonzero', terms: A.nterms(v), seconds: (Date.now() - t1) / 1000 }); }
    catch (e) { if (!String(e.message).startsWith('Unsupported')) throw e; out.push({ expr: ex, result: 'unsupported', reason: e.message, seconds: (Date.now() - t1) / 1000 }); }
  }
  rec.rows[rid] = { claim: row.claim, all_zero: out.every((o) => o.result === 'zero'), exprs: out };
}
for (const [rid, row] of Object.entries(spec.rows)) run(rid, row);
for (const [rid, row] of Object.entries(spec.restrict || {})) {
  const mc = M[row.map];
  const sub2 = new Map(Object.entries(row.set).map(([v, e]) => [A.BYNAME.get(v), A.parse(e, mc)]));
  run(rid, row, (v) => A.esubst(v, sub2));
}
rec.peak_rss_mb = Math.round(process.resourceUsage().maxRSS / 1024 * 10) / 10;
rec.seconds = (Date.now() - t0) / 1000; rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
