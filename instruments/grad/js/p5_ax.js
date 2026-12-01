#!/usr/bin/env node
/* Plant P5 against row L2-AX (D2 witness): as p5_ax.py, with instruments/interval. */
'use strict';
const fs = require('fs'), path = require('path'); const W = require('./witness.js');
const f = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'corpus', 'grad-conjecture', 'formulas', 'L2.json')));
const P = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'corpus', 'grad-conjecture', 'formulas', 'PLANTS.json'))).plants.find((p) => p.id === 'P5');
const out = { decider: 'D2', plant: 'P5', row: 'L2-AX', points: {} };
for (const e of ['1/4', '1/2', '7/10']) for (const label of ['true', 'plant']) {
  const g = JSON.parse(JSON.stringify(f)); if (label === 'plant') g.defs.find((d) => d.name === 'psi').expr = P.edit.to;
  const env0 = { eps: W.evaluate(e, {}) };
  const pt = { x: W.evaluate('sqrt(1 - eps^2)*cos(1/3)', env0), y: W.evaluate('sqrt(1 - eps^2)*sin(1/3)', env0), z: W.evaluate('(eps/2)*sin(2/3)', env0) };
  const env = W.context(g, { eps: e, pa: '0', delta: '1/64' }, pt);
  (out.points['eps=' + e] = out.points['eps=' + e] || {})[label] = { psi_on_axis: W.fl(env.psi), excludes0: W.excludes0(env.psi) };
}
out.refused = Object.values(out.points).every((v) => v.plant.excludes0);
out.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
