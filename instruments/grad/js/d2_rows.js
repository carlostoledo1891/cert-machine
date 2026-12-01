#!/usr/bin/env node
/* D2 row runner: node d2_rows.js FAMILY [--plant P] [--sabotage] > record.json  (same rows.json DATA as D1). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const A = require('./algebra.js');
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..', '..'), FORM = path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const argv = process.argv.slice(2), fam = argv[0];
const plant = argv.includes('--plant') ? argv[argv.indexOf('--plant') + 1] : null;
const ins = [path.join(FORM, fam + '.json'), path.join(FORM, 'PLANTS.json'), path.join(HERE, '..', 'rows.json'), path.join(HERE, 'algebra.js'), __filename];
const rec = { decider: 'D2', family: fam, plant, inputs_sha256: Object.fromEntries(ins.map((p) => [path.relative(ROOT, p), sha(p)])), started_utc: new Date().toISOString(), rows: {} };
const formula = JSON.parse(fs.readFileSync(path.join(FORM, fam + '.json')));
const rows = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'rows.json')));
const edits = {};
let only = null;
if (plant && plant.startsWith('P10')) {
  const lim = formula.axisymmetric_limit.cartesian_expr;
  const pres = plant === 'P10R' ? 'pa - 2*Psi0' : 'pa - Psi0';
  formula.variables = ['x', 'y', 'z']; formula.parameters = { pa: {} };
  formula.defs = [{ name: 'Psi0', expr: lim.Psi0 }, { name: 'B', expr: lim.B0 }, { name: 'p', expr: pres }, { name: 'psi', expr: 'Psi0' }];
  rec.plant_edit = { field: 'B0 (2.6)', pressure: pres }; only = ['DIV', 'EQ', 'FL'];
} else if (plant) {
  const P = JSON.parse(fs.readFileSync(path.join(FORM, 'PLANTS.json'))).plants.find((x) => x.id === plant);
  const ed = P.edit;
  if (ed.def) {
    const d = formula.defs.find((x) => x.name === ed.def);
    if (Array.isArray(d.expr)) { const cs = d.expr.slice(); const k = 'xyz'.indexOf(ed.component); if (cs[k] !== ed.from) throw new Error('plant from mismatch'); cs[k] = ed.to; edits[d.name] = cs; }
    else { if (d.expr !== ed.from) throw new Error('plant from mismatch'); edits[ed.used_as || d.name] = ed.to; }
  }
  rec.plant_edit = ed;
}
const t0 = Date.now();
const ctx = A.buildContext(formula, edits);
for (const [n, ex] of rows.lets) ctx[n] = A.parse(ex, ctx);
if (process.env.GRAD_SABOTAGE === 'curl_x') ctx.J_x = A.parse('d(B_y, z) - d(B_z, y)', ctx);   // planted control P9 only
rec.sabotage = process.env.GRAD_SABOTAGE || null;
const all = Object.assign({}, rows.common_rows, rows.family_rows[fam] || {});
for (const [rid, exprs] of Object.entries(all)) {
  if (rid === 'TENSION' && ctx.Q === undefined) continue;
  if (only && !only.includes(rid)) continue;
  const out = [];
  for (const ex of exprs) {
    const t1 = Date.now();
    try { const v = A.reduce(A.parse(ex, ctx)); out.push({ expr: ex, result: A.ez(v) ? 'zero' : 'nonzero', terms: A.nterms(v), seconds: (Date.now() - t1) / 1000 }); }
    catch (e) { if (!String(e.message).startsWith('Unsupported')) throw e; out.push({ expr: ex, result: 'unsupported', reason: e.message, seconds: (Date.now() - t1) / 1000 }); }
  }
  rec.rows[rid] = { all_zero: out.every((o) => o.result === 'zero'), exprs: out };
}
rec.generators = A.SY.filter((s) => s.kind === 'sqrt' || s.kind === 'exp').map((s) => ({ name: s.name, kind: s.kind }));
rec.denominator_factors = A.FA.length;
rec.peak_rss_mb = Math.round(process.resourceUsage().maxRSS / 1024 * 10) / 10;
rec.seconds = (Date.now() - t0) / 1000; rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
