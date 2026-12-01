#!/usr/bin/env node
/* Rows I2-RED / IS-RED (D2). */
'use strict';
const fs = require('fs'), path = require('path');
const FORM = path.join(__dirname, '..', '..', '..', 'corpus', 'grad-conjecture', 'formulas');
const out = { decider: 'D2', rows: {} };
for (const [nw, old, tau] of [['I2', 'L2', 'tau0'], ['IS', 'LS', 'tau1']]) {
  delete require.cache[require.resolve('./algebra.js')]; const A = require('./algebra.js');
  const co = A.buildContext(JSON.parse(fs.readFileSync(path.join(FORM, old + '.json'))));
  const cn = A.buildContext(JSON.parse(fs.readFileSync(path.join(FORM, nw + '.json'))), {}, { [tau]: '0' });
  const res = {};
  for (const n of ['B_x', 'B_y', 'B_z', 'psi', 'p', 'Q']) { const v = A.reduce(A.esub(cn[n], co[n])); res[n] = A.ez(v) ? 'zero' : `nonzero(${A.nterms(v)})`; }
  out.rows[nw + '-RED'] = { all_zero: Object.values(res).every((x) => x === 'zero'), exprs: res };
}
out.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
