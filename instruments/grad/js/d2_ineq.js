#!/usr/bin/env node
/* D2: A3 §2 inequalities (I1)-(I4), P16, P17 with js/witness.js intervals. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const W = require('./witness.js');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const SPEC = path.join(__dirname, '..', 'ineq.json'); const spec = JSON.parse(fs.readFileSync(SPEC));
const rec = { decider: 'D2', inputs_sha256: Object.fromEntries([SPEC, path.join(__dirname, 'witness.js'), __filename].map((p) => [path.relative(ROOT, p), sha(p)])), points: {} };
for (const P of spec.points) {
  const env = {}; for (const k of ['eps', 'S', 'delta']) env[k] = W.evaluate(P[k], env);
  const t = P.tau1.replace('-', ''); env.abs_tau1 = W.evaluate(t, env);
  const res = {};
  for (const [iid, [ex]] of Object.entries(spec.inequalities)) {
    try { const v = W.evaluate(ex, env).re; res[iid] = { enclosure: v, holds: v[0] > 0 }; } catch (e) { res[iid] = { error: e.message, holds: false }; }
  }
  rec.points[P.family + ' ' + P.label] = { plant: !!P.plant, rows: res, all_hold: Object.values(res).every((r) => r.holds) };
}
const e0 = Number(spec.P17.eps); rec.P17 = { bc2_minus_ac2: spec.P17.eps, axis_is_circle: e0 === 0, SYM_a_certifiable: e0 !== 0 };
rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
